from fastapi.testclient import TestClient

from main import app


def test_language_bundle(monkeypatch):
    monkeypatch.setenv("ENABLE_OPENAI", "false")
    response = TestClient(app).post(
        "/api/v1/analyses",
        json={"text": "📦 Parcel on hold. Pay ₹25 today. OTP: 123456"},
    )
    result = response.json()
    assert set(result["translations"]) == {"hi", "hinglish"}
    assert "123456" not in response.text
    for version in result["translations"].values():
        assert version["summary"] != result["summary"]
        for key in ["analysis_id", "risk", "redactions", "mode"]:
            assert version[key] == result[key]
        assert [(f["start"], f["end"]) for f in result["findings"]] == [
            (f["start"], f["end"]) for f in version["findings"]
        ]
