import pytest
from fastapi.testclient import TestClient

import provider
from main import app
from reasoning import Reading

client = TestClient(app)


@pytest.fixture
def calls(monkeypatch):
    seen = []

    async def fake(tokens):
        seen.append(tokens)
        return Reading(action="payment", tactic="secrecy", relation="demand")

    monkeypatch.setattr(provider, "read_context", fake)
    for key in ("ENABLE_OPENAI", "ENABLE_CONTEXT", "OPENAI_API_KEY"):
        monkeypatch.setenv(key, "true")
    return seen


def send(text, consent=True):
    return client.post(
        "/api/v1/analyses", json={"text": text, "allow_context": consent}
    )


def test_projection(calls):
    text = "🔔 Priya demo@example.invalid +91 90000 00000. Keep this secret. Pay ₹3000 to x@bank https://bank.invalid/secret"
    data = send(text).json()
    assert data["contextual"] and data["mode"] == "hybrid"
    assert data["findings"][0]["id"] == "payment"
    assert len(calls) == 1
    assert set(calls[0]) <= {
        "_",
        "[hidden]",
        "|",
        "[secrecy]",
        "[payment]",
        "to",
        "[link]",
    }
    assert "[link]" in calls[0]
    assert data["risk"] == "high_risk"


def test_gates(calls, monkeypatch):
    assert client.get("/api/v1/features").json()["context"] is True
    monkeypatch.setenv("ENABLE_OPENAI", "false")
    assert client.get("/api/v1/features").json()["context"] is False
    assert not send("Pay ₹10 today").json()["contextual"]
    monkeypatch.setenv("ENABLE_OPENAI", "true")
    monkeypatch.setenv("ENABLE_CONTEXT", "false")
    assert not send("Pay ₹10 today").json()["contextual"]
    assert send("urgent", "true").status_code == 422
    assert not calls


def test_no_consent(calls, monkeypatch):
    async def ordinary(signals):
        assert signals == ["payment", "pressure"]

    monkeypatch.setattr(provider, "interpret", ordinary)
    assert not send("Pay ₹10 today", False).json()["contextual"]
    assert not calls


@pytest.mark.parametrize(
    "text", ["Pay ₹10 today", "Never trust this. Keep this secret. Pay ₹400"]
)
def test_reject(calls, text):
    data = send(text).json()
    assert data["mode"] == "rules_only" and data["ai_status"] == "uncertain"


def test_oversize(calls):
    assert send("today Pay ₹10 " + "bank " * 340).json()["ai_status"] == "insufficient"
    assert not calls


def test_timeout(calls, monkeypatch):
    async def timeout(tokens):
        raise TimeoutError

    monkeypatch.setattr(provider, "read_context", timeout)
    data = send("Kisi ko mat batao. Pay ₹10").json()
    assert data["risk"] == "high_risk" and data["ai_status"] == "unavailable"
