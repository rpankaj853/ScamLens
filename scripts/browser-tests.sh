#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p reports
export ENABLE_OPENAI=false ENABLE_CONTEXT=false ENABLE_HYBRID=false ENABLE_SAFE_BROWSING=false
export PYTHON_DOTENV_DISABLED=1
(cd backend && exec .venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8011 --no-access-log) &
api=$!
(cd frontend && exec node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5178 --strictPort) &
web=$!
trap 'kill "$api" "$web" 2>/dev/null || true' EXIT
for url in http://127.0.0.1:8011/health http://127.0.0.1:5178/; do
  curl --noproxy '*' --max-time 5 --retry 10 --retry-delay 1 --retry-connrefused -fsS "$url" >/dev/null
done
kill -0 "$api" "$web"
export PLAYWRIGHT_JUNIT_OUTPUT_FILE="$PWD/reports/browser.xml"
cd frontend
node node_modules/@playwright/test/cli.js test --workers=2 --reporter=list,junit
