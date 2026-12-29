# HTTP API

Use the same origin as the browser. Vite proxies /api locally and Netlify proxies it in production. The Railway health check accesses the backend directly. The response middleware sets Cache-Control to no-store.

| Method and path | Contract |
|---|---|
| GET /health | Backend liveness, returns `{"ok":true}`. |
| GET /api/v1/features | Boolean context and hybrid availability flags. |
| POST /api/v1/analyses | JSON object with nonblank text, 1–5000 Unicode code points. Optional explanation_language is en (default), hi or hinglish. |
| POST /api/v1/reputation | JSON object with url as a string and consent set to true. Only use with permission for that address. |

## Local smoke test

```sh
curl -fsS http://127.0.0.1:8011/api/v1/analyses -H 'Content-Type: application/json' -d '{"text":"CVV 123"}'
```

Expect redactions to contain [4,7] for this fixture. Offsets are half-open Unicode code point positions. Use Array.from in JavaScript before slicing. Findings describe the matched tactic and span. The response includes risk, category, summary, actions, avoid, links, translations and AI status. Risk values are high_risk, suspicious, low_risk and inconclusive.

The three strict booleans allow_signals, allow_context and allow_hybrid default to false. Choose at most one. The response field mode is not an input. If a provider is unavailable, inspect ai_status alongside the local assessment.

Reputation is separate. Possible status values are possible_threat, no_match, disabled, unsupported, limited and unavailable. A lookup never opens the supplied destination. The report retains completed matches and nonmatches per link.

Both POST handlers reject bodies over 65,536 bytes with 413 too_large. Invalid JSON, unknown analysis fields or missing reputation consent produce 422 invalid_input. Combining AI modes produces 422 conflicting_modes. See [main.py](../../backend/main.py) and [schema](../../backend/engine.py).

## Production opt-in

The frontend sets X-ScamLens-AI to 1 on opted-in requests. Netlify supplies the trusted client address and proxy credential. The browser never needs that credential. A direct Railway request with AI flags can return HTTP 200 with ai_status limited and rules-only results. Missing credentials, unavailable budget storage and exhausted quotas can all yield limited. The feature endpoint alone cannot prove a model call succeeded.
