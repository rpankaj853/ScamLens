# Synthetic benchmark v1
80 hand-authored scenario families, each with English, Hindi and Hinglish variants. Created in this Codex session for ScamLens on 28 December 2026. No private messages or external corpus. Original project fixtures with no third-party dataset license. Domains ending .invalid and numeric markers are fictional. Labels reflect intended scenarios, not verified incidents. Single-author labels and translations have not been independently adjudicated.

The pipe-delimited file has one family per row. The fixed development split has 90 scams, 63 benign messages and 27 ambiguous messages. The holdout has 30 scams, 21 benign messages and 9 ambiguous messages. All translations stay together. Split assignment was manual before scoring. Related scam types occur in both sets. Authors had seen the rules. The holdout is small, synthetic and now reviewed. Use new unseen families for independent validation after tuning. Keep the original file unchanged. The evaluator checks its SHA-256 digest. Preserve LF newlines.

Run from backend using the existing environment. The default evaluates development only.

    uv run python evaluate.py
    uv run python evaluate.py --split holdout
    uv run python -m pytest -q

Current evaluator runs write under docs/evaluations/current and preserve the original v1 results. Preserve previous outputs before running a different version. No provider, network request or server is used by the evaluator. Output files omit message content. Risk and category come directly from the local engine. Category matching uses the localized title for each taxonomy key. Some scenarios have multiple plausible categories.

## Scoring
Suspicious and High Risk are flags. Low Risk is an explicit negative. Inconclusive is abstention. Precision is flagged scams divided by all flags on labeled scam and benign cases. Recall is flagged scams divided by all scams, including abstained scams in the denominator. F1 is their harmonic mean. FNR is one minus recall. FPR is flagged benign messages divided by all benign messages. Benign abstentions are not false positives and earn no credit for strict accuracy. Strict accuracy counts only flagged scams and explicit benign Low Risk results among all non-ambiguous messages. Category accuracy covers all scams. Overall abstention includes ambiguous cases. Ambiguous abstention is the fraction of ambiguous messages rated Inconclusive. Undefined ratios show a dash.

Percentile ranges use 2,000 family-level resamples with replacement, seed 26, dropping undefined ratios. They illustrate sensitivity to the chosen scenarios, not population accuracy. Latency times only the analyzer in a single run, excluding validation, localization bundle, browser, network and AI. Output checks cover schema parsing and offset bounds, not semantic explanation correctness, guaranteed privacy or recommendation safety.
