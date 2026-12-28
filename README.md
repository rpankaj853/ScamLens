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

No key is required. Keep ENABLE_OPENAI=false for local use. See backend/.env.example for optional settings.

## Message review
Eleven rule groups include digital arrest claims, QR refund requests, app installation prompts and investment promises. The browser sends the original text to the local API. Results hide detected links, email and payment handles, long numeric sequences, PAN-like IDs and certain labeled secrets. Detection can miss details or hide non-sensitive values. The original stays in memory until cleared or replaced. Edit original message reveals it. Language changes use local translations.

## Optional AI review

For an authorized trial, set ENABLE_OPENAI=true and ENABLE_HYBRID=true with a server-side OPENAI_API_KEY and restart the backend. Use synthetic examples only. The checkbox starts unchecked and editing clears consent. Language changes do not trigger another paid request. Each analysis requires an explicit opt-in for one mode. Legacy signal ordering requires allow_signals. Context mode requires ENABLE_CONTEXT and allow_context and leaves risk to the rules.

Hybrid review sends selected words, signal markers and placeholders in order. This can still reveal sensitive context. The model can raise risk with matching evidence. Unsupported judgments, timeouts and rate limits preserve local results. Only predefined explanations are displayed. Workers sharing the same persistent SQLite file share six attempts per rolling minute and up to 30 per rolling day. See [budget settings and release checks](docs/security/DEPLOYMENT.md) for storage and optional estimated spending limits. Charges may apply. See [trial limitations](docs/evaluations/integration.md) before use.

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

The backend uses [v5 URL search](https://developers.google.com/safe-browsing/reference/rest/v5/urls/search), with a per-process limit of ten uncached requests per minute. Both matches and nonmatches are cached in memory by URL digest for the provider-specified duration. Expired entries are pruned on lookup. Failures display unknown reputation. Validate live service behavior with a non-private example before release.
