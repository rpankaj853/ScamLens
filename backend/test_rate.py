import sqlite3
from concurrent.futures import ThreadPoolExecutor

from fastapi.testclient import TestClient

import budget
import hybrid_api
import provider
from main import app

SECRET = "a" * 64


def test_proxy_limits(monkeypatch, tmp_path):
    for key in ("ENABLE_OPENAI", "ENABLE_HYBRID", "ENABLE_CONTEXT", "OPENAI_API_KEY"):
        monkeypatch.setenv(key, "true")
    monkeypatch.setenv("SCAMLENS_PROXY_SECRET", SECRET)
    calls = []

    async def timeout(*args):
        calls.append(1)
        raise TimeoutError

    monkeypatch.setattr(provider, "interpret", timeout)
    monkeypatch.setattr(provider, "read_context", timeout)
    monkeypatch.setattr(hybrid_api, "request", timeout)
    with TestClient(app) as client:

        def send(mode, ip="192.0.2.1", secret=SECRET):
            headers = {
                "x-scamlens-secret": secret,
                "x-scamlens-ip": ip,
                "x-forwarded-for": "203.0.113.6",
            }
            data = {"text": "urgent share your OTP", mode: True}
            result = client.post("/api/v1/analyses", json=data, headers=headers).json()
            assert result["risk"] == "high_risk"
            return result["ai_status"]

        assert send("allow_hybrid", secret="wrong") == "limited"
        assert send("allow_hybrid", ip="invalid") == "limited"
        assert not calls
        assert send("allow_hybrid") == "unavailable"
        assert send("allow_context") == "unavailable"
        assert send("allow_signals") == "limited"
        assert send("allow_signals", "192.0.2.2") == "unavailable"
        assert len(calls) == 3
        data = client.post("/api/v1/analyses", json={"text": "CVV 123"}).json()
        assert data["redactions"] == [[4, 7]]
    assert b"192.0.2." not in (tmp_path / "limits.sqlite3").read_bytes()


def test_client_windows(monkeypatch, tmp_path):
    now = 100000
    monkeypatch.setattr(budget, "time", lambda: now)
    with sqlite3.connect(tmp_path / "limits.sqlite3") as db:
        db.execute(
            "CREATE TABLE reservations (at REAL NOT NULL, micro_usd INTEGER NOT NULL)"
        )
        db.execute("INSERT INTO reservations VALUES (?,0)", (now,))
    with ThreadPoolExecutor(max_workers=8) as pool:
        assert sum(pool.map(lambda _: budget.reserve("alice"), range(10))) == 2
    now += 60
    assert budget.reserve("alice") and budget.reserve("alice")
    now += 60
    assert budget.reserve("alice") and not budget.reserve("alice")
    assert budget.reserve("bob")
    now = 186400
    assert budget.reserve("alice")


def test_railway_requires_authenticated_proxy_and_volume(monkeypatch):
    from starlette.requests import Request

    from client_limit import client_key

    def identify(ip):
        return client_key(
            Request(
                {
                    "type": "http",
                    "headers": [
                        (b"x-scamlens-ip", ip.encode()),
                        (b"x-scamlens-secret", SECRET.encode()),
                    ],
                }
            )
        )

    monkeypatch.setenv("RAILWAY_PROJECT_ID", "test")
    monkeypatch.delenv("SCAMLENS_PROXY_SECRET", raising=False)
    assert identify("192.0.2.1") is None
    monkeypatch.setenv("SCAMLENS_PROXY_SECRET", SECRET)
    monkeypatch.delenv("RAILWAY_VOLUME_MOUNT_PATH", raising=False)
    assert identify("192.0.2.1") is None
    monkeypatch.setenv("RAILWAY_VOLUME_MOUNT_PATH", "/data")
    assert identify("192.0.2.1") is None
    monkeypatch.setenv("SCAMLENS_BUDGET_DB", "/data/budget.sqlite3")
    assert identify("192.0.2.1")
    assert identify("192.0.2.1") == identify("::ffff:192.0.2.1")
    assert identify("2001:db8::42") == identify("2001:db8::45")
    assert identify("2001:db8::42") != identify("2001:db8:1::42")


def test_volume_startup(monkeypatch, tmp_path, capsys):
    from types import SimpleNamespace
    from unittest.mock import Mock

    import launch

    fake = Mock()
    monkeypatch.setattr(launch, "prepare_files", Mock())
    fake.getuid.return_value = 0
    fake.getenv.side_effect = lambda key, default=None: (
        "/data" if key == "RAILWAY_VOLUME_MOUNT_PATH" else default
    )
    monkeypatch.setattr(launch, "os", fake)
    monkeypatch.setattr(
        launch,
        "sqlite3",
        SimpleNamespace(
            connect=lambda _: sqlite3.connect(tmp_path / "volume.db"),
            Error=sqlite3.Error,
        ),
    )
    launch.main()
    assert "initialized" in capsys.readouterr().out
    assert [c[0] for c in fake.method_calls] == [
        "getuid",
        "chown",
        "chmod",
        "setgroups",
        "setgid",
        "setuid",
        "umask",
        "getenv",
        "getenv",
        "execv",
    ]
    launch.main()
    assert "existing marker found" in capsys.readouterr().out


def test_existing_ledger_permissions(tmp_path, monkeypatch):
    import os

    import launch

    db = tmp_path / "budget.sqlite3"
    db.write_bytes(b"preserve")
    journal = tmp_path / "budget.sqlite3-journal"
    journal.touch()
    other = tmp_path / "unrelated"
    other.touch()
    (tmp_path / "budget.sqlite3-wal").symlink_to(other)
    owners = set()
    monkeypatch.setattr(
        os, "fchown", lambda fd, uid, gid: owners.add(os.fstat(fd).st_ino)
    )
    launch.prepare_files(tmp_path)
    assert owners == {db.stat().st_ino, journal.stat().st_ino}
    assert db.read_bytes() == b"preserve"
    assert db.stat().st_mode & 0o777 == 0o600
