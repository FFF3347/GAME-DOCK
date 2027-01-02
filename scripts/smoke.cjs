const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://127.0.0.1:8080';
/* Le Chromium headless-shell de la CI n'a pas le codec H.264 des trailers :
   on y vérifie le déclenchement du chargement (src posé au bon moment),
   et la lecture effective là où le codec existe (navigateurs réels). */
async function waitTrailer(pg,part){
 const h264=await pg.evaluate(()=>!!document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"'));
 await pg.waitForFunction(({part,h264})=>{const v=document.getElementById('bato-video');return v&&v.currentSrc.includes(part)&&(!h264||!v.paused)},{part,h264},{timeout:15000});
}
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const playRequests=[];page.on('request',r=>playRequests.push(r.url()));
  await page.goto(base);await page.locator('.external-play-card').first().waitFor();await page.waitForTimeout(700);
  /* Régression trailers/shots PLAY : hors écran, aucun MP4 ni shots-data
     EXPLORE téléchargé sur PLAY, pas d'autoplay, poster seul. */
  assert.equal(playRequests.some(u=>u.includes('.mp4')),false,'aucun trailer téléchargé hors écran');
  assert.equal(playRequests.some(u=>u.includes('shots-data.js')),false,'shots-data EXPLORE absent sur PLAY');
  assert.equal(await page.locator('#bato-video').getAttribute('autoplay'),null,'pas d\'attribut autoplay');
  assert.equal(await page.locator('#bato-video').evaluate(v=>v.paused&&!v.getAttribute('src')&&/\.jpg$/.test(v.poster)),true,'poster seul avant arrivée à l\'écran');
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
  /* Trailers automatiques à l'arrivée à l'écran, pause utilisateur durable. */
  await page.locator('#batocera').scrollIntoViewIfNeeded();
  await waitTrailer(page,'.mp4');
  await page.locator('#bato-pause').click();
  assert.equal(await page.locator('#bato-video').evaluate(v=>v.paused),true,'pause utilisateur');
  assert.match(await page.locator('#bato-pause').innerText(),/Lecture/);
  await page.locator('.bato-thumb').nth(2).click();await page.waitForTimeout(700);
  assert.equal(await page.locator('#bato-video').evaluate(v=>v.paused&&!v.getAttribute('src')),true,'changer de trailer en pause reste en pause, sans charger la vidéo');
  assert.match(await page.locator('#bato-title').innerText(),/AZURE-RUSH/);
  assert.match(await page.locator('#bato-video').evaluate(v=>v.poster),/azure-rush\.jpg$/);
  await page.locator('#bato-pause').click();
  await waitTrailer(page,'azure-rush.mp4');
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
  /* Régressions catalogue : recherche WORLD, filtre Simulation, Récents. */
  await page.locator('#search').fill('WORLD');
  assert.equal(await page.locator('.external-play-card').filter({has:page.locator('[data-fav="pau-overdrive"]')}).count(),1,'recherche WORLD trouve WORLD OVERDRIVE');
  await page.locator('#search').fill('');await page.locator('#category').selectOption('Simulation');
  assert.equal(await page.locator('.external-play-card').count(),1,'filtre Simulation');
  assert.equal(await page.locator('.external-play-card').filter({has:page.locator('[data-fav="tailfin"]')}).count(),1,'Simulation inclut TAILFIN');
  await page.locator('#category').selectOption('');
  await page.evaluate(()=>{const a=document.querySelector('a[data-recent="azure-rush"]');a.addEventListener('click',e=>e.preventDefault(),{capture:true,once:true});a.click()});
  await page.locator('[data-view=recent]').click();
  assert.equal(await page.locator('.external-play-card').count(),1,'Récents après lancement PLAY');
  assert.equal(await page.locator('.external-play-card').filter({has:page.locator('[data-fav="azure-rush"]')}).count(),1);
  await page.locator('[data-view=all]').click();
  await page.locator('#tv').click();assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('tv')),true);await page.locator('#tv').click();
  await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.equal(await page.locator('#mobile-nav').isVisible(),true);await page.locator('#mobile-nav button[data-service=lab]').click();assert.equal(await page.locator('body').getAttribute('data-service'),'lab');assert.equal(await page.locator('[data-lab=redline-descent] [data-fiche]').count(),1);await page.locator('[data-lab=redline-descent] [data-fiche]').click();assert.match(await page.locator('#detailcontent .eyebrow').innerText(),/V0\.4\.0/);assert.match(await page.locator('#detailcontent .fiche-hero figcaption').innerText(),/Visuel procédural · pas une capture du jeu/);assert.match(await page.locator('#detailcontent').innerText(),/Visuel procédural étiqueté « pas une capture du jeu »/);await page.locator('#detailclose').click();assert.equal(await page.locator('#details').evaluate(e=>e.open),false);await page.locator('#mobile-nav button[data-service=play]').click();assert.equal(await page.locator('body').getAttribute('data-service'),'play');
  const go=async name=>{await page.locator('header .service-nav button[data-service='+name+']').click();assert.equal(await page.locator('body').getAttribute('data-service'),name)};
  await page.setViewportSize({width:1280,height:720});await page.waitForFunction(()=>document.querySelectorAll('.external-play-card .shot-real').length===6);assert.equal(await page.locator('.external-play-card .shot-procedural').count(),0);assert.equal(await page.locator('header .service-nav button[data-service=lab]').count(),1);assert.equal(await page.locator('#mobile-nav button[data-service]').count(),6);assert.equal(await page.locator('button[data-service=kids]').count(),0);assert.match(await page.locator('header .bato-badge').innerText(),/V1\.7\.1 · OPTIMISÉ/);
  await go('discover');assert.equal(await page.locator('[data-external]').count(),34);await page.waitForFunction(()=>document.querySelectorAll('.external-card .shot-real').length>=30);assert.equal(await page.locator('.external-card .explore-play').count(),34);assert.equal(await page.locator('.external-card .explore-play[target="_blank"][rel="noopener noreferrer"]').count(),34);assert.equal(await page.locator('[data-external=tailfin]').count(),0);
  await go('lab');assert.equal(await page.locator('[data-lab=redline-descent]').count(),1);const labLink=page.locator('[data-lab=redline-descent] a.explore-play');assert.equal(await labLink.getAttribute('href'),'https://raw.githack.com/FFF3347/redline-descent/ac2fe5100796086916f39d09f2d2114c90eed9ef/index.html');assert.equal(await labLink.getAttribute('target'),'_blank');assert.equal(await labLink.getAttribute('rel'),'noopener noreferrer');assert.equal(await page.locator('[data-lab=redline-descent] .shot img').count(),1);
  await go('arena');assert.equal(await page.locator('.challenge').count(),0);assert.match(await page.locator('#service-content').innerText(),/ne collecte aucun score/);
  assert.match(await page.locator('#service-content .service-stats').innerText(),/^[1-9]\d*\s*Lancements enregistrés/,'ARENA compte le lancement PLAY');
  await go('studio');assert.equal(await page.locator('#service-content a[href*="github.com/FFF3347/"]').count(),7);assert.equal(await page.locator('#service-content a[target="_blank"][rel="noopener noreferrer"]').count(),6);
  const exported=page.waitForEvent('download');await page.locator('#export-data').click();assert.equal((await exported).suggestedFilename(),'game-dock-donnees.json');
  await go('offline');assert.equal(await page.locator('#service-content a[download]').count(),0);await page.locator('#prepare-offline').click();await page.waitForFunction(()=>document.querySelector('#offline-status').textContent.includes('Portail préparé'),{},{timeout:190000});await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.context().setOffline(true);await page.reload();await page.locator('#service-title').waitFor();assert.match(await page.locator('#service-title').innerText(),/hors connexion/);await page.context().setOffline(false);
  for(const name of ['discover','lab','arena','offline','studio','play']){await go(name);await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' mobile overflow');await page.setViewportSize({width:1280,height:720})}
  assert.deepEqual(errors,[]);console.log('PASS six live PLAY links, new-tab isolation, favorites, six services, offline portal and responsive layouts');
  /* reduced-motion : poster seul à l'écran, lecture manuelle ensuite. */
  const reducedCtx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  const reducedPage=await reducedCtx.newPage();reducedPage.on('pageerror',e=>errors.push(e.message));
  const reducedRequests=[];reducedPage.on('request',r=>reducedRequests.push(r.url()));
  await reducedPage.goto(base);await reducedPage.locator('#batocera').scrollIntoViewIfNeeded();await reducedPage.waitForTimeout(700);
  assert.equal(await reducedPage.locator('#bato-video').evaluate(v=>v.paused&&!v.getAttribute('src')&&/\.jpg$/.test(v.poster)),true,'reduced-motion : poster seul');
  assert.equal(reducedRequests.some(u=>u.includes('.mp4')),false,'reduced-motion : aucun MP4 téléchargé');
  assert.match(await reducedPage.locator('#bato-pause').innerText(),/Lecture/);
  await reducedPage.locator('#bato-pause').click();
  await waitTrailer(reducedPage,'.mp4');
  await reducedCtx.close();
  /* Sans IntersectionObserver : repli visible, auto par défaut conservée. */
  const noIoCtx=await browser.newContext({viewport:{width:1280,height:720}});
  const noIoPage=await noIoCtx.newPage();noIoPage.on('pageerror',e=>errors.push(e.message));
  await noIoPage.addInitScript(()=>{Object.defineProperty(window,'IntersectionObserver',{configurable:true,value:undefined})});
  await noIoPage.goto(base);
  await waitTrailer(noIoPage,'.mp4');
  await noIoCtx.close();
  console.log('PASS trailers: hors écran sans téléchargement, auto à l\'écran, pause durable, reduced-motion poster + lecture manuelle, repli sans IntersectionObserver');
  /* EXPLORE : échec shots-data réessayé au passage suivant, focus préservé. */
  const exploreCtx=await browser.newContext({viewport:{width:1280,height:720},serviceWorkers:'block'}); /* route Playwright ne voit pas les fetch du SW */
  const explorePage=await exploreCtx.newPage();explorePage.on('pageerror',e=>errors.push(e.message));
  let shotsAttempts=0;
  await explorePage.route(/shots-data\.js/,async route=>{shotsAttempts++;if(shotsAttempts===1){await route.abort()}else{await new Promise(r=>setTimeout(r,900));await route.continue()}});
  await explorePage.goto(base);await explorePage.locator('.external-play-card').first().waitFor();
  await explorePage.locator('header .service-nav button[data-service=discover]').click();
  await explorePage.waitForFunction(()=>document.querySelectorAll('[data-external]').length===34);
  await explorePage.waitForTimeout(500);
  assert.equal(shotsAttempts,1);
  await explorePage.locator('header .service-nav button[data-service=play]').click();
  await explorePage.locator('header .service-nav button[data-service=discover]').click();
  await explorePage.locator('#explore-search').focus();
  await explorePage.waitForFunction(()=>document.querySelectorAll('.external-card .shot-real').length>=30,{},{timeout:20000});
  assert.equal(shotsAttempts,2,'shots-data réessayé après échec');
  assert.equal(await explorePage.evaluate(()=>document.activeElement&&document.activeElement.id),'explore-search','focus préservé au re-rendu EXPLORE');
  await exploreCtx.close();
  console.log('PASS EXPLORE shots retry after failure and focus preserved; WORLD/Simulation/Récents/ARENA regressions');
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
