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
    "games/pau-overdrive/js/main.js",
    "games/pau-overdrive/adventure.js",
    "games/pau-overdrive/sw.js",
    "games/pau-overdrive/data/territories/pau.json",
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
source_main = source / "js/main.js"
source_adventure = source / "adventure.js"
source_sw = source / "sw.js"
source_manifest = source / "data/territories/pau.json"
source_roads = source / "data/pau-touyas-osm.json"
source_buildings = source / "data/pau-buildings-osm.json"
assert all(path.is_file() for path in (source_index, source_main, source_adventure, source_sw, source_manifest, source_roads, source_buildings)), "PAU source is missing a required runtime file"
manifest = json.loads(source_manifest.read_text(encoding="utf-8"))
roads_data = json.loads(source_roads.read_text(encoding="utf-8"))
buildings_data = json.loads(source_buildings.read_text(encoding="utf-8"))
assert manifest.get("schemaVersion") == 1 and manifest.get("id") == "pau", "Unexpected PAU territory manifest"
assert manifest.get("data", {}).get("roads") == "./data/pau-touyas-osm.json", "PAU manifest road dataset path is invalid"
assert manifest.get("data", {}).get("buildings") == "./data/pau-buildings-osm.json", "PAU manifest building dataset path is invalid"
assert len(manifest.get("bounds", {})) == 4 and manifest.get("center", {}).get("latitude") is not None, "PAU territory manifest is incomplete"
assert "ODbL" in roads_data.get("copyright", "") and len(roads_data.get("elements", [])) > 1000, "PAU road network snapshot is incomplete or missing its ODbL attribution"
building_elements = buildings_data.get("elements", [])
assert "ODbL" in buildings_data.get("copyright", "") and len(building_elements) > 1000, "PAU buildings snapshot is incomplete or missing its ODbL attribution"
assert sum(1 for item in building_elements if item.get("tags", {}).get("building") and len(item.get("geometry", [])) >= 4) > 200, "PAU buildings snapshot contains too few building footprints"

shutil.copyfile(source_index, game_dir / "index.html")
(game_dir / "js").mkdir(parents=True, exist_ok=True)
shutil.copyfile(source_main, game_dir / "js/main.js")
shutil.copyfile(source_adventure, game_dir / "adventure.js")
# The source service worker already precaches the manifest and core scripts.
# Add the two local OSM datasets so a first offline launch can load Pau without
# waiting for a network request or the IndexedDB map snapshot.
game_sw = source_sw.read_text(encoding="utf-8")
if "./data/pau-touyas-osm.json" not in game_sw or "./data/pau-buildings-osm.json" not in game_sw:
    match = re.search(r"const APP_FILES=\[(.*?)\];", game_sw, re.S)
    assert match, "Cannot find PAU Service Worker precache list"
    app_files = match.group(1)
    for asset in ("./data/pau-touyas-osm.json", "./data/pau-buildings-osm.json"):
        if asset not in app_files:
            app_files += ",\"" + asset + "\""
    game_sw = game_sw[:match.start(1)] + app_files + game_sw[match.end(1):]
(game_dir / "sw.js").write_text(game_sw, encoding="utf-8")
data_dir = game_dir / "data"
(data_dir / "territories").mkdir(parents=True, exist_ok=True)
shutil.copyfile(source_manifest, data_dir / "territories/pau.json")
shutil.copyfile(source_roads, data_dir / "pau-touyas-osm.json")
shutil.copyfile(source_buildings, data_dir / "pau-buildings-osm.json")
# The previous distribution embedded a large bootstrap map in its HTML. The
# current source uses the versioned territory manifest instead.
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
