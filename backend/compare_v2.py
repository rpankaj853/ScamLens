"""Offline by default. Paid mode accepts only the frozen synthetic corpus."""

import argparse
import csv
import hashlib
import json
import random
from time import perf_counter

from pydantic import BaseModel

from classifier import PROMPT, Decision, hybrid
from evaluate import LANGS, ROOT, load, metrics, pct, score

OUT = ROOT / "docs/evaluations/v2"
FRESH = ROOT / "datasets/fresh.psv"
DIGEST = "10e297b2f63755ef5328f8e61aa15aa5bddd6790c13acce98f5c3f99bf64c631"


class Batch(BaseModel):
    decisions: list[Decision]


def fixtures():
    payload = FRESH.read_bytes()
    if hashlib.sha256(payload).hexdigest() != DIGEST:
        raise ValueError("Unapproved fixture digest")
    cases = list(csv.DictReader(payload.decode().splitlines(), delimiter="|"))
    if len(cases) != 30 or len({c["family"] for c in cases}) != 30:
        raise ValueError("Unexpected fixture set")
    # Keep translations of a family in separate requests.
    batches = []
    rng = random.Random(853)
    for lang in LANGS:
        order = cases.copy()
        rng.shuffle(order)
        batches.extend([(lang, order[i : i + 10]) for i in range(0, 30, 10)])
    return batches


def live():
    from dotenv import dotenv_values
    from openai import OpenAI

    batches = fixtures()
    directory = OUT / "responses"
    directory.mkdir(parents=True, exist_ok=True)
    with OpenAI(
        api_key=dotenv_values(ROOT / "backend/.env", interpolate=False)[
            "OPENAI_API_KEY"
        ],
        base_url="https://api.openai.com/v1",
        max_retries=0,
        timeout=40,
    ) as client:
        for n, (_, cases) in enumerate(batches):
            path = directory / f"{n}.json"
            if path.exists():
                continue
            lang = batches[n][0]
            content = [
                {"position": i, "message": case[lang]} for i, case in enumerate(cases)
            ]
            start = perf_counter()
            r = client.responses.parse(
                model="gpt-4.1-mini",
                temperature=0,
                store=False,
                max_output_tokens=640,
                instructions=PROMPT,
                input=json.dumps(content, ensure_ascii=False),
                text_format=Batch,
            )
            elapsed = perf_counter() - start
            parsed = r.output_parsed
            if not parsed or [d.position for d in parsed.decisions] != list(range(10)):
                raise ValueError("Incomplete or unordered batch")
            path.write_text(
                json.dumps(
                    {
                        "model": r.model,
                        "seconds": round(elapsed, 3),
                        "usage": r.usage.model_dump(),
                        "output": parsed.model_dump(),
                    },
                    indent=2,
                )
                + "\n"
            )
            print("Validated batch", n + 1, lang, flush=True)


def write(name, rows):
    replay = OUT / "replay"
    replay.mkdir(exist_ok=True)
    with (replay / f"{name}.csv").open("w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(rows)


def report():
    rows = []
    for n, (lang, cases) in enumerate(fixtures()):
        batch = Batch.model_validate(
            json.loads((OUT / "responses" / f"{n}.json").read_text())["output"]
        )
        for case, d in zip(cases, batch.decisions, strict=True):
            rule = score(case, lang)[0]
            model = {**rule, "risk": d.risk, "category": d.category, "signals": ""}
            combined = hybrid(rule, model)
            for arm, item in [("rules", rule), ("openai", model), ("hybrid", combined)]:
                rows.append({"arm": arm, **item})
    write("predictions", rows)
    table = []
    for arm in ("rules", "openai", "hybrid"):
        for lang in ("all", *LANGS):
            m = metrics(
                [r for r in rows if r["arm"] == arm and lang in ("all", r["lang"])]
            )
            table.append(
                {
                    "arm": arm,
                    "lang": lang,
                    **{
                        k: (pct(v) if isinstance(v, float) else v) for k, v in m.items()
                    },
                }
            )
    write("metrics", table)
    for split in ("dev", "holdout"):
        write(
            split,
            [score(c, l)[0] for c in load() if c["split"] == split for l in LANGS],
        )
    print((OUT / "replay" / "metrics.csv").read_text())


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--live", action="store_true")
    if parser.parse_args().live:
        from openai import OpenAIError

        try:
            live()
        except (OpenAIError, ValueError, TimeoutError) as exc:
            print("Stopped", type(exc).__name__, getattr(exc, "status_code", None))
            raise SystemExit(1) from None
    report()
