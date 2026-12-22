"""Adds demo expenses for the demo user so the live site has data after every restart. Safe to run on every start."""

import asyncio
import uuid
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import async_sessionmaker

from app.db.engine import create_engine
from app.models import Expenses, Users

DEMO_EMAIL = "asha@example.com"

# (typed text, category code, merchant code, amount in rupees, date, note)
DEMO = [
    ("SWG 390 1/11", "F", "SWG", 390, date(2026, 11, 1), None),
    ("ZMT 240 3/11 dinner", "F", "ZMT", 240, date(2026, 11, 3), "dinner"),
    ("UBR 180 5/11 office", "T", "UBR", 180, date(2026, 11, 5), "office"),
    ("APL 450 8/11 medicines", "H", "APL", 450, date(2026, 11, 8), "medicines"),
    ("NFX 199 10/11", "E", "NFX", 199, date(2026, 11, 10), None),
    ("AMZ 799 14/11 headphones", "S", "AMZ", 799, date(2026, 11, 14), "headphones"),
    ("BSN 399 18/11 recharge", "U", "BSN", 399, date(2026, 11, 18), "recharge"),
    ("OLA 120 22/11", "T", "OLA", 120, date(2026, 11, 22), None),
    ("SWG 310 28/11", "F", "SWG", 310, date(2026, 11, 28), None),
    ("ZMT 275 12/12", "F", "ZMT", 275, date(2026, 12, 12), None),
    ("UBR 220 15/12 airport", "T", "UBR", 220, date(2026, 12, 15), "airport"),
]


async def main() -> None:
    engine = create_engine()
    session_factory = async_sessionmaker(engine, expire_on_commit=False)
    async with session_factory() as session:
        user = (await session.execute(select(Users).where(Users.email == DEMO_EMAIL))).scalar_one_or_none()
        if user is None:
            print("demo user missing, skipping demo expenses")
        else:
            existing = (
                await session.execute(select(func.count()).select_from(Expenses).where(Expenses.user_id == user.id))
            ).scalar_one()
            if existing:
                print(f"demo expenses already present ({existing}), skipping")
            else:
                for typed, category, merchant, rupees, spent_on, note in DEMO:
                    session.add(
                        Expenses(
                            id=str(uuid.uuid4()),
                            user_id=user.id,
                            typed_text=typed,
                            category_code=category,
                            merchant_code=merchant,
                            amount_paise=rupees * 100,
                            spent_on=spent_on,
                            note=note,
                        )
                    )
                await session.commit()
                print(f"demo expenses added ({len(DEMO)})")
    await engine.dispose()


asyncio.run(main())