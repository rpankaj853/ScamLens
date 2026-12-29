# Build progress

These milestones record earlier behavior and test counts. See [current verification](06-document.md) for the deployed revision.
The initial implementation combines ten local warning patterns, multilingual guidance, masked evidence and optional signal pairing. Only signal identifiers reach the optional provider. A synthetic request verified the structured pair. Live use is disabled by default.

During development, six previously missed synthetic examples led to new rules. Browser checks caught an ambiguous test selector. The test now targets the analyze button by role. Before the first commit, 21 backend tests and three Chromium tests passed, along with Ruff, frontend lint and the production build. These checks do not establish detection accuracy. The held-out evaluation and deployment review are pending.

Original prompts and private session evidence are maintained separately.

## Contextual results
Delivery, recruitment and electricity topics qualify only alongside specific warning signals. The optional provider selects evidence pairs from identifiers. Local validation rejects unsupported topic combinations. The UI shows localized guidance and selectable evidence plus [India reporting information](https://cybercrime.gov.in/). Words inside links were incorrectly counted as independent evidence. Two failing regressions now pass after excluding URL contents without moving Unicode offsets. This remains a pattern-based prototype.

## Opt-in context
The local engine recognizes secrecy demands. Context mode requires server configuration and per-message consent. It uses a fixed vocabulary and structured responses instead of unrestricted model text. The mock suite covers missing consent, privacy projection, overlong sequences, unsupported inference and timeout. The browser suite checks consent reset. No real-world detection accuracy has been measured.

## Browser screenshot reader
Tesseract.js reads English and Hindi on demand. The browser checks format signatures, size and dimensions before decoding, then rasterizes the selected image. Text review is separate from submission. Synthetic Chromium tests cover English PNG, mixed Hindi and English JPEG, clipboard discard, invalid files, oversized drops and explicit submission. These are functional checks, not OCR accuracy benchmarks.

## Local link review
Shared extraction now covers common bare domains as well as explicit web links. The result includes a count and up to ten offset-based reviews, with localized explanations and no raw address fields. Reputation remains unchecked. A mobile language-switch check caught duplicate React keys retaining stale evidence. Distinct keys fixed it. All 54 backend and 10 browser checks passed.

## Recovery help
Reviewed 28 December 2026. Six situations map to ordered steps in English, Hindi and Hinglish. Reporting resources are based on the [Ministry of Home Affairs](https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=1814120&lang=2&reg=3) and [national portal](https://cybercrime.gov.in/). Other references include [RBI](https://rbi.org.in/commonman/images/FAME202426022024.pdf#page=34), [CERT-In](https://www.cert-in.org.in/s2cMainServlet?CACODE=CICA-2026-3492&pageid=PUBADV01), [UIDAI](https://www.uidai.gov.in/en/aadhaar-online-services) and [FTC malware guidance](https://consumer.ftc.gov/articles/malware-how-protect-against-detect-and-remove-it). Recheck contacts before release. Browser tests cover selection, step order, duplicate suppression, language switching, reset and close at 320 and 1280 pixels.

## Local report export
The report uses assessment labels and guidance only. It excludes the full message because pattern-based masking can miss details. Browser tests compare downloaded content with mocked clipboard and Web Share payloads across three languages. Chromium print output was checked with a synthetic English example using PDFKit.

## Scam awareness
Six original synthetic lessons with source links in frontend/src/lessons.ts. Reviewed RBI KYC material, NPCI payment guidance, National Career Service FAQs, PIB digital arrest advice, SEBI trading guidance and CERT-In malicious app guidance. Practice is separate from held-out evaluation. Chromium tests at 320, 375 and 1280 pixels cover retry, completion, source links, draft protection and loading without submission.
