'use strict';
(()=>{
 const model=window.DockProfileModel;
 let storage;try{storage=localStorage}catch{storage={getItem:()=>null,setItem:()=>{throw Error('Stockage indisponible')}}}
 let snapshot=model.read(storage), pending=null, installPrompt=null;
 const current=()=>snapshot.profiles.find(p=>p.id===snapshot.active);
 const persist=()=>model.save(storage,snapshot);
 const commit=next=>{if(!model.save(storage,next))return false;snapshot=next;return true};
 const fresh=()=>model.validate(snapshot);
 const $p=id=>document.getElementById(id);
 const status=text=>{$p('profile-status').textContent=text};
 const themeNames={orbital:'Orbital · cyan',aurora:'Aurora · vert',retro:'Retro · violet',solar:'Solar · ambre'};
 function apply(){const p=current();document.body.dataset.theme=p.theme;$p('profile-button').textContent=p.avatar+' '+p.name;window.DockCatalog?.syncProfile();window.DockServices?.syncProfile()}
 function clearRestore(){pending=null;$p('restore-confirm').hidden=true;$p('restore-confirm').disabled=true;$p('restore-file').value='';$p('restore-preview').textContent=''}
 function form(){const p=current(),select=$p('profile-select');select.replaceChildren(...snapshot.profiles.map(x=>new Option(x.avatar+' '+x.name,x.id,x.id===p.id,x.id===p.id)));
  $p('profile-name').value=p.name;$p('profile-avatar').replaceChildren(...model.AVATARS.map(x=>new Option(x,x,x===p.avatar,x===p.avatar)));
  $p('profile-theme').replaceChildren(...model.THEMES.map(x=>new Option(themeNames[x],x,x===p.theme,x===p.theme)));
  $p('new-profile').disabled=snapshot.profiles.length>=model.MAX;$p('delete-profile').disabled=snapshot.profiles.length<=1;
 }
 function change(next,success){if(!commit(next)){status('Impossible d’enregistrer : stockage local indisponible.');return false}apply();form();status(success);return true}
 function download(){const payload={platform:'GAME-DOCK',version:'1.4',exportedAt:new Date().toISOString(),snapshot:fresh()};
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='game-dock-donnees.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 function open(){form();clearRestore();status('');$p('profile-dialog').showModal();$p('profile-select').focus()}
 const DOCK_MANIFEST='https://fff3347.github.io/GAME-DOCK/manifest.webmanifest';
 const webInstall=()=>typeof navigator.install==='function';
 // navigator.install() doit être appelé directement dans le geste utilisateur,
 // sans await avant, sinon l'activation transitoire est perdue. Sans manifestId,
 // le navigateur lit l'id du manifeste ; un manifestId non correspondant
 // provoque une DataError. L'id actuel du manifeste GAME-DOCK ("./") est
 // conservé : le changer créerait une nouvelle identité d'application.
 function installWeb(manifest,manifestId){return navigator.install(manifestId?{manifest,manifestId}:{manifest})}
 function installText(){if(matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)return 'GAME-DOCK fonctionne déjà comme application.';
  if(webInstall()||installPrompt)return 'Installation disponible sur cet appareil.';
  if(/iPad|iPhone|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1))return 'Sur Safari : Partager → Sur l’écran d’accueil → Ajouter.';
  return 'Sur Chrome ou Edge, utilise Installer GAME-DOCK dans le menu du navigateur (si proposé). Sur Android, utilise Ajouter à l’écran d’accueil.'
 }
 function showInstall(){const dialog=$p('install-dialog');$p('install-help').textContent=installText();$p('install-native').hidden=!(webInstall()||installPrompt);dialog.showModal()}
 function install(){if(webInstall()){installWeb(DOCK_MANIFEST).then(()=>{$p('install-help').textContent='Installation terminée.';$p('install-native').hidden=true},err=>{$p('install-help').textContent=err?.name==='AbortError'?'Installation annulée.':installText()});return}
  if(!installPrompt)return;const prompt=installPrompt;installPrompt=null;(async()=>{try{await prompt.prompt();await prompt.userChoice}catch{}$p('install-help').textContent=installText();$p('install-native').hidden=true})()}
 // En-tête : appel direct si l'API est là, dialogue de repli sinon. AbortError
 // = annulation par l'utilisateur : aucune pop-up de relance.
 function installHeader(){if(!webInstall()){showInstall();return}installWeb(DOCK_MANIFEST).catch(err=>{if(err?.name!=='AbortError')showInstall()})}
 // Fiches PLAY et LAB : bouton rendu uniquement si la fiche déclare un
 // manifeste vérifié (install:{manifest,manifestId?} dans data/games.js) ET
 // navigator.install est disponible. Aucune production propre ne déclare de
 // manifeste aujourd'hui, donc aucun bouton de fiche n'est visible.
 const escInstall=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function installButton(g){return g?.install?.manifest&&webInstall()?'<button type="button" class="action install-card" data-install-card="'+escInstall(g.id)+'">⬇ Installer</button>':''}
 document.addEventListener('click',e=>{const b=e.target.closest?.('[data-install-card]');if(!b)return;const g=[...(window.GAMES||[]),...(window.PLAY_EXTERNAL_GAMES||[]),...(window.LAB_GAMES||[])].find(x=>x.id===b.dataset.installCard);if(!g?.install?.manifest||!webInstall())return;installWeb(g.install.manifest,g.install.manifestId).catch(()=>{})});
 window.DockInstall={buttonHtml:installButton,available:webInstall};
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if($p('install-dialog').open){$p('install-native').hidden=false;$p('install-help').textContent=installText()}});
 window.addEventListener('appinstalled',()=>{installPrompt=null;$p('install-help').textContent='Installation terminée.';$p('install-native').hidden=true});
 window.DockProfiles={current,persist,download,open};
 document.addEventListener('DOMContentLoaded',()=>{
  persist();apply();form();
  $p('profile-button').onclick=open;$p('profile-close').onclick=()=>$p('profile-dialog').close();
  $p('profile-select').onchange=e=>{const next=fresh();next.active=e.target.value;if(!change(next,'Profil actif modifié.'))form();clearRestore()};
  $p('new-profile').onclick=()=>{if(snapshot.profiles.length>=model.MAX)return;const next=fresh();const id='player-'+(crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8));next.profiles.push(model.profile(id,'Joueur '+(next.profiles.length+1),model.AVATARS[next.profiles.length%model.AVATARS.length]));next.active=id;change(next,'Nouveau profil créé. Personnalise son nom et son avatar.')};
  $p('profile-form').onsubmit=e=>{e.preventDefault();const name=$p('profile-name').value.trim();if(!name||name.length>24){status('Choisis un nom de 1 à 24 caractères.');return}const next=fresh(),p=next.profiles.find(x=>x.id===next.active);p.name=name;p.avatar=$p('profile-avatar').value;p.theme=$p('profile-theme').value;change(next,'Personnalisation enregistrée.')};
  $p('delete-profile').onclick=()=>{if(snapshot.profiles.length<=1||!confirm('Supprimer ce profil et ses données locales ? Exporte une sauvegarde auparavant si nécessaire.'))return;const next=fresh();next.profiles=next.profiles.filter(x=>x.id!==next.active);next.active=next.profiles[0].id;change(next,'Profil supprimé.');clearRestore()};
  $p('backup-download').onclick=download;
  $p('restore-file').onchange=async e=>{pending=null;$p('restore-confirm').hidden=true;$p('restore-confirm').disabled=true;const input=e.target,file=input.files[0];if(!file){$p('restore-preview').textContent='';return}
   try{if(file.size>2*1024*1024)throw Error('Fichier trop volumineux (2 Mo maximum)');const value=model.decodeBackup(JSON.parse(await file.text()));if(input.files[0]!==file)return;pending=value;$p('restore-preview').textContent=value.profiles.length+' profil(s) détecté(s) : '+value.profiles.map(p=>p.name).join(', ')+'. La restauration remplacera tous les profils actuels. Télécharge d’abord une sauvegarde si tu veux les conserver.';$p('restore-confirm').hidden=false;$p('restore-confirm').disabled=false}
   catch(err){if(input.files[0]!==file)return;$p('restore-preview').textContent='Sauvegarde refusée : '+err.message}
  };
  $p('restore-confirm').onclick=()=>{if(!pending)return;if(change(pending,'Sauvegarde restaurée.'))clearRestore()};
  $p('install-button').onclick=installHeader;$p('install-close').onclick=()=>$p('install-dialog').close();$p('install-native').onclick=install;
  if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
 });
 window.addEventListener('storage',e=>{if(e.key!==model.KEY||!e.newValue||$p('player')?.open)return;try{snapshot=model.validate(JSON.parse(e.newValue));apply();if($p('profile-dialog').open){form();clearRestore();status('Profils actualisés depuis un autre onglet.')}}catch{}});
})();
