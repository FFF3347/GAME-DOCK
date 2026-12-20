#!/usr/bin/env python3
"""Import the latest public PAU-OVERDRIVE source and rebuild its offline distribution."""
from pathlib import Path
import re, shutil, subprocess, sys, os, json

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]).resolve()
source_sha = sys.argv[2].strip()
game_dir = root / "games/pau-overdrive"
game_dir.mkdir(parents=True, exist_ok=True)
marker_file = game_dir / "source-commit.txt"
required_pau_assets = (
    "games/pau-overdrive/data/pau-touyas-osm.json",
    "games/pau-overdrive/data/pau-buildings-osm.json",
)
required_pau_files_present = all((root / asset).is_file() for asset in required_pau_assets)
sw_path = root / "sw.js"
sw_has_pau_assets = all(asset in sw_path.read_text(encoding="utf-8") for asset in required_pau_assets)
if marker_file.exists() and marker_file.read_text().strip() == source_sha and required_pau_files_present and sw_has_pau_assets:
    print("PAU source unchanged and runtime datasets are present:", source_sha)
    if "GITHUB_OUTPUT" in os.environ:
        with open(os.environ["GITHUB_OUTPUT"], "a") as f: f.write("changed=false\n")
    sys.exit(0)

source_index = source / "index.html"
source_map = source / "data/pau-map.json"
source_roads = source / "data/pau-touyas-osm.json"
source_buildings = source / "data/pau-buildings-osm.json"
assert all(path.is_file() for path in (source_index, source_map, source_roads, source_buildings)), "PAU source is missing index.html or a required OSM data file"
source_html = source_index.read_text(encoding="utf-8")
map_text = source_map.read_text(encoding="utf-8")
map_data = json.loads(map_text)
roads_data = json.loads(source_roads.read_text(encoding="utf-8"))
buildings_data = json.loads(source_buildings.read_text(encoding="utf-8"))
assert map_data.get("name") == "Pau, France" and map_data.get("license") == "ODbL 1.0", "Unexpected OSM map metadata"
assert len(map_data.get("data", {}).get("elements", [])) > 500, "OSM snapshot is incomplete"
assert "ODbL" in roads_data.get("copyright", "") and len(roads_data.get("elements", [])) > 1000, "PAU road network snapshot is incomplete or missing its ODbL attribution"
building_elements = buildings_data.get("elements", [])
assert "ODbL" in buildings_data.get("copyright", "") and len(building_elements) > 1000, "PAU buildings snapshot is incomplete or missing its ODbL attribution"
assert sum(1 for item in building_elements if item.get("tags", {}).get("building") and len(item.get("geometry", [])) >= 4) > 200, "PAU buildings snapshot contains too few building footprints"
# Validate that the source game's embedded offline map is the same snapshot as its data file.
prefix = "const EMBEDDED_MAP="
assert source_html.count(prefix) == 1, "Unexpected PAU embedded map declaration"
pos = source_html.index(prefix) + len(prefix)
while source_html[pos].isspace(): pos += 1
assert source_html[pos] == "{", "PAU source does not contain a standalone embedded map"
start, depth, in_string, escaped = pos, 0, False, False
for i in range(pos, len(source_html)):
    ch = source_html[i]
    if in_string:
        if escaped: escaped = False
        elif ch == "\\": escaped = True
        elif ch == '"': in_string = False
    else:
        if ch == '"': in_string = True
        elif ch == "{": depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                embedded = json.loads(source_html[start:i + 1])
                break
else:
    raise AssertionError("Could not parse PAU embedded map")
assert embedded == map_data, "Embedded game map differs from data/pau-map.json"

shutil.copyfile(source_index, game_dir / "index.html")
# The small bootstrap snapshot is embedded in HTML. The expanded local road and
# building datasets are fetched at runtime and must ship with the standalone game.
data_dir = game_dir / "data"
data_dir.mkdir(parents=True, exist_ok=True)
shutil.copyfile(source_roads, data_dir / "pau-touyas-osm.json")
shutil.copyfile(source_buildings, data_dir / "pau-buildings-osm.json")
# Keep the bootstrap source JSON only for import-time validation.
redundant_map = game_dir / "pau-map.json"
if redundant_map.exists():
    redundant_map.unlink()

