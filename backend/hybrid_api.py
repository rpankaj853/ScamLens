"""Opt-in, bounded inference on a local projection, never on raw user input."""

import asyncio
import json
import os
import re
from time import monotonic

from openai import AsyncOpenAI, OpenAIError
from pydantic import BaseModel

from classifier import PROMPT, Decision, hybrid
from engine import SUM, TITLES, Finding, Result
from provider import DEFAULT_MODEL, reserve
from reasoning import project
from scenarios import SCENARIOS

# Unconfirmed cues are candidates for the model, not positive rule findings.
CUES = {
    "payment": (
        r"\b(?:gift card|safe account|private wallet|new account|rent|redeem|wallet recharge|gift voucher)\b|निजी खाते|नए खाते|गिफ्ट कार्ड|सुरक्षित खाते",
        "Check any unusual request to move money or send voucher details independently.",
        "पैसे या वाउचर की असामान्य माँग की अलग से पुष्टि करें।",
        "Paise ya voucher ki unusual demand alag se verify karein.",
    ),
    "credential": (
        r"\b(?:verification code|passcode|otp|sms digits|sms code|pin|cvv|login code|one[ -]time code)\b|सत्यापन कोड|ओटीपी|पासकोड",
        "Do not disclose a verification code to another person.",
        "सत्यापन कोड किसी और को न बताएँ।",
        "Verification code kisi aur ko na dein.",
    ),
    "install": (
        r"\b(?:unknown sources|remote control|screen sharing|apk file)\b|अनजान स्रोत",
        "Check the origin of any software before installing it.",
        "इंस्टॉल करने से पहले ऐप का स्रोत जाँचें।",
        "Install karne se pehle app ka source check karein.",
    ),
    "job": (
        r"\b(?:task wallet|joining fee|recruiter|internship|training fee)\b|इंटर्नशिप|प्रशिक्षण शुल्क",
        "Check recruitment terms directly with the employer.",
        "भर्ती की शर्तें कंपनी से जाँचें।",
        "Company se hiring terms verify karein.",
    ),
}
COPY = TITLES | {k: s.title for k, s in SCENARIOS.items()}


class Judgment(Decision):
    evidence: str


class Usage(BaseModel):
    input_tokens: int
    output_tokens: int
    cached_tokens: int
    seconds: float


def enabled():
    return (
        os.getenv("ENABLE_OPENAI") == "true"
        and os.getenv("ENABLE_HYBRID") == "true"
        and bool(os.getenv("OPENAI_API_KEY"))
    )


# Only offer a speculative credential cue when there is a nearby request.
# Local findings remain authoritative and bypass this candidate filter.
_REQUEST = re.compile(
    r"\b(?:forward|share|send|tell|give|disclose|provide|enter|read out|needs?|"
    r"bhejo|bhej|batao|bata|bol|dena|chahiye)\b|बताओ|बताएँ|भेजो|भेजें|सुनाओ|चाहिए",
    re.IGNORECASE,
)
_CAUTION = re.compile(
    r"\b(?:never|not|don't|don’t|mat|nahi|avoid)\b|(?:^|\s)(?:मत|नहीं|न)(?:\s|$)",
    re.IGNORECASE,
)


def credential_requested(text, match):
    before = re.split(r"[.!?।\n]", text[max(0, match.start() - 64) : match.start()])[-1]
    after = re.split(r"[.!?।\n]", text[match.end() : match.end() + 64])[0]
    context = before + " " + after
    return bool(_REQUEST.search(context) and not _CAUTION.search(context))


def candidates(text, result):
    spans = [*result.redactions, *[(f.start, f.end) for f in result.findings]]
    items = []
    for key, (pattern, *_) in CUES.items():
        for m in re.finditer(pattern, text, re.IGNORECASE):
            if key == "credential" and not credential_requested(text, m):
                continue
            if not any(a < m.end() and b > m.start() for a, b in spans):
                items.append(
                    Finding(id=key, start=m.start(), end=m.end(), explanation="")
                )
                spans.append(m.span())
                break
    return items


