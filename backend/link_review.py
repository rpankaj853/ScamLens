"""Inspect characters only. Never resolve, fetch, expand or echo a destination."""

import re
from ipaddress import ip_address
from urllib.parse import urlsplit

from pydantic import BaseModel

import reputation

URL_PATTERN = (
    r"""(?:https?://|(?<![\w@.+-])www\.)[^\s<>"'।]+"""
    r"|(?<![\w@.+-])(?:[a-z0-9][a-z0-9-]{0,62}\.){1,32}"
    r"(?:com|in|org|net|co|info|xyz|online|app|bank|io|me|ly|biz|top|site|dev|shop|click|link|cc|tech|invalid|test)"
    r"""(?![\w@-]|\.[a-z0-9])(?::\d+)?(?:[/?#][^\s<>"'।]*)?"""
)


class Indicator(BaseModel):
    code: str
    detail: str


class LinkReview(BaseModel):
    start: int
    end: int
    indicators: list[Indicator]
    reputation_check: str = "disabled"


COPY = {
    "http": (
        "The address starts with HTTP. Avoid sending private information.",
        "पता HTTP से शुरू है। निजी जानकारी न दें।",
        "Address HTTP se shuru hai. Private details na dein.",
    ),
    "userinfo": (
        "Text before @ can make the destination look like another site.",
        "@ से पहले का नाम दूसरी साइट का भ्रम दे सकता है।",
        "@ se pehle ka naam kisi aur site ka bhram de sakta hai.",
    ),
    "numeric": (
        "The address uses an IP number instead of a recognizable name.",
        "इस पते में नाम की जगह संख्यात्मक IP पता है।",
        "Is address mein naam ki jagah IP number hai.",
    ),
    "international": (
        "International characters or encoded labels may look similar to other names. They can also be legitimate.",
        "अलग लिपि के अक्षर दूसरे नाम जैसे दिख सकते हैं। यह अपने आप में धोखाधड़ी का प्रमाण नहीं है।",
        "Alag scripts ke letters milte-julte dikh sakte hain. Yeh fraud ka proof nahi hai.",
    ),
    "brand": (
        "A familiar brand appears within a longer address. That does not establish ownership.",
        "लंबे पते में परिचित नाम है। इससे मालिक की पुष्टि नहीं होती।",
        "Lambe address mein brand ka naam hai. Ownership confirm nahi hai.",
    ),
    "layers": (
        "Several levels of names make this address harder to read.",
        "पते के कई हिस्सों से असली नाम पहचानना मुश्किल है।",
        "Address mein kai levels hain. Sahi naam pehchanna mushkil hai.",
    ),
    "malformed": (
        "The destination could not be read reliably.",
        "लिंक का पता ठीक से समझ नहीं आया।",
        "Link ka address clear nahi hai.",
    ),
}
BRAND = re.compile(
    r"(?:^|-)(?:paytm|phonepe|sbi|hdfcbank|icicibank|axisbank|amazon|flipkart|uidai)(?:-|$)"
)


def flags(value: str) -> list[str]:
    url = value.rstrip(".,;!?)}")
    codes = []
    if url.lower().startswith("http://"):
        codes.append("http")
    try:
        parsed = urlsplit(
            url if re.match(r"https?://", url, re.IGNORECASE) else "//" + url
        )
        host = (parsed.hostname or "").rstrip(".")
        if parsed.username is not None:
            codes.append("userinfo")
        if (
            not host
            or parsed.port == 0
            or any(c in parsed.netloc for c in "\\%")
            or len(host) > 253
        ):
            return [*codes, "malformed"]
    except ValueError:
        return [*codes, "malformed"]
    try:
        ip_address(host)
    except ValueError:
        labels = host.split(".")
        if any(not label or len(label) > 63 for label in labels):
            codes.append("malformed")
        if not host.isascii() or any(label.startswith("xn--") for label in labels):
            codes.append("international")
        if len(labels) >= 5:
            codes.append("layers")
        # Conservative indicator, not a registrable-domain or ownership check.
        if any(
            BRAND.search(label)
            and (
                "-" in label
                or len(labels) - n > 3
                or (
                    len(labels) - n == 3
                    and labels[-2] not in {"co", "gov", "org", "net"}
                )
            )
            for n, label in enumerate(labels)
        ):
            codes.append("brand")
    else:
        codes.append("numeric")
    return codes


def review(text: str, i: int) -> tuple[int, list[LinkReview]]:
    reports = []
    count = 0
    for match in re.finditer(URL_PATTERN, text, re.IGNORECASE):
        count += 1
        if count <= 10:
            reports.append(
                LinkReview(
                    reputation_check=(
                        "available" if reputation.eligible(match[0]) else "unsupported"
                    )
                    if reputation.enabled()
                    else "disabled",
                    start=match.start(),
                    end=match.end(),
                    indicators=[
                        Indicator(code=code, detail=COPY[code][i])
                        for code in flags(match[0])
                    ],
                )
            )
    return count, reports
