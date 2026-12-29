# Stage 6 · Document

[Live checker](https://getscamlens.netlify.app/) · [Repository](https://github.com/rpankaj853/ScamLens) · [Merged change](https://github.com/rpankaj853/ScamLens/commit/4cb4ad3ea8f2231fb080a30dedadcc19d6f5699c)

## Reproduce the review

Use [setup and checks](../../README.md), the [user guide](../product/GUIDE.md), [architecture](../architecture/SYSTEM_DESIGN.md), [API](../architecture/API_DESIGN.md) and [deployment instructions](../security/DEPLOYMENT.md). Run the rules with provider options off.

On a4ca0f9, Ruff and 230 Python tests passed. Frontend lint, the production build and 32 Chromium tests passed. These runs used existing dependencies. The later fresh installation is documented below.

[PR #1](https://github.com/rpankaj853/ScamLens/pull/1) corrected short labeled CVV masking and preserved external website warnings in exported reports. [Codex reported no major issues](https://github.com/rpankaj853/ScamLens/pull/1#issuecomment-8176402064). Netlify preview showed High risk and a KYC report for the built-in example. After merge, the production API returned [4,7] for the synthetic CVV fixture across three language results. An earlier request incorrectly included mode and returned 422.

## Current verification · 29 December 2026

[88ec8d4](https://github.com/rpankaj853/ScamLens/commit/88ec8d44c8aa8b8c9fc9ead9d1fc25e665dde6c6) added proxy authentication and quota checks. [e442d50](https://github.com/rpankaj853/ScamLens/commit/e442d503ace16904f140810358064974f7c16f70) repaired existing SQLite permissions. The Railway startup log showed an existing volume marker. The first proxy probe returned limited. After Netlify redeployment a harmless request returned insufficient through the proxy and limited directly on Railway, as expected.

One approved live request used a synthetic message demanding an OTP under threat of account blocking. The endpoint returned HTTP 200 in 3.55 seconds, mode hybrid, ai_status applied and high_risk in all three language results. Findings included pressure, credential and threat. No retry was made. This is one integration check. Production quota exhaustion and real-world accuracy were not evaluated.

A fresh export of e442d50 used uv sync --locked and npm ci on the development Mac with cached packages available. Ruff, frontend lint and production build passed. Python 3.14 ran 235 passing tests. One Node proxy test and 32 Chromium tests passed. The publicly served JavaScript filename matched the local build. The public repository, health endpoint and feature flags were checked again without another paid call.

## Limits and handoff

The [first benchmark](04-test.md) and [later evaluation](../evaluations/followup/comparison.md) use different examples. Do not combine them or generalize to real users. Check [known misses](../evaluations/cashback/results.md).

Remaining work includes formal release checks, an evidenced automation run, owner confirmation of eligibility and identity, and verification of the submission form. Private session records stay outside the public repository.