async def request(tokens):
    start = monotonic()
    async with AsyncOpenAI(
        base_url="https://api.openai.com/v1", timeout=8, max_retries=0
    ) as client:
        response = await client.responses.parse(
            model=DEFAULT_MODEL,
            temperature=0,
            max_output_tokens=128,
            store=False,
            instructions=PROMPT
            + " One filtered message at position 0. Bracketed tags are candidate cues, not proof. _ and [hidden] stand for withheld words, | is a sentence break. Return evidence as one exact tag name without brackets. Choose none if no evidence. Never invent missing words.",
            input=json.dumps(
                [{"position": 0, "message": " ".join(tokens)}], ensure_ascii=False
            ),
            text_format=Judgment,
        )
        u = response.usage
        usage = (
            Usage(
                input_tokens=u.input_tokens,
                output_tokens=u.output_tokens,
                cached_tokens=u.input_tokens_details.cached_tokens
                if u.input_tokens_details
                else 0,
                seconds=round(monotonic() - start, 3),
            )
            if u
            else None
        )
        return response.output_parsed, usage


def apply(
    result: Result,
    decision: Judgment,
    extra: list[Finding],
    language: str,
    tokens: list[str],
):
    result.ai_status = "uncertain"
    if decision.position != 0 or decision.risk == "inconclusive":
        return
    # A negative model prediction cannot reassure an uncertain user or suppress a local alert.
    if decision.risk == "low_risk" and result.risk != "low_risk":
        return
    if decision.risk in {"suspicious", "high_risk"}:
        if (
            decision.evidence not in {f.id for f in [*result.findings, *extra]}
            or "[" + decision.evidence + "]" not in tokens
        ):
            return
        if (
            set(tokens)
            & {
                "never",
                "not",
                "don't",
                "avoid",
                "mat",
                "नहीं",
                "मत",
                "न",
                "nahi",
                "no",
                "beware",
                "warning",
            }
            and result.risk != "high_risk"
        ):
            return
    if (
        decision.risk == "high_risk"
        and result.risk != "high_risk"
        and decision.evidence in {"pressure", "secrecy", "threat", "returns"}
    ):
        return
    final = hybrid({"risk": result.risk}, decision.model_dump())
    i = ["en", "hi", "hinglish"].index(language)
    if result.risk != "high_risk" and decision.risk != "low_risk":
        if not result.findings and decision.evidence not in CUES:
            return
        for item in extra:
            if item.id == decision.evidence and not any(
                f.id == item.id for f in result.findings
            ):
                item.explanation = CUES[item.id][1 + i]
                result.findings.append(item)
                break
        # An isolated model-only cue can justify caution, not a high-confidence alarm.
        result.risk = (
            "suspicious"
            if result.risk in {"low_risk", "inconclusive"}
            else final["risk"]
        )
        result.summary = SUM[result.risk][i]
        if (
            decision.category == decision.evidence
            and result.category == TITLES["other"][i]
        ):
            result.category = COPY[decision.category][i]
    result.ai_status = "applied"
    result.classified = True
    result.mode = "hybrid"


async def classify(result, text, language, client: str):
    result.ai_status = "unavailable"
    if not enabled():
        return
    extra = candidates(text, result)
    tokens = project(
        text, result.model_copy(update={"findings": [*result.findings, *extra]})
    )
    if (
        not (extra or result.findings)
        or len(tokens) > 320
        or len(" ".join(tokens).encode()) > 1800
    ):
        result.ai_status = "insufficient"
        return
    if not await asyncio.to_thread(reserve, client):
        result.ai_status = "limited"
        return
    try:
        async with asyncio.timeout(10):
            choice, _ = await request(tokens)
    except (OpenAIError, TimeoutError, ValueError):
        return
    if choice:
        apply(result, choice, extra, language, tokens)


def translate(other: Result, result: Result, language: str):
    i = ["en", "hi", "hinglish"].index(language)
    other.classified = True
    other.risk = result.risk
    other.summary = SUM[result.risk][i]
    for f in result.findings:
        if not any(x.id == f.id for x in other.findings):
            other.findings.append(
                f.model_copy(update={"explanation": CUES[f.id][1 + i]})
            )
    for values in COPY.values():
        if result.category in values:
            other.category = values[i]
            break
