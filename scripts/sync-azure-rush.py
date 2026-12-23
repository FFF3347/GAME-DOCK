#!/usr/bin/env python3
from pathlib import Path
import json, os, shutil, sys

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]).resolve()
source_sha=sys.argv[2].strip()
game=root/"games/azure-rush"
marker=game/"source-commit.txt"
source_already_imported=marker.exists()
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
files=sorted(p.relative_to(root).as_posix() for p in game.rglob("*") if p.is_file() and p.name not in ("source-commit.txt","precache-manifest.json"))
(game/"precache-manifest.json").write_text(json.dumps(files,separators=(",",":"))+"\n",encoding="utf-8")

catalogue=root/"data/games.js"
lines=catalogue.read_text(encoding="utf-8").splitlines()
found=False
for i,line in enumerate(lines):
    if line.lstrip().startswith('{id:"azure-rush"'):
        start=line.index('version:"')+len('version:"')
        end=line.index('"',start)
        lines[i]=line[:start]+package.get("version","build")+line[end:]
        found=True
        break
assert found, "AZURE RUSH is missing from PLAY"
catalogue.write_text("\n".join(lines)+"\n",encoding="utf-8")

index=root/"index.html"
html=index.read_text(encoding="utf-8")
tag="GAME-DOCK · V"
pos=html.index(tag)+len(tag)
end=pos
while end<len(html) and (html[end].isdigit() or html[end]=="."): end+=1
old_version=html[pos:end]
parts=[int(x) for x in old_version.split(".")]
services_path=root/"assets/services.js"
services=services_path.read_text(encoding="utf-8")
first_import=(not source_already_imported and "AZURE RUSH intégré à PLAY" in services)
new_version=f"{parts[0]}.{parts[1]}.{parts[2]+1}"
old_marker="offline-ready-v"+old_version.replace(".","")
new_marker="offline-ready-v"+new_version.replace(".","")
html=html.replace(old_version,new_version).replace('id="total">05','id="total">06')
index.write_text(html,encoding="utf-8")

sw_path=root/"sw.js"
sw=sw_path.read_text(encoding="utf-8")
assert "game-dock-v"+old_version in sw and old_marker in sw
sw=sw.replace(old_version,new_version).replace(old_marker,new_marker)
sw_path.write_text(sw,encoding="utf-8")

services=services.replace(old_version,new_version).replace(old_marker,new_marker)
journal=f"<li><strong>V{new_version}</strong> — AZURE RUSH intégré à PLAY : build Three.js/Vite, synchronisation automatique depuis FFF3347/AZURE-RUSH et cache hors connexion.</li>"
if "AZURE RUSH intégré à PLAY" in services:
    pos=services.index("AZURE RUSH intégré à PLAY")
    start=services.rfind("<li>",0,pos)
    end=services.index("</li>",pos)+5
    services=services[:start]+journal+services[end:]
else:
    services=services.replace(f"<li><strong>V{new_version}</strong>",journal+f"<li><strong>V{new_version}</strong>",1)
services_path.write_text(services,encoding="utf-8")

readme=root/"README.md"
readme_lines=readme.read_text(encoding="utf-8").splitlines()
for i,line in enumerate(readme_lines):
    if line.startswith("# GAME-DOCK — V"):
        readme_lines[i]=f"# GAME-DOCK — V{new_version}"
        break
readme.write_text("\n".join(readme_lines)+"\n",encoding="utf-8")
print("Imported AZURE RUSH source "+source_sha+" into GAME-DOCK "+new_version)
if "GITHUB_OUTPUT" in os.environ:
    with open(os.environ["GITHUB_OUTPUT"],"a",encoding="utf-8") as f: f.write("changed=true\n")
