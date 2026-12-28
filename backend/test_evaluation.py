from evaluate import LANGS, TAXONOMY, load, metrics


def test_frozen_split():
    families = load()
    assert len(families) == len({f["family"] for f in families}) == 80
    assert len({f[l] for f in families for l in LANGS}) == 240
    assert sum(f["split"] == "holdout" for f in families) == 20
    for f in families:
        assert f["label"] in {"scam", "benign", "ambiguous"}
        assert f["split"] in {"dev", "holdout"}
        assert (f["category"] in TAXONOMY) == (f["label"] == "scam")
        assert all(f[l].strip() for l in LANGS)


def test_abstentions():
    rows = [
        {"label": l, "risk": r, "expected": "job", "category": "other"}
        for l, r in [
            ("scam", "inconclusive"),
            ("scam", "suspicious"),
            ("benign", "high_risk"),
            ("benign", "inconclusive"),
            ("ambiguous", "high_risk"),
            ("ambiguous", "inconclusive"),
        ]
    ]
    m = metrics(rows)
    assert (
        m["precision"]
        == m["recall"]
        == m["f1"]
        == m["fpr"]
        == m["fnr"]
        == m["ambiguous"]
        == m["abstain"]
        == 0.5
    )
    assert m["strict"] == 0.25 and m["tn"] == 0
    assert metrics(rows[:1])["precision"] is None
