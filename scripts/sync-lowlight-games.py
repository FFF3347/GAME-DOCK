#!/usr/bin/env python3
"""Synchronize standalone LOWLIGHT/SQUADRON games into GAME-DOCK."""
from pathlib import Path
import os, re, shutil, sys

ROOT = Path(__file__).resolve().parents[1]
GAMES = {
    "squadron-mission-mars": "games/squadron-mission-mars",
    "lowlight-worlds": "games/lowlight-worlds",
    "lowlight-asteroid-belt-3d": "games/lowlight-asteroid-belt-3d",
}

sources = {}
for arg in sys.argv[1:]:
    if "=" not in arg:
        raise SystemExit(f"Invalid source argument: {arg}")
    game_id, source_path = arg.split("=", 1)
    if game_id not in GAMES:
        raise SystemExit(f"Unknown game id: {game_id}")
    sources[game_id] = Path(source_path).resolve()

changed = []
for game_id, destination in GAMES.items():
    source = sources.get(game_id)
    if source is None or not source.is_dir():
        print(f"SKIP {game_id}: source checkout unavailable")
        continue
    index_source = source / "index.html"
    license_source = source / "LICENSE"
    assert index_source.is_file() and license_source.is_file(), f"{game_id}: index.html or LICENSE missing"
    html = index_source.read_text(encoding="utf-8")
    assert "<html" in html.lower() and "</html>" in html.lower(), f"{game_id}: invalid standalone HTML"
    license_text = license_source.read_text(encoding="utf-8")
    assert "MIT License" in license_text or "MIT" in license_text, f"{game_id}: expected MIT license"
    sha = os.popen(f'git -C "{source}" rev-parse HEAD').read().strip()
    assert re.fullmatch(r"[0-9a-f]{40}", sha), f"{game_id}: cannot resolve source commit"
    target = ROOT / destination
    marker = target / "source-commit.txt"
    if marker.is_file() and marker.read_text(encoding="utf-8").strip() == sha:
        print(f"UNCHANGED {game_id}: {sha[:7]}")
        continue
    target.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(index_source, target / "index.html")
    shutil.copyfile(license_source, target / "LICENSE")
    marker.write_text(sha + "\\n", encoding="utf-8")
    changed.append((game_id, sha))
    print(f"UPDATED {game_id}: {sha[:7]}")

if not changed:
    print("All available LOWLIGHT/SQUADRON sources are unchanged.")
    if "GITHUB_OUTPUT" in os.environ:
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
            out.write("changed=false\\n")
    raise SystemExit(0)

# One portal/cache revision per synchronization run, regardless of how many
# source projects changed in the same run.
index_path = ROOT / "index.html"
index_html = index_path.read_text(encoding="utf-8")
match = re.search(r"GAME-DOCK · V(\\d+)\\.(\\d+)\\.(\\d+)", index_html)
assert match, "Cannot identify GAME-DOCK version in index.html"
major, minor, patch = map(int, match.groups())
old_version = f"{major}.{minor}.{patch}"
new_version = f"{major}.{minor}.{patch + 1}"
old_marker = f"offline-ready-v{major}{minor}{patch}"
new_marker = f"offline-ready-v{major}{minor}{patch + 1}"
index_html = index_html.replace(f"V{old_version}", f"V{new_version}")
index_html = index_html.replace(f"?v={old_version}b", f"?v={new_version}b")
index_html = index_html.replace(f"?v={old_version}", f"?v={new_version}")
index_path.write_text(index_html, encoding="utf-8")

sw_path = ROOT / "sw.js"
sw = sw_path.read_text(encoding="utf-8")
assert f"game-dock-v{old_version}" in sw and old_marker in sw, "Service Worker cache version mismatch"
sw = sw.replace(f"game-dock-v{old_version}", f"game-dock-v{new_version}")
sw = sw.replace(old_marker, new_marker)
sw = sw.replace(f"?v={old_version}b", f"?v={new_version}b")
sw = sw.replace(f"?v={old_version}", f"?v={new_version}")
sw_path.write_text(sw, encoding="utf-8")

services_path = ROOT / "assets/services.js"
services = services_path.read_text(encoding="utf-8")
assert f"game-dock-v{old_version}" in services and old_marker in services, "Offline status cache version mismatch"
services = services.replace(f"game-dock-v{old_version}", f"game-dock-v{new_version}")
services = services.replace(old_marker, new_marker)
needle = f"<li><strong>V{old_version}</strong>"
names = ", ".join(game_id.upper() for game_id, _ in changed)
entry = f"<li><strong>V{new_version}</strong> — {names} synchronisé(s) automatiquement depuis les dépôts source ; distributions hors connexion actualisées après validation.</li>"
assert needle in services, "Cannot find current portal journal entry"
services = services.replace(needle, entry + needle, 1)
services_path.write_text(services, encoding="utf-8")

readme_path = ROOT / "README.md"
readme = readme_path.read_text(encoding="utf-8")
readme = re.sub(r"^# GAME-DOCK — V[0-9.]+$", f"# GAME-DOCK — V{new_version}", readme, count=1, flags=re.M)
section = """
## Synchronisation automatique des jeux PLAY
SQUADRON — Mission Mars, LOWLIGHT — Worlds et LOWLIGHT — Asteroid Belt 3D sont synchronisés depuis leurs dépôts source (branche main) toutes les 15 minutes et à la demande via GitHub Actions. Chaque import vérifie le commit source, copie le HTML autonome et sa licence MIT, puis renouvelle la version du portail et le cache hors connexion. Les commits importés sont conservés dans `games/<jeu>/source-commit.txt`. SQUADRON étant privé, le workflow nécessite le secret GitHub `SQUADRON_SOURCE_TOKEN` (accès Contents: read) dans GAME-DOCK ; les deux dépôts LOWLIGHT publics sont synchronisés sans secret.
"""
if "## Synchronisation automatique des jeux PLAY" in readme:
    readme = re.sub(r"## Synchronisation automatique des jeux PLAY[\\s\\S]*?(?=\\n## |$)", section.strip(), readme, count=1)
else:
    readme += "\\n" + section
readme_path.write_text(readme, encoding="utf-8")

print(f"Imported {len(changed)} source project(s); GAME-DOCK {old_version} -> {new_version}")
if "GITHUB_OUTPUT" in os.environ:
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
        out.write("changed=true\\n")
