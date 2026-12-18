"""Creates all tables in the configured database (idempotent)."""

import asyncio
import importlib
import pkgutil
import app.db.models  # noqa: F401
import app.models
from app.db.session import Database

for _, module_name, _ in pkgutil.iter_modules(app.models.__path__):
    importlib.import_module(f"app.models.{module_name}")


async def main() -> None:
    db = Database.from_url()
    await db.create_all()
    await db.dispose()
    print("tables ready")


asyncio.run(main())
