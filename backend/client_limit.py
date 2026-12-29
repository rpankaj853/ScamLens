"""Authenticate Netlify's client address before making paid reservations."""

import hmac
import os
from ipaddress import ip_address, ip_network

from fastapi import Request


def client_key(request: Request) -> str | None:
    secret = os.getenv("SCAMLENS_PROXY_SECRET", "")
    if os.getenv("RAILWAY_PROJECT_ID") and (
        not secret
        or os.getenv("RAILWAY_VOLUME_MOUNT_PATH") != "/data"
        or os.getenv("SCAMLENS_BUDGET_DB") != "/data/budget.sqlite3"
    ):
        return None
    if secret:
        supplied = request.headers.get("x-scamlens-secret", "")
        if len(secret) < 32 or not hmac.compare_digest(
            secret.encode(), supplied.encode()
        ):
            return None
        raw = request.headers.get("x-scamlens-ip", "")
    else:
        # Local development and benchmarks keep only the existing global caps.
        return ""
    try:
        address = ip_address(raw)
    except ValueError:
        return None
    if address.version == 6:
        address = (
            address.ipv4_mapped
            or ip_network((address, 64), strict=False).network_address
        )
    return hmac.digest(secret.encode(), address.packed, "sha256").hex()
