import pytest


@pytest.fixture(autouse=True)
def isolated_budget(monkeypatch, tmp_path):
    monkeypatch.delenv("RAILWAY_PROJECT_ID", raising=False)
    monkeypatch.delenv("SCAMLENS_PROXY_SECRET", raising=False)
    monkeypatch.setenv("SCAMLENS_BUDGET_DB", str(tmp_path / "limits.sqlite3"))
    monkeypatch.setenv("SCAMLENS_DAILY_CALLS", "30")
    for key in ("SCAMLENS_DAILY_MICROUSD", "SCAMLENS_CALL_MICROUSD"):
        monkeypatch.delenv(key, raising=False)
