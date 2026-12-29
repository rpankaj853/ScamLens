# ScamLens · Stage 7 release

[Open the app](https://getscamlens.netlify.app/) · [Public source](https://github.com/rpankaj853/ScamLens) · [Setup](https://github.com/rpankaj853/ScamLens#run-locally)

## What you can try

- Choose Bank KYC and read the specific demand behind the warning in English, Hindi or Hinglish.
- Extract screenshot text in your browser. Edit it before submitting. The analysis API receives the text you submit.
- Review an address without opening it. The optional Google check sends the eligible address to Google.
- Preview a report before sharing. It omits the original message and preserves completed website warnings.
- Open India recovery guidance without entering account details. Close the panel to clear your choices.

## Optional AI and limits

Rules run without a key. Hybrid review sends filtered cues to OpenAI with consent. Shared network quotas and a service-wide budget limit calls. Classifications can be wrong, OCR can miss words and masking can miss sensitive details. Use synthetic samples for demonstrations. A clean lookup cannot establish sender identity.

## Production status

The recovery fix shipped in 93bf4b2. All ten post-deployment checks passed on rerun. See the [verification record](../lifecycle/07-ship.md).
