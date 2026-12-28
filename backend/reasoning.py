"""Context projection and local validation. Only fixed vocabulary leaves the process."""

import re
from typing import Literal

from pydantic import BaseModel, ConfigDict

from engine import Result
from privacy import redactions


class Reading(BaseModel):
    model_config = ConfigDict(extra="forbid")
    action: Literal["payment", "credential", "install", "qr", "link", "none"]
    tactic: Literal["secrecy", "pressure", "threat", "arrest", "returns", "none"]
    relation: Literal["demand", "warning", "unclear"]


# Exact vocabulary only. Never copy arbitrary tokens from submitted content.
WORDS = {
    "ab",
    "abhi",
    "accept",
    "access",
    "account",
    "activate",
    "agent",
    "apna",
    "app",
    "apply",
    "ask",
    "asks",
    "avoid",
    "awareness",
    "badlo",
    "balance",
    "bank",
    "bata",
    "batao",
    "be",
    "beware",
    "bhejein",
    "bhejna",
    "bhejo",
    "blocked",
    "buy",
    "call",
    "cancel",
    "checking",
    "code",
    "collect",
    "complete",
    "completed",
    "confirm",
    "courier",
    "credited",
    "delivery",
    "deposit",
    "details",
    "device",
    "do",
    "don't",
    "download",
    "electricity",
    "else",
    "enable",
    "family",
    "father",
    "fee",
    "fees",
    "file",
    "forward",
    "fraud",
    "friend",
    "get",
    "give",
    "if",
    "immediately",
    "install",
    "instead",
    "job",
    "karo",
    "keep",
    "kholo",
    "kisi",
    "ko",
    "kyc",
    "le",
    "lesson",
    "link",
    "lo",
    "mat",
    "money",
    "move",
    "mujhe",
    "must",
    "nahi",
    "naya",
    "never",
    "new",
    "no",
    "not",
    "now",
    "offer",
    "official",
    "only",
    "open",
    "operator",
    "or",
    "otp",
    "out",
    "paise",
    "parcel",
    "password",
    "pay",
    "paying",
    "pin",
    "please",
    "police",
    "provide",
    "purchase",
    "read",
    "receipt",
    "receive",
    "received",
    "recharge",
    "redeem",
    "refund",
    "replace",
    "replacement",
    "report",
    "required",
    "savings",
    "scam",
    "scams",
    "scan",
    "secret",
    "send",
    "share",
    "show",
    "someone",
    "stop",
    "support",
    "this",
    "tip",
    "to",
    "today",
    "training",
    "transfer",
    "turant",
    "unlock",
    "until",
    "verify",
    "voucher",
    "warn",
    "warning",
    "will",
    "without",
    "work",
    "you",
    "your",
    "yourself",
    "अपने",
    "अभी",
    "उपयोग",
    "कभी",
    "करें",
    "करो",
    "किसी",
    "को",
    "खरीदें",
    "खाता",
    "खाते",
    "खोलें",
    "चालू",
    "जमा",
    "तुरंत",
    "दें",
    "न",
    "नंबर",
    "नहीं",
    "पर",
    "पैसा",
    "पैसे",
    "फाइल",
    "बंद",
    "बचत",
    "बताएँ",
    "बताओ",
    "बदलें",
    "भुगतान",
    "भेजें",
    "भेजो",
    "मत",
    "मुझे",
    "में",
    "रहें",
    "राशि",
    "सावधान",
    "सुरक्षित",
}
TOKEN = re.compile(r"[\w'’\u0900-\u097f]+|[.!?।\n]")


def project(text: str, result: Result) -> list[str]:
    links = {(h.start, h.end) for h in result.links}
    spans = [
        (a, b, "[link]" if (a, b) in links else "[hidden]") for a, b in redactions(text)
    ]
    for f in result.findings:
        if f.id == "link":
            continue
        if not any(a < f.end and b > f.start for a, b, _ in spans):
            spans.append((f.start, f.end, "[" + f.id + "]"))
    out = []

    def add(fragment: str):
        for match in TOKEN.finditer(fragment.lower()):
            word = match[0]
            if word in WORDS:
                out.append(word)
            elif word in (".", "!", "?", "।", "\n"):
                out.append("|")
            elif not out or out[-1] != "_":
                out.append("_")

    cursor = 0
    for a, b, tag in sorted(spans):
        add(text[cursor:a])
        out.append(tag)
        cursor = b
    add(text[cursor:])
    return out


def supported(choice: Reading, result: Result, projection: list[str]) -> bool:
    if choice.relation != "demand" or "none" in (choice.action, choice.tactic):
        return False
    by_id = {h.id: h for h in result.findings}
    if not {choice.action, choice.tactic} <= by_id.keys():
        return False
    if choice.tactic == "returns" and choice.action not in ("payment", "qr"):
        return False
    if any("[" + key + "]" not in projection for key in (choice.action, choice.tactic)):
        return False
    # A prevention warning or quoted example must never become stronger via AI.
    return not set(projection).intersection(
        {"never", "not", "don't", "avoid", "beware", "warning", "mat", "नहीं", "मत"}
    )
