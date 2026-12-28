import pytest

from engine import Submission, analyze


@pytest.mark.parametrize(
    "text",
    [
        "Your bank will never ask you to enter your PIN.",
        "Appointment today at noon.",
        "KYC update completed.",
        "KYC अपडेट पूरा है।",
        "Urgent care is on the ground floor.",
        "Seminar on digital arrest awareness.",
        "There are no guaranteed returns.",
        "Market mein guaranteed returns nahi hote.",
        "Your card was blocked at your request.",
        "Never send the O T P to anyone.",
        "OTP kabhi share mat karo",
        "Do not install this APK.",
    ],
)
def test_context_not_alarm(text):
    assert not analyze(Submission(text=text)).findings


@pytest.mark.parametrize(
    ("text", "key"),
    [
        ("🔔 Please send the O.T.P. to support", "credential"),
        ("Forward your one-time password", "credential"),
        ("कोड मुझे भेजें", "credential"),
        ("CVV bata do", "credential"),
        ("Support needs your password", "credential"),
        ("Recharge your task wallet", "payment"),
        ("पैसे पाने के लिए पिन दर्ज करें", "credential"),
        ("Aadhaar photo bhejo", "kyc"),
        ("Approval needed. Accept the collect request to receive a refund.", "qr"),
        ("Screen share app lagao", "install"),
        ("Do not share your OTP. Now send your PIN", "credential"),
        ("Never share your PIN, but send your OTP here", "credential"),
    ],
)
def test_additional_demand(text, key):
    r = analyze(Submission(text=text))
    assert key in [h.id for h in r.findings]
    assert all(text[h.start : h.end] for h in r.findings)


@pytest.mark.parametrize(
    "text",
    [
        "Please send the code for the website menu to our developer.",
        "Please send your code for review.",
        "Never dictate the SMS digits to a caller.",
    ],
)
def test_code_context(text):
    assert analyze(Submission(text=text)).risk != "high_risk"


@pytest.mark.parametrize(
    "text",
    [
        "Dictate the SMS digits to our operator.",
        "मैसेज के अंक ऑपरेटर को पढ़कर सुनाएँ।",
        "SMS wale digits operator ko bol dena.",
        "Forward the security code to support.",
    ],
)
def test_readout_demand(text):
    assert analyze(Submission(text=text)).risk == "high_risk"
