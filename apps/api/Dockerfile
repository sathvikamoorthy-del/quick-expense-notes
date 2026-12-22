FROM python:3.14-slim

WORKDIR /app

ENV PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["sh", "-c", "python -m scripts.init_db && python -m scripts.seed_reference && python -m scripts.seed_users && python -m scripts.seed_demo_expenses && uvicorn app.http.server:app --host 0.0.0.0 --port ${PORT:-8000}"]
