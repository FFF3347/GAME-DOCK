'use strict';
/* Panneau système GAME-DOCK : menu plein écran original, inspiré des menus
   pause des jeux de course (onglets + actions permanentes), sans aucun
   asset ni texte copié. Il ne fait que piloter les contrôles existants du
   portail : aucun réglage fantôme, aucune fausse déconnexion. */
(()=>{
 const $=s=>document.querySelector(s);
 const TABS=[['catalogue','Catalogue'],['controles','Contrôles'],['reglages','Réglages'],['sortie','Sortie']];
 let dialog,lastFocus=null,active='catalogue';
 const pressed=id=>$(id)?.getAttribute('aria-pressed')==='true';
 function session(){
  const prefs=window.DockProfiles?.current()?.preferences||{};
  const service=(document.body.dataset.service||'play').toUpperCase();
  return {profile:$('#profile-button')?.textContent.trim()||'Joueur',service,
   favorites:(prefs.favorites||[]).length,recent:(prefs.recent||[]).length,
   online:navigator.onLine?'En ligne':'Hors connexion'};
 }
 function toggleRow(id,label,hint){
  return '<button type="button" class="sys-row" data-sys-toggle="'+id+'" aria-pressed="false"><span><strong>'+label+'</strong><small>'+hint+'</small></span><span class="sys-state" aria-hidden="true">—</span></button>';
 }
 function build(){
  dialog=document.createElement('dialog');
  dialog.id='system-panel';dialog.className='system-dialog';
  dialog.setAttribute('aria-labelledby','system-title');
  dialog.innerHTML=
  '<div class="sys-shell">'+
   '<div class="sys-head"><p class="eyebrow">GAME-DOCK · V1.6.65 · LAB REDLINE</p><h2 id="system-title">Panneau système</h2><p class="sys-session" id="sys-session" role="status"></p></div>'+
   '<div class="sys-tabs" role="tablist" aria-label="Sections du panneau système">'+
    TABS.map(([id,label])=>'<button type="button" role="tab" id="sys-tab-'+id+'" data-sys-tab="'+id+'" aria-controls="sys-panel-'+id+'" aria-selected="'+(id===active)+'">'+label+'</button>').join('')+
   '</div>'+
   '<div class="sys-body">'+
    '<section role="tabpanel" id="sys-panel-catalogue" aria-labelledby="sys-tab-catalogue">'+
     '<p class="hint">Reprends là où tu étais, ou file vers une autre section du portail.</p><div class="sys-grid">'+
     [['play','▶ PLAY','Les six productions, en liens directs'],['discover','EXPLORE','Productions externes, par lien uniquement'],['lab','LAB','Prototypes en test : REDLINE DESCENT'],['offline','OFFLINE','Portail hors connexion'],['arena','ARENA','Défis et records locaux'],['studio','STUDIO','Dépôts, profils et sauvegarde']].map(([id,label,hint])=>'<button type="button" class="sys-card" data-sys-go="'+id+'"><strong>'+label+'</strong><small>'+hint+'</small></button>').join('')+
     '</div></section>'+
    '<section role="tabpanel" id="sys-panel-controles" aria-labelledby="sys-tab-controles" hidden>'+
     '<div class="sys-list">'+
     '<div class="sys-row static"><span><strong>Tactile</strong><small>Touche une carte ou un bouton ; les trailers défilent au doigt.</small></span></div>'+
     '<div class="sys-row static"><span><strong>Clavier</strong><small>Tab / Maj+Tab pour naviguer, Entrée pour valider, Échap pour fermer ce panneau, ← → pour changer d’onglet ici.</small></span></div>'+
     '<div class="sys-row static"><span><strong>Manette</strong><small id="sys-pad">Manette : vérification…</small></span></div>'+
     '<div class="sys-row static"><span><strong>Affichage</strong><small id="sys-graphics">Vérification graphique…</small></span></div>'+
     '<p class="hint">Chaque jeu garde ses propres commandes sur son site : ce panneau ne remplace pas le menu pause d’un jeu lancé dans un autre onglet.</p>'+
     '</div></section>'+
    '<section role="tabpanel" id="sys-panel-reglages" aria-labelledby="sys-tab-reglages" hidden><div class="sys-list">'+
     toggleRow('ambience','♫ Musique d’ambiance','Jazz procédural du portail, sans fichier audio')+
     toggleRow('family','Mode famille','Filtre le catalogue PLAY sur la sélection famille')+
     toggleRow('tv','Mode TV / famille','Grandes cartes et gros boutons, pensés pour le canapé')+
     '<button type="button" class="sys-row" data-sys-action="profiles"><span><strong>Profils joueurs</strong><small>Favoris, historique et préférences, sur cet appareil</small></span><span aria-hidden="true">›</span></button>'+
     '<button type="button" class="sys-row" data-sys-action="install"><span><strong>Installer GAME-DOCK</strong><small>Ajouter le portail à l’écran d’accueil</small></span><span aria-hidden="true">›</span></button>'+
     '<button type="button" class="sys-row" data-sys-go="offline"><span><strong>Hors connexion</strong><small>Préparer le cache du portail (les jeux restent en ligne)</small></span><span aria-hidden="true">›</span></button>'+
    '</div></section>'+
    '<section role="tabpanel" id="sys-panel-sortie" aria-labelledby="sys-tab-sortie" hidden>'+
     '<p class="hint">GAME-DOCK n’a ni compte ni session : rien à déconnecter, rien n’est envoyé. Tes profils restent dans ce navigateur. Pour quitter, ferme simplement l’onglet ou l’application installée.</p><div class="sys-grid">'+
     '<a class="sys-card support-card" href="https://www.paypal.com/qrcodes/managed/1e6bf19e-b7ea-45c5-89d6-62e0c1f92a93?utm_source=consweb_more" target="_blank" rel="noopener noreferrer"><strong>♥ Soutenir via PayPal</strong><small>Facultatif. Le jeu reste gratuit.</small></a>'+
     '<a class="sys-card" href="credits.html"><strong>Crédits et licences</strong><small>Attributions du portail et des productions</small></a>'+
     '<a class="sys-card" href="brand.html"><strong>Identité visuelle</strong><small>Kit de marque GAME-DOCK</small></a>'+
     '<button type="button" class="sys-card" data-sys-go="play"><strong>← Retour au catalogue</strong><small>Revenir à PLAY</small></button>'+
     '</div></section>'+
   '</div>'+
   '<div class="sys-actions"><button type="button" id="sys-resume" class="primary">▶ Reprendre</button><button type="button" id="sys-back">← Retour</button></div>'+
   '<p class="sys-foot">Échap ou « Reprendre » ferme ce panneau sans rien changer.</p>'+
  '</div>';
  document.body.appendChild(dialog);
  dialog.addEventListener('click',e=>{
   if(e.target===dialog){close();return}
   const tab=e.target.closest('[data-sys-tab]');if(tab){select(tab.dataset.sysTab);return}
   const go=e.target.closest('[data-sys-go]');if(go){close();window.DockServices?.navigate(go.dataset.sysGo);return}
   const tog=e.target.closest('[data-sys-toggle]');if(tog){toggle(tog.dataset.sysToggle);return}
   const act=e.target.closest('[data-sys-action]');
   if(act){close();$('#'+(act.dataset.sysAction==='profiles'?'profile-button':'install-button'))?.click();return}
   if(e.target.closest('#sys-resume'))close();
   if(e.target.closest('#sys-back')){close();window.DockServices?.navigate('play')}
  });
  dialog.addEventListener('keydown',e=>{
   if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
   const i=TABS.findIndex(([id])=>id===active);
   const next=TABS[(i+(e.key==='ArrowRight'?1:TABS.length-1))%TABS.length][0];
   select(next);$('#sys-tab-'+next)?.focus();
  });
  dialog.addEventListener('close',()=>{lastFocus?.focus?.()});
 }
 function select(id){
  active=id;
  TABS.forEach(([t])=>{
   $('#sys-tab-'+t)?.setAttribute('aria-selected',String(t===id));
   const panel=$('#sys-panel-'+t);if(panel)panel.hidden=t!==id;
  });
 }
 function sync(){
  const s=session();
  $('#sys-session').textContent=s.profile+' · Section '+s.service+' · '+s.favorites+' favori'+(s.favorites>1?'s':'')+' · '+s.recent+' récent'+(s.recent>1?'s':'')+' · '+s.online;
  $('#sys-pad').textContent=$('#padstatus')?.textContent||'Manette : état inconnu';
  $('#sys-graphics').textContent=$('#graphics')?.textContent||'Affichage : état inconnu';
  const states={ambience:pressed('#ambience-toggle'),family:pressed('#family'),tv:pressed('#tv')};
  Object.entries(states).forEach(([id,on])=>{
   const b=dialog.querySelector('[data-sys-toggle="'+id+'"]');if(!b)return;
   b.setAttribute('aria-pressed',String(on));
   b.querySelector('.sys-state').textContent=on?'Activé':'Désactivé';
  });
 }
 function toggle(id){
  /* On clique le vrai bouton du portail : une seule source de vérité. */
  const target={ambience:'#ambience-toggle',family:'#family',tv:'#tv'}[id];
  $(target)?.click();sync();
 }
 function open(){
  if(!dialog)build();
  lastFocus=document.activeElement;select(active);sync();
  if(!dialog.open)dialog.showModal();
  $('#sys-resume')?.focus();
 }
 function close(){if(dialog?.open)dialog.close()}
 document.addEventListener('DOMContentLoaded',()=>{
  $('#system-button')?.addEventListener('click',open);
 });
 window.DockSystemPanel={open,close};
})();
