# Proposed evidence flow
1. Validate input, retain original offsets through normalization and masking. Recognize sensitive values locally. Skip provider when masking confidence is insufficient.
2. Detect requests, negation, pressure, threats and impersonation. Assign stable finding IDs. Distinguish a request to disclose from a warning against disclosure.
3. Default to local rules and reviewed translations. Only after approval and configuration send masked synthetic input and candidate evidence IDs to OpenAI. No browser key or tools. Require structured fields. Key presence alone must not activate live calls.
4. Reject unknown IDs, unsupported categories and invalid output. Resolve spans locally. Map advice IDs to reviewed copy. On timeout or invalid response discard model output and disclose fallback.
5. Proposed policy: explicit credential disclosure demands support high risk, isolated pressure supports suspicious, insufficient context yields inconclusive. Require positive benign context for low risk. AI cannot erase a strong rule. Review conflicts before release.

Compare rules, AI alone and hybrid on identical frozen fixtures. Score suspicious and high risk as positive. Report inconclusive separately and count abstained scam cases as missed in end-to-end recall. Record category accuracy, F1, false negatives, explanation review, latency and measured usage separately from estimated cost.
