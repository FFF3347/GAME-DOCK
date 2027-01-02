'use strict';
/* GAME-DOCK V1.7.1 OPTIMISÉ — cache du portail seulement.
   Précache léger : coque + posters. shots-data.js (813 Ko gzip, EXPLORE)
   n'est pas précaché : cache runtime à la demande en EXPLORE.
   Les vidéos trailers ne passent pas par le cache (requêtes Range du
   lecteur : réseau direct, jamais de réponse partielle 206 en cache).
   Navigations : réseau d'abord, repli cache puis offline.html.
   Ressources statiques : cache d'abord, rafraîchissement en arrière-plan.
   Seules les réponses OK (200) entrent en cache : un 404/500 ne remplace
   jamais une bonne copie. */
const CACHE='game-dock-v1.7.1', SCOPE=self.registration.scope;
/* Noyau obligatoire : si un de ces fichiers manque, l'installation échoue
   et le portail n'est pas déclaré prêt hors connexion. */
const CORE=['./','index.html','offline.html','manifest.webmanifest',
'assets/style.css?v=1.7.1','assets/magazine.css?v=1.7.1','data/games.js?v=1.7.1','data/editorial.js?v=1.7.1',
'assets/services-model.js?v=1.7.1','assets/profiles-model.js?v=1.7.1','assets/profiles.js?v=1.7.1',
'assets/jazz.js?v=1.7.1','assets/shots.js?v=1.7.1','assets/shots-play.js?v=1.7.1','assets/app.js?v=1.7.1',
'assets/services.js?v=1.7.1','assets/seasonal.js?v=1.7.1','assets/share.js?v=1.7.1','assets/batocera.js?v=1.7.1',
'assets/system-panel.js?v=1.7.1','assets/magazine.js?v=1.7.1'];
/* Optionnels : un poster ou une page share manquant ne casse pas le précache. */
const OPTIONAL=['brand.html','credits.html',
'assets/trailers/world-overdrive.jpg','assets/trailers/azure-rush.jpg','assets/trailers/squadron.jpg',
'assets/trailers/lowlight.jpg','assets/trailers/tailfin.jpg','assets/trailers/game-dock.jpg',
'assets/brand/icon-192.png','assets/brand/icon-512.png','assets/brand/icon-maskable-512.png',
'assets/brand/logo-horizontal.svg','assets/brand/orbital.svg','assets/brand/app-icon.svg',
'assets/brand/apple-touch-icon.png','assets/brand/social.png','assets/captures/squadron-mission-mars.jpg',
'share/world-overdrive.html','share/azure-rush.html','share/squadron.html','share/lowlight.html',
'share/tailfin.html','share/game-dock.html'];
const FILES=[...CORE,...OPTIONAL];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const results=await Promise.allSettled(FILES.map(p=>cache.add(new URL(p,SCOPE).href)));
  const coreFailed=CORE.filter((p,i)=>results[i].status==='rejected');
  if(coreFailed.length){await caches.delete(CACHE);throw new Error('GAME-DOCK precache core failed: '+coreFailed.join(','))}
  await cache.put(new URL('assets/offline-ready-v171',SCOPE).href,new Response('ready'));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('game-dock-v')&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(SCOPE))return;
  /* Vidéos et requêtes Range : réseau direct, le cache ne sait pas servir
     du partiel et cache.put rejette les 206. */
  if(req.headers.has('range')||req.destination==='video'||new URL(req.url).pathname.endsWith('.mp4'))return;
  if(req.mode==='navigate'){
    event.respondWith((async()=>{
      try{
        const res=await fetch(req);
        if(res.ok){const cache=await caches.open(CACHE);await cache.put(req,res.clone()).catch(()=>{})}
        return res;
      }
      catch{const cache=await caches.open(CACHE);
        return (await cache.match(req,{ignoreSearch:true}))||(await cache.match(new URL('offline.html',SCOPE).href))||Response.error()}
    })());return;
  }
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const hit=await cache.match(req);
    const refresh=fetch(req).then(async res=>{
      if(res&&res.ok&&res.status===200)await cache.put(req,res.clone()).catch(()=>{});
      return res;
    }).catch(()=>null);
    if(hit){event.waitUntil(refresh);return hit}
    const res=await refresh;
    return res||Response.error();
  })());
});
