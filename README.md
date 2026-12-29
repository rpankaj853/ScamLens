# ScamLens

A message checker for people in India who receive unexpected payment requests, account warnings or suspicious links. It explains the words that triggered a warning in English, Hindi or Hinglish. A low-risk result cannot establish who sent the message.

[Try ScamLens](https://getscamlens.netlify.app/) · [User guide and privacy](docs/product/GUIDE.md) · [API](docs/architecture/API_DESIGN.md) · [Deployment](docs/security/DEPLOYMENT.md) · [Review evidence](docs/lifecycle/06-document.md)

**One-minute demo** — Choose **Bank KYC**, select **Analyze message**, and find the warning behind the high-risk result. Switch the explanation to Hindi. Open the report preview and compare it with the message review. Use synthetic examples only.

## What runs on the live site

Rules run on the server for every analysis. **Use hybrid analysis** is optional and starts unchecked. The deployed hybrid path uses gpt-4.1-mini. Context mode is off. The screenshot reader runs in your browser. Remove private details before submitting text, even when AI is off.

[How it works](docs/architecture/SYSTEM_DESIGN.md) · [AI boundaries](docs/architecture/AI_WORKFLOW.md) · [Threat model](docs/security/THREAT_MODEL.md) · [Railway and Netlify setup](docs/security/Railway-AI.md)

## Run locally

Use Git, Python 3.12+, uv and Node.js 22 or newer with npm. Start with a clean checkout.

```sh
git clone https://github.com/rpankaj853/ScamLens.git
cd ScamLens
```

Start the API in one terminal from the repository root.

```sh
cd backend
uv sync --locked
uv run uvicorn main:app --host 127.0.0.1 --port 8011 --no-access-log
```

In a second terminal from the same repository root, start the frontend.

```sh
cd frontend
npm ci
npm run dev -- --host 127.0.0.1 --port 5178 --strictPort
```

Open [localhost](http://127.0.0.1:5178/) and choose a synthetic example. No keys are required. For local configuration, see [backend/.env.example](backend/.env.example). Leave provider flags off for offline tests.

## Verify the build

Run each block in a separate terminal from the repository root. Keep the two servers running for Playwright.

```sh
cd backend
uv run ruff check *.py
uv run python -m pytest -q
```

```sh
cd frontend
npm run lint
node --test edge.test.mjs
npm run build
npx playwright install chromium  # once if missing
npx playwright test --workers=3
```

At [e442d50](https://github.com/rpankaj853/ScamLens/commit/e442d503ace16904f140810358064974f7c16f70), a fresh installation passed 235 Python tests, 32 Chromium tests and one mocked Edge Function test. See [verification details](docs/lifecycle/06-document.md) for the separate production check.

## Message review
Examples include digital arrest claims, QR refund requests, app installation prompts and investment promises. The browser sends the original text to the analysis API. Results hide detected links, email and payment handles, long numeric sequences, PAN-like IDs and certain labeled secrets. Detection can miss details or hide non-sensitive values. The original stays in memory until cleared or replaced. Edit original message reveals it. Language changes use local translations.

## Optional AI review

For an authorized trial, set ENABLE_OPENAI=true and ENABLE_HYBRID=true with a server-side OPENAI_API_KEY and restart the backend. Use synthetic examples only. The checkbox starts unchecked and editing clears consent. Language changes do not trigger another paid request. Each analysis requires an explicit opt-in for one mode. Legacy signal ordering requires allow_signals. Context mode requires ENABLE_CONTEXT and allow_context and leaves risk to the rules.

Hybrid review sends selected words, signal markers and placeholders in order. This can still reveal sensitive context. The model can raise risk with matching evidence. Unsupported judgments, timeouts and rate limits preserve local results. Only predefined explanations are displayed. The production proxy forwards the client IP to Railway. SQLite stores a keyed identifier for quota checks. The configured global budget is six attempts per minute and 20 per rolling day. Each IPv4 address or IPv6 /64 gets two per minute and five per rolling day. People sharing a network may share these limits. Unconfigured local development uses only the global caps. See [budget settings and release checks](docs/security/DEPLOYMENT.md) for storage and optional estimated spending limits. Charges may apply. See [trial limitations](docs/evaluations/integration.md) before use.

## Screenshot input
Choose a PNG or JPEG, drop it on Add screenshot, or paste an image. Select English / Hinglish for Latin text or Hindi + English for Devanagari. OCR happens in a browser worker. Review and correct the extraction, remove private details, then use the text and select Analyze message. Discard keeps the previous draft. The image is never submitted to the analysis API. OCR can miss phrases and misread numbers, especially in small or compressed images.

Limits are 5 MiB, 12 megapixels, 6000 pixels per side and 5000 characters for analysis. The reader uses a 60-second timeout. The first scan loads worker and language assets from the app origin. Serve the built dist/ocr files unchanged, including the raw .gz model files. Vite provides these files from installed npm packages during development. No separate system OCR installation is needed.

## Local link review
Try **Misleading link** and select **Locate in message**. The checker masks detected addresses and reviews up to ten per message. It recognizes HTTP(S), www and a limited list of bare domain endings. It flags visible patterns including numeric hosts, embedded user information, unusual label depth and some familiar names in longer addresses. When the only finding is a link with no listed address indicator or matching scam scenario, the result is Inconclusive. The link remains masked and locatable. These heuristics cannot establish brand ownership, fraud or safety. International names may be legitimate. Local checks do not resolve, visit, expand or submit links. Unrecognized formats can remain visible. Remove personal details before submitting.

## Recovery help for India
Open **Already acted? Get recovery help** before analysis or in the results. Choose one or more situations and switch languages inside the panel. Selections are held in component memory and cleared on close. The panel never asks for account details, submits reports or places calls automatically. The user must choose a contact link. Guidance does not guarantee recovery.

## Site language
Use the navbar to set English, Hindi or Hinglish. Only the language preference is saved in local storage. Recovery and explanation menus remain available as overrides. The screenshot language controls recognition separately. Message excerpts remain as submitted. One analysis response contains all three localized assessments with the same evidence offsets.

## Share a report
After analysis, choose **Preview & share report**. Review the category, risk, warnings, recommended actions and limitations. Copy, download a UTF-8 text file or use your browser’s Print / Save PDF option. Native sharing appears on supported devices. The report is generated locally and excludes the source message, link addresses, screenshots, analysis identifier and recovery choices. The assessment itself may still reveal sensitive context. Check the preview and recipient before sharing.

## Scam awareness
Use the book icon in the navbar to practice six scenarios in English, Hindi or Hinglish. Select the strongest warning in each fictional message to see the explanation, next step and source. Progress lasts until reload or practice reset. Practice is local. Loading a solved example requires an empty message box and leaves analysis up to you.


## Optional Google Safe Browsing

[Google Safe Browsing](https://developers.google.com/safe-browsing/reference/Appropriate.Usage) is free for non-commercial use, subject to quotas. Keep it disabled for commercial use. No paid fallback is installed. To activate for non-commercial testing, enable Safe Browsing API in Google Cloud and put a restricted Google API key in backend/.env as GOOGLE_SAFE_BROWSING_API_KEY. Set ENABLE_SAFE_BROWSING=true and restart FastAPI. Do not use an OpenAI key.

Choose the Google check separately for each eligible link. This sends the selected full HTTP(S) address including its path to Google. Do not submit confidential paths. Explicit ports, user info, queries, fragments and IP literals are excluded. No destination is visited. Safe Browsing may miss risky sites or flag legitimate ones. A result describes that lookup only and does not alter the message verdict.

The backend uses [v5 URL search](https://developers.google.com/safe-browsing/reference/rest/v5/urls/search), with a per-process limit of ten uncached requests per minute. Both matches and nonmatches are cached in memory by URL digest for the provider-specified duration. Expired entries are pruned on lookup. Failures display unknown reputation. For the limits of this check, see the [user guide](docs/product/GUIDE.md).


## Evidence and contributions

Start with [the test baseline](docs/lifecycle/04-test.md), [follow-up comparison](docs/evaluations/followup/comparison.md) and [merged privacy fixes](https://github.com/rpankaj853/ScamLens/pull/1). Passing software tests and correctly classifying unfamiliar messages are different measures. One known miss involves a Hinglish cashback forwarding demand.

Use synthetic fixtures, preserve frozen evaluation data and add a failing test before fixing a defect. Run the checks above. Include the reproduction, privacy impact, evidence and remaining limitations in your PR. Keep credentials, user messages and private challenge exports out of Git.

## Automated checks

[GitHub Actions](https://github.com/rpankaj853/ScamLens/actions) runs lint, tests, a production build, a tracked-file credential check and two frozen multilingual replays. Public health checks use no provider keys. See [automation and maintenance](docs/lifecycle/08-automate.md) for local commands, schedules and evidence retention.
