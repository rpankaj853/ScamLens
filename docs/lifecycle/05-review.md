# Review

[PR #1](https://github.com/rpankaj853/ScamLens/pull/1) reviewed a4ca0f9 against e8bbc50. The [Codex bot](https://github.com/rpankaj853/ScamLens/pull/1#issuecomment-8176402064) reported no major issues. The PR merged as 4cb4ad3. Later quota and permission changes were outside this review.

## Findings and resolutions

1. High priority, privacy. The four-digit minimum for generic numeric masking left three-digit CVVs visible in message review when labels had no colon. Five regression cases failed before the change. Added English and Hindi label handling with optional spaces and separators in backend/privacy.py. Seven labeled forms now mask the value, while an unrelated room number stays visible. Original editable text still contains the input. Masking is best effort.
2. High priority, report consistency. A Google warning could disappear from a shared report because ShareReport consumed only the initial message verdict. Four browser regressions failed before the fix. The parent now tracks each lookup by position for this analysis. Completed Google outcomes appear separately by link number, including attribution for possible threats. No input addresses are included. An unflagged lookup cannot replace a High risk OTP verdict. Incomplete checks are omitted. Reports are snapshots, not fresh lookups.
3. Follow-up, detection. The [cashback replay](../evaluations/cashback/results.md) still misses one Hinglish forwarding demand locally. Replaying previously inspected examples cannot establish general accuracy. Use fresh independently labeled cases for future changes.

## Review coverage and verification

- Architecture and privacy. Traced masking offsets, translated results, reputation state and the shared report through preview and download. The backend receives original text. Screenshot extraction runs locally. The optional reputation check sends an eligible URL to Google only after the user requests it. No external reputation requests were required for these regressions.
- AI workflow. Reviewed consent flags, local fallback and budget paths. Regression tests use mocks. Public AI should remain off until persistent storage, budget policy and access controls are verified.
- Accessibility. Exercised keyboard dismissal, mobile layout, localization and reduced motion through the browser suite. No independent screen-reader assessment.
- Dependencies. No dependencies added. uv lock --check --offline resolved 33 packages. npm ls --depth=0 passed. These checks establish dependency consistency only.
- Performance. A 30-request synthetic local FastAPI TestClient run measured 0.96 ms median for a short OTP and CVV message. Excludes network, live providers and OCR. The production entry script measured 94.16 kB gzip.
- Verification. Backend pytest 230 passed. Ruff passed. Frontend lint and production build passed. Playwright 32 passed after restarting the local API. Regression coverage in backend/test_review.py and frontend/reputation.spec.ts includes Google outcomes, message precedence, link numbering, download contents and multilingual masking.

## Follow-up

The preview and production checks are recorded in [Document](06-document.md). Independent human sign-off remains unverified.
