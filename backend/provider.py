import os
from collections import deque
from time import monotonic
from typing import Literal

from openai import AsyncOpenAI, OpenAIError
from pydantic import BaseModel

from engine import Result


class Priority(BaseModel):
    leading_signal: Literal[
        "credential",
        "pressure",
        "payment",
        "threat",
        "link",
        "kyc",
        "arrest",
        "qr",
        "install",
        "returns",
    ]

    supporting_signal: Literal[
        "credential",
        "pressure",
        "payment",
        "threat",
        "link",
        "kyc",
        "arrest",
        "qr",
        "install",
        "returns",
    ]


DEFAULT_MODEL = "gpt-4.1-mini"
attempts: deque[float] = deque()


def reserve() -> bool:
    # One process, shared budget across all sessions. No request identifiers retained.
    now = monotonic()
    while attempts and now - attempts[0] >= 60:
        attempts.popleft()
    if len(attempts) >= 6:
        return False
    attempts.append(now)
    return True


def context(pair: set[str], lang: str) -> str | None:
    i = ["en", "hi", "hinglish"].index(lang)
    if "credential" in pair and pair & {"pressure", "threat", "arrest"}:
        return (
            "Pressure can make a request for a secret code seem urgent. Keep the code private.",
            "दबाव में गुप्त कोड देने की जल्दबाज़ी हो सकती है। कोड अपने पास रखें।",
            "Pressure mein code dene ki jaldi ho sakti hai. Code private rakhein.",
        )[i]
    if pair & {"payment", "qr"} and pair & {"pressure", "threat", "arrest", "returns"}:
        return (
            "The message gives you a reason to rush a payment. Check the request separately before paying.",
            "संदेश आपको जल्दी भुगतान करने के लिए उकसाता है। पहले अलग से पुष्टि करें।",
            "Message payment ki jaldi karwa raha hai. Pehle alag se verify karein.",
        )[i]
    if "link" in pair and pair & {"kyc", "pressure", "threat", "credential"}:
        return (
            "The message steers you toward an unverified link. Open the official app independently.",
            "संदेश अनजान लिंक की ओर ले जाता है। आधिकारिक ऐप खुद खोलें।",
            "Message unverified link ki taraf le ja raha hai. Official app khud kholein.",
        )[i]
    return None


async def interpret(signals: list[str]) -> Priority | None:
    async with AsyncOpenAI(
        base_url="https://api.openai.com/v1", timeout=10, max_retries=0
    ) as client:
        response = await client.responses.parse(
            model=os.getenv("OPENAI_MODEL") or DEFAULT_MODEL,
            store=False,
            max_output_tokens=96,
            instructions="Choose the two distinct supplied warning categories that together best explain the risk. Lead with the concrete risky action. Use only the provided identifiers.",
            input=", ".join(signals),
            text_format=Priority,
        )
        return response.output_parsed


async def prioritize(result: Result, language: str):
    if os.getenv("ENABLE_OPENAI") != "true":
        return
    signals = [h.id for h in result.findings]
    if len(signals) < 2:
        result.ai_status = "insufficient"
        return
    result.ai_status = "unavailable"
    if not os.getenv("OPENAI_API_KEY"):
        return
    if not reserve():
        result.ai_status = "limited"
        return
    try:
        choice = await interpret(signals)
    except (OpenAIError, TimeoutError, ValueError):
        return
    if not choice:
        return
    pair = {choice.leading_signal, choice.supporting_signal}
    if len(pair) != 2 or not pair.issubset(signals):
        return
    order = [choice.leading_signal, choice.supporting_signal]
    result.findings.sort(key=lambda h: order.index(h.id) if h.id in pair else 2)
    result.context = context(pair, language)
    result.mode = "hybrid"
    result.ai_status = "applied"
