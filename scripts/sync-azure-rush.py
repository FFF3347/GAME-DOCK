#!/usr/bin/env python3
"""Stage the current AZURE RUSH build in a temporary QA workspace; never edit portal files."""
from pathlib import Path
import json, shutil, sys

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]).resolve()
source_sha=sys.argv[2].strip()
package=json.loads((source/"package.json").read_text(encoding="utf-8"))
assert package.get("name")=="azure-rush"
license_file=source/"LICENSE"
dist=source/"dist"
assert license_file.is_file() and "MIT License" in license_file.read_text(encoding="utf-8")
assert (dist/"index.html").is_file()
assert "/src/main.js" not in (dist/"index.html").read_text(encoding="utf-8")
game=root/"games/azure-rush"
if game.exists(): shutil.rmtree(game)
shutil.copytree(dist,game)
shutil.copyfile(license_file,game/"LICENSE")
(game/"source-commit.txt").write_text(source_sha+"\n",encoding="utf-8")
files=sorted(p.relative_to(root).as_posix() for p in game.rglob("*") if p.is_file() and p.name not in ("source-commit.txt","precache-manifest.json"))
(game/"precache-manifest.json").write_text(json.dumps(files,separators=(",",":"))+"\n",encoding="utf-8")
print("AZURE RUSH staged for CI smoke only:",source_sha)
