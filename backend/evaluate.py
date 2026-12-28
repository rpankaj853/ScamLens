"""Offline, rules-only evaluation. No HTTP client, dotenv or provider imports."""

import argparse
import csv
import hashlib
import random
from pathlib import Path
from statistics import quantiles
from time import perf_counter_ns

from engine import TITLES, Result, Submission, analyze
from scenarios import SCENARIOS

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "datasets/cases.psv"
DIGEST = "78d2a3e5d346d19f8273e53c17e84da503aa7b9f77a92d45126619c595414709"
LANGS = ("en", "hi", "hinglish")
TAXONOMY = TITLES | {k: s.title for k, s in SCENARIOS.items()}


def load():
    if hashlib.sha256(DATA.read_bytes()).hexdigest() != DIGEST:
        raise ValueError(
            "Unexpected fixture change. Version the dataset before changing its labels."
        )
    with DATA.open(encoding="utf-8") as stream:
        return list(csv.DictReader(stream, delimiter="|"))


def score(case, lang):
    text = case[lang]
    req = Submission(text=text, explanation_language=lang)
    start = perf_counter_ns()
    result = analyze(req)
    elapsed = (perf_counter_ns() - start) / 1e6
    Result.model_validate_json(result.model_dump_json())
    spans = [
        (f.start, f.end) for f in result.findings + result.links
    ] + result.redactions
    if any(not 0 <= a < b <= len(text) for a, b in spans):
        raise ValueError(case["family"])
    category = next(
        k for k, v in TAXONOMY.items() if v[LANGS.index(lang)] == result.category
    )
    return {
        "family": case["family"],
        "lang": lang,
        "label": case["label"],
        "expected": case["category"],
        "category": category,
        "risk": result.risk,
        "signals": " ".join(f.id for f in result.findings),
    }, elapsed


def ratio(a, b):
    return a / b if b else None


def metrics(rows):
    flags = [r for r in rows if r["risk"] in ("suspicious", "high_risk")]
    scams = [r for r in rows if r["label"] == "scam"]
    benign = [r for r in rows if r["label"] == "benign"]
    ambiguous = len(rows) - len(scams) - len(benign)
    tp = sum(r["label"] == "scam" for r in flags)
    fp = sum(r["label"] == "benign" for r in flags)
    fn = len(scams) - tp
    tn = sum(r["risk"] == "low_risk" for r in benign)
    abstain = sum(r["risk"] == "inconclusive" for r in rows)
    return {
        "tp": tp,
        "fp": fp,
        "fn": fn,
        "tn": tn,
        "precision": ratio(tp, tp + fp),
        "recall": ratio(tp, len(scams)),
        "f1": ratio(2 * tp, 2 * tp + fp + fn),
        "fpr": ratio(fp, len(benign)),
        "fnr": ratio(fn, len(scams)),
        "category": ratio(
            sum(r["category"] == r["expected"] for r in scams), len(scams)
        ),
        "abstain": ratio(abstain, len(rows)),
        "ambiguous": ratio(
            sum(
                r["label"] == "ambiguous" and r["risk"] == "inconclusive" for r in rows
            ),
            ambiguous,
        ),
        "strict": ratio(tp + tn, len(scams) + len(benign)),
    }


def pct(x):
    return "—" if x is None else f"{x:.1%}"


def interval(rows):
    groups = {}
    for r in rows:
        groups.setdefault(r["family"], []).append(r)
    rng = random.Random(26)
    blocks = list(groups.values())
    samples = [
        metrics([r for group in rng.choices(blocks, k=len(blocks)) for r in group])
        for _ in range(2000)
    ]
    for k in ("precision", "recall", "fpr"):
        values = sorted(m[k] for m in samples if m[k] is not None)
        yield f"{k.upper()} {pct(values[int(0.025 * len(values))])}–{pct(values[int(0.975 * len(values))])}"


def run(split):
    cases = [r for r in load() if r["split"] == split]
    rows, times = zip(*(score(r, lang) for r in cases for lang in LANGS), strict=True)
    dest = ROOT / "docs/evaluations/current"
    dest.mkdir(exist_ok=True, parents=True)
    with (dest / f"{split}.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    lines = [
        f"# Rules only · {split}",
        "",
        f"{len(cases)} synthetic families, {len(rows)} messages. Local analyzer p95 {quantiles(times, n=100, method='inclusive')[94]:.3f} ms. All responses parsed and all offsets were in bounds.",
        "",
        "| Language | TP | FP | FN | Benign low | Precision | Recall | F1 | FPR | FNR | Category | Inconclusive | Ambiguous abstention | Strict accuracy |",
        "|---|" + "---:|" * 13,
    ]
    for lang in ("All", *LANGS):
        m = metrics([r for r in rows if lang == "All" or r["lang"] == lang])
        lines.append(
            "| "
            + lang
            + " | "
            + " | ".join(str(x) if isinstance(x, int) else pct(x) for x in m.values())
            + " |"
        )
    lines += [
        "",
        "Approximate 95% family bootstrap ranges. " + ", ".join(interval(rows)) + ".",
        "",
        "See [method](../../../datasets/README.md) and [per-case results](./"
        + split
        + ".csv).",
    ]
    (dest / f"{split}.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--split", choices=("dev", "holdout"), default="dev")
    run(parser.parse_args().split)