# Every imported source revision gets a fresh portal/cache revision so the offline
# Service Worker cannot keep serving the previous game build.
index = root / "index.html"
html = index.read_text(encoding="utf-8")
m = re.search(r"GAME-DOCK · V(\d+)\.(\d+)\.(\d+)", html)
assert m, "Cannot identify GAME-DOCK version in index.html"
major, minor, patch = map(int, m.groups())
old_version = f"{major}.{minor}.{patch}"
new_version = f"{major}.{minor}.{patch + 1}"
old_marker = f"offline-ready-v{major}{minor}{patch}"
new_marker = f"offline-ready-v{major}{minor}{patch + 1}"
html = html.replace(f"V{old_version}", f"V{new_version}")
html = html.replace(f"?v={old_version}b", f"?v={new_version}b")
html = html.replace(f"?v={old_version}", f"?v={new_version}")
index.write_text(html, encoding="utf-8")

sw_path = root / "sw.js"
sw = sw_path.read_text(encoding="utf-8")
assert f"game-dock-v{old_version}" in sw and old_marker in sw, "Service Worker cache version does not match portal version"
sw = sw.replace(f"game-dock-v{old_version}", f"game-dock-v{new_version}")
sw = sw.replace(old_marker, new_marker)
sw = sw.replace(f"?v={old_version}b", f"?v={new_version}b")
sw = sw.replace(f"?v={old_version}", f"?v={new_version}")
# These two datasets are fetched by the game during startup. Precache them so
# the real Pau map and its buildings also work after GAME-DOCK is taken offline.
files_anchor = "...['squadron-mission-mars','lowlight-worlds','lowlight-asteroid-belt-3d','pau-overdrive','tailfin'].flatMap(id=>['games/'+id+'/index.html','games/'+id+'/LICENSE'])"
if not all(asset in sw for asset in required_pau_assets):
    assert sw.count(files_anchor) == 1, "Cannot find GAME-DOCK Service Worker game asset list"
    sw = sw.replace(files_anchor, files_anchor + "," + ",".join(repr(asset) for asset in required_pau_assets), 1)
assert all(asset in sw for asset in required_pau_assets), "PAU OSM datasets are missing from the offline cache list"
sw_path.write_text(sw, encoding="utf-8")

services_path = root / "assets/services.js"
services = services_path.read_text(encoding="utf-8")
assert f"game-dock-v{old_version}" in services and old_marker in services, "Offline status version does not match Service Worker"
services = services.replace(f"game-dock-v{old_version}", f"game-dock-v{new_version}")
services = services.replace(old_marker, new_marker)
needle = f"<li><strong>V{old_version}</strong>"
entry = f"<li><strong>V{new_version}</strong> — PAU OVERDRIVE synchronisé automatiquement depuis son dépôt source ; distribution hors connexion reconstruite après validation.</li>"
assert needle in services, "Cannot find current portal journal entry"
services = services.replace(needle, entry + needle, 1)
services_path.write_text(services, encoding="utf-8")

readme_path = root / "README.md"
readme = readme_path.read_text(encoding="utf-8")
readme = readme.replace(f"# GAME-DOCK — V{old_version}", f"# GAME-DOCK — V{new_version}", 1)
section = """
## Synchronisation des projets personnels
PAU OVERDRIVE est importé automatiquement depuis FFF3347/PAU-OVERDRIVE (branche main) toutes les 15 minutes et à la demande via GitHub Actions. L'import vérifie le snapshot OSM, reconstruit la distribution autonome, exécute les tests de modèle et renouvelle le cache hors connexion. Le commit source importé est conservé dans games/pau-overdrive/source-commit.txt. Les projets externes restent de simples liens ; cette synchronisation concerne uniquement les dépôts personnels explicitement configurés.
"""
if "## Synchronisation des projets personnels" not in readme:
    readme += "\n" + section
readme_path.write_text(readme, encoding="utf-8")

marker_file.write_text(source_sha + "\n", encoding="utf-8")
print(f"PAU source imported: {source_sha}; GAME-DOCK {old_version} -> {new_version}")
if "GITHUB_OUTPUT" in os.environ:
    with open(os.environ["GITHUB_OUTPUT"], "a") as f: f.write("changed=true\n")
