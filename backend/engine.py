import re
from typing import Literal
from uuid import uuid4

from pydantic import BaseModel, ConfigDict, Field

from privacy import redactions


class Submission(BaseModel):
    model_config = ConfigDict(extra="forbid")
    text: str = Field(min_length=1, max_length=5000)
    explanation_language: Literal["en", "hi", "hinglish"] = "en"


class Finding(BaseModel):
    id: str
    start: int
    end: int
    explanation: str


class Result(BaseModel):
    analysis_id: str
    risk: Literal["high_risk", "suspicious", "low_risk", "inconclusive"]
    findings: list[Finding]
    redactions: list[tuple[int, int]]
    summary: str
    actions: list[str]
    avoid: list[str]
    category: str
    mode: Literal["rules_only", "hybrid"] = "rules_only"
    ai_status: Literal["off", "insufficient", "unavailable", "limited", "applied"] = (
        "off"
    )
    context: str | None = None
    url_reputation: Literal["not_checked"] = "not_checked"


RULES = {
    "arrest": (
        r"\bdigital arrest\b|डिजिटल अरेस्ट|डिजिटल गिरफ्तारी",
        "An arrest claim can be used to frighten you into complying.",
        "गिरफ़्तारी का डर दिखाकर दबाव बनाया जा सकता है।",
        "Arrest ka darr dikha kar pressure banaya ja sakta hai.",
    ),
    "install": (
        r"\b(?:install|download) (?:this |the |an )?(?:apk|remote access app|screen sharing app)\b|apk (?:install karo|इंस्टॉल करें)",
        "An unfamiliar app may expose data on your device.",
        "अनजान ऐप से निजी जानकारी लीक हो सकती है।",
        "Unknown app se private data leak ho sakta hai.",
    ),
    "qr": (
        r"\bscan (?:this |the |a )?qr(?: code)? to (?:receive|collect|get)\b|qr scan karo paise lene ke liye|पैसे पाने के लिए क्यूआर स्कैन करें",
        "A payment request may be disguised as incoming money.",
        "पैसे मिलने का बहाना बनाकर भुगतान कराया जा सकता है।",
        "Paise milne ke bahaane payment karayi ja sakti hai.",
    ),
    "returns": (
        r"\b(?:guaranteed (?:returns|profit)|double your money)\b|गारंटीड रिटर्न|पैसे दोगुने",
        "A promised profit can hide the risk of losing money.",
        "मुनाफ़े का वादा नुकसान का जोखिम छिपा सकता है।",
        "Profit ka vaada loss ka risk chhupa sakta hai.",
    ),
    "credential": (
        r"\b(?:share|send|tell|provide|enter)\s+(?:(?:your|the|me|us|bank|upi)\s+){0,3}(?:otp|pin|password|cvv)\b|(?:otp|pin|password|ओटीपी|पिन)\s+(?:share karo|batao|bhejo|भेजें|बताएं|साझा करें)",
        "A request for a secret code can expose your account.",
        "गुप्त कोड माँगने से आपका खाता खतरे में पड़ सकता है।",
        "Secret code maangne se account ko khatra ho sakta hai.",
    ),
    "pressure": (
        r"\b(?:immediately|urgent|today|within \d+ (?:minutes?|hours?)|abhi|turant)\b|तुरंत|अभी|आज ही",
        "A short deadline pressures you to act without checking.",
        "जल्दबाज़ी में आप जाँच करना भूल सकते हैं।",
        "Jaldi mein aap verify karna bhool sakte hain.",
    ),
    "threat": (
        r"\b(?:blocked|suspended|disconnected|arrested|band ho jayega)\b|बंद हो जाएगा|गिरफ्तार",
        "A threat of loss or punishment can cause panic.",
        "नुकसान या सज़ा की धमकी डर पैदा कर सकती है।",
        "Nuksaan ki dhamki se ghabrahat ho sakti hai.",
    ),
    "payment": (
        r"\b(?:pay|transfer|deposit|send)\s+(?:a |the )?(?:₹|rs\.?|inr|money|fee|registration fee|refundable fee|processing fee)|पैसे भेजें|paise bhejo",
        "Verify this payment demand independently.",
        "भुगतान की माँग की अलग से पुष्टि करें।",
        "Payment ki demand alag se verify karein.",
    ),
    "link": (
        r"(?:https?://|www\.)[^\s<>]+",
        "This link has not been verified.",
        "इस लिंक की जाँच नहीं हुई है।",
        "Yeh link verify nahi hua hai.",
    ),
    "kyc": (
        r"update (?:your )?kyc|kyc (?:update|expired|expires|अपडेट)",
        "An identity update request needs verification.",
        "पहचान अपडेट की माँग की पुष्टि करें।",
        "KYC request verify karein.",
    ),
}
NEG = r"\b(?:no|never|do not|don't|don’t|not to|must not|avoid)\s+(?:ever\s+)?$"
TITLES = {
    "arrest": (
        "Digital arrest claim",
        "डिजिटल अरेस्ट का दावा",
        "Digital arrest ka daava",
    ),
    "qr": ("QR payment request", "क्यूआर भुगतान", "QR payment"),
    "install": ("App installation", "ऐप इंस्टॉलेशन", "App installation"),
    "returns": ("Investment promise", "निवेश का वादा", "Investment promise"),
    "credential": ("Account access", "खाते की सुरक्षा", "Account security"),
    "kyc": ("KYC update", "केवाईसी अपडेट", "KYC update"),
    "payment": ("Payment request", "भुगतान की माँग", "Payment request"),
    "link": ("Unverified link", "असत्यापित लिंक", "Unverified link"),
    "other": ("Message check", "संदेश जाँच", "Message check"),
}
SUM = {
    "high_risk": (
        "Pause before acting. This request has strong warning signs.",
        "रुकें। इस अनुरोध में गंभीर खतरे के संकेत हैं।",
        "Rukiye. Is request mein khatre ke strong signals hain.",
    ),
    "suspicious": (
        "Check the request independently before acting.",
        "कुछ करने से पहले अलग से पुष्टि करें।",
        "Pehle alag se verify karein.",
    ),
    "inconclusive": (
        "There is too little context to judge this message.",
        "फैसले के लिए जानकारी कम है।",
        "Faisla lene ke liye jaankari kam hai.",
    ),
    "low_risk": (
        "This looks like a safety reminder. The sender is unverified.",
        "यह सावधानी का संदेश लगता है। भेजने वाले की पुष्टि नहीं हुई है।",
        "Yeh safety reminder lagta hai. Sender verified nahi hai.",
    ),
}


