# ScamLens offline release check

**Hold deployment.** Local analysis flagged 10 of 18 synthetic scams (55.6%). The eight misses were inconclusive. None received Low Risk. All 12 benign and six ambiguous messages were inconclusive. No benign message was flagged, but none was positively identified as low risk either.

| Language | Scams flagged | Missed |
|---|---:|---:|
| English | 4/6 | 2 |
| Hindi | 4/6 | 2 |
| Hinglish | 2/6 | 4 |

All three lost-pet advance demands went undetected. Other misses were a raffle fee in English, QR refunds in Hindi and Hinglish, and donation redirection and verification code requests in Hinglish. Prioritize these cases with matched benign examples. Retain this snapshot and measure future changes on different scenarios.

## Scope and checks

Twelve new synthetic families with three related variants each were labeled and pinned before scoring. One author created the examples with knowledge of the project. Independent human adjudication and real-world accuracy remain outstanding. Suspicious and High Risk count as flags. Abstentions remain in the recall denominator. The test used FastAPI locally with provider access disabled. It does not evaluate the updated live hybrid classifier.

All 36 responses had no-store caching, consistent risk across localized results and in-bounds finding offsets. Backend tests (113), browser tests (21), lint and production build passed. The backend .env is ignored and untracked. A pattern check found no OpenAI-style key in the built frontend. These checks do not constitute a full security audit.

Before enabling paid public traffic, implement durable shared usage limits across restarts and workers and review data handling. Obtain independent labels and evaluate the hybrid path separately before release.

Run from backend with the project Python environment using `python readiness.py`. Compare stdout with the archived readiness.csv.
