const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const base=process.env.TEST_URL||'http://127.0.0.1:8080';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base); await page.locator('.game').first().waitFor();
  assert.equal(await page.locator('.game').count(),3);
  assert(await page.locator('.brand img').evaluate(i=>i.complete&&i.naturalWidth>0));
  assert.match(await page.locator('h1').innerText(),/Des mondes à explorer/);
  assert.match(await page.locator('footer').innerText(),/V1\.2/);
  await page.locator('[data-fav]').first().click();await page.locator('[data-view=favorites]').click();assert.equal(await page.locator('.game').count(),1);
  await page.locator('[data-view=all]').click();await page.locator('#search').fill('asteroid');assert.equal(await page.locator('.game').count(),1);await page.locator('#search').fill('');
  await page.locator('[data-detail]').first().click();assert.equal(await page.locator('#details').evaluate(e=>e.open),true);await page.locator('#detailclose').click();
  await page.locator('#tv').click();assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('tv')),true);await page.locator('#tv').click();
  await page.locator('#featured [data-play]').click();await page.locator('#frame').waitFor();assert.equal(await page.locator('#player').evaluate(e=>e.open),true);
  await page.locator('#close').click();await page.locator('[data-view=recent]').click();assert.equal(await page.locator('.game').count(),1);
  await page.locator('[data-view=all]').click();await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);console.log('PASS portal controls and mobile overflow');
  await page.setViewportSize({width:1280,height:720});await fs.mkdir('assets/captures',{recursive:true});
  for(const [id,webgl] of [['squadron-mission-mars','webgl'],['lowlight-worlds','webgl2'],['lowlight-asteroid-belt-3d','webgl2']]){
    const game=await browser.newPage({viewport:{width:1280,height:720}});const err=[];game.on('pageerror',e=>err.push(e.message));
    await game.goto(base+'/games/'+id+'/index.html');
    assert(await game.evaluate(kind=>!!document.createElement('canvas').getContext(kind),webgl),'WebGL unavailable '+id);
    if(id==='lowlight-worlds'){await game.locator('#cards button').first().click();const flight=game.frameLocator('#game');await flight.locator('canvas').waitFor({timeout:30000});await flight.locator('canvas').click({force:true});await game.keyboard.press('ArrowUp');}
    else {await game.locator('#start').click();await game.locator('canvas').waitFor({timeout:30000});await game.keyboard.press('ArrowUp');}
    await game.waitForTimeout(3000);assert.deepEqual(err,[],id);await game.screenshot({path:'assets/captures/'+id+'.jpg',type:'jpeg',quality:82});console.log('PASS launch '+id);await game.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
