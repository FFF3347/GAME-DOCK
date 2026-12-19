const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const squad=fs.readFileSync('games/squadron-mission-mars/index.html','utf8'),worlds=fs.readFileSync('games/lowlight-worlds/index.html','utf8');
for(const m of squad.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
const script=worlds.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(script);
const a=script.indexOf('const DATA='),b=script.indexOf('const items=',a);
const data=vm.runInNewContext(script.slice(a,b)+'\nDATA');
const start=script.indexOf('function createOrbitalTouch'),end=script.indexOf('function launch(key)',start);
const code=vm.runInNewContext(script.slice(start,end)+';orbitalWorldCode');
for(const [id,patches] of Object.entries(data.patches)){let s=data.base;for(const [a,b,v] of [...patches].reverse())s=s.slice(0,a)+v+s.slice(b);const result=code(s);new vm.Script('const MODE="normal";'+result);assert(result.includes('globalThis.DockTouch?.active'));assert(result.includes('globalThis.DockTouch?.boost'));assert(result.includes('&&U>0'));console.log('PASS world '+id)}
assert.equal(Object.keys(data.patches).length,13);
assert(squad.includes('orbitalTouch.active?orbitalTouch.x'));assert(squad.includes('gp.fire||orbitalTouch.fire'));assert(squad.includes('gp.boost||orbitalTouch.boost'));
console.log('PASS all touch integrations and script syntax');
