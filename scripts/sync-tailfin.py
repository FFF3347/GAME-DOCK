#!/usr/bin/env python3
"""Build and import the public-preview Tailfin distribution into GAME-DOCK."""
from pathlib import Path
import json
import os
import re
import shutil
import sys

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]).resolve()
source_sha = sys.argv[2].strip()
game_dir = root / "games/tailfin"
marker = game_dir / "source-commit.txt"

package = json.loads((source / "package.json").read_text(encoding="utf-8"))
assert package.get("name") == "tailfin" and package.get("license") == "MIT", "Unexpected TAILFIN package metadata"
license_source = source / "LICENSE"
guide = source / "README-GAME-DOCK.md"
dist = source / "dist"
assert license_source.is_file() and "MIT License" in license_source.read_text(encoding="utf-8"), "TAILFIN MIT license missing"
assert guide.is_file() and "VITE_PUBLIC_PREVIEW=1" in guide.read_text(encoding="utf-8"), "TAILFIN public-preview instructions missing"
assert (dist / "index.html").is_file(), "TAILFIN build is missing dist/index.html"

if marker.is_file() and marker.read_text(encoding="utf-8").strip() == source_sha:
    print("TAILFIN source unchanged:", source_sha)
    if "GITHUB_OUTPUT" in os.environ:
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
            output.write("changed=false\n")
    sys.exit(0)

if game_dir.exists():
    shutil.rmtree(game_dir)
shutil.copytree(dist, game_dir)
shutil.copyfile(license_source, game_dir / "LICENSE")
# The GAME-DOCK public-preview guide excludes unreviewed atlas thumbnails and promo imagery.
# Rebuild from source whenever this allowlist changes.
atlas_dir = game_dir / "assets/atlas"
if atlas_dir.exists():
    shutil.rmtree(atlas_dir)
for promo_name in ("tailfin-flight.jpg", "tailfin-promo.jpg", "showcase.jpg"):
    for promo_file in game_dir.rglob(promo_name):
        promo_file.unlink()
assert not atlas_dir.exists(), "Unreviewed TAILFIN atlas images must not be redistributed"
assert not any(game_dir.rglob("tailfin-flight.jpg")), "TAILFIN promotional image must not be redistributed"
# Remove social metadata that would otherwise point to the excluded promotional image.
html_path = game_dir / "index.html"
html = html_path.read_text(encoding="utf-8")
html = re.sub(r'\\s*<meta\\s+property="og:image(?::(?:alt|width|height))?"[^>]*?/?>\\s*', "\\n", html)
html = re.sub(r'<meta name="twitter:card" content="summary_large_image"\\s*/?>', '<meta name="twitter:card" content="summary">', html)
assert "og:image" not in html, "TAILFIN promotional image metadata must be removed"
html_path.write_text(html, encoding="utf-8")
(game_dir / "source-commit.txt").write_text(source_sha + "\n", encoding="utf-8")

files = sorted(
    path.relative_to(root).as_posix()
    for path in game_dir.rglob("*")
    if path.is_file() and path.name not in ("precache-manifest.json", "index.html", "LICENSE")
)
(game_dir / "precache-manifest.json").write_text(
    json.dumps(files, ensure_ascii=False, separators=(",", ":")) + "\n",
    encoding="utf-8",
)

catalogue = root / "data/games.js"
catalogue_text = catalogue.read_text(encoding="utf-8")
short_sha = source_sha[:7]
lines = catalogue_text.splitlines()
found = False
for index, line in enumerate(lines):
    if line.lstrip().startswith('{id:"tailfin"'):
        lines[index] = re.sub(r'version:"[^"]+"', f'version:"Preview · {short_sha}"', line, count=1)
        found = True
        break
assert found, "TAILFIN is missing from the PLAY catalogue"
catalogue.write_text("\n".join(lines) + "\n", encoding="utf-8")

index_path = root / "index.html"
html = index_path.read_text(encoding="utf-8")
match = re.search(r"GAME-DOCK · V(\d+)\.(\d+)\.(\d+)", html)
assert match, "Cannot identify GAME-DOCK version"
old_version = ".".join(match.groups())
major, minor, patch = map(int, match.groups())
new_version = f"{major}.{minor}.{patch + 1}"
old_marker = "offline-ready-v" + old_version.replace(".", "")
new_marker = "offline-ready-v" + new_version.replace(".", "")
html = html.replace(old_version, new_version)
index_path.write_text(html, encoding="utf-8")

sw_path = root / "sw.js"
sw = sw_path.read_text(encoding="utf-8")
assert f"game-dock-v{old_version}" in sw and old_marker in sw, "Service Worker cache version mismatch"
sw = sw.replace(old_version, new_version).replace(old_marker, new_marker)
sw_path.write_text(sw, encoding="utf-8")

services_path = root / "assets/services.js"
services = services_path.read_text(encoding="utf-8")
assert f"game-dock-v{old_version}" in services and old_marker in services, "Offline status version mismatch"
services = services.replace(old_version, new_version).replace(old_marker, new_marker)
needle = f"<li><strong>V{new_version}</strong>"
entry = (
    f"<li><strong>V{new_version}</strong> — TAILFIN intégré à PLAY et synchronisé automatiquement "
    "depuis FFF3347/tailfin ; build WebGPU public preview et cache hors connexion reconstruits après validation.</li>"
)
assert needle in services, "Cannot find current portal journal entry"
services = services.replace(needle, entry + needle, 1)
services_path.write_text(services, encoding="utf-8")

readme_path = root / "README.md"
readme = readme_path.read_text(encoding="utf-8")
readme = readme.replace(f"# GAME-DOCK — V{old_version}", f"# GAME-DOCK — V{new_version}", 1)
readme_path.write_text(readme, encoding="utf-8")

print(f"TAILFIN source imported: {source_sha}; GAME-DOCK {old_version} -> {new_version}")
if "GITHUB_OUTPUT" in os.environ:
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
        output.write("changed=true\n")
