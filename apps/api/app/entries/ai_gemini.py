"""The Gemini API call that reads one plain-words line: a free-tier alternative to ClaudeReader (ai_client.py).

Same contract as ClaudeReader: only the typed line, today's date and the category and merchant tables are sent, and
every failure becomes an AiFailure for that line; nothing here raises to the route.

The `google-genai` package is imported only when a line is read, so the API still starts (and code-form entries still
work) when the package is not installed; plain-words lines then get the "AI help is not available" message.
"""

import logging
from datetime import date
from typing import Any

from pydantic import ValidationError

from app.entries.ai_client import system_prompt, user_message
from app.entries.ai_read import AiAnswer, AiFailure
from app.entries.ai_settings import AiSettings
from app.entries.expand import CodeInfo

log = logging.getLogger(__name__)


class GeminiReader:
    """Reads a line with the Gemini API (key from GEMINI_API_KEY, model from GEMINI_MODEL)."""

    def __init__(self, settings: AiSettings, client: Any | None = None) -> None:
        self._settings = settings
        self._client = client

    def _key(self) -> str | None:
        key = self._settings.gemini_api_key
        value = key.get_secret_value().strip() if key else ""
        return value or None

    def has_credentials(self) -> bool:
        return self._key() is not None

    def _get_client(self) -> Any:
        if self._client is None:
            from google import genai  # here, not at the top: a missing package must not stop the API

            self._client = genai.Client(
                api_key=self._key(),
                http_options={
                    "timeout": int(self._settings.ai_timeout_seconds * 1000),  # milliseconds
                    "api_version": "v1beta",
                },
            )
        return self._client

    async def read(self, line: str, today: date, codes: dict[str, CodeInfo]) -> AiAnswer | AiFailure:
        if self._client is None and not self.has_credentials():
            log.warning("AI read skipped (unavailable): no GEMINI_API_KEY configured")
            return AiFailure.UNAVAILABLE
        try:
            client = self._get_client()
            response = await client.aio.models.generate_content(
                model=self._settings.gemini_model,
                contents=user_message(line, today),
                config={
                    "system_instruction": system_prompt(codes),
                    "response_mime_type": "application/json",
                    "response_schema": AiAnswer,
                    "temperature": 0,
                    "max_output_tokens": 1024,
                },
            )
        except Exception as error:  # missing package, bad key (400/401/403), rate limit (429), network, timeout
            return self._failed(AiFailure.UNAVAILABLE, error)
        return self._answer(response)

    def _answer(self, response: Any) -> AiAnswer | AiFailure:
        parsed = getattr(response, "parsed", None)
        if isinstance(parsed, AiAnswer):
            return parsed
        text = getattr(response, "text", None)
        if not text:
            log.warning("AI answer not usable: empty response")
            return AiFailure.UNREADABLE
        try:
            return AiAnswer.model_validate_json(text)
        except (ValidationError, ValueError) as error:  # an answer that does not fit AiAnswer
            return self._failed(AiFailure.UNREADABLE, error)

    @staticmethod
    def _failed(failure: AiFailure, error: Exception) -> AiFailure:
        # Never log the line or the key: only what went wrong (the error type and, when there is one, its HTTP code).
        code = getattr(error, "code", None)
        log.warning("AI read failed (%s): %s%s", failure.value, type(error).__name__, f" (HTTP {code})" if code else "")
        return failure