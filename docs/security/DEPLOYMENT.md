# Deployment and operating limits

The [live frontend](https://getscamlens.netlify.app/) uses Netlify and the API uses Railway. The [merged review](https://github.com/rpankaj853/ScamLens/pull/1) was followed by a production check of the frontend asset names and synthetic CVV redaction through the proxy.

1. Build the repository root on Railway with Dockerfile and railway.json. Route the generated HTTPS domain to the service port. GET /health should return HTTP 200.
2. Keep provider keys on Railway only. The separate proxy secret must match the Netlify production Functions value. Start with the disabled defaults in [backend/.env.example](../../backend/.env.example). For optional noncommercial reputation checks configure GOOGLE_SAFE_BROWSING_API_KEY and ENABLE_SAFE_BROWSING. Keep paid models disabled until the controls below are verified.
3. Connect Netlify to main. Use [netlify.toml](../../netlify.toml) with frontend as base, Node 22 and dist relative to that base. Set RAILWAY_API_ORIGIN to the Railway HTTPS origin without a trailing slash. Run `npm run build && node netlify-proxy.mjs`. The second command writes the /api rewrite into dist.
4. Check /api/v1/features through Netlify. Repeat the [analysis smoke test](../architecture/API_DESIGN.md) using the Netlify origin. Try Bank KYC and inspect the report. Preview builds may use the live API, so verify backend changes independently.
5. On a regression, pause rollout and restore the last working service deployments. Check API compatibility and repeat the smoke test before reopening traffic.

## Optional AI activation

Follow the [Railway and Netlify instructions](Railway-AI.md) before enabling paid features. Run `node --test edge.test.mjs` from frontend alongside the backend and browser suites.

## Historical readiness review

The earlier local checks below predate deployment. Hosting controls remain verification items.

## Provider budget

Signal ranking, contextual analysis and hybrid classification share one SQLite reservation ledger. The API commits a reservation before contacting the provider. Timeouts and errors count. By default, at most six calls can start in a rolling minute and 30 in a rolling 24 hours. Set SCAMLENS_DAILY_CALLS from 1 to 30 to lower the daily allowance or 0 to block all paid API paths. Restart workers after changing configuration. These limits cover the application API only. Standalone benchmark scripts and other uses of the key can have separate costs.

The default database is backend/.private/budget.sqlite3. Give every worker on a single host the same absolute SCAMLENS_BUDGET_DB path on persistent local storage with private permissions, outside the public web root. Use identical settings and a reliable system clock. A missing file starts an empty budget. Deletion, a new volume or changing paths resets history. A corrupt or inaccessible database blocks provider calls and retains local analysis. Multiple hosts need a shared transactional service before scaling.

Optional estimated spending control uses positive integers in millionths of a US dollar. Configure both SCAMLENS_DAILY_MICROUSD and SCAMLENS_CALL_MICROUSD or omit both for request counts only. For example, 100000 daily and 5000 per request reserve ten cents in up to twenty half-cent increments. These numbers illustrate configuration only. Choose a conservative per-call estimate for all enabled models and request sizes. No monetary cap was activated. Actual invoices can differ. Missing one setting, nonpositive values or invalid numbers block paid API calls. Check provider billing separately.

The current ledger stores timestamps, reserved amounts and keyed client tags for authenticated proxy requests. A separate marker verifies storage continuity. Old entries are pruned on subsequent successful reservations. Idle files can retain older entries. Changing the estimated cost does not reprice prior priced reservations.

## Privacy review

The browser submits original text to FastAPI. OCR assets are local and the language preference is stored in browser storage. Analysis responses use no-store. Share reports use selected explanations and recommendations. Strict opt-in flags gate the three provider paths. Provider requests use store=False and filtered signals or vocabulary. Context can still reveal sensitive information. The provider's own retention and the hosting platform's logs require separate review.

Git ignores the backend environment file and default ledger. Neither was tracked. A pattern check found no matching OpenAI-style key in the production bundle. This is a scoped source review and functional check. It does not certify privacy or security.

## Verification and release decision

193 backend tests and 21 browser tests passed. Ruff, frontend lint, production build and Git whitespace checks passed. Budget checks covered concurrent reservations, a separate interpreter restarting against the same database, rolling limits, invalid configuration, storage errors, shared limits after timeouts and ledger contents. Browser preview reported both optional AI modes disabled.

For continued public operation, verify HTTPS and same-origin routing, request-body logging suppression, access controls and per-client throttling on the chosen host. An opt-in flag does not authenticate a caller. Confirm the ledger survives redeployments. Review disclosure and retention with the owner, and validate detection on independently labeled examples before relying on the classifier. The latest hybrid changes have only been checked offline.
