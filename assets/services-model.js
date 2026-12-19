/* Shared local data model, usable in a browser and in Node tests. */
(function(root){
  'use strict';
  const empty=()=>({launches:{},records:{},notes:{}});
  function read(storage){
    try{const x=JSON.parse(storage.getItem('game-dock-services-v1'));return x&&typeof x==='object'?{launches:x.launches&&typeof x.launches==='object'?x.launches:{},records:x.records&&typeof x.records==='object'?x.records:{},notes:x.notes&&typeof x.notes==='object'?x.notes:{}}:empty()}catch{return empty()}
  }
  function save(storage,data){try{storage.setItem('game-dock-services-v1',JSON.stringify(data));return true}catch{return false}}
  function launch(data,id){const old=data.launches[id];data.launches[id]={count:(Number.isSafeInteger(old?.count)&&old.count>=0?old.count:0)+1,last:new Date().toISOString()};return data}
  function record(data,id,value){if(typeof value!=='string'||!/^\d{1,12}$/.test(value.trim()))return false;const score=Number(value);if(!Number.isSafeInteger(score)||score<0)return false;const current=data.records[id];if(!Number.isFinite(current)||score>current)data.records[id]=score;return true}
  function note(data,id,value){if(typeof value!=='string'||value.length>1000)return false;if(value.trim())data.notes[id]=value.trim();else delete data.notes[id];return true}
  function stats(data,ids){return {total:ids.reduce((sum,id)=>sum+(Number.isSafeInteger(data.launches[id]?.count)?Math.max(0,data.launches[id].count):0),0),unique:ids.filter(id=>data.launches[id]?.count>0).length,records:ids.filter(id=>Number.isFinite(data.records[id])).length}}
  const api={empty,read,save,launch,record,note,stats};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.DockModel=api;
})(typeof globalThis==='object'?globalThis:this);
