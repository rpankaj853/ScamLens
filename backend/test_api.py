import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def offline(monkeypatch):
    monkeypatch.setenv("ENABLE_OPENAI", "false")


def post(text, **kw):
    return client.post("/api/v1/analyses", json=dict(text=text, **kw))


@pytest.mark.parametrize(
    "text,risk",
    [
        ("Never share your OTP.", "low_risk"),
        ("Share your OTP", "high_risk"),
        ("call me", "inconclusive"),
        ("urgent", "suspicious"),
        ("OTP bhejo", "high_risk"),
        ("Pay ₹50 today", "high_risk"),
    ],
)
def test_level(text, risk):
    assert post(text).json()["risk"] == risk


def test_private():
    for text in ("  ", "X" * 5001, "😀" * 17000):
        assert post(text).status_code in (413, 422)
    r = post("PRIVATE_FIXTURE", other=True)
    assert r.status_code == 422 and "PRIVATE_FIXTURE" not in r.text
    assert r.headers["cache-control"] == "no-store"


def test_offset():
    text = "🔔 कृपया ओटीपी भेजें 123456"
    r = post(text, explanation_language="hi")
    h = r.json()["findings"][0]
    assert text[h["start"] : h["end"]] == "ओटीपी भेजें"
    assert "123456" not in r.text


def test_provider(monkeypatch):
    from types import SimpleNamespace

    import provider

    class Mock:
        def __init__(self, **kw):
            self.responses = self

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            pass

        async def parse(self, **kw):
            called.append(kw["input"])
            if len(called) > 1:
                raise TimeoutError
            return SimpleNamespace(
                output_parsed=provider.Priority(
                    leading_signal="credential", supporting_signal="pressure"
                )
            )

    called = []
    monkeypatch.setattr(provider, "AsyncOpenAI", Mock)
    for key in ("ENABLE_OPENAI", "OPENAI_MODEL", "OPENAI_API_KEY"):
        monkeypatch.setenv(key, "true")
    for mode in ("hybrid", "rules_only"):
        response = post(
            "urgent share your OTP 123456", explanation_language="hi"
        ).json()
        assert response["mode"] == mode
        assert ("गुप्त कोड" in (response["context"] or "")) == (mode == "hybrid")
    assert called == ["pressure, credential"] * 2


def test_guardrails(monkeypatch):
    from collections import deque

    import provider

    monkeypatch.setattr(provider, "attempts", deque())
    monkeypatch.setenv("ENABLE_OPENAI", "true")
    monkeypatch.setenv("OPENAI_API_KEY", "fixture")

    async def fake(signals):
        assert signals == ["pressure", "credential"]
        return provider.Priority(leading_signal="credential", supporting_signal="link")

    monkeypatch.setattr(provider, "interpret", fake)
    assert post("urgent").json()["ai_status"] == "insufficient"
    for _ in range(6):
        result = post("urgent share your OTP").json()
        assert result["ai_status"] == "unavailable"
        assert result["mode"] == "rules_only"
        assert result["risk"] == "high_risk"
    assert post("urgent share your OTP").json()["ai_status"] == "limited"
