# Stage 7 · Ship · 29 December 2026

[Live app](https://getscamlens.netlify.app/) · [Published docs](https://github.com/rpankaj853/ScamLens/commit/5c61e04d035fb838d213ced8af612f61b4da678e) · [Release notes](../release/RELEASE_NOTES.md) · [Demo](../release/DEMO.md)

## Production verification

Railway reported success for 5c61e04. Netlify served the checker. The backend health response was positive and the feature endpoint reported hybrid enabled and context disabled. [Stage 6](06-document.md) records the authorized paid check, storage marker and clean installation. No additional model calls were requested for this run. The tracked file inventory contained the environment example and excluded the local evidence ledger and private environment file. This check cannot certify infrastructure secrets or retention settings.

| Production check | Observed result |
|---|---|
| Health and feature flags | Passed |
| Invalid input and missing URL consent | Both returned 422. The analysis response used no-store. |
| Bank KYC at 320 and 1280 CSS pixels | High risk, Hindi translation and evidence selection passed. Simulated network failure surfaced an alert. |
| Masking | Synthetic OTP and link hidden, edit and clear passed. |
| Delivery sample | Evidence selection and recovery contacts present. |
| Report export in three languages | Downloaded text excluded synthetic details. Clipboard and native sharing used mocks. Print layout used emulation. |

## Regression and release gate

The first production run passed six of nine checks. Three report tests chose a recovery option before analysis finished. The result replaced the recovery panel and lost that selection. Waiting for the result first gave nine passes in a separate run. That sequence does not cover the race.

A deterministic delayed-response test reproduced the reset locally. The candidate keeps the open panel mounted. All 33 local Chromium tests, lint and production build passed after the fix. No candidate deployment or GitHub release is claimed.

After approval, publish the candidate and repeat the delayed recovery flow with a synthetic sample. Check that one panel remains, the selected action persists and closing the panel clears it. Recheck the three localized reports. If a regression blocks normal use, restore the prior frontend deployment and verify rules-only analysis before retrying.

## Post-deployment verification

[93bf4b2](https://github.com/rpankaj853/ScamLens/commit/93bf4b270701be7aa45162f4371a8ccde85ffa21) shipped the recovery fix. The public bundle matched the tested build byte for byte. During rollout nine of ten checks passed with one Railway health 502. The full rerun passed all ten after deployment, including the delayed selection, clearing on close and all three original localized report checks.