def analyze(data: Submission) -> Result:
    i = ["en", "hi", "hinglish"].index(data.explanation_language)
    text = data.text
    hits = []
    for key, rule in RULES.items():
        for m in re.finditer(rule[0], text, re.IGNORECASE):
            if key in (
                "credential",
                "payment",
                "install",
                "qr",
                "returns",
            ) and re.search(NEG, text[: m.start()], re.IGNORECASE):
                continue
            hits.append(
                Finding(id=key, start=m.start(), end=m.end(), explanation=rule[i + 1])
            )
            break
    keys = {h.id for h in hits}
    risk = "inconclusive"
    if "credential" in keys or (
        keys & {"payment", "link", "install", "qr"}
        and keys & {"threat", "pressure", "arrest"}
    ):
        risk = "high_risk"
    elif hits:
        risk = "suspicious"
    elif re.fullmatch(
        r"\s*(?:never|do not) share (?:your )?(?:otp|pin|password)[.! ]*",
        text,
        re.IGNORECASE,
    ):
        risk = "low_risk"
    title = next((k for k in TITLES if k in keys), "other")
    return Result(
        redactions=redactions(text),
        analysis_id=str(uuid4()),
        risk=risk,
        findings=sorted(hits, key=lambda h: h.start),
        category=TITLES[title][i],
        summary=SUM[risk][i],
        actions=[
            (
                "Contact the sender through a number or app you already trust.",
                "पहले से भरोसेमंद नंबर या ऐप से पुष्टि करें।",
                "Pehle se trusted number ya app se verify karein.",
            )[i]
        ],
        avoid=[
            (
                "Do not open message links, send money or share codes on request.",
                "संदेश के लिंक न खोलें, पैसे या कोड न भेजें।",
                "Message ke links mat kholein, paise ya codes mat bhejein.",
            )[i]
        ],
    )
