"""Loads the reference data (categories, merchants) the abbreviation rules read. Safe to run on every start."""

import asyncio

from sqlalchemy.ext.asyncio import async_sessionmaker

from app.db.engine import create_engine
from app.models import Categories, Merchants

CATEGORIES = [
    ("F", "Food"),
    ("T", "Travel"),
    ("R", "Rent"),
    ("U", "Utilities"),
    ("S", "Shopping"),
    ("H", "Health"),
    ("E", "Entertainment"),
    ("O", "Other"),
]

MERCHANTS = [
    ("SWG", "Swiggy", "F"),
    ("ZMT", "Zomato", "F"),
    ("UBR", "Uber", "T"),
    ("OLA", "Ola", "T"),
    ("AMZ", "Amazon", "S"),
    ("NFX", "Netflix", "E"),
    ("APL", "Apollo Pharmacy", "H"),
    ("BSN", "BSNL", "U"),
]


async def main() -> None:
    engine = create_engine()
    session_factory = async_sessionmaker(engine, expire_on_commit=False)
    async with session_factory() as session:
        for code, name in CATEGORIES:
            await session.merge(Categories(code=code, name=name))
        await session.commit()
        for code, name, category_code in MERCHANTS:
            await session.merge(Merchants(code=code, name=name, category_code=category_code))
        await session.commit()
    await engine.dispose()
    print("reference data ready")


asyncio.run(main())