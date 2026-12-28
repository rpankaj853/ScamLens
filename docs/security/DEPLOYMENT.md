# ScamLens deployment readiness

**Keep the preview local and external processing disabled.** The application checks passed. Public hosting, actual traffic controls and provider retention settings have not been verified. No deployment or live provider call occurred during this review.

## Provider budget

Signal ranking, contextual analysis and hybrid classification share one SQLite reservation ledger. The API commits a reservation before contacting the provider. Timeouts and errors count. By default, at most six calls can start in a rolling minute and 30 in a rolling 24 hours. Set SCAMLENS_DAILY_CALLS from 1 to 30 to lower the daily allowance or 0 to block all paid API paths. Restart workers after changing configuration. These limits cover the application API only. Standalone benchmark scripts and other uses of the key can have separate costs.

The default database is backend/.private/budget.sqlite3. Give every worker on a single host the same absolute SCAMLENS_BUDGET_DB path on persistent local storage with private permissions, outside the public web root. Use identical settings and a reliable system clock. A missing file starts an empty budget. Deletion, a new volume or changing paths resets history. A corrupt or inaccessible database blocks provider calls and retains local analysis. Multiple hosts need a shared transactional service before scaling.

Optional estimated spending control uses positive integers in millionths of a US dollar. Configure both SCAMLENS_DAILY_MICROUSD and SCAMLENS_CALL_MICROUSD or omit both for request counts only. For example, 100000 daily and 5000 per request reserve ten cents in up to twenty half-cent increments. These numbers illustrate configuration only. Choose a conservative per-call estimate for all enabled models and request sizes. No monetary cap was activated. Actual invoices can differ. Missing one setting, nonpositive values or invalid numbers block paid API calls. Check provider billing separately.

Only timestamps and reserved amounts are stored. Old entries are pruned on subsequent successful reservations. Idle files can retain older entries. Changing the estimated cost does not reprice prior priced reservations.

## Privacy review

The browser submits original text to FastAPI. OCR assets are local and the language preference is stored in browser storage. Analysis responses use no-store. Share reports use selected explanations and recommendations. Strict opt-in flags gate the three provider paths. Provider requests use store=False and filtered signals or vocabulary. Context can still reveal sensitive information. The provider's own retention and the hosting platform's logs require separate review.

Git ignores the backend environment file and default ledger. Neither was tracked. A pattern check found no matching OpenAI-style key in the production bundle. This is a scoped source review and functional check. It does not certify privacy or security.

## Verification and release decision

193 backend tests and 21 browser tests passed. Ruff, frontend lint, production build and Git whitespace checks passed. Budget checks covered concurrent reservations, a separate interpreter restarting against the same database, rolling limits, invalid configuration, storage errors, shared limits after timeouts and ledger contents. Browser preview reported both optional AI modes disabled.

Before public access, verify HTTPS and same-origin routing, request-body logging suppression, access controls and per-client throttling on the chosen host. An opt-in flag does not authenticate a caller. Confirm the ledger survives redeployments. Review disclosure and retention with the owner, and validate detection on independently labeled examples before relying on the classifier. The latest hybrid changes have only been checked offline.
