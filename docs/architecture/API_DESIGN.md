# Proposed POST /api/v1/analyses
JSON body with text (1–5000 Unicode code points after blank check, original preserved) and explanation_language (en, hi, hinglish). Reject unknown fields. Apply a separate body byte cap before parsing. No history endpoint.

200 returns analysis_id (random, ephemeral), input_type (text), detected_language (including unknown), explanation_language, category, risk (low_risk, suspicious, high_risk, inconclusive), summary, findings, actions, avoid, recovery, limitations, mode (rules_only or hybrid), engine_version, url_reputation (not_checked). Arrays may be empty. No raw text echo. No-store.

Each finding has id, source, start, end, explanation and technique. Half-open Unicode code point offsets in original text. Browser uses Array.from(text) before slicing. Validate bounds and compare against matched substring server-side. Test emoji, repeated words, Hindi combining marks and mixed scripts.

413 oversized body, 422 invalid fields, 429 rate limit, 503 no usable analysis. Errors contain code and safe localized message only. Never echo validation input. Provider timeout alone yields a limited 200 if rules succeeded.
