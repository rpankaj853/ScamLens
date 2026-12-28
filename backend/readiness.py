"""Evaluate the frozen synthetic set locally through FastAPI."""

import argparse
import csv
import hashlib
import os
from pathlib import Path

from fastapi.testclient import TestClient


def run(path):
    os.environ["ENABLE_OPENAI"] = "false"
    from main import app

    digests = {
        "readiness.psv": "a2575f0e6a546fc017e7c41083e684406a379df5a1f3989593d3579d1be0c258",
        "followup.psv": "f77eaaf8eb1c3c21fa924f1abaa8ba7f3b3f82b3110e14db62f459f062838000",
    }
    if hashlib.sha256(path.read_bytes()).hexdigest() != digests.get(path.name):
        raise ValueError("Unexpected fixture digest")
    langs = {"en", "hi", "hinglish"}
    print("family,label,en,hi,hinglish")
    with TestClient(app) as client, path.open(encoding="utf8") as f:
        for row in csv.DictReader(f, delimiter="|"):
            risks = []
            for lang in sorted(langs):
                res = client.post(
                    "/api/v1/analyses",
                    json={"text": row[lang], "explanation_language": lang},
                )
                res.raise_for_status()
                data = res.json()
                assert res.headers["cache-control"] == "no-store"
                assert set(data["translations"]) == langs - {lang}
                assert all(
                    t["risk"] == data["risk"] for t in data["translations"].values()
                )
                assert all(
                    0 <= h["start"] < h["end"] <= len(row[lang])
                    for h in data["findings"]
                )
                risks.append(data["risk"])
            print(row["family"], row["label"], *risks, sep=",")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--set", choices=["readiness", "followup"], default="readiness")
    run(
        Path(__file__).resolve().parents[1]
        / "datasets"
        / (parser.parse_args().set + ".psv")
    )
