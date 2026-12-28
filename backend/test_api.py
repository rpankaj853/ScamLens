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
            "urgent share your OTP 123456",
            allow_signals=True,
            explanation_language="hi",
        ).json()
        assert response["mode"] == mode
        assert ("गुप्त कोड" in (response["context"] or "")) == (mode == "hybrid")
    assert called == ["pressure, credential"] * 2


def test_guardrails(monkeypatch):

    import provider

    monkeypatch.setenv("ENABLE_OPENAI", "true")
    monkeypatch.setenv("OPENAI_API_KEY", "fixture")

    async def fake(signals):
        assert signals == ["pressure", "credential"]
        return provider.Priority(leading_signal="credential", supporting_signal="link")

    monkeypatch.setattr(provider, "interpret", fake)
    assert post("urgent", allow_signals=True).json()["ai_status"] == "insufficient"
    for _ in range(6):
        result = post("urgent share your OTP", allow_signals=True).json()
        assert result["ai_status"] == "unavailable"
        assert result["mode"] == "rules_only"
        assert result["risk"] == "high_risk"
    assert (
        post("urgent share your OTP", allow_signals=True).json()["ai_status"]
        == "limited"
    )


@pytest.mark.parametrize(
    ("text", "kind", "action"),
    [
        ("📦 Parcel held. Pay ₹20 today", "parcel", "courier app"),
        ("Job offer! Pay a registration fee", "job", "careers page"),
        ("Electricity will be disconnected", "power", "previous bill"),
    ],
)
def test_scenarios(text, kind, action):
    result = post(text).json()
    hit = next(h for h in result["findings"] if h["id"] == kind)
    assert text[hit["start"] : hit["end"]].lower() == (
        "electricity" if kind == "power" else kind
    )
    assert hit["technique"] and action in result["actions"][0]


def test_neutral_topic():
    assert post("Your parcel arrived").json()["findings"] == []


def test_context_projection(monkeypatch):

    import provider

    monkeypatch.setenv("ENABLE_OPENAI", "true")
    monkeypatch.setenv("OPENAI_API_KEY", "fixture")

    async def fake(signals):
        assert signals == ["parcel", "payment", "pressure"]
        return provider.Priority(leading_signal="parcel", supporting_signal="payment")

    monkeypatch.setattr(provider, "interpret", fake)
    result = post(
        "Parcel for demo@example.invalid. Pay ₹10 today",
        allow_signals=True,
        explanation_language="hi",
    ).json()
    assert result["mode"] == "hybrid" and "डिलीवरी" in result["context"]


def test_link_words_do_not_invent_evidence():
    result = post("Pay ₹25 https://job.invalid/urgent").json()
    assert [h["id"] for h in result["findings"]] == ["payment", "link"]
    assert result["risk"] == "suspicious"


def test_later_evidence_keeps_offsets():
    text = "🔔 https://job.invalid/urgent Job offer. Pay ₹25"
    hit = next(h for h in post(text).json()["findings"] if h["id"] == "job")
    assert text[hit["start"] : hit["end"]] == "Job"


def test_health():
    assert client.get("/health").json() == {"ok": True}
