import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pytest

import budget


def test_restart():
    code = "import budget;print(budget.reserve())"
    assert all(budget.reserve() for _ in range(6))
    assert (
        subprocess.check_output(
            [sys.executable, "-c", code], text=True, cwd=Path(__file__).parent
        ).strip()
        == "False"
    )


def test_concurrent():
    with ThreadPoolExecutor(max_workers=12) as pool:
        assert sum(pool.map(lambda _: budget.reserve(), range(24))) == 6


def test_rolling_limits(monkeypatch):
    now = 100000
    monkeypatch.setattr(budget, "time", lambda: now)
    for _ in range(5):
        assert all(budget.reserve() for _ in range(6))
        assert not budget.reserve()
        now += 60
    assert not budget.reserve()
    now = 186400
    assert budget.reserve()


def test_storage_failure(monkeypatch, tmp_path):
    monkeypatch.setenv("SCAMLENS_BUDGET_DB", str(tmp_path))
    assert not budget.reserve()
    path = tmp_path / "broken"
    path.write_text("invalid")
    monkeypatch.setenv("SCAMLENS_BUDGET_DB", str(path))
    assert not budget.reserve()


@pytest.mark.parametrize("value", ["0", "-1", "invalid", "31"])
def test_invalid_or_disabled(monkeypatch, value):
    monkeypatch.setenv("SCAMLENS_DAILY_CALLS", value)
    assert not budget.reserve()


def test_spend(monkeypatch):
    monkeypatch.setenv("SCAMLENS_DAILY_MICROUSD", "1000")
    assert not budget.reserve()
    monkeypatch.setenv("SCAMLENS_CALL_MICROUSD", "500")
    assert budget.reserve() and budget.reserve()
    assert not budget.reserve()
    assert Path(os.environ["SCAMLENS_BUDGET_DB"]).is_file()


def test_enable_after_unpriced_call(monkeypatch):
    assert budget.reserve()
    monkeypatch.setenv("SCAMLENS_DAILY_MICROUSD", "1000")
    monkeypatch.setenv("SCAMLENS_CALL_MICROUSD", "600")
    assert not budget.reserve()


def test_zero_spend(monkeypatch):
    monkeypatch.setenv("SCAMLENS_DAILY_MICROUSD", "0")
    assert not budget.reserve()


def test_shared_api_budget(monkeypatch):
    import sqlite3

    from fastapi.testclient import TestClient

    import hybrid_api
    import provider
    from main import app

    for name in ("ENABLE_OPENAI", "ENABLE_CONTEXT", "ENABLE_HYBRID", "OPENAI_API_KEY"):
        monkeypatch.setenv(name, "true")
    monkeypatch.setenv("SCAMLENS_DAILY_CALLS", "1")
    calls = []

    async def timeout(*args):
        calls.append(1)
        raise TimeoutError

    monkeypatch.setattr(provider, "interpret", timeout)
    monkeypatch.setattr(provider, "read_context", timeout)
    monkeypatch.setattr(hybrid_api, "request", timeout)
    with TestClient(app) as client:
        for mode, status in [
            ("allow_signals", "unavailable"),
            ("allow_context", "limited"),
            ("allow_hybrid", "limited"),
        ]:
            response = client.post(
                "/api/v1/analyses",
                json={"text": "SyntheticMarker urgent share your OTP", mode: True},
            )
            assert response.headers["cache-control"] == "no-store"
            data = response.json()
            assert data["ai_status"] == status and data["risk"] == "high_risk"
    assert calls == [1]
    path = Path(os.environ["SCAMLENS_BUDGET_DB"])
    assert b"SyntheticMarker" not in path.read_bytes()
    db = sqlite3.connect(path)
    try:
        assert [r[1] for r in db.execute("PRAGMA table_info(reservations)")] == [
            "at",
            "micro_usd",
        ]
    finally:
        db.close()
