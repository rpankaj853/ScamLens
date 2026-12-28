# ScamLens • local preview
Run from the project root in separate terminals with uv, Python 3.12+ and a recent Node.js LTS.

    cd backend
    uv sync --locked
    uv run uvicorn main:app --port 8011 --no-access-log

    cd frontend
    npm ci
    npm run dev -- --host 127.0.0.1 --port 5178 --strictPort

Open http://127.0.0.1:5178/ and select a synthetic example. Do not paste private messages. This prototype is for local evaluation. It checks ten pattern groups, cannot confirm a sender, and may miss or misclassify messages. No URL is visited.

In backend run uv run python -m pytest -q and uv run ruff check *.py. In frontend run npm run lint and npm run build. With Chromium installed for Playwright and both servers running, run npx playwright test.

No key needed. Optional backend/.env settings are listed in backend/.env.example. Keep ENABLE_OPENAI=false. A future approved live trial requires a key, compatible model (default gpt-4.1-mini), explicit enablement and server restart. Only signal identifiers are sent for optional pairing and ordering when multiple signals exist. One synthetic provider request passed. Ongoing paid use remains disabled. Do not publish before privacy review, rate limiting and evaluation.

## Message review
Ten rule groups include digital arrest claims, QR refund requests, app installation prompts and investment promises. The browser sends the original text to the local API. Results hide detected links, email and payment handles, long numeric sequences, PAN-like IDs and certain labeled secrets. Detection can miss details or hide non-sensitive values. The original stays in memory until cleared or replaced. Edit original message reveals it. Changing language repeats the local analysis.
