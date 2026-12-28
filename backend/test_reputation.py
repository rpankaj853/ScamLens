from urllib.parse import parse_qs, urlsplit

import pytest
from fastapi.testclient import TestClient

import reputation as rep
from main import app

client = TestClient(app)
url = "https://demo.invalid/a"


@pytest.fixture(autouse=True)
def fake(monkeypatch):
    monkeypatch.setenv("ENABLE_SAFE_BROWSING", "true")
    monkeypatch.setenv("GOOGLE_SAFE_BROWSING_API_KEY", "fixture")
    monkeypatch.setattr(rep, "_cache", {})
    monkeypatch.setattr(rep, "_calls", rep.deque())
    sent = []

    class Connection:
        def __init__(self, host, timeout):
            assert host == "safebrowsing.googleapis.com"

        def request(self, method, path, headers):
            assert method == "GET" and path.startswith("/v5/urls:search?")
            assert headers["X-Goog-Api-Key"] == "fixture"
            assert headers["Accept"] == "application/json"
            params = parse_qs(urlsplit(path).query)
            assert params.pop("alt") == ["json"]
            sent.append(params)

        def getresponse(self):
            return self

        status = 200

        def read(self, n):
            return b'{"cacheDuration":"60.5s"}'

        def close(self):
            pass

    monkeypatch.setattr(rep, "HTTPSConnection", Connection)
    return sent


def post(value=url, consent=True):
    return client.post("/api/v1/reputation", json={"url": value, "consent": consent})


def test_opt_in(fake, monkeypatch):
    data = client.post("/api/v1/analyses", json={"text": url}).json()
    assert data["links"][0]["reputation_check"] == "available"
    for value in [False, "true", 1, None]:
        assert post(consent=value).status_code == 422
    monkeypatch.delenv("GOOGLE_SAFE_BROWSING_API_KEY")
    assert post().json()["status"] == "disabled"
    assert not fake


@pytest.mark.parametrize(
    "value",
    [
        "http://a:b@demo.invalid",
        "https://demo.invalid/?token=private",
        "https://demo.invalid/#private",
        "https://127.0.0.1",
        "https://localhost",
        "https://device.local",
        "https://demo.invalid:123",
        "ftp://demo.invalid",
    ],
)
def test_private(value, fake):
    assert post(value).json()["status"] == "unsupported"
    assert not fake


def test_cache(fake, monkeypatch):
    now = 0
    monkeypatch.setattr(rep, "monotonic", lambda: now)
    for now in [0, 60, 61]:
        r = post()
        assert (
            r.json() == {"status": "no_match"}
            and r.headers["cache-control"] == "no-store"
        )
    assert fake == [{"urls": [url]}] * 2


def test_possible_threat(monkeypatch):
    monkeypatch.setattr(
        rep,
        "query",
        lambda _: {
            "cacheDuration": "120s",
            "threats": [{"url": url, "threatTypes": ["MALWARE"]}],
        },
    )
    assert post().json() == {"status": "possible_threat"}
    monkeypatch.setattr(rep, "query", lambda _: None)
    assert post().json() == {"status": "possible_threat"}


@pytest.mark.parametrize(
    "reply", [{}, {"cacheDuration": "30s", "threats": [{}]}, None, {"error": "bad key"}]
)
def test_invalid(monkeypatch, reply):
    monkeypatch.setattr(rep, "query", lambda _: reply)
    assert post().json()["status"] == "unavailable"


def test_timeout(monkeypatch):
    def fail(_):
        raise TimeoutError

    monkeypatch.setattr(rep, "query", fail)
    assert post().json()["status"] == "unavailable"


def test_limit(fake):
    for i in range(10):
        assert post(url + str(i)).json()["status"] == "no_match"
    assert post().json()["status"] == "limited"
    assert len(fake) == 10
