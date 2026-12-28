"""Only offsets cross the API boundary. All indexing is by Unicode code point."""

import re

from link_review import URL_PATTERN

PATTERNS = (
    URL_PATTERN,
    r"(?<!\w)(?:cvv|सीवीवी)\s*(?:(?:is|है|[:=-])\s*)?(?P<value>\d(?:[ -]?\d){2,3})(?!\d)",
    r"[\w.+-]+@[\w.-]+",
    r"\b[a-z]{5}\d{4}[a-z]\b",
    r"\+?\d(?:[ .()-]?\d){3,}",
    r"(?:password|passcode|otp|pin|cvv|पासवर्ड|ओटीपी|पिन)\s*(?:is\s+|[:=]\s*)(?P<value>[^\s,;]+)",
)


def redactions(text: str) -> list[tuple[int, int]]:
    ranges = []
    for pattern in PATTERNS:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            ranges.append(match.span("value" if match.lastgroup else 0))
    merged = []
    for start, end in sorted(ranges):
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], end))
        else:
            merged.append((start, end))
    return merged
