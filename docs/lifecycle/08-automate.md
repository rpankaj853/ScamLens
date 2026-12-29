# Stage 8 · Automate

[CI runs](https://github.com/rpankaj853/ScamLens/actions/workflows/ci.yml) · [Health checks](https://github.com/rpankaj853/ScamLens/actions/workflows/health.yml)

## When the checks run

- [CI](../../.github/workflows/ci.yml) runs for pull requests targeting main, pushes to main and manual runs. It uses a read-only repository token, pinned actions, Python 3.13, uv 0.9.24 and Node 22. No application keys are required.
- [Public health](../../.github/workflows/health.yml) checks the live page, Railway health and the proxied feature schema after successful main push CI, on manual dispatch and daily at 03:17 UTC (08:47 IST). It makes GET requests only. Three attempts allow for deployment interruptions. Disabled AI is a valid operating state.
- Deployments still run independently through Netlify and Railway. Health verifies availability. It cannot identify which commit is live, test the budget database or prove a paid model call succeeded.

## Reproduce from a clean checkout

Use the [prerequisites](../../README.md#run-locally). Run from the root with ports 8011 and 5178 free. Use a checkout without private environment files.

```sh
python3 scripts/check_secrets.py
uv sync --project backend --locked
npm ci --prefix frontend
(cd backend && .venv/bin/ruff check *.py ../scripts && .venv/bin/python -m pytest -q)
bash scripts/replay.sh
(cd frontend && npm run lint && node --test edge.test.mjs && npm run build)
(cd frontend && npx --no-install playwright install chromium)
bash scripts/browser-tests.sh
python3 scripts/health.py
```

## Maintenance and evidence

1. Open the run summary and record its URL, commit, event and conclusion. Download checks-RUN-ATTEMPT within 14 days. The artifact contains a summary plus available JUnit and replay files. Missing files after an early failure mean the corresponding steps may not have run.
2. For replay differences, inspect the family and language. Readiness compares against followup/previous-replay.csv and followup against cashback/replay.csv under docs/evaluations. Preserve earlier snapshots. For intentional behavior changes, review the affected examples and add a new versioned snapshot with rationale. Never regenerate the expected output inside CI.
3. The credential check detects common key patterns and sensitive filenames in the checked-out tree. It prints a count only. Inspect privately and rotate exposed keys. This is not a full history or dependency vulnerability scan.
4. On a health failure, check both hosting dashboards and deployment logs. Re-run Public service health manually after recovery. Keep credentials out of issues, logs and artifacts. Review pinned upstream action versions and lockfiles when updating dependencies.
5. Use synthetic fixtures for all changes. Keep paid checks separate and explicitly authorized.

## Execution record at implementation

The local rehearsal on the Stage 7 source used locked dependencies. Ruff, frontend lint, the production build, Netlify rewrite generation, 235 Python tests, one Node test and 33 Chromium tests passed. Both 36-case replays matched exactly. All three public endpoints passed. The local run used the installed Mac toolchain. Hosted and scheduled execution must be verified from the linked GitHub runs.
