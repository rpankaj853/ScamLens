# ScamLens local and hybrid comparison

The same 36 synthetic messages went through FastAPI twice. Each local verdict matched the archived replay. Hybrid processing required explicit consent and sent only filtered cues. A provider call was skipped when the app had insufficient evidence. Suspicious and High Risk count as flags.

| Scams flagged | Local | Hybrid |
|---|---:|---:|
| English | 5/6 | 5/6 |
| Hindi | 6/6 | 6/6 |
| Hinglish | 4/6 | 5/6 |
| Total | 15/18 | 16/18 |
| Benign flags | 0/12 | 1/12 |

Of 36 messages, 18 reached gpt-4.1-mini. Recorded usage was 5,735 input tokens and 378 output tokens. Median provider time was 1.17 seconds per call.

| Hybrid status | Cases |
|---|---:|
| applied | 10 |
| insufficient | 18 |
| uncertain | 8 |

These are 12 related groups of three translations. This set was previously used to correct a QR false alarm. The comparison measures incremental benefit on known synthetic examples. It does not estimate independent real-world accuracy or standalone model quality.

## Recommendation

Keep local analysis as the default. Hybrid recall rose from 83.3% to 88.9% by flagging one Hinglish verification-code request. It also raised a routine English login-code notice to Suspicious and an already flagged English auction demand to High Risk. All six ambiguous messages remained inconclusive.

The missed English and Hinglish cashback prompts never reached OpenAI. Improve QR cue selection and distinguish code expiry notices from requests to share codes before testing on new examples.
