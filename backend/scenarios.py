"""A neutral topic only becomes evidence alongside a matching action."""

import re
from typing import NamedTuple

Copy = tuple[str, str, str]


class Scenario(NamedTuple):
    pattern: str
    triggers: set[str]
    title: Copy
    tactic: Copy
    explanation: Copy
    action: Copy


SCENARIOS = {
    "job": Scenario(
        r"\b(?:job|recruitment|interview|naukri)\b|नौकरी|भर्ती",
        {"payment"},
        ("Recruitment fee", "भर्ती शुल्क", "Job fee"),
        ("Upfront fee", "पहले शुल्क की माँग", "Advance fee"),
        (
            "A job offer is paired with a payment demand. The offer may be bait for an upfront fee.",
            "नौकरी के साथ पैसे माँगे गए हैं। नौकरी का लालच देकर फ़ीस ली जा सकती है।",
            "Job offer ke saath payment maangi hai. Offer advance fee lene ka bahaana ho sakta hai.",
        ),
        (
            "Check the opening on the employer’s own careers page before responding.",
            "कंपनी की अपनी वेबसाइट पर नौकरी की पुष्टि करें।",
            "Company ke careers page par job verify karein.",
        ),
    ),
    "parcel": Scenario(
        r"\b(?:parcel|courier|delivery|shipment)\b|पार्सल|डिलीवरी",
        {"payment", "link"},
        ("Delivery request", "डिलीवरी का अनुरोध", "Delivery request"),
        ("Delivery pretext", "डिलीवरी का बहाना", "Delivery ka bahaana"),
        (
            "The delivery claim gives you a reason to pay or follow a link before checking your order.",
            "डिलीवरी के बहाने पैसे या लिंक खोलने की माँग हो सकती है।",
            "Delivery ke bahaane payment ya link kholne ko kaha ja sakta hai.",
        ),
        (
            "Check the order directly in the shopping or courier app.",
            "खरीदारी या कूरियर ऐप में ऑर्डर खुद जाँचें।",
            "Shopping ya courier app mein order khud check karein.",
        ),
    ),
    "power": Scenario(
        r"\b(?:electricity|power bill|bijli)\b|बिजली",
        {"threat"},
        (
            "Electricity disconnection",
            "बिजली काटने की धमकी",
            "Bijli disconnect karne ki dhamki",
        ),
        ("Fear of service loss", "सेवा बंद होने का डर", "Service rukne ka darr"),
        (
            "A threat to cut power can rush you into acting before you check the bill.",
            "बिजली काटने की धमकी से जल्दबाज़ी हो सकती है।",
            "Bijli kaatne ki dhamki se jaldi karne ka pressure ban sakta hai.",
        ),
        (
            "Verify the balance using the contact details printed on a previous bill.",
            "पुराने बिल पर दिए नंबर से बकाया जाँचें।",
            "Purane bill ke number se balance verify karein.",
        ),
    ),
}


def matches(text: str, keys: set[str]):
    for key, item in SCENARIOS.items():
        if keys & item.triggers and (
            match := re.search(item.pattern, text, re.IGNORECASE)
        ):
            yield key, item, match
