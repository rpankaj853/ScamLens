# Test · first benchmark
28 December 2026 · Local rules only · Status **below targets**

The current rules flag 10 of 30 synthetic holdout scams. All 20 missed scams received Inconclusive, none received Low Risk. Four of 21 benign cases triggered warnings, one at High Risk. The other 17 benign messages were Inconclusive. Of nine ambiguous cases, six were Inconclusive and three Suspicious.

| Metric | Target | Development | Holdout |
|---|---:|---:|---:|
| Precision | ≥90% | 79.8% | 71.4% |
| Recall | ≥90% | 74.4% | 33.3% |
| False-positive rate | ≤5% | 27.0% | 19.0% |
| F1 | — | 77.0% | 45.5% |
| Category accuracy | — | 62.2% | 30.0% |
| Inconclusive | — | 50.0% | 71.7% |
| Strict accuracy | — | 45.1% | 19.6% |

The two splits differ in difficulty. Each holdout language has just ten scams and seven benign cases. Hindi precision of 100% comes from only four correct flags on labeled messages. No language ranking is justified.

## Failure review
1. **False alarm on prevention advice.** The English alert_pin example warns that bank staff will never ask someone to enter a PIN. The credential rule matched the embedded instruction despite the warning. The short negation pattern does not cover intervening words.
2. **Ordinary time references.** The school closure notice and two urgent-care notices triggered the pressure rule without a demand. A time word alone is weak evidence.
3. **Indirect requests.** Voice-code requests, transfers described as moving savings and file installation instructions without the literal APK wording were frequently missed. Development cases also show missing spaced OTP and task-wallet patterns.
4. **Uncertainty.** The checker rarely assigns Low Risk. Keep uncertainty visible and avoid treating unflagged text as safe.

## Next checks
Use development examples to test broader negation scope, distinguish requests from notices and improve multilingual action recognition. Independently label fresh families before retesting. Preserve this baseline. Do not claim fraud prevention effectiveness on real traffic.

[Method](../../datasets/README.md) · [Development results](../evaluations/dev.md) · [Holdout results](../evaluations/holdout.md)

The optional AI path currently ranks evidence and selects explanations without changing the risk decision. This run does not test model quality. A separate AI-only comparator does not exist. Live comparisons require approved budget and an independent explanation rubric. End-to-end latency, provider costs, independent human safety review and real-world performance remain unmeasured.

## Follow-up
See [V2 benchmark](../evaluations/v2/README.md) for the frozen fresh-set comparison, cost estimate and post-inspection replay. Original baseline files remain intact.

## Hybrid integration trial
See [results and limitations](../evaluations/integration.md). Offline checks passed with 113 backend tests and 21 browser tests. Live use remains disabled pending independent validation.

## Offline readiness
[Fresh multilingual results](../evaluations/readiness.md) show 10 of 18 scams flagged. Hold deployment.

## Multilingual rule update
[First pass and replay](../evaluations/followup/followup.md). Deployment remains on hold.

## Live hybrid comparison
[Paired results](../evaluations/followup/comparison.md). Keep local analysis as default.

## Cashback and credential checks
[Offline replay and limitations](../evaluations/cashback/results.md).

## Persistent budget verification
[Release decision and privacy findings](../security/DEPLOYMENT.md). Keep external processing off.

## Safe Browsing
Optional opt-in v5 lookup. Offline checks passed with mocked responses. Live integration unverified without a Google key.

Live follow-up verified one public homepage via browser after explicitly requesting JSON. No threat match returned. Positive matches remain mock-tested.

## Six live website reputation checks
Playwright submitted six HTTPS URLs through the local checker. Local results were all Inconclusive. After explicit reputation checks, the www.youtube.com, www.google.com and www.wikipedia.org homepages showed No known threat found. The phishing, malware and unwanted software test fixtures under testsafebrowsing.appspot.com/s/ showed Possible threat. Six reputation requests, zero external browser navigations. This verifies UI behavior on these examples only.
