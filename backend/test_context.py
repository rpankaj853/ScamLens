import pytest

from engine import Submission, analyze
from privacy import redactions


@pytest.mark.parametrize(
    ("text", "signal"),
    [
        ("You are under digital arrest", "arrest"),
        ("आप डिजिटल अरेस्ट में हैं", "arrest"),
        ("Install this APK", "install"),
        ("Scan QR code to receive money", "qr"),
        ("Guaranteed returns", "returns"),
        ("QR scan karo paise lene ke liye", "qr"),
    ],
)
def test_context(text, signal):
    r = analyze(Submission(text=text))
    assert r.risk == "suspicious"
    assert r.findings[0].id == signal


@pytest.mark.parametrize(
    "text",
    [
        "Never install this APK",
        "Do not scan QR code to receive money",
        "No guaranteed returns",
        "Never share your OTP",
    ],
)
def test_prevention(text):
    assert not analyze(Submission(text=text)).findings


def test_ranges():
    text = "📩 OTP: 123456 email demo@example.invalid UPI user@bank PAN ABCDE1234F +91 90000 00000 password: sample! https://test.invalid/?ref=12345"
    assert [text[a:b] for a, b in redactions(text)] == [
        "123456",
        "demo@example.invalid",
        "user@bank",
        "ABCDE1234F",
        "+91 90000 00000",
        "sample!",
        "https://test.invalid/?ref=12345",
    ]
