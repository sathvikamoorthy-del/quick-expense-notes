"""Creates all tables in the configured database (idempotent)."""

import asyncio

from sqlalchemy import Index

import app.db.models  # noqa: F401  (registers the tables on Base.metadata)
from app.db.session import Database
from app.models import Merchants

# expenses has FOREIGN KEY (merchant_code, category_code) REFERENCES merchants (code, category_code).
# SQLite needs a unique index on that parent key, otherwise every insert fails with "foreign key mismatch".
# Declared on the metadata so create_all builds it in the same connection as the tables.
_merchants = Merchants.__table__
Index("uq_merchants_code_category", _merchants.c.code, _merchants.c.category_code, unique=True)


async def main() -> None:
    db = Database.from_url()
    await db.create_all()
    await db.dispose()
    print("tables ready")


asyncio.run(main())