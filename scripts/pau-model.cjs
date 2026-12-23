const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const game=path.join(root,'games','pau-overdrive');
const read=p=>fs.readFileSync(path.join(game,p),'utf8');
const html=read('index.html');
if(!fs.existsSync(path.join(game,'data','territories','pau.json'))){
  assert(html.includes('const EMBEDDED_MAP='),'PAU distribution must contain either the current territory manifest or the validated legacy embedded map');
  console.log('PASS PAU legacy distribution retained until the manifest-based source import runs');
  process.exit(0);
}
const main=read('js/main.js');
const adventure=read('adventure.js');
const sw=read('sw.js');
const manifest=JSON.parse(read('data/territories/pau.json'));
const marker=read('source-commit.txt').trim();
assert.match(marker,/^[a-f0-9]{40}$/i,'PAU source marker must be a full Git commit SHA');
assert(html.includes('src="./js/main.js"'),'PAU HTML must load its external game engine');
assert(html.includes('src="./adventure.js"'),'PAU HTML must load its adventure module');
assert(html.includes("navigator.serviceWorker.register('./sw.js'"),'PAU must register its scoped offline worker');
assert(main.includes("fetch('./data/territories/pau.json'"),'PAU engine must load the territory manifest');
assert(main.includes('loadTerritoryConfig')&&main.includes('loadDefaultTerritory'),'PAU territory loading pipeline is missing');
assert(adventure.length>5000,'PAU adventure module is unexpectedly small');
assert.equal(manifest.schemaVersion,1);
assert.equal(manifest.id,'pau');
assert.equal(manifest.data.roads,'./data/pau-touyas-osm.json');
assert.equal(manifest.data.buildings,'./data/pau-buildings-osm.json');
for(const asset of ['./index.html','./js/main.js','./adventure.js','./data/territories/pau.json']){
  assert(fs.existsSync(path.join(game,asset.slice(2))),`Missing PAU runtime asset: ${asset}`);
  assert(sw.includes(asset),`PAU offline worker does not precache ${asset}`);
  assert(fs.readFileSync(path.join(game,asset.slice(2))).length>0,`Empty PAU runtime asset: ${asset}`);
}
const rootSw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const filesStart=rootSw.indexOf('const FILES=[');
const filesEnd=rootSw.indexOf('];',filesStart)+2;
assert(filesStart>=0&&filesEnd>filesStart,'GAME-DOCK root Service Worker FILES array is missing');
const rootFiles=rootSw.slice(filesStart,filesEnd);
for(const asset of ['games/pau-overdrive/js/main.js','games/pau-overdrive/adventure.js','games/pau-overdrive/sw.js','games/pau-overdrive/data/territories/pau.json','games/pau-overdrive/data/pau-touyas-osm.json','games/pau-overdrive/data/pau-buildings-osm.json']){
  assert(rootFiles.includes(asset),`GAME-DOCK root offline cache is missing ${asset}`);
  assert.equal(rootFiles.split(asset).length-1,1,`GAME-DOCK root offline cache must contain ${asset} exactly once`);
}
console.log('PASS PAU territory manifest, runtime modules, source marker and offline precache');
