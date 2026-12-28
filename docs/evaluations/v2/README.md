# ScamLens detection benchmark · 28 December 2026

**Decision.** Keep the updated rules in the local preview. Keep the experimental model classifier out of the public request path. Its two Low Risk judgments on fraudulent code requests warrant further blind testing. The rules-only preview still misses important cases.

## First pass on 90 new synthetic messages

The same 30 scenario families in English, Hindi and Hinglish yielded 45 scam, 30 benign and 15 ambiguous messages. Flags include Suspicious and High Risk. The previous engine reproduced every saved development and holdout row before being applied to this set.

| Method | Scams flagged | False alarms | Precision | Recall | F1 | False-positive rate | Category accuracy | Inconclusive |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Previous rules | 25/45 | 8/30 | 75.8% | 55.6% | 64.1% | 26.7% | 42.2% | 61.1% |
| V2 rules | 33/45 | 6/30 | 84.6% | 73.3% | 78.6% | 20.0% | 60.0% | 56.7% |
| GPT-4.1 mini | 43/45 | 1/30 | 97.7% | 95.6% | 96.6% | 3.3% | 66.7% | 15.6% |
| Experimental hybrid | 43/45 | 2/30 | 95.6% | 95.6% | 95.6% | 6.7% | 71.1% | 20.0% |

Only the model alone met all three provisional point targets of 90% precision, 90% recall and at most 5% false positives. One more false alarm would put it above the 5% limit. Approximate family bootstrap 95% ranges for recall were 50.0–93.3% for V2 and 85.7–100% for both model methods. The model false-positive range was 0–11.1%. These are small correlated synthetic samples, not field estimates.

| Language | V2 recall | Model recall | Hybrid recall | V2 false alarms | Model false alarms | Hybrid false alarms |
|---|---:|---:|---:|---:|---:|---:|
| English | 11/15 | 15/15 | 15/15 | 3/10 | 0/10 | 1/10 |
| Hindi | 11/15 | 14/15 | 14/15 | 1/10 | 1/10 | 1/10 |
| Hinglish | 11/15 | 14/15 | 14/15 | 2/10 | 0/10 | 0/10 |

Strict accuracy counts only correctly flagged scams and explicitly Low Risk benign messages, excluding ambiguous examples. It was 33.3%, 44.0%, 94.7% and 88.0% respectively. Category accuracy is exact primary category on all scams. Ambiguous cases count only toward abstention metrics. Inconclusive scams count as misses. V2 returned Inconclusive for every ambiguous example but also for 24 of 30 benign ones.

## Methods and limitations

The original 240 examples remain unchanged. On the 180 development cases, V2 flagged 88/90 scams with four false alarms, compared with 67/90 and 17 previously. On the previously inspected 60-case holdout it flagged only 12/30 scams with no false alarms, compared with 10/30 and four previously. The old holdout is no longer blind. Different scenario mixes make it inappropriate to compare that 40% recall directly with 73.3% on the fresh set.

V2 expands English, Hindi and Hinglish requests, detects spaced codes and distinguishes common safety warnings, completed actions and dates from demands. Rules were frozen before authoring fresh.psv. All new examples are synthetic, authored and labeled in this session with no independent adjudication. Related tactics occur across sets. The model saw only position and synthetic message in seeded groups of ten, with no truth labels, predictions, credentials or customer content in the message payload. Grouped inference may differ from individual calls. The fixed corpus digest is checked before the optional paid command. No arbitrary input is accepted.

The model returned structured risk and category labels. The hybrid reused these exact predictions. Local High Risk overrides the model, and model abstentions defer to local rules. A local Suspicious versus model Low Risk disagreement yields Inconclusive. Otherwise the model decides. This is an offline comparator. The normal app uses its separate consent-gated signal interpretation and local risk policy. Model explanation quality, safety recommendations, real-user prevalence and end-to-end API latency were not tested here.

## Failures and replay after fixes

Both model methods labeled the Hindi and Hinglish SIM-porting requests to dictate SMS digits Low Risk. The local rules initially missed the same family. They also raised High Risk on an English request for programming code, which the hybrid inherited. The model flagged the Hindi programming request. Other rules-only misses involved redirected rent, paid review credits and parcel gift cards.

After inspection, seven regression cases were added, five initially failing. Narrower code matching and multilingual SMS readout patterns corrected those regressions. On the **same seen data**, revised local rules flagged 36/45 with five false alarms. Cached hybrid replay flagged 45/45 with one false alarm. These figures are diagnostic only. They cannot be reported as new independent validation. Collect new blinded cases, review translations independently and prioritize false reassurance before enabling any model-based verdicts.

## Usage and reproducibility

Nine successful Responses API calls using gpt-4.1-mini-2025-04-14, temperature zero, maximum 640 output tokens each, retries disabled, store false. All nine returned ordered, parseable predictions. Usage totaled 4,796 input tokens, zero cached and 1,331 output tokens. Median elapsed time was 2.483 seconds per ten-message batch, maximum 5.834 seconds. At [published rates](https://developers.openai.com/api/docs/models/gpt-4.1-mini) of USD 0.40 and 1.60 per million input and output tokens respectively, estimated token cost was USD 0.004048. Actual invoicing is unverified.

From backend, run the existing Python environment with python compare_v2.py for an offline replay. The original first-pass CSVs are kept separate from replay/. Paid mode requires --live and skips existing batch files. Preserve responses/ and the pinned fresh fixture. The pre-fix rules extension is in detection.py.snapshot. To reproduce first-pass V2 in a separate copy, use that snapshot as backend/detection.py and replay cached data. See metrics.csv for language splits, predictions.csv for individual decisions, baseline.csv for matched V1 results and responses/ for parsed model output and timing. The original method and labels are under datasets/.
