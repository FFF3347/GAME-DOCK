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
  const tailfinPage=await page.context().request.get(base+'/games/tailfin/index.html');assert(tailfinPage.ok());
  const tailfinManifestResponse=await page.context().request.get(base+'/games/tailfin/precache-manifest.json');assert(tailfinManifestResponse.ok());
  assert.doesNotMatch(await tailfinPage.text(),/og:image/);const tailfinFiles=await tailfinManifestResponse.json();assert(Array.isArray(tailfinFiles));if(tailfinFiles.length){assert(tailfinFiles.some(path=>path.endsWith('.js')));assert(tailfinFiles.some(path=>path.endsWith('.css')));assert(!tailfinFiles.some(path=>path.includes('/atlas/')));assert(!tailfinFiles.some(path=>path.endsWith('tailfin-flight.jpg')))}else{assert((await tailfinPage.text()).includes('fff3347.github.io/tailfin'))}
  assert.equal(await page.locator('.game').count(),6);
  assert.equal(await page.locator('button[data-fav="azure-rush"]').count(),1);
  const azurePage=await page.context().request.get(base+'/games/azure-rush/index.html');assert(azurePage.ok());assert.doesNotMatch(await azurePage.text(),/src\/main\.js/);
  const azureManifest=await page.context().request.get(base+'/games/azure-rush/precache-manifest.json');assert(azureManifest.ok());assert((await azureManifest.json()).some(path=>path.endsWith('.js')));
  assert.equal(await page.locator('.external-play-card').count(),0);
  assert.equal(await page.locator('#ambience-toggle').getAttribute('aria-pressed'),'false');
  assert.match(await page.locator('#ambience-toggle').innerText(),/Jazz : désactivé/);
  await page.locator('#ambience-toggle').click();assert.equal(await page.locator('#ambience-toggle').getAttribute('aria-pressed'),'true');
  assert.match(await page.locator('#ambience-toggle').innerText(),/Jazz : activé/);
  await page.locator('#ambience-toggle').click();assert.equal(await page.locator('#ambience-toggle').getAttribute('aria-pressed'),'false');
  assert(await page.locator('.brand img').evaluate(i=>i.complete&&i.naturalWidth>0));
  assert.match(await page.locator('h1').innerText(),/Des mondes à explorer/);
  assert.match(await page.locator('footer').innerText(),/V1\.6\.\d+/);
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
  await go('discover');assert(await page.locator('[data-external]').count()>=1);
  assert.equal(await page.locator('[data-external=rolling-start] a.primary').getAttribute('href'),'https://takjohn.github.io/rolling-start/');
  assert.equal(await page.locator('[data-external=tailfin]').count(),0);
  assert.equal(await page.locator('[data-external=swingverse]').count(),1);
  assert.equal(await page.locator('[data-external=swingverse] a.primary').getAttribute('href'),'https://swingverse.app/');
  assert.equal(await page.locator('[data-external=swingverse] a.primary').getAttribute('target'),'_blank');
  assert.equal(await page.locator('[data-external=swingverse] a[href="https://github.com/earthtojake/swingverse"]').count(),1);
  assert.equal(await page.locator('[data-external=sorpasso] a.primary').getAttribute('href'),'https://sorpasso.club/');
  assert.match(await page.locator('[data-external=sorpasso]').innerText(),/PC uniquement/);
  assert.equal(await page.locator('[data-external=rings-of-cronus] a.primary').getAttribute('href'),'https://jasonmichalas.github.io/rings-of-cronus/');
  assert.equal(await page.locator('[data-external=rings-of-cronus] a[href="https://github.com/JasonMichalas/rings-of-cronus"]').count(),1);
  assert.doesNotMatch(await page.locator('[data-external=rings-of-cronus]').innerText(),/PC uniquement/);
  
  assert.equal(await page.locator('#service-content [data-play]').count(),0);
  assert(await page.locator('#service-content a[target="_blank"][rel="noopener noreferrer"]').count()>=3);
  await page.reload();assert.equal(await page.locator('body').getAttribute('data-service'),'discover');
  await go('lab');assert.equal(await page.locator('[data-note]').count(),6);
  await page.locator('#note-squadron-mission-mars').fill('<test> & observation');await page.locator('[data-note=squadron-mission-mars] button[type=submit]').click();assert.match(await page.locator('#note-status-squadron-mission-mars').innerText(),/Note enregistrée/);
  await go('kids');assert.equal(await page.locator('#service-content [data-play]').count(),3);assert.match(await page.locator('.service-notice').innerText(),/accompagnement/);
  await page.locator('#service-content [data-play]').first().click();assert(await page.locator('#player').evaluate(e=>e.open));await page.locator('#close').click();
  await go('arena');assert.equal(await page.locator('.challenge').count(),4);await page.locator('#record-squadron-mission-mars').fill('750');await page.locator('[data-record=squadron-mission-mars] button[type=submit]').click();assert.match(await page.locator('.record').first().innerText(),/750/);
  await page.locator('#record-squadron-mission-mars').fill('100');await page.locator('[data-record=squadron-mission-mars] button[type=submit]').click();assert.match(await page.locator('.record').first().innerText(),/750/);
  await go('studio');assert.equal(await page.locator('#service-content a[href*="github.com/FFF3347/"]:not([href$="/GAME-DOCK"])').count(),6);assert.equal(await page.locator('#service-content a[href="https://github.com/FFF3347/GAME-DOCK"]').count(),1);assert.match(await page.locator('.service-stats').innerText(),/2/);
  const exported=page.waitForEvent('download');await page.locator('#export-data').click();assert.equal((await exported).suggestedFilename(),'game-dock-donnees.json');
  await go('offline');assert.equal(await page.locator('#service-content a[download]').count(),10);
  const download=page.waitForEvent('download');await page.locator('#service-content a[download]').first().click();assert.equal((await download).suggestedFilename(),'squadron-mission-mars.html');
  await page.locator('#prepare-offline').click();await page.waitForFunction(()=>document.querySelector('#offline-status').textContent.includes('Portail préparé'),{},{timeout:35000});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.context().setOffline(true);await page.reload();await page.locator('#service-title').waitFor();assert.match(await page.locator('#service-title').innerText(),/sans réseau/);
  await go('discover');assert(await page.locator('[data-external]').count()>=1);
  await go('lab');assert.equal(await page.locator('#note-squadron-mission-mars').inputValue(),'<test> & observation');
  await go('arena');assert.match(await page.locator('.record').first().innerText(),/750/);
  await go('kids');await page.locator('#service-content [data-play]').first().click();await page.frameLocator('#frame').locator('#menu').waitFor();await page.locator('#close').click();
  await page.context().setOffline(false);
  await page.setViewportSize({width:390,height:844});for(const name of ['discover','lab','kids','arena','offline','studio','play']){await go(name);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' mobile overflow')}
  assert.deepEqual(errors,[]);console.log('PASS all seven services, persistence, offline cache, downloads, export and mobile layouts');
  await page.close();
  // Fresh browser with a pre-existing V1.3 profile, to verify non-destructive migration.
  const migration=await browser.newPage({viewport:{width:1280,height:720}});
  const profileErrors=[];migration.on('pageerror',e=>profileErrors.push(e.message));
  await migration.addInitScript(()=>{if(window.top!==window||localStorage.getItem('game-dock-profiles-v1'))return;localStorage.setItem('game-dock-v1',JSON.stringify({favorites:['squadron-mission-mars'],recent:['squadron-mission-mars'],family:true,tv:false}));localStorage.setItem('game-dock-services-v1',JSON.stringify({launches:{'squadron-mission-mars':{count:5,last:'2026-12-19T15:00:00Z'}},records:{'squadron-mission-mars':900},notes:{'squadron-mission-mars':'Ancien carnet'}}))});
  await migration.goto(base);await migration.locator('.game').first().waitFor();
  const manifest=await migration.request.get(base+'/manifest.webmanifest');assert(manifest.ok());const manifestData=await manifest.json();assert.equal(manifestData.display,'standalone');assert.equal(manifestData.start_url,'./');for(const icon of manifestData.icons){const r=await migration.request.get(base+'/'+icon.src);assert(r.ok())}
  await migration.locator('#install-button').click();assert(await migration.locator('#install-dialog').evaluate(e=>e.open));assert((await migration.locator('#install-help').innerText()).length>10);await migration.locator('#install-close').click();
  await migration.locator('[data-view=favorites]').click();assert.equal(await migration.locator('.game').count(),1);
  await migration.locator('#profile-button').click();assert.equal(await migration.locator('#profile-name').inputValue(),'Joueur 1');
  await migration.locator('#profile-name').fill('Pilote A');await migration.locator('#profile-form button[type=submit]').click();
  await migration.locator('#new-profile').click();await migration.locator('#profile-name').fill('Pilote B');await migration.locator('#profile-avatar').selectOption('🌙');await migration.locator('#profile-theme').selectOption('retro');await migration.locator('#profile-form button[type=submit]').click();
  assert.equal(await migration.locator('body').getAttribute('data-theme'),'retro');assert.match(await migration.locator('#profile-button').innerText(),/Pilote B/);
  const selectedB=await migration.locator('#profile-select').inputValue();assert.notEqual(selectedB,'player-1');
  await migration.locator('#profile-close').click();await migration.locator('[data-view=favorites]').click();assert.equal(await migration.locator('.game').count(),0);
  await migration.locator('button[data-service=arena]').click();assert.equal(await migration.locator('.record').first().innerText(),'—');
  await migration.locator('#record-squadron-mission-mars').fill('123');await migration.locator('[data-record=squadron-mission-mars] button[type=submit]').click();assert.match(await migration.locator('.record').first().innerText(),/123/);
  await migration.locator('#profile-button').click();await migration.locator('#profile-select').selectOption('player-1');assert.equal(await migration.locator('body').getAttribute('data-theme'),'orbital');await migration.locator('#profile-close').click();assert.match(await migration.locator('.record').first().innerText(),/900/);
  await migration.locator('button[data-service=lab]').click();assert.equal(await migration.locator('#note-squadron-mission-mars').inputValue(),'Ancien carnet');
  await migration.locator('#profile-button').click();const downloaded=migration.waitForEvent('download');await migration.locator('#backup-download').click();const backup=await fs.readFile(await (await downloaded).path());const parsed=JSON.parse(backup);assert.equal(parsed.version,'1.4');assert.equal(parsed.snapshot.profiles.length,2);
  await migration.locator('#profile-name').fill('Modifié');await migration.locator('#profile-form button[type=submit]').click();
  await migration.locator('#restore-file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});await migration.waitForFunction(()=>document.querySelector('#restore-preview').textContent.includes('refusée'));assert(await migration.locator('#restore-confirm').isHidden());assert.equal(await migration.locator('#profile-name').inputValue(),'Modifié');
  await migration.locator('#restore-file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:backup});await migration.locator('#restore-confirm').waitFor();assert.equal(await migration.locator('#profile-name').inputValue(),'Modifié');await migration.locator('#restore-confirm').click();assert.equal(await migration.locator('#profile-name').inputValue(),'Pilote A');
  await migration.locator('#profile-select').selectOption(selectedB);await migration.locator('#profile-close').click();await migration.reload();assert.equal(await migration.locator('body').getAttribute('data-theme'),'retro');assert.match(await migration.locator('#profile-button').innerText(),/Pilote B/);
  await migration.locator('button[data-service=arena]').click();assert.match(await migration.locator('.record').first().innerText(),/123/);
  await migration.setViewportSize({width:390,height:844});await migration.locator('#profile-button').click();assert.equal(await migration.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.equal(await migration.locator('#profile-dialog').evaluate(e=>e.scrollWidth>e.clientWidth),false);await migration.locator('#profile-close').click();
  assert(await migration.evaluate(()=>!!localStorage.getItem('game-dock-v1')&&!!localStorage.getItem('game-dock-services-v1')));
  assert.deepEqual(profileErrors,[]);console.log('PASS manifest, profile migration and isolation, customization, backup preview/restore, mobile dialog');
  await migration.close();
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
