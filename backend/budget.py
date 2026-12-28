"""Durable reservations for the app's paid calls. No user or message identifiers."""

import os
import sqlite3
from contextlib import closing
from pathlib import Path
from time import time

DEFAULT_DB = Path(__file__).resolve().parent / ".private" / "budget.sqlite3"


def reserve() -> bool:
    """Commit before dispatch. Timeouts and provider errors still count."""
    try:
        calls = int(os.getenv("SCAMLENS_DAILY_CALLS", "30"))
        limit = int(os.getenv("SCAMLENS_DAILY_MICROUSD", "0"))
        cost = int(os.getenv("SCAMLENS_CALL_MICROUSD", "0"))
        priced = (
            "SCAMLENS_DAILY_MICROUSD" in os.environ
            or "SCAMLENS_CALL_MICROUSD" in os.environ
        )
        if not 1 <= calls <= 30 or (priced and min(limit, cost) <= 0):
            return False
        path = Path(os.getenv("SCAMLENS_BUDGET_DB", str(DEFAULT_DB)))
        if not path.is_absolute():
            return False
        path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        with closing(sqlite3.connect(path, timeout=1)) as db, db:
            db.execute("BEGIN IMMEDIATE")
            db.execute(
                "CREATE TABLE IF NOT EXISTS reservations (at REAL NOT NULL, micro_usd INTEGER NOT NULL)"
            )
            now = time()
            db.execute("DELETE FROM reservations WHERE at <= ?", (now - 86400,))
            rows = db.execute("SELECT at,micro_usd FROM reservations").fetchall()
            if len(rows) >= calls or sum(t > now - 60 for t, _ in rows) >= 6:
                return False
            if limit and sum(amount or cost for _, amount in rows) + cost > limit:
                return False
            db.execute("INSERT INTO reservations VALUES (?,?)", (now, cost))
        return True
    except (ValueError, OverflowError, OSError, sqlite3.Error):
        return False
