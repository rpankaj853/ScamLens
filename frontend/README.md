# ScamLens web app

[Setup and tests](../README.md#run-locally) · [User guide](../docs/product/GUIDE.md) · [API](../docs/architecture/API_DESIGN.md)

The React and TypeScript app calls same-origin /api routes. Vite proxies to port 8011 locally. The production build copies OCR worker and language assets into dist/ocr. The Netlify build also runs netlify-proxy.mjs to create the Railway rewrite.

The analysis Edge Function handles opted-in requests with the X-ScamLens-AI header. It builds fresh headers with the platform client IP and a server-side proxy secret. Its destination is pinned separately from RAILWAY_API_ORIGIN. If the Railway hostname changes, update both and rerun the [proxy test](edge.test.mjs).

Keep provider keys on Railway. The shared proxy secret belongs in the production Functions environment and Railway. Never expose credentials through VITE variables. See the [activation guide](../docs/security/Railway-AI.md).
