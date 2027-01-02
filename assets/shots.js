'use strict';
/* Visuels des fiches PLAY et EXPLORE.
   - Capture réelle uniquement quand les droits sont clairs : nos productions
     (poster du trailer validé, capture Squadron) et 4 productions EXPLORE
     dont le dépôt d'origine est sous licence MIT vérifiée le 28/12/2026
     (image chargée depuis le dépôt d'origine, épinglée sur un commit,
     aucun fichier copié dans GAME-DOCK).
   - Partout ailleurs : visuel procédural généré ici, étiqueté comme tel.
     Ce n'est pas une capture du jeu et il ne prétend pas l'être. */
(()=>{
 const SELF=document.currentScript?document.currentScript.src:location.href;
 const raw=(owner,repo,sha,path)=>'https://raw.githubusercontent.com/'+owner+'/'+repo+'/'+sha+'/'+path;
 const REAL={
  /* PLAY — nos productions */
  'squadron-mission-mars':{src:'assets/captures/squadron-mission-mars.jpg',label:'Capture en jeu'},
  'pau-overdrive':{src:'assets/trailers/world-overdrive.jpg',label:'Image du jeu · poster du trailer'},
  'azure-rush':{src:'assets/trailers/azure-rush.jpg',label:'Image du jeu · poster du trailer'},
  'lowlight-worlds':{src:'assets/trailers/lowlight.jpg',label:'Image du jeu · poster du trailer'},
  'tailfin':{src:'assets/trailers/tailfin.jpg',label:'Image du jeu · poster du trailer'},
  /* EXPLORE — licence MIT vérifiée dans le dépôt d'origine */
  'rolling-start':{src:raw('takJohn','rolling-start','268f4cd78d0684d9e8f5766d65ce66959d12a096','screenshots/harbour-city.jpg'),label:'Capture en jeu · MIT · dépôt d’origine'},
  'swingverse':{src:raw('earthtojake','swingverse','3760bcda05e98f475e29cfc59ce270ed858d2ac5','share/card.jpg'),label:'Visuel officiel du jeu · MIT · dépôt d’origine'},
  'open-shanshui':{src:raw('flowith-ai','OpenShanshui','a468ff02c67ef5e705d9072b2dd2dfb31346e6f4','docs/web-demo.jpg'),label:'Capture de la démo web · MIT · dépôt d’origine'},
  'sprite-stacking-gallery':{src:raw('danielwh2','ply2d','ff25a42226608bbe260a7e44b9a68554c56145b4','media/hero-dark.png'),label:'Visuel officiel · MIT · dépôt d’origine'}
 };
 const PALETTES={
  'Conduite & course':['#0b1e3a','#1450a0','#61d9eb','#ffd166'],
  'Exploration & mondes':['#0a2436','#17617a','#7ed2f7','#e8f6ff'],
  'Action & combat':['#2a0f1e','#7a1f3d','#ff7a59','#ffd166'],
  'Simulation & vie':['#0d2b1d','#1f6f4a','#8fe3b0','#fff3b0'],
  'Réflexion & énigmes':['#1c1440','#4a3a9e','#aa9cf5','#ffe8ff'],
  'Art & expériences':['#26103a','#6d2a8a','#ff9de2','#a0f0ff']
 };
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function hash(s){let h=2166136261;for(const ch of s){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
 function rng(seed){let a=seed;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
 function procedural(g){
  const group=g.group||'Exploration & mondes';
  const [bg,mid,accent,light]=PALETTES[group]||PALETTES['Exploration & mondes'];
  const r=rng(hash(g.id));
  const stars=Array.from({length:26},()=>'<circle cx="'+(r()*640).toFixed(0)+'" cy="'+(r()*190).toFixed(0)+'" r="'+(0.8+r()*1.8).toFixed(1)+'" fill="'+light+'" opacity="'+(0.35+r()*0.6).toFixed(2)+'"/>').join('');
  const ridge=(base,amp,fill,op)=>{let d='M0 '+base;for(let x=0;x<=640;x+=80)d+=' L'+x+' '+(base-amp*r()).toFixed(0);return '<path d="'+d+' L640 360 L0 360 Z" fill="'+fill+'" opacity="'+op+'"/>'};
  let motif='';
  if(group==='Conduite & course'){
   motif='<path d="M250 360 L315 205 L325 205 L390 360 Z" fill="#10151f"/><path d="M318 360 L319.5 215 L320.5 215 L322 360 Z" fill="'+light+'"/><path d="M250 360 L315 205 M390 360 L325 205" stroke="'+accent+'" stroke-width="5"/>';
  }else if(group==='Action & combat'){
   motif=Array.from({length:9},(_,i)=>{const a=i/9*Math.PI*2;return '<line x1="320" y1="180" x2="'+(320+Math.cos(a)*(90+r()*80)).toFixed(0)+'" y2="'+(180+Math.sin(a)*(60+r()*55)).toFixed(0)+'" stroke="'+accent+'" stroke-width="5" stroke-linecap="round" opacity="0.8"/>'}).join('')+'<circle cx="320" cy="180" r="34" fill="'+light+'"/>';
  }else if(group==='Réflexion & énigmes'){
   motif=Array.from({length:5},(_,i)=>Array.from({length:3},(_,j)=>'<rect x="'+(150+i*72)+'" y="'+(95+j*72)+'" width="58" height="58" rx="10" fill="'+(r()>0.5?mid:accent)+'" opacity="'+(0.45+r()*0.5).toFixed(2)+'"/>').join('')).join('');
  }else if(group==='Art & expériences'){
   motif=[0,1,2,3].map(i=>'<path d="M0 '+(150+i*45)+' C 160 '+(105+i*45)+', 320 '+(195+i*45)+', 480 '+(150+i*45)+' S 640 '+(120+i*45)+', 640 '+(150+i*45)+'" fill="none" stroke="'+(i%2?light:accent)+'" stroke-width="7" opacity="'+(0.85-i*0.16)+'"/>').join('');
  }else if(group==='Simulation & vie'){
   motif=Array.from({length:7},(_,i)=>{const x=60+i*88+r()*30,h=55+r()*70;return '<rect x="'+(x-4)+'" y="'+(320-h)+'" width="8" height="'+h+'" fill="#3a2a1a"/><circle cx="'+x+'" cy="'+(305-h)+'" r="'+(26+r()*16).toFixed(0)+'" fill="'+mid+'"/><circle cx="'+(x-16)+'" cy="'+(322-h)+'" r="18" fill="'+accent+'" opacity="0.55"/>'}).join('');
  }else{
   motif=ridge(300,150,mid,0.85)+ridge(335,90,bg,0.9);
  }
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Visuel procédural pour '+esc(g.title)+'">'
   +'<rect width="640" height="360" fill="'+bg+'"/>'+stars
   +'<circle cx="'+(90+r()*460).toFixed(0)+'" cy="'+(55+r()*70).toFixed(0)+'" r="'+(24+r()*22).toFixed(0)+'" fill="'+light+'" opacity="0.92"/>'
   +ridge(320,110,mid,0.45)+motif
   +'<text x="24" y="338" font-family="system-ui,sans-serif" font-size="21" font-weight="800" fill="'+light+'" opacity="0.9">'+esc(g.title)+'</text></svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 }
 let loading=null;
 let full=false; /* V1.7.1 : shots-play.js amorce DockShotData (ASTEROID) sans le gros fichier EXPLORE */
 function ensure(cb){
  if(full){cb&&cb();return}
  if(!loading){loading=new Promise(res=>{const sc=document.createElement('script');sc.src=new URL('shots-data.js?v=1.7.1',SELF).href;sc.onload=()=>{full=true;res(true)};sc.onerror=()=>{loading=null;sc.remove();res(false)};document.head.append(sc)})}
  /* Échec de chargement : loading est réarmé, le prochain passage en EXPLORE
     réessaie au lieu de rester en visuels procéduraux pour la session. */
  loading.then(ok=>{if(ok&&cb)cb()});
 }
 function html(g){
  const captured=(window.DockShotData||{})[g.id];
  const real=REAL[g.id]||(captured?{src:captured,label:'Capture du site d’origine · miniature de présentation'}:null);
  const src=real?real.src:procedural(g);
  const label=real?real.label:'Visuel procédural · pas une capture du jeu';
  return '<figure class="shot'+(real?' shot-real':' shot-procedural')+'"><img loading="lazy" alt="'+esc(real?label+' — '+g.title:'Visuel procédural pour '+g.title)+'" src="'+esc(src)+'"><figcaption>'+esc(label)+'</figcaption></figure>';
 }
 window.DockShots={html,ensure,isReal:id=>!!REAL[id]||!!(window.DockShotData||{})[id],realIds:Object.keys(REAL)};
})();
