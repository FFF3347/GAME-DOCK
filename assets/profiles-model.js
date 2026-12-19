/* GAME-DOCK EXPERIENCE — schema and safe migration, browser + Node. */
(function(root){
 'use strict';
 const KEY='game-dock-profiles-v1', MAX=12, AVATARS=['🚀','🛸','🌙','⭐','🤖','🏎️','🎮','🪐'], THEMES=['orbital','aurora','retro','solar'];
 const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x), own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const safeId=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(x)&&!['constructor','prototype'].includes(x);
 const text=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.trim().length<=max;
 function prefs(v,strict=false){if(!plain(v)){if(strict)throw Error('Préférences invalides');v={}};const list=k=>{if(strict&&(!Array.isArray(v[k])||v[k].length>100||!v[k].every(safeId)))throw Error('Liste invalide');return [...new Set((Array.isArray(v[k])?v[k]:[]).filter(safeId))].slice(0,100)};if(strict&&(!['family','tv'].every(k=>typeof v[k]==='boolean')))throw Error('Préférences invalides');return {favorites:list('favorites'),recent:list('recent'),family:v.family===true,tv:v.tv===true}}
 function services(v,strict=false){if(!plain(v)){if(strict)throw Error('Données de jeu invalides');v={}};const out={launches:{},records:{},notes:{}};
  for(const key of Object.keys(out)){const source=v[key];if(!plain(source)){if(strict)throw Error('Données de jeu invalides');continue}
   if(Object.keys(source).length>300&&strict)throw Error('Trop de données de jeu');
   for(const [id,value] of Object.entries(source).slice(0,300)){let valid=safeId(id),normalized=value;
    if(key==='launches'){valid=valid&&plain(value)&&Number.isSafeInteger(value.count)&&value.count>=0&&value.count<=1e9&&typeof value.last==='string'&&value.last.length<=40&&Number.isFinite(Date.parse(value.last));if(valid)normalized={count:value.count,last:value.last}}
    if(key==='records')valid=valid&&Number.isSafeInteger(value)&&value>=0&&value<=999999999999;
    if(key==='notes')valid=valid&&typeof value==='string'&&value.length<=1000;
    if(!valid){if(strict)throw Error('Valeur de jeu invalide');continue}out[key][id]=normalized
   }
  }return out
 }
 function profile(id,name='Joueur 1',avatar=AVATARS[0],theme=THEMES[0],preferences={},data={}){
  return {id,name,avatar,theme,preferences:prefs(preferences),services:services(data)}
 }
 function migrate(preferences,data){return {schema:1,active:'player-1',profiles:[profile('player-1','Joueur 1',AVATARS[0],THEMES[0],preferences,data)]}}
 function validate(snapshot){if(!plain(snapshot)||snapshot.schema!==1||!Array.isArray(snapshot.profiles)||snapshot.profiles.length<1||snapshot.profiles.length>MAX)throw Error('Format de profils inconnu');
  const seen=new Set(),profiles=snapshot.profiles.map(p=>{if(!plain(p)||!safeId(p.id)||seen.has(p.id)||!text(p.name,24)||!AVATARS.includes(p.avatar)||!THEMES.includes(p.theme))throw Error('Profil invalide');seen.add(p.id);return {id:p.id,name:p.name.trim(),avatar:p.avatar,theme:p.theme,preferences:prefs(p.preferences,true),services:services(p.services,true)}});
  if(!seen.has(snapshot.active))throw Error('Profil actif invalide');return {schema:1,active:snapshot.active,profiles}
 }
 function get(storage,key){try{return JSON.parse(storage.getItem(key))}catch{return null}}
 function read(storage){const existing=get(storage,KEY);if(existing){try{return validate(existing)}catch{}}return migrate(get(storage,'game-dock-v1'),get(storage,'game-dock-services-v1'))}
 function save(storage,snapshot){try{storage.setItem(KEY,JSON.stringify(validate(snapshot)));return true}catch{return false}}
 function decodeBackup(input){if(!plain(input)||input.platform!=='GAME-DOCK')throw Error('Ce fichier n’est pas une sauvegarde GAME-DOCK');
  if(input.version==='1.4')return validate(input.snapshot);
  if(input.version==='1.3'&&plain(input.preferences)&&plain(input.services)){
    // Legacy V1.3 exports omitted some untouched preference fields.
    const legacyPrefs=prefs({...{favorites:[],recent:[],family:false,tv:false},...input.preferences},true);return migrate(legacyPrefs,services(input.services,true))
  }throw Error('Version de sauvegarde non prise en charge')
 }
 const api={KEY,MAX,AVATARS,THEMES,profile,migrate,validate,read,save,decodeBackup};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.DockProfileModel=api
})(typeof globalThis==='object'?globalThis:this);
