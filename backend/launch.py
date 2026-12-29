"""Railway mounts a root-owned volume. Drop privileges before starting the API."""

import os
import sqlite3
import sys
from contextlib import closing


def main():
    if os.getuid() == 0:
        os.chown("/data", 10001, 10001, follow_symlinks=False)
        os.setgroups([])
        os.setgid(10001)
        os.setuid(10001)
    os.umask(0o077)
    if os.getenv("RAILWAY_VOLUME_MOUNT_PATH") == "/data":
        try:
            with closing(sqlite3.connect("/data/budget.sqlite3")) as db, db:
                db.execute(
                    "CREATE TABLE IF NOT EXISTS volume_check (id INTEGER PRIMARY KEY)"
                )
                created = db.execute(
                    "INSERT OR IGNORE INTO volume_check VALUES (1)"
                ).rowcount
            print(
                "Budget volume:",
                "initialized" if created else "existing marker found",
                flush=True,
            )
        except sqlite3.Error:
            print("Budget volume unavailable. Check mount permissions.", flush=True)
    os.execv(
        sys.executable,
        [
            sys.executable,
            "-m",
            "uvicorn",
            "main:app",
            "--host",
            "0.0.0.0",
            "--port",
            os.getenv("PORT", "8000"),
            "--no-access-log",
            "--no-proxy-headers",
        ],
    )


if __name__ == "__main__":
    main()
