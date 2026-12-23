const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://127.0.0.1:8080';
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)console.error('HTTP '+r.status()+' '+r.url())});page.on('console',m=>{if(m.type()==='error')console.error('Browser console',m.text())});page.context().on('serviceworker',w=>w.on('console',m=>console.error('Service Worker console',m.text())));
  // Keep the smoke deterministic: local OSM roads/buildings are real fixtures;
  // optional remote IGN/Overpass/Enedis overlays are not part of this test.
  await page.route('https://**/*',async route=>{
   const url=new URL(route.request().url());
   if(['overpass-api.de','overpass.kumi.systems','overpass.private.coffee','overpass.nchc.org.tw'].includes(url.hostname))return route.fulfill({status:200,contentType:'application/json',body:'{"elements":[]}'});
   if(url.hostname==='data.geopf.fr')return route.fulfill({status:200,contentType:'application/json',body:'{"type":"FeatureCollection","features":[]}'});
   if(url.hostname==='opendata.enedis.fr')return route.fulfill({status:200,contentType:'application/json',body:'{"features":[]}'});
   return route.continue();
  });
  await page.goto(base+'/games/pau-overdrive/index.html');await page.waitForFunction(()=>window.overdrive);await page.waitForFunction(()=>window.overdrive&&window.overdrive.getState().map.buildings>200,null,{timeout:30000});
  const state=()=>page.evaluate(()=>overdrive.getState());let s=await state();
  assert.equal(s.map.source,'osm');assert.match(s.map.name,/Pau/);assert(s.map.edges>300);assert(s.map.buildings>200);assert(await page.evaluate(()=>!!overdrive.getSnapshot()?.source));
  console.log('PASS Pau real map playable graph',JSON.stringify(s.map));
  await page.locator('[data-mode=free]').click();await page.waitForFunction(()=>overdrive.getState().running);const start=await state();await page.keyboard.down('ArrowUp');try{await page.waitForFunction(({x,y})=>{const p=overdrive.getState().player;return Math.hypot(p.x-x,p.y-y)>2},{x:start.player.x,y:start.player.y},{timeout:12000})}catch(e){console.error('Drive diagnostics',JSON.stringify(await state()));throw e}finally{await page.keyboard.up('ArrowUp')}let p=await state();assert(Math.hypot(p.player.x-start.player.x,p.player.y-start.player.y)>2,'car movement');
  await page.keyboard.press('Escape');await page.locator('#garage').click();assert(await page.locator('[data-car]').count()>=4,'garage should expose at least four vehicles');await page.locator('#back').click();
  await page.locator('[data-mode=courier]').click();assert.equal((await state()).mission.type,'courier');await page.keyboard.press('Escape');
  await page.locator('[data-mode=trial]').click();assert.equal((await state()).mission.type,'trial');await page.keyboard.press('Escape');
  await page.locator('[data-mode=pursuit]').click();assert.equal((await state()).heat,2);await page.keyboard.press('Escape');await page.locator('#maps').click();
  await page.locator('#demo').click();assert.equal((await state()).map.source,'demo');await page.locator('#real-pau').click();await page.waitForFunction(()=>overdrive.getState().map.source==='osm'&&overdrive.getState().map.edges>300,null,{timeout:30000});assert.equal((await state()).map.source,'osm'); // Pau map reload returns to the main menu automatically.
  await page.locator('[data-mode=free]').waitFor();
  await page.locator('[data-mode=free]').click();await page.screenshot({path:'assets/captures/pau-overdrive.jpg',type:'jpeg',quality:85,timeout:15000});
  assert.deepEqual(errors,[]);console.log('PASS Pau controls, garage, missions, map restore and playable screenshot');
  await page.goto(base);await page.locator('.external-play-card').first().waitFor();
  const link=page.locator('.external-play-card').filter({has:page.locator('[data-fav="pau-overdrive"]')}).locator('a.primary');
  assert.equal(await link.getAttribute('href'),'https://fff3347.github.io/PAU-OVERDRIVE/');assert.equal(await link.getAttribute('target'),'_blank');
  await page.locator('#family').click();assert.equal(await page.locator('.external-play-card').count(),3);await page.locator('#family').click();
  assert.deepEqual(errors,[]);console.log('PASS PAU OVERDRIVE remains a direct PLAY link; no stale embedded launch');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
