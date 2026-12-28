"""Additional patterns operate on original text to retain Unicode offsets."""

import re

EXTRA = {
    "credential": (
        r"\b(?:send|share|forward|read out|tell|provide|enter|disclose|give|reply with|needs?)\s+(?:(?:me|your|us|the|my|bank|upi|sms|login|verification|security)\s+){0,4}(?:o[\s.\-\u200c\u200b]{0,3}t[\s.\-\u200c\u200b]{0,3}p|one[ -]time (?:password|code|passcode)|passcode|cvv|pin|password|(?:sms|verification|login|security) code)\b"
        r"|\b(?:dictate|read(?: out)?|repeat|send|tell|share)\s+(?:(?:me|us|your|the|four|six|sms|text|message|received)\s+){0,5}digits\b"
        r"|(?:मैसेज|एसएमएस|संदेश) (?:के |में आए )?(?:अंक|नंबर)[^।.!?\n]{0,35}(?:सुनाएँ|बताएँ|बोलें|सुनाओ)"
        r"|\b(?:sms|message) (?:wale |ke )?(?:digit[s]?|number)[^.!?\n]{0,32}(?:bol do|bol dena|bata do|bhejo)\b"
        r"|(?:otp|password|pin|cvv|passcode|verification code)\s+(?:bata do|bhej do|chahiye|daalo|share karna|bol do|send karo)\b"
        r"|(?:कोड|पासवर्ड|पिन|ओ\s*टी\s*पी|सीवीवी|तीन अंक)\s+(?:मुझे |हमें )?(?:बताओ|बताएँ|भेजो|भेजें|चाहिए|दर्ज करें|डालें)"
    ),
    "kyc": r"\b(?:pan|aadhaar|aadhar|passport) (?:card )?(?:scan|photo|copy)\b|(?:पैन|आधार) (?:कार्ड )?(?:की )?(?:फोटो|कॉपी)",
    "payment": r"\b(?:recharge|top up) (?:your |the )?(?:task|work|earnings) wallet|(?:task|टास्क) (?:wallet|वॉलेट) (?:recharge|रिचार्ज)|(?:fee|fees|paise) (?:do|bhej do|transfer karo)\b|(?:शुल्क|फ़ीस) (?:भेजें|जमा करें)",
    "qr": r"\b(?:approve|accept) (?:the |a |this )?collect request|collect request (?:approve|accept)|कलेक्ट अनुरोध स्वीकार",
    "install": r"\b(?:install|download) (?:a |the )?screen[ -]shar(?:e|ing) app|screen share app (?:lagao|install)|स्क्रीन साझा करने वाला ऐप (?:लगाकर|लगाएँ)",
    "returns": r"\b(?:paisa|paise) double\b|(?:दोगुना|दुगुना) मुनाफा",
}


EXTRA["payment"] += (
    r"|\b(?:move|route|redirect|send|transfer)\b[^.!?।\n]{0,48}\b(?:my|a|this|the) new account\b"
    r"|(?:राशि|पैसे|भुगतान)[^.!?।\n]{0,28}नए खाते में (?:जमा|भेज|डाल)"
    r"|\b(?:payment|paise|rent|donations?|chanda)\b[^.!?।\n]{0,24}new account (?:mein|me|pe) (?:karo|bhej|daal)"
    r"|\b(?:buy|purchase) (?:a |the )?gift card\b(?=[^.!?।\n]{0,55}(?:code|number|redeem))"
    r"|गिफ्ट कार्ड खरीदें(?=[^.!?।\n]{0,45}(?:कोड|नंबर))|gift card (?:le|lo|kharido)\b(?=[^.!?।\n]{0,40}(?:code|number))"
)
EXTRA["install"] += (
    r"|\benable remote control\b(?=[^.!?।\n]{0,65}(?:bank|payment|wallet))"
    r"|अनजान स्रोत चालू करें(?=[^.!?।\n]{0,55}(?:बैंक|भुगतान))"
    r"|remote control enable karo(?=[^.!?।\n]{0,55}(?:bank|payment))"
)


EXTRA["payment"] += (
    r"|\b(?:pay|send|transfer|deposit) (?:a |an |the )?(?:(?:release|claim|clearance|unlock) fee|advance(?: payment| deposit)?(?= before| upfront| first| now| to |[.!?,]|$))\b"
    r"|(?:अग्रिम|एडवांस) (?:राशि |पैसे |भुगतान )?(?:भेजो|भेजें|जमा करो|जमा करें|दो)"
    r"|\b(?:advance|advans|token money) (?:payment |paise )?(?:bhejo|bhej do|transfer karo|pay karo|de do)\b"
)
EXTRA["credential"] += (
    r"|\b(?:verification|login|security|sms) code (?:mujhe |hume |admin ko )?(?:bhejo|bhej do|batao|forward karo|share karo)\b"
)
# Require incoming money and a scan instruction in the same phrase.
_INCOMING = r"(?:(?:refund|cashback)|(?:refund|cashback|paise|payment|paisa) (?:wapas |vapas )?(?:lene|paane|pane|milne|get karne)) (?:ke liye|ke lie)"
_SCAN = r"(?:ye |yeh |is )?qr(?: code)? (?:ko )?scan (?:karo|kijiye|kar do|kar lena)"
_REWARD = r"(?:cashback|refund)(?! (?:terms|rules|policy|details|status)\b)"
_QR_ACTION = r"scan (?:this |the |a )?(?:attached |below )?qr(?: code)?"
EXTRA["qr"] += (
    rf"|\b(?:for|to (?:claim|collect|get|receive)) (?:your )?{_REWARD},? (?:please )?{_QR_ACTION}\b"
    rf"|\b{_QR_ACTION} to (?:claim|collect|get|receive) (?:your )?{_REWARD}\b"
    rf"|\b{_REWARD} chahiye to[h]?,? {_SCAN}\b"
    rf"|\b{_INCOMING} {_SCAN}\b|\b{_SCAN} {_INCOMING}\b"
    r"|(?:पैसे|राशि|रिफंड|रिफ़ंड|कैशबैक)(?: (?:वापस )?(?:लेने|पाने|प्राप्त करने))? के लिए (?:यह |इस )?(?:क्यूआर|qr)(?: कोड)? (?:को )?स्कैन (?:करें|करो|कीजिए)"
)


def excluded(key: str, before: str, after: str) -> bool:
    left = before[-90:].casefold()
    right = after[:65].casefold()
    if key == "pressure":
        return bool(re.match(r"\s+(?:care|clinic|ward|department)\b", right))
    if key == "threat":
        return bool(
            re.search(r"(?:at (?:your|my) request|as requested|on request)", right)
        )
    if key == "arrest":
        return bool(
            re.match(r"\s+(?:awareness|scams?\b|से बचाव|fraud awareness)", right)
        )
    if key == "kyc":
        return bool(
            re.match(r"\s+(?:complete[d]?\b|successful|ho gaya|पूरा|सफल)", right)
        )
    if key == "returns" and re.match(r"\s+(?:nahi|नहीं)", right):
        return True
    if key not in {"credential", "payment", "install", "qr", "returns"}:
        return False
    if re.search(
        r"\b(?:never|do not|don't|don’t|won't|will not|avoid)\s+(?:ever\s+)?(?:ask|request|require|tell)(?:\s+(?:you|anyone|customers|to|for)){0,4}\s+$",
        left,
    ):
        return True
    return bool(
        re.search(
            r"\b(?:never|do not|don't|don’t|not to|must not|avoid|no)\s+(?:ever\s+)?$",
            left,
        )
    )
