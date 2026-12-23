#!/usr/bin/env python3
from pathlib import Path
import json, os, re, shutil, sys

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]).resolve()
source_sha=sys.argv[2].strip()
game=root/"games/azure-rush"
marker=game/"source-commit.txt"
package=json.loads((source/"package.json").read_text(encoding="utf-8"))
assert package.get("name")=="azure-rush"
license_file=source/"LICENSE"
dist=source/"dist"
assert license_file.is_file() and "MIT License" in license_file.read_text(encoding="utf-8")
assert (dist/"index.html").is_file()
assert "/src/main.js" not in (dist/"index.html").read_text(encoding="utf-8")

if marker.is_file() and marker.read_text(encoding="utf-8").strip()==source_sha:
    if "GITHUB_OUTPUT" in os.environ:
        with open(os.environ["GITHUB_OUTPUT"],"a",encoding="utf-8") as f: f.write("changed=false\n")
    sys.exit(0)

if game.exists(): shutil.rmtree(game)
shutil.copytree(dist,game)
shutil.copyfile(license_file,game/"LICENSE")
(game/"source-commit.txt").write_text(source_sha+"\n",encoding="utf-8")
files=sorted(p.relative_to(root).as_posix() for p in game.rglob("*") if p.is_file() and p.name not in ("index.html","LICENSE","source-commit.txt","precache-manifest.json"))
(game/"precache-manifest.json").write_text(json.dumps(files,separators=(",",":"))+"\n",encoding="utf-8")

catalogue=root/"data/games.js"
data=catalogue.read_text(encoding="utf-8")
assert 'id:"azure-rush"' in data
data=re.sub(r'(\{id:"azure-rush"[^\\n]*?version:")[^"]+(")',lambda m:m.group(1)+package.get("version","build")+m.group(2),data,count=1)
catalogue.write_text(data,encoding="utf-8")

index=root/"index.html"
html=index.read_text(encoding="utf-8")
m=re.search(r"GAME-DOCK · V(\\d+)\\.(\\d+)\\.(\\d+)",html)
assert m
old=".".join(m.groups())
services_path=root/"assets/services.js"
services=services_path.read_text(encoding="utf-8")
first_import=(not marker.exists() and "AZURE RUSH intégré à PLAY" in services)
if first_import:
    new=old
else:
    a,b,c=map(int,m.groups())
    new=f"{a}.{b}.{c+1}"
old_marker="offline-ready-v"+old.replace(".","")
new_marker="offline-ready-v"+new.replace(".","")
html=html.replace(old,new).replace('id="total">05','id="total">06')
index.write_text(html,encoding="utf-8")

sw_path=root/"sw.js"
sw=sw_path.read_text(encoding="utf-8")
assert "game-dock-v"+old in sw and old_marker in sw
sw=sw.replace(old,new).replace(old_marker,new_marker)
sw_path.write_text(sw,encoding="utf-8")

services=services.replace(old,new).replace(old_marker,new_marker)
journal=f"<li><strong>V{new}</strong> — AZURE RUSH intégré à PLAY : build Three.js/Vite, synchronisation automatique depuis FFF3347/AZURE-RUSH et cache hors connexion.</li>"
if "AZURE RUSH intégré à PLAY" not in services:
    services=services.replace(f"<li><strong>V{new}</strong>",journal+f"<li><strong>V{new}</strong>",1)
services_path.write_text(services,encoding="utf-8")

readme=root/"README.md"
text=readme.read_text(encoding="utf-8")
text=re.sub(r"^# GAME-DOCK — V\\d+\\.\\d+\\.\\d+",f"# GAME-DOCK — V{new}",text,count=1,flags=re.M)
readme.write_text(text,encoding="utf-8")
print("Imported AZURE RUSH source "+source_sha+" into GAME-DOCK "+new)
if "GITHUB_OUTPUT" in os.environ:
    with open(os.environ["GITHUB_OUTPUT"],"a",encoding="utf-8") as f: f.write("changed=true\n")
