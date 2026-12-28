"""Opt-in Google Safe Browsing v5. Only Google's fixed origin is contacted."""

import hashlib
import json
import os
import re
from collections import deque
from http.client import HTTPException, HTTPSConnection
from threading import Lock
from time import monotonic
from urllib.parse import urlencode, urlsplit

_guard = Lock()
_cache: dict[bytes, tuple[float, str]] = {}
_calls: deque[float] = deque()


def enabled():
    return os.getenv("ENABLE_SAFE_BROWSING") == "true" and bool(
        os.getenv("GOOGLE_SAFE_BROWSING_API_KEY", "").strip()
    )


def eligible(url: str):
    if len(url) > 2048 or not re.fullmatch(r"https?://[^\s?#@\\]+", url, re.IGNORECASE):
        return False
    try:
        parsed = urlsplit(url)
        host = parsed.hostname or ""
        return bool(
            parsed.netloc.lower() == host
            and len(host) <= 253
            and re.fullmatch(
                r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}", host
            )
            and not host.endswith(
                (".internal", ".local", ".localhost", ".lan", ".home", ".onion")
            )
        )
    except ValueError:
        return False


def query(url):
    conn = HTTPSConnection("safebrowsing.googleapis.com", timeout=4)
    try:
        conn.request(
            "GET",
            "/v5/urls:search?" + urlencode({"urls": url, "alt": "json"}),
            headers={
                "Accept": "application/json",
                "X-Goog-Api-Key": os.environ["GOOGLE_SAFE_BROWSING_API_KEY"],
            },
        )
        reply = conn.getresponse()
        if reply.status != 200:
            raise ValueError
        body = reply.read(65537)
        if len(body) > 65536:
            raise ValueError
        return json.loads(body)
    finally:
        conn.close()


def lookup(url: str):
    if not enabled():
        return "disabled"
    if not eligible(url):
        return "unsupported"
    digest = hashlib.sha256(url.encode()).digest()
    with _guard:
        now = monotonic()
        for k in [k for k, v in _cache.items() if v[0] <= now]:
            del _cache[k]
        if digest in _cache:
            return _cache[digest][1]
        while _calls and now - _calls[0] >= 60:
            _calls.popleft()
        if len(_calls) >= 10 or len(_cache) >= 4096:
            return "limited"
        _calls.append(now)
    try:
        data = query(url)
        if not isinstance(data, dict) or "error" in data:
            return "unavailable"
        ttl = data.get("cacheDuration")
        threats = data.get("threats", [])
        if not isinstance(ttl, str) or not re.fullmatch(
            r"\d{1,12}(?:\.\d{1,9})?s", ttl
        ):
            return "unavailable"
        if not isinstance(threats, list) or any(
            not isinstance(t, dict)
            or not isinstance(t.get("threatTypes"), list)
            or not t["threatTypes"]
            for t in threats
        ):
            return "unavailable"
        status = "possible_threat" if threats else "no_match"
        with _guard:
            _cache[digest] = (monotonic() + float(ttl[:-1]), status)
        return status
    except (OSError, HTTPException, ValueError, RecursionError, KeyError):
        return "unavailable"
