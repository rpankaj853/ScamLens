# How a message reaches the report

```text
Text or on-device OCR → editable draft → same-origin /api/v1/analyses
                                           ↓
                                  FastAPI on Railway
                                  rules + masking spans
                                  optional AI with consent
                                           ↓
Browser ← localized results + evidence offsets
   ├─ per-link Google check via /api/v1/reputation on request
   └─ report preview → copy / download / print
```

The browser handles image recognition in a worker with bundled language data. Users can correct OCR before submitting. FastAPI needs original text to identify matches. Display masking therefore cannot protect the initial network request. The UI applies the returned offsets to the original draft across languages.

The local assessment and external website lookup answer different questions. The first evaluates message tactics and URL structure. The second checks a specific address against a threat list. The report associates completed checks with their link numbers and includes Google attribution for possible threats. It excludes raw link targets.

The application uses a SQLite budget ledger for optional provider calls, separate from message processing. Reputation caching uses URL digests in process memory. Scaling workers changes cache and throttling behavior. See [deployment controls](../security/DEPLOYMENT.md).

## Verification map

- [API contract](API_DESIGN.md) and [API tests](../../backend/test_api.py)
- [Privacy regression](../../backend/test_review.py) and [browser report cases](../../frontend/reputation.spec.ts)
- [OCR](../../frontend/ocr.spec.ts) and [localized sharing](../../frontend/share.spec.ts)
- [Provider comparison](../evaluations/followup/comparison.md) and [threat model](../security/THREAT_MODEL.md)

Opted-in production calls pass through [Netlify Edge](../../frontend/netlify/edge-functions/analysis.js). It forwards the client address to Railway for keyed per-network reservations. Ordinary requests use the /api rewrite. See [quota configuration](../security/Railway-AI.md).
