#!/usr/bin/env python3
"""Bump the GAME-DOCK portal version everywhere, in one go.

Usage: python3 scripts/release.py 1.6.53

Updates index.html (asset query strings + footer), sw.js (cache name,
precache query strings, offline marker), assets/services.js (offline
cache name + marker), README.md (title), docs/REPOSITORY.md
(revision + cache) and scripts/smoke.cjs (footer version assertion).
Prints every file changed; review, then commit.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
VERSION_RE = r"\d+\.\d+\.\d+"


def bump(path, patterns, version, marker):
    file = ROOT / path
    text = original = file.read_text(encoding="utf-8")
    for pattern, replacement in patterns:
        text, n = re.subn(pattern, replacement.format(v=version, m=marker), text)
        if n == 0:
            print(f"  !! no match in {path}: {pattern}")
    if text != original:
        file.write_text(text, encoding="utf-8")
        print(f"  updated {path}")
    else:
        print(f"  unchanged {path}")


def main():
    if len(sys.argv) != 2 or not re.fullmatch(VERSION_RE, sys.argv[1]):
        sys.exit("Usage: python3 scripts/release.py X.Y.Z")
    version = sys.argv[1]
    marker = version.replace(".", "")
    print(f"Bumping GAME-DOCK to V{version} (offline marker v{marker})")
    bump("index.html", [
        (rf"\?v={VERSION_RE}b?", "?v={v}"),
        (rf"GAME-DOCK · V{VERSION_RE}", "GAME-DOCK · V{v}"),
    ], version, marker)
    bump("sw.js", [
        (rf"game-dock-v{VERSION_RE}", "game-dock-v{v}"),
        (rf"\?v={VERSION_RE}b?", "?v={v}"),
        (r"offline-ready-v\d+", "offline-ready-v{m}"),
    ], version, marker)
    bump("assets/services.js", [
        (rf"game-dock-v{VERSION_RE}", "game-dock-v{v}"),
        (r"offline-ready-v\d+", "offline-ready-v{m}"),
    ], version, marker)
    bump("README.md", [
        (rf"# GAME-DOCK — V{VERSION_RE}", "# GAME-DOCK — V{v}"),
    ], version, marker)
    bump("docs/REPOSITORY.md", [
        (rf"— V{VERSION_RE}", "— V{v}"),
        (rf"game-dock-v{VERSION_RE}", "game-dock-v{v}"),
        (r"offline-ready-v\d+", "offline-ready-v{m}"),
    ], version, marker)
    bump("scripts/smoke.cjs", [
        (r"/V\d+\\.\d+\\.\d+/", "/V" + version.replace(".", r"\.") + "/"),
    ], version, marker)
    print("Done. Add a changelog entry in README.md, then commit.")


if __name__ == "__main__":
    main()
