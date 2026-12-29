# Text MVP acceptance criteria
- FR01–03. No account. Reject empty or oversized input. Process pasted SMS, WhatsApp or email as inert text. Mask sensitive fields before provider use.
- FR04–08. Combine rule findings with validated AI interpretation when available. Show category, risk, exact highlighted spans, manipulation and uncertainty. Support legitimate and unknown cases.
- FR09–13. Provide actions and cautions in English, Hindi or Hinglish. On provider failure label the limited analysis. Never imply authenticity.
- FR14. Include synthetic examples, clear/reset and accessible loading, failure and retry states.
- FR15–18 were deferred from the first MVP. The current build includes browser OCR, optional address reputation, recovery steps and local report export. See [the guide](GUIDE.md).

Mobile layout must work at 320 CSS pixels with keyboard navigation, visible focus, reduced motion and non-color risk labels. No persisted messages or body logs. No submitted URL requests.

Provisional goals on 200+ labeled cases with ≥20% held out by template family: precision and recall ≥90%, false positive rate ≤5%, p95 ≤10s. Report denominators, abstentions, per-language results and uncertainty. Require valid output and exact highlights on every returned assessment, zero fixture leaks and zero critical unsafe recommendations. These are targets only.
