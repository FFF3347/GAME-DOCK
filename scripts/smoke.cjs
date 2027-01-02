const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://127.0.0.1:8080';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base);await page.locator('.external-play-card').first().waitFor();
  assert.equal(await page.locator('.external-play-card').count(),6);
  assert.equal(await page.locator('#featured').isVisible(),true);
  const expected={
   'squadron-mission-mars':'https://fff3347.github.io/SQUADRON-Mission-Mars/',
   'lowlight-worlds':'https://fff3347.github.io/lowlight-worlds/',
   'lowlight-asteroid-belt-3d':'https://fff3347.github.io/LOWLIGHT-ASTEROID-BELT-3D/',
   'pau-overdrive':'https://fff3347.github.io/PAU-OVERDRIVE/',
   'azure-rush':'https://fff3347.github.io/AZURE-RUSH/',
   'tailfin':'https://fff3347.github.io/tailfin/'
  };
  for(const [id,url] of Object.entries(expected)){const card=page.locator('.external-play-card').filter({has:page.locator('[data-fav="'+id+'"]')});assert.equal(await card.count(),1,id);const link=card.locator('a.primary');assert.equal(await link.getAttribute('href'),url,id);assert.equal(await link.getAttribute('target'),'_blank',id);assert.equal(await link.getAttribute('rel'),'noopener noreferrer',id)}
  assert.equal(await page.locator('#magazine-hero').isVisible(),true);
  assert.match(await page.locator('#magazine-hero').innerText(),/WORLD OVERDRIVE/);
  assert.equal(await page.locator('#magazine-hero a.magazine-play').getAttribute('href'),'https://fff3347.github.io/PAU-OVERDRIVE/');
  assert.equal(await page.locator('.magazine-card [data-fiche]').count(),6);
  assert.equal(await page.locator('.magazine-card .patch-badge').count(),6);
  assert.equal(await page.locator('#magazine-more .magazine-more-card').count(),3);
  assert.doesNotMatch(await page.locator('#cards').innerText(),/undefined/,'aucun undefined sur les cartes PLAY (subtitle TAILFIN)');
  assert.equal(await page.locator('.external-play-card').filter({has:page.locator('[data-fav="tailfin"]')}).locator('.game-title small').innerText(),'');
  assert.match(await page.locator('#magazine-more .magazine-more-explore h3').innerText(),new RegExp('^'+await page.evaluate(()=>window.EXTERNAL_GAMES.length)+' productions externes'));
  await page.locator('[data-fiche="azure-rush"]').click();
  assert.equal(await page.locator('#details').evaluate(e=>e.open),true);
  assert.match(await page.locator('#detailcontent').innerText(),/AZURE RUSH/);
  assert.match(await page.locator('#detailcontent .eyebrow').innerText(),/V0\.6\.3/);
  assert.equal(await page.locator('#details').getAttribute('aria-labelledby'),'fiche-title');
  assert.match(await page.locator('#fiche-title').innerText(),/AZURE RUSH/);
  assert.match(await page.locator('#detailcontent').innerText(),/Notes de version/);
  assert.match(await page.locator('#detailcontent').innerText(),/Nouveau/);
  assert.match(await page.locator('#detailcontent').innerText(),/1 janvier 2027/);
  assert.equal(await page.locator('#detailcontent a.magazine-play').getAttribute('href'),'https://fff3347.github.io/AZURE-RUSH/');
  assert.equal(await page.locator('#detailcontent a.magazine-support').getAttribute('href'),'https://www.paypal.com/qrcodes/managed/1e6bf19e-b7ea-45c5-89d6-62e0c1f92a93?utm_source=consweb_more');
  assert.equal(await page.locator('#detailcontent .fiche-thumb').count(),2);
  await page.locator('#detailcontent .fiche-thumb').nth(1).click();
  assert.match(await page.locator('#fiche-hero-label').innerText(),/Carte de partage/);
  await page.locator('#detailclose').click();
  assert.equal(await page.locator('#details').evaluate(e=>e.open),false);
  await page.locator('[data-fiche="lowlight-asteroid-belt-3d"]').click();
  assert.match(await page.locator('#fiche-hero-label').innerText(),/Capture du site d’origine · miniature de présentation/);
  assert.doesNotMatch(await page.locator('#detailcontent .eyebrow').innerText(),/Prototype|V\d/);
  assert.match(await page.locator('#detailcontent').innerText(),/capture du site d’origine en miniature de présentation, étiquetée comme telle/);
  await page.locator('#detailclose').click();
  assert.equal(await page.locator('#details').evaluate(e=>e.open),false);
  assert.equal(await page.locator('button[data-play]').count(),0);
  assert.equal(await page.locator('button[data-fav="azure-rush"]').count(),1);
  await page.locator('#ambience-toggle').click();assert.equal(await page.locator('#ambience-toggle').getAttribute('aria-pressed'),'true');await page.locator('#ambience-toggle').click();
  assert(await page.locator('.brand img').evaluate(i=>i.complete&&i.naturalWidth>0));assert.match(await page.locator('h1').innerText(),/Des mondes à explorer/);assert.match(await page.locator('footer').innerText(),/V1\.7\.1 · OPTIMISÉ/);
  await page.locator('#system-button').click();assert.equal(await page.locator('#system-panel').evaluate(e=>e.open),true);
  for(const tab of ['catalogue','controles','reglages','sortie']){await page.locator('#sys-tab-'+tab).click();assert.equal(await page.locator('#sys-panel-'+tab).isVisible(),true,tab)}
  const support=page.locator('a.support-link, a.support-card');assert.equal(await support.count(),2);
  for(let i=0;i<2;i++){assert.equal(await support.nth(i).getAttribute('href'),'https://www.paypal.com/qrcodes/managed/1e6bf19e-b7ea-45c5-89d6-62e0c1f92a93?utm_source=consweb_more');assert.equal(await support.nth(i).getAttribute('target'),'_blank');assert.equal(await support.nth(i).getAttribute('rel'),'noopener noreferrer');assert.match(await support.nth(i).innerText(),/Soutenir via PayPal/)}
  assert.match(await page.locator('footer').innerText(),/Facultatif\. Le jeu reste gratuit\./);assert.match(await page.locator('#sys-panel-sortie').innerText(),/Facultatif\. Le jeu reste gratuit\./);
  await page.locator('#sys-tab-reglages').click();await page.locator('[data-sys-toggle=tv]').click();assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('tv')),true);await page.locator('[data-sys-toggle=tv]').click();assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('tv')),false);
  await page.locator('#sys-resume').click();assert.equal(await page.locator('#system-panel').evaluate(e=>e.open),false);
  await page.locator('#system-button').click();await page.locator('#sys-back').click();assert.equal(await page.locator('body').getAttribute('data-service'),'play');
  await page.locator('[data-fav="azure-rush"]').click();await page.locator('[data-fav="tailfin"]').click();await page.locator('[data-view=favorites]').click();assert.equal(await page.locator('.external-play-card').count(),2);await page.locator('[data-fav="tailfin"]').click();assert.equal(await page.locator('.external-play-card').count(),1);await page.locator('[data-view=all]').click();await page.locator('#search').fill('asteroid');assert.equal(await page.locator('.external-play-card').count(),1);await page.locator('#search').fill('');
  await page.locator('#tv').click();assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('tv')),true);await page.locator('#tv').click();
  await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.equal(await page.locator('#mobile-nav').isVisible(),true);await page.locator('#mobile-nav button[data-service=lab]').click();assert.equal(await page.locator('body').getAttribute('data-service'),'lab');assert.equal(await page.locator('[data-lab=redline-descent] [data-fiche]').count(),1);await page.locator('[data-lab=redline-descent] [data-fiche]').click();assert.match(await page.locator('#detailcontent .eyebrow').innerText(),/V0\.4\.0/);assert.match(await page.locator('#detailcontent .fiche-hero figcaption').innerText(),/Visuel procédural · pas une capture du jeu/);assert.match(await page.locator('#detailcontent').innerText(),/Visuel procédural étiqueté « pas une capture du jeu »/);await page.locator('#detailclose').click();assert.equal(await page.locator('#details').evaluate(e=>e.open),false);await page.locator('#mobile-nav button[data-service=play]').click();assert.equal(await page.locator('body').getAttribute('data-service'),'play');
  const go=async name=>{await page.locator('header .service-nav button[data-service='+name+']').click();assert.equal(await page.locator('body').getAttribute('data-service'),name)};
  await page.setViewportSize({width:1280,height:720});await page.waitForFunction(()=>document.querySelectorAll('.external-play-card .shot-real').length===6);assert.equal(await page.locator('.external-play-card .shot-procedural').count(),0);assert.equal(await page.locator('header .service-nav button[data-service=lab]').count(),1);assert.equal(await page.locator('#mobile-nav button[data-service]').count(),6);assert.equal(await page.locator('button[data-service=kids]').count(),0);assert.match(await page.locator('header .bato-badge').innerText(),/V1\.7\.1 · OPTIMISÉ/);
  await go('discover');assert.equal(await page.locator('[data-external]').count(),34);await page.waitForFunction(()=>document.querySelectorAll('.external-card .shot-real').length>=30);assert.equal(await page.locator('.external-card .explore-play').count(),34);assert.equal(await page.locator('.external-card .explore-play[target="_blank"][rel="noopener noreferrer"]').count(),34);assert.equal(await page.locator('[data-external=tailfin]').count(),0);
  await go('lab');assert.equal(await page.locator('[data-lab=redline-descent]').count(),1);const labLink=page.locator('[data-lab=redline-descent] a.explore-play');assert.equal(await labLink.getAttribute('href'),'https://raw.githack.com/FFF3347/redline-descent/ac2fe5100796086916f39d09f2d2114c90eed9ef/index.html');assert.equal(await labLink.getAttribute('target'),'_blank');assert.equal(await labLink.getAttribute('rel'),'noopener noreferrer');assert.equal(await page.locator('[data-lab=redline-descent] .shot img').count(),1);
  await go('arena');assert.equal(await page.locator('.challenge').count(),0);assert.match(await page.locator('#service-content').innerText(),/ne collecte aucun score/);
  await go('studio');assert.equal(await page.locator('#service-content a[href*="github.com/FFF3347/"]').count(),7);assert.equal(await page.locator('#service-content a[target="_blank"][rel="noopener noreferrer"]').count(),6);
  const exported=page.waitForEvent('download');await page.locator('#export-data').click();assert.equal((await exported).suggestedFilename(),'game-dock-donnees.json');
  await go('offline');assert.equal(await page.locator('#service-content a[download]').count(),0);await page.locator('#prepare-offline').click();await page.waitForFunction(()=>document.querySelector('#offline-status').textContent.includes('Portail préparé'),{},{timeout:190000});await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.context().setOffline(true);await page.reload();await page.locator('#service-title').waitFor();assert.match(await page.locator('#service-title').innerText(),/hors connexion/);await page.context().setOffline(false);
  for(const name of ['discover','lab','arena','offline','studio','play']){await go(name);await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' mobile overflow');await page.setViewportSize({width:1280,height:720})}
  assert.deepEqual(errors,[]);console.log('PASS six live PLAY links, new-tab isolation, favorites, six services, offline portal and responsive layouts');
  const installPage=await browser.newPage({viewport:{width:1280,height:720}});installPage.on('pageerror',e=>errors.push(e.message));
  await installPage.addInitScript(()=>{window.__installCalls=[];window.__installMode='ok';Object.defineProperty(navigator,'install',{configurable:true,value:opts=>{window.__installCalls.push(opts);return window.__installMode==='abort'?Promise.reject(Object.assign(new Error('annulé'),{name:'AbortError'})):Promise.resolve()}})});
  await installPage.goto(base);await installPage.locator('.external-play-card').first().waitFor();
  assert.equal(await installPage.locator('[data-install-card]').count(),0,'aucun bouton fiche sans manifeste déclaré');
  await installPage.locator('#install-button').click();
  assert.deepEqual(await installPage.evaluate(()=>window.__installCalls),[{manifest:'https://fff3347.github.io/GAME-DOCK/manifest.webmanifest'}],'appel direct exact, sans manifestId');
  assert.equal(await installPage.locator('#install-dialog').evaluate(e=>e.open),false);
  await installPage.evaluate(()=>{window.__installMode='abort'});await installPage.locator('#install-button').click();await installPage.waitForTimeout(50);
  assert.equal((await installPage.evaluate(()=>window.__installCalls)).length,2);assert.equal(await installPage.locator('#install-dialog').evaluate(e=>e.open),false,'AbortError sans pop-up de relance');
  await installPage.evaluate(()=>{window.__installMode='ok';window.GAMES[0].install={manifest:'https://fff3347.github.io/EXEMPLE/manifest.webmanifest'}});
  await installPage.locator('[data-view=all]').click();assert.equal(await installPage.locator('[data-install-card="squadron-mission-mars"]').count(),1,'bouton fiche PLAY si manifeste déclaré et API présente');
  await installPage.locator('[data-install-card="squadron-mission-mars"]').click();
  assert.deepEqual((await installPage.evaluate(()=>window.__installCalls)).at(-1),{manifest:'https://fff3347.github.io/EXEMPLE/manifest.webmanifest'});
  await installPage.evaluate(()=>{window.GAMES[0].install={manifest:'https://fff3347.github.io/EXEMPLE/manifest.webmanifest',manifestId:'https://fff3347.github.io/EXEMPLE/'}});
  await installPage.locator('[data-view=all]').click();await installPage.locator('[data-install-card="squadron-mission-mars"]').click();
  assert.deepEqual((await installPage.evaluate(()=>window.__installCalls)).at(-1),{manifest:'https://fff3347.github.io/EXEMPLE/manifest.webmanifest',manifestId:'https://fff3347.github.io/EXEMPLE/'});
  await installPage.evaluate(()=>{delete window.GAMES[0].install;window.LAB_GAMES[0].install={manifest:'https://fff3347.github.io/redline-descent/manifest.webmanifest'}});
  await installPage.locator('[data-view=all]').click();assert.equal(await installPage.locator('[data-install-card]').count(),0);
  await installPage.locator('header .service-nav button[data-service=lab]').click();assert.equal(await installPage.locator('[data-install-card="redline-descent"]').count(),1,'bouton fiche LAB si manifeste déclaré et API présente');
  await installPage.locator('[data-install-card="redline-descent"]').click();
  assert.deepEqual((await installPage.evaluate(()=>window.__installCalls)).at(-1),{manifest:'https://fff3347.github.io/redline-descent/manifest.webmanifest'});
  await installPage.close();
  const fallback=await browser.newPage({viewport:{width:1280,height:720}});fallback.on('pageerror',e=>errors.push(e.message));
  await fallback.addInitScript(()=>{Object.defineProperty(navigator,'install',{configurable:true,value:undefined})});
  await fallback.goto(base);await fallback.locator('.external-play-card').first().waitFor();
  await fallback.evaluate(()=>{window.GAMES[0].install={manifest:'https://fff3347.github.io/EXEMPLE/manifest.webmanifest'}});
  await fallback.locator('[data-view=all]').click();assert.equal(await fallback.locator('[data-install-card]').count(),0,'aucun bouton fiche sans navigator.install');
  await fallback.locator('#install-button').click();assert.equal(await fallback.locator('#install-dialog').evaluate(e=>e.open),true,'repli dialogue sans navigator.install');
  const help=await fallback.locator('#install-help').innerText();assert(help.length>0);assert.doesNotMatch(help,/sur iPhone/i);
  await fallback.locator('#install-close').click();await fallback.close();
  console.log('PASS install web: appel direct sans manifestId, AbortError silencieux, bouton fiche conditionnel PLAY/LAB, repli dialogue');
  const migration=await browser.newPage({viewport:{width:1280,height:720}});await migration.addInitScript(()=>{if(localStorage.getItem('game-dock-profiles-v1'))return;localStorage.setItem('game-dock-v1',JSON.stringify({favorites:['squadron-mission-mars'],recent:['squadron-mission-mars'],family:true,tv:false}));localStorage.setItem('game-dock-services-v1',JSON.stringify({launches:{'squadron-mission-mars':{count:5,last:'2026-12-19T15:00:00Z'}},records:{'squadron-mission-mars':900},notes:{'squadron-mission-mars':'Ancien carnet'}}))});
  await migration.goto(base);await migration.locator('.external-play-card').first().waitFor();assert.equal(await migration.locator('[data-fav="squadron-mission-mars"]').getAttribute('aria-pressed'),'true');await migration.locator('[data-view=favorites]').click();assert.equal(await migration.locator('.external-play-card').count(),1);assert.deepEqual(errors,[]);await migration.close();console.log('PASS legacy profile migration and preserved favorites');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
