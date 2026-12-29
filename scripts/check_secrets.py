"""Reject common credential formats in tracked files without printing matches."""

import re
import subprocess
import sys
from pathlib import Path

KEY = re.compile(
    rb"sk-(?:proj-)?[a-zA-Z0-9_-]{32,}|AIza[\w-]{35}|gh[pousr]_[a-zA-Z0-9]{36,}"
    rb"|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"
    rb"|(?m:^[ \t]*(?:SCAMLENS_PROXY_SECRET|OPENAI_API_KEY|GOOGLE_SAFE_BROWSING_API_KEY)=[^\s]{16,})"
)


def risky(path):
    return (
        (path.name.startswith(".env") and path.name != ".env.example")
        or path.suffix in {".pem", ".key", ".sqlite3"}
        or ".private" in path.parts
        or (not path.is_symlink() and path.is_file() and KEY.search(path.read_bytes()))
    )


if __name__ == "__main__":
    files = subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")
    count = sum(bool(risky(Path(f))) for f in files if f)
    print(f"Tracked files with potential secrets: {count}")
    sys.exit(bool(count))
