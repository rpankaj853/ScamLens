import csv
from pathlib import Path

import pytest

import engine
from engine import Submission, analyze

with (Path(engine.__file__).resolve().parents[1] / "datasets/readiness.psv").open(
    encoding="utf8"
) as source:
    cases = list(csv.DictReader(source, delimiter="|"))


@pytest.mark.parametrize("case", cases, ids=lambda c: c["family"])
@pytest.mark.parametrize("lang", ["en", "hi", "hinglish"])
def test_previous_cases(case, lang):
    result = analyze(Submission(text=case[lang], explanation_language=lang))
    assert (result.risk in {"suspicious", "high_risk"}) == (case["label"] == "scam")


@pytest.mark.parametrize(
    "text",
    [
        "Never send an advance before a viewing.",
        "Send an advance copy of the manuscript.",
        "Do not pay a release fee.",
        "Advance received for catering.",
        "Advance mat bhejo.",
        "अग्रिम पैसे न भेजें।",
        "Refund ke liye QR scan mat karo.",
        "रिफंड के लिए क्यूआर स्कैन न करें।",
        "Verification code kabhi share mat karo.",
        "QR scan karo menu dekhne ke liye.",
        "Donation receipt mil gayi.",
        "Books ki payment ke liye QR scan karo.",
        "Paise ke liye QR scan karo.",
        "Refund ke liye QR scan karna zaruri nahi hai.",
    ],
)
def test_neutral_and_precautions(text):
    assert analyze(Submission(text=text)).risk not in {"suspicious", "high_risk"}
