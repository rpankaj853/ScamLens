import pytest

from engine import Submission, analyze
from reasoning import project


def check(text, lang="en"):
    return analyze(Submission(text=text, explanation_language=lang))


def test_multiple():
    text = "🔔 pay.example.invalid/urgent and https://demo.invalid/?ref=SECRET"
    r = check(text)
    assert not r.findings and r.risk == "inconclusive"
    assert [text[h.start : h.end] for h in r.links] == [
        "pay.example.invalid/urgent",
        "https://demo.invalid/?ref=SECRET",
    ]
    assert r.url_reputation == "not_checked"
    assert "SECRET" not in r.model_dump_json()
    assert project(text, r) == ["[link]", "_", "[link]"]


@pytest.mark.parametrize(
    ("value", "flag"),
    [
        ("http://demo.invalid", "http"),
        ("https://example.invalid@other.invalid", "userinfo"),
        ("https://192.0.2.15/pay", "numeric"),
        ("https://[2001:db8::1]/", "numeric"),
        ("https://xn--bcher-kva.invalid", "international"),
        ("https://परीक्षण.invalid", "international"),
        ("https://paytm-login.example.invalid", "brand"),
        ("https://foo.bar.baz.test.invalid", "layers"),
        ("https://[bad", "malformed"),
        ("https://test.invalid:99999", "malformed"),
    ],
)
def test_types(value, flag):
    report = check(value)
    assert flag in [item.code for item in report.links[0].indicators]
    assert report.risk == "suspicious"


@pytest.mark.parametrize(
    "text",
    [
        "demo@example.com",
        "person@bank.in",
        "3.14159",
        "v1.2.3",
        "We will arrive today.",
    ],
)
def test_non_links(text):
    assert not check(text).links


def test_plain():
    r = check("https://example.invalid")
    assert r.links[0].indicators == []
    assert r.risk == "inconclusive"
    assert r.url_reputation == "not_checked"


def test_localized():
    assert "पता" in check("https://192.0.2.3", "hi").links[0].indicators[0].detail
    assert (
        "address"
        in check("https://192.0.2.3", "hinglish").links[0].indicators[0].detail
    )


def test_limits():
    text = "https://test.invalid/secret " * 40
    r = check(text)
    assert len(r.links) == 10 and r.link_count == 40 and len(r.redactions) == 40
    assert "secret" not in r.model_dump_json()


@pytest.mark.parametrize("lang", ["en", "hi", "hinglish"])
@pytest.mark.parametrize(
    "text",
    [
        "https://www.youtube.com/ check this url is good or bad",
        "https://www.youtube.com/",
        "https://example.invalid/?x=123",
    ],
)
def test_link_alone_is_not_evidence(text, lang):
    r = check(text, lang)
    assert r.risk == "inconclusive" and not r.findings
    assert r.link_count == 1 and r.url_reputation == "not_checked"
    assert r.redactions and text not in r.model_dump_json()


def test_risky_context():
    assert check("Urgent https://example.invalid").risk == "high_risk"
    assert check("Share your OTP https://example.invalid").risk == "high_risk"
    assert check("Parcel https://example.invalid").risk == "suspicious"


def test_mixed_links():
    r = check("https://example.invalid https://192.0.2.1")
    assert r.risk == "suspicious"
    assert r.findings[0].start == r.links[1].start
