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
  assert.match(await page.locator('footer').innerText(),/V1\.3/);
  await page.locator('[data-fav]').first().click();await page.locator('[data-view=favorites]').click();assert.equal(await page.locator('.game').count(),1);
  await page.locator('[data-view=all]').click();await page.locator('#search').fill('asteroid');assert.equal(await page.locator('.game').count(),1);await page.locator('#search').fill('');
  await page.locator('[data-detail]').first().click();assert.equal(await page.locator('#details').evaluate(e=>e.open),true);await page.locator('#detailclose').click();
  await page.locator('#tv').click();assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('tv')),true);await page.locator('#tv').click();
  await page.locator('#featured [data-play]').click();await page.locator('#frame').waitFor();assert.equal(await page.locator('#player').evaluate(e=>e.open),true);
  await page.locator('#close').click();await page.locator('[data-view=recent]').click();assert.equal(await page.locator('.game').count(),1);
  await page.locator('[data-view=all]').click();await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);console.log('PASS portal controls and mobile overflow');
  await page.setViewportSize({width:1280,height:720});
  const go=async name=>{await page.locator('button[data-service='+name+']').click();assert.equal(await page.locator('body').getAttribute('data-service'),name)};
  await go('lab');assert.equal(await page.locator('[data-note]').count(),3);
  await page.locator('#note-squadron-mission-mars').fill('<test> & observation');await page.locator('[data-note=squadron-mission-mars] button[type=submit]').click();assert.match(await page.locator('#note-status-squadron-mission-mars').innerText(),/Note enregistrée/);
  await go('kids');assert.equal(await page.locator('#service-content [data-play]').count(),3);assert.match(await page.locator('.service-notice').innerText(),/accompagnement/);
  await page.locator('#service-content [data-play]').first().click();assert(await page.locator('#player').evaluate(e=>e.open));await page.locator('#close').click();
  await go('arena');assert.equal(await page.locator('.challenge').count(),4);await page.locator('#record-squadron-mission-mars').fill('750');await page.locator('[data-record=squadron-mission-mars] button[type=submit]').click();assert.match(await page.locator('.record').first().innerText(),/750/);
  await page.locator('#record-squadron-mission-mars').fill('100');await page.locator('[data-record=squadron-mission-mars] button[type=submit]').click();assert.match(await page.locator('.record').first().innerText(),/750/);
  await go('studio');assert.equal(await page.locator('#service-content a[href*="github.com/FFF3347/"]').count(),4);assert.match(await page.locator('.service-stats').innerText(),/2/);
  const exported=page.waitForEvent('download');await page.locator('#export-data').click();assert.equal((await exported).suggestedFilename(),'game-dock-donnees.json');
  await go('offline');assert.equal(await page.locator('#service-content a[download]').count(),6);
  const download=page.waitForEvent('download');await page.locator('#service-content a[download]').first().click();assert.equal((await download).suggestedFilename(),'squadron-mission-mars.html');
  await page.locator('#prepare-offline').click();await page.waitForFunction(()=>document.querySelector('#offline-status').textContent.includes('Portail préparé'),{},{timeout:35000});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.context().setOffline(true);await page.reload();await page.locator('#service-title').waitFor();assert.match(await page.locator('#service-title').innerText(),/sans réseau/);
  await go('lab');assert.equal(await page.locator('#note-squadron-mission-mars').inputValue(),'<test> & observation');
  await go('arena');assert.match(await page.locator('.record').first().innerText(),/750/);
  await go('kids');await page.locator('#service-content [data-play]').first().click();await page.frameLocator('#frame').locator('#menu').waitFor();await page.locator('#close').click();
  await page.context().setOffline(false);
  await page.setViewportSize({width:390,height:844});for(const name of ['lab','kids','arena','offline','studio','play']){await go(name);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' mobile overflow')}
  assert.deepEqual(errors,[]);console.log('PASS all six services, persistence, offline cache, downloads, export and mobile layouts');
  await page.close();
  await fs.mkdir('assets/captures',{recursive:true});
  for(const [id,webgl] of [['squadron-mission-mars','webgl'],['lowlight-worlds','webgl2'],['lowlight-asteroid-belt-3d','webgl2']]){
    const game=await browser.newPage({viewport:{width:640,height:360}});const err=[];game.on('pageerror',e=>err.push(e.message));
    await game.goto(base+'/games/'+id+'/index.html');
    assert(await game.evaluate(kind=>!!document.createElement('canvas').getContext(kind),webgl),'WebGL unavailable '+id);
    if(id==='lowlight-worlds'){await game.locator('#cards button').first().click();const flight=game.frameLocator('#game');await flight.locator('canvas').waitFor({timeout:30000});await flight.locator('canvas').waitFor({state:'visible',timeout:30000});}
    else {await game.locator('#start').click();await game.locator('canvas').waitFor({timeout:30000});await game.keyboard.press('ArrowUp');}
    await game.waitForTimeout(1000);assert.deepEqual(err,[],id);console.log('PASS launch '+id);try{await game.screenshot({path:'assets/captures/'+id+'.jpg',type:'jpeg',quality:82,timeout:10000})}catch(e){console.warn('Optional capture unavailable '+id+': '+e.message)}await game.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
