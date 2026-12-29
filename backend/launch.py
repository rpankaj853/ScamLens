"""Railway mounts a root-owned volume. Drop privileges before starting the API."""

import os
import sqlite3
import stat
import sys
from contextlib import closing
from pathlib import Path


def prepare_files(directory):
    """Repair only existing SQLite files, without following links or resetting data."""
    for suffix in ("", "-journal", "-wal", "-shm"):
        path = directory / ("budget.sqlite3" + suffix)
        try:
            info = path.lstat()
        except FileNotFoundError:
            continue
        if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
            continue
        fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
        try:
            if os.path.samestat(info, os.fstat(fd)):
                os.fchown(fd, 10001, 10001)
                os.fchmod(fd, 0o600)
        finally:
            os.close(fd)


def main():
    if os.getuid() == 0:
        os.chown("/data", 10001, 10001, follow_symlinks=False)
        os.chmod("/data", 0o700)
        try:
            prepare_files(Path("/data"))
        except OSError as exc:
            print(f"Budget file preparation failed: errno={exc.errno}", flush=True)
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
        except sqlite3.Error as exc:
            code = getattr(exc, "sqlite_errorname", "unknown")
            print(
                f"Budget volume unavailable: {code} uid={os.getuid()} "
                f"directory_writable={os.access('/data', os.W_OK | os.X_OK)} "
                f"database_exists={os.path.exists('/data/budget.sqlite3')}",
                flush=True,
            )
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
