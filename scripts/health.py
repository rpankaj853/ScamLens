"""Read public availability only. Never send an analysis or follow redirects."""

import json
import sys
import urllib.error
import urllib.request


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def check():
    opener = urllib.request.build_opener(NoRedirect)
    site = "https://getscamlens.netlify.app"
    endpoints = {
        "Frontend": site + "/",
        "API": "https://scamlens-production.up.railway.app/health",
        "Proxy": site + "/api/v1/features",
    }
    for name, url in endpoints.items():
        try:
            with opener.open(url, timeout=10) as response:
                body = response.read(65536)
                valid = response.status == 200
            if name == "Frontend":
                valid = valid and b"ScamLens" in body and b"/assets/" in body
            elif name == "API":
                valid = valid and json.loads(body).get("ok") is True
            else:
                flags = json.loads(body)
                valid = valid and all(
                    isinstance(flags.get(k), bool) for k in ("hybrid", "context")
                )
            if not valid:
                raise ValueError("Unexpected response")
        except (OSError, ValueError, AttributeError, urllib.error.URLError) as exc:
            print(f"- {name} failed ({type(exc).__name__})")
            return 1
        print(f"- {name} passed")
    return 0


if __name__ == "__main__":
    sys.exit(check())
