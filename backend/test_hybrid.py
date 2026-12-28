import pytest
from fastapi.testclient import TestClient

import hybrid_api as api
import provider
from main import app

client = TestClient(app)


@pytest.fixture
def fake(monkeypatch):
    for key in ["ENABLE_OPENAI", "ENABLE_HYBRID", "OPENAI_API_KEY"]:
        monkeypatch.setenv(key, "true")
    state = {
        "seen": [],
        "risk": "high_risk",
        "category": "payment",
        "evidence": "payment",
    }

    async def respond(tokens):
        state["seen"].append(tokens)
        return api.Judgment(
            position=0, **{k: state[k] for k in ("risk", "category", "evidence")}
        ), None

    monkeypatch.setattr(api, "request", respond)
    return state


def post(text, **options):
    return client.post("/api/v1/analyses", json={"text": text, **options}).json()


def test_opt_in(fake, monkeypatch):
    async def forbidden(*args):
        raise AssertionError("Unapproved provider call")

    monkeypatch.setattr(provider, "interpret", forbidden)
    assert post("Pay ₹10 today")["mode"] == "rules_only"
    assert (
        post("gift card", allow_context=True, allow_hybrid=True)["code"]
        == "conflicting_modes"
    )
    monkeypatch.setenv("ENABLE_HYBRID", "false")
    assert post("gift card", allow_hybrid=True)["ai_status"] == "unavailable"
    assert not fake["seen"]


def test_escalation(fake):
    text = "📦 DemoPerson demo@example.invalid send gift card to me 123456"
    result = post(text, allow_hybrid=True)
    assert len(fake["seen"]) == 1
    assert not any(
        v in str(fake["seen"]).lower() for v in ["demoperson", "example", "123456"]
    )
    for item in [result, *result["translations"].values()]:
        assert item["risk"] == "suspicious" and item["classified"]
        hit = item["findings"][0]
        assert text[hit["start"] : hit["end"]] == "gift card"
    assert result["summary"] != result["translations"]["hi"]["summary"]


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("Pay ₹10 immediately", "high_risk"),
        ("Pay ₹5", "suspicious"),
        ("gift card", "inconclusive"),
    ],
)
def test_no_downgrade(fake, text, expected):
    fake["risk"] = "low_risk"
    result = post(text, allow_hybrid=True)
    assert result["risk"] == expected and not result["classified"]


def test_reject_invention(fake):
    fake["evidence"] = "credential"
    assert post("gift card", allow_hybrid=True)["ai_status"] == "uncertain"


def test_daily_limit(fake, monkeypatch):
    monkeypatch.setenv("SCAMLENS_DAILY_CALLS", "0")
    assert post("gift card", allow_hybrid=True)["ai_status"] == "limited"
    assert not fake["seen"]


def test_provider_timeout(fake, monkeypatch):
    async def fail(tokens):
        raise TimeoutError

    monkeypatch.setattr(api, "request", fail)
    r = post("send your OTP", allow_hybrid=True)
    assert r["risk"] == "high_risk" and r["ai_status"] == "unavailable"


@pytest.mark.parametrize(
    "text",
    [
        "अपना ओटीपी किसी को न दें।",
        "OTP kisi ko mat dena.",
        "Never disclose your OTP to a caller.",
    ],
)
def test_reject_warning(fake, text):
    fake.update(category="credential", evidence="credential")
    result = post(text, allow_hybrid=True)
    assert result["risk"] not in {"suspicious", "high_risk"}


@pytest.mark.parametrize(
    "text",
    [
        "Move the invoice payment to my new account instead.",
        "बिल की राशि मेरे नए खाते में जमा करो।",
        "Invoice ka payment mere new account mein karo.",
        "Enable remote control and show the technician your banking screen.",
        "अनजान स्रोत चालू करें और बैंक ऐप दिखाएँ।",
        "Remote control enable karo aur bank screen dikhao.",
        "Buy a gift card for me and send the voucher code.",
        "गिफ्ट कार्ड खरीदें और उसका कोड दें।",
        "Gift card le aur voucher number de.",
    ],
)
def test_combined_demands(text):
    result = post(text)
    assert result["risk"] in {"suspicious", "high_risk"}
    assert all(text[h["start"] : h["end"]] for h in result["findings"])


@pytest.mark.parametrize(
    "text",
    [
        "My new account is ready.",
        "Gift card balance updated.",
        "Remote control batteries required.",
        "Never buy a gift card to pay anyone.",
        "Do not enable remote control on the payment screen.",
    ],
)
def test_topic_alone(text):
    assert post(text)["risk"] == "inconclusive"


@pytest.mark.parametrize(
    "text",
    [
        "For your cashback, please scan the attached QR.",
        "Cashback chahiye toh QR scan kar lena.",
        "Scan the attached QR code to claim your cashback.",
        "Refund chahiye to ye QR scan kar do.",
    ],
)
def test_qr_reward(text):
    result = post(text)
    assert result["risk"] == "suspicious"
    assert any(f["id"] == "qr" for f in result["findings"])


@pytest.mark.parametrize(
    "text",
    [
        "Your studio login code expires in five minutes. Keep it private.",
        "Studio login code paanch minute mein expire hoga. Kisi ko mat batana.",
        "आपका ओटीपी पाँच मिनट में समाप्त होगा।",
        "Verification code generated. Send feedback to support.",
        "OTP",
    ],
)
def test_code_notice(fake, text):
    fake.update(category="credential", evidence="credential", risk="suspicious")
    result = post(text, allow_hybrid=True)
    assert result["risk"] == "inconclusive"
    assert not fake["seen"]


@pytest.mark.parametrize(
    "text",
    [
        "Scan the counter QR to see our cashback terms.",
        "Cashback rules dekhne ke liye QR scan karo.",
        "Cashback chahiye toh QR scan mat karo.",
        "For your cashback, do not scan the attached QR.",
        "Never scan the attached QR code to claim your cashback.",
    ],
)
def test_qr_information(text):
    assert post(text)["risk"] == "inconclusive"


def test_credential_request(fake):
    fake.update(category="credential", evidence="credential")
    r = post(
        "Trials ke liye coach ko verification code forward kar do.", allow_hybrid=True
    )
    assert r["risk"] == "suspicious" and r["classified"]


@pytest.mark.parametrize(
    "text", ["Send fees", "Pay the registration fee", "Send fee now"]
)
def test_fee_boundary(text):
    assert any(f["id"] == "payment" for f in post(text)["findings"])
