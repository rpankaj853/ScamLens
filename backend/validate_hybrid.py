"""One opt-in synthetic validation via FastAPI. No browser or arbitrary input."""

import argparse
import csv
import hashlib
import json
import os
from pathlib import Path
from time import monotonic, sleep, time
from unittest.mock import patch

from fastapi.testclient import TestClient

import hybrid_api
from main import app

ROOT = Path(__file__).resolve().parents[1]
PIN = "32e66d916431a639c590f915e1856d32e37b73b3b2317cdafeea7b1bc0178381"


def run(followup=False):
    name = "followup" if followup else "integration"
    cap = 18 if followup else 12
    pin = (
        "f77eaaf8eb1c3c21fa924f1abaa8ba7f3b3f82b3110e14db62f459f062838000"
        if followup
        else PIN
    )
    payload = (ROOT / f"datasets/{name}.psv").read_bytes()
    if hashlib.sha256(payload).hexdigest() != pin:
        raise ValueError("Unknown fixture data")
    cases = list(csv.DictReader(payload.decode().splitlines(), delimiter="|"))
    dest = ROOT / f"docs/evaluations/{name}.jsonl"
    original = hybrid_api.request
    history = (
        [json.loads(line) for line in dest.read_text().splitlines()]
        if dest.exists()
        else []
    )
    done = {
        (row["lang"], row["family"]) for row in history if row["status"] != "limited"
    }
    calls = [row["provider"] for row in history if row["provider"] is not None]
    if history and len(done) < len(cases) * 3:
        sleep(max(0, 62 - (time() - dest.stat().st_mtime)))
    window = []

    async def measured(tokens):
        if len(calls) >= cap:
            raise RuntimeError("Test allowance exhausted")
        window.append(monotonic())
        calls.append({})
        choice, usage = await original(tokens)
        calls[-1].update(
            usage=usage.model_dump() if usage else None,
            decision=choice.model_dump(exclude={"evidence"}) if choice else None,
        )
        return choice, usage

    with (
        dest.open("a") as file,
        patch.dict(os.environ, {"ENABLE_HYBRID": "true", "ENABLE_OPENAI": "true"}),
        patch.object(hybrid_api, "request", measured),
        TestClient(app) as client,
    ):
        if not hybrid_api.enabled():
            raise RuntimeError("No provider")

        for lang in ["en", "hi", "hinglish"]:
            for c in cases:
                if (lang, c["family"]) in done:
                    continue
                if len(window) >= 6:
                    sleep(max(0, 62 - (monotonic() - window[-6])))
                body = {"text": c[lang], "explanation_language": lang}
                base = client.post("/api/v1/analyses", json=body).json()
                n = len(calls)
                r = client.post(
                    "/api/v1/analyses", json={**body, "allow_hybrid": True}
                ).json()
                record = {
                    "family": c["family"],
                    "label": c["label"],
                    "lang": lang,
                    "rules": base["risk"],
                    "final": r["risk"],
                    "status": r["ai_status"],
                    "provider": calls[-1] if len(calls) > n else None,
                }
                file.write(json.dumps(record) + "\n")
                file.flush()
                print(lang, c["family"], r["ai_status"], r["risk"], flush=True)
                if r["ai_status"] in {"unavailable", "limited"}:
                    raise RuntimeError("Provider unavailable or limited")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--live", action="store_true", required=True)
    parser.add_argument("--followup", action="store_true")
    run(parser.parse_args().followup)
