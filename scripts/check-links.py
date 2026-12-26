#!/usr/bin/env python3
"""Check every external play/repo/fork URL in data/games.js still answers.

Keys may be bare (play:) or JSON-quoted ("play":); both forms are matched.

A destination that times out, fails DNS/TLS, or returns 404/410 fails the
run. Bot walls (401/403/429) are reported as warnings, not failures.
"""
import pathlib
import re
import sys
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
catalog = (ROOT / "data" / "games.js").read_text(encoding="utf-8")
urls = sorted(set(re.findall(r'"?(?:play|repo|fork)"?\s*:\s*"(https://[^"]+)"', catalog)))
print(f"{len(urls)} external URLs to check")
dead, warned = [], []
for url in urls:
    req = urllib.request.Request(url, method="GET", headers={"User-Agent": "GAME-DOCK link check"})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            print(f"OK   {resp.status} {url}")
    except urllib.error.HTTPError as e:
        if e.code in (401, 403, 429):
            warned.append((url, e.code)); print(f"WARN {e.code} {url} (possible bot wall)")
        else:
            dead.append((url, e.code)); print(f"DEAD {e.code} {url}")
    except Exception as e:  # DNS, TLS, timeout...
        dead.append((url, str(e))); print(f"DEAD {e} {url}")
if warned:
    print(f"\n{len(warned)} warning(s), check manually.")
if dead:
    print(f"\n{len(dead)} dead link(s):")
    for url, why in dead:
        print(f"  {url} -> {why}")
    sys.exit(1)
print("\nAll external links answer.")
