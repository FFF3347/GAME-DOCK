#!/usr/bin/env python3
"""Stage the current PAU OVERDRIVE source in a temporary QA workspace; never edit portal files."""
from pathlib import Path
import json, shutil, sys

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]).resolve()
source_sha=sys.argv[2].strip()
game=root/"games/pau-overdrive"
required=("index.html","js/main.js","adventure.js","sw.js","data/territories/pau.json","data/pau-touyas-osm.json","data/pau-buildings-osm.json","LICENSE")
assert all((source/p).is_file() for p in required),"PAU source is missing a required runtime file"
manifest=json.loads((source/"data/territories/pau.json").read_text(encoding="utf-8"))
roads=json.loads((source/"data/pau-touyas-osm.json").read_text(encoding="utf-8"))
buildings=json.loads((source/"data/pau-buildings-osm.json").read_text(encoding="utf-8"))
assert manifest.get("schemaVersion")==1 and manifest.get("id")=="pau"
assert "ODbL" in roads.get("copyright","") and len(roads.get("elements",[]))>1000
assert "ODbL" in buildings.get("copyright","") and len(buildings.get("elements",[]))>1000
if game.exists(): shutil.rmtree(game)
shutil.copytree(source,game,ignore=shutil.ignore_patterns(".git","node_modules"))
(game/"source-commit.txt").write_text(source_sha+"\n",encoding="utf-8")
print("PAU OVERDRIVE staged for CI smoke only:",source_sha)
