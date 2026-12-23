'use strict';
/* Original procedural lounge-jazz bed. No recordings, external tracks or network requests. */
(()=> {
 const button=()=>document.getElementById('ambience-toggle');
 const KEY='game-dock-jazz-v1';
 let enabled=false,ctx=null,master=null,timer=null,menuActive=true,nextBar=0;
 const bpm=76,beat=60/bpm,bar=beat*4;
 const progression=[
  {bass:38,chord:[50,53,57,60,64],color:[62,65,69,72]},
  {bass:43,chord:[50,53,57,60,64],color:[62,65,69,72]},
  {bass:36,chord:[48,52,55,59,62],color:[60,64,67,71]},
  {bass:45,chord:[48,52,55,59,62],color:[60,64,67,71]},
  {bass:41,chord:[48,52,55,58,62],color:[60,64,67,70]},
  {bass:45,chord:[48,52,55,58,62],color:[60,64,67,70]},
  {bass:38,chord:[50,53,57,60,64],color:[62,65,69,72]},
  {bass:43,chord:[50,53,57,60,64],color:[62,65,69,72]}
 ];
 const hz=n=>440*Math.pow(2,(n-69)/12);
 function node(type,freq,when,duration,volume,wave='sine',detune=0){
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type=wave;osc.frequency.setValueAtTime(freq,when);osc.detune.setValueAtTime(detune,when);
  gain.gain.setValueAtTime(.0001,when);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),when+.025);
  gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
  osc.connect(gain);gain.connect(master);osc.start(when);osc.stop(when+duration+.04);
 }
 function brush(when){
  const length=Math.floor(ctx.sampleRate*.16),buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length);
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  src.buffer=buffer;filter.type='highpass';filter.frequency.value=4800;gain.gain.setValueAtTime(.0001,when);gain.gain.linearRampToValueAtTime(.012,when+.008);gain.gain.exponentialRampToValueAtTime(.0001,when+.14);
  src.connect(filter);filter.connect(gain);gain.connect(master);src.start(when);src.stop(when+.17);
 }
 function scheduleBar(){
  if(!ctx||!enabled||!menuActive)return;
  const start=Math.max(ctx.currentTime+.06,nextBar),idx=Math.floor((nextBar/bar))%progression.length,ch=progression[idx];
  // Soft upright-style walking bass, with occasional octave approach.
  for(let b=0;b<4;b++){
   const t=start+b*beat,n=ch.bass+(b===3&&Math.random()>.55?12:0);
   node('sine',hz(n),t,.34,.075);node('triangle',hz(n-12),t,.24,.018);
   if(b===1||b===3)brush(t);
  }
  // Warm Rhodes-like extended chords, gently syncopated.
  for(const off of [.48,1.48,2.48,3.48]){
   const t=start+off*beat;
   ch.chord.forEach((n,i)=>{node('triangle',hz(n),t,.72,.012+(i===2?.006:0),'triangle',i%2?2:-2);});
   if(Math.random()>.35){const n=ch.color[Math.floor(Math.random()*ch.color.length)]+12;node('sine',hz(n),t+.12,.38,.012);}
  }
  // Sparse, mellow upper-register fills: never a fixed recognizable tune.
  if(Math.random()>.35){const scale=[62,64,65,67,69,71,72,74,76];const n=scale[Math.floor(Math.random()*scale.length)];node('sine',hz(n),start+2.7*beat,.22,.009);}
  nextBar=start+bar;timer=setTimeout(scheduleBar,Math.max(30,(nextBar-ctx.currentTime-.18)*1000));
 }
 async function start(){
  if(!enabled||!menuActive)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!ctx){ctx=new AC();master=ctx.createGain();const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=6800;master.gain.value=0;master.connect(filter);filter.connect(ctx.destination);}
  try{await ctx.resume();}catch{return}
  if(timer)clearTimeout(timer);const now=ctx.currentTime;master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(.72,now,.8);
  nextBar=now+.12;scheduleBar();
 }
 function stop(){
  if(timer){clearTimeout(timer);timer=null}
  if(ctx&&master){const now=ctx.currentTime;master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(0,now,.18)}
 }
 function label(){
  const b=button();if(!b)return;
  b.setAttribute('aria-pressed',String(enabled));b.textContent=enabled?'♫ Jazz : activé':'♫ Jazz : désactivé';
  b.title=enabled?'Couper la musique d’ambiance':'Activer la musique d’ambiance';
 }
 function setEnabled(value){
  enabled=!!value;try{localStorage.setItem(KEY,enabled?'1':'0')}catch{}
  label();if(enabled&&menuActive)start();else stop();
 }
 function pause(){menuActive=false;stop()}
 function resume(){menuActive=true;if(enabled)start()}
 try{enabled=localStorage.getItem(KEY)==='1'}catch{}
 document.addEventListener('DOMContentLoaded',()=>{
  label();const b=button();if(b)b.addEventListener('click',()=>setEnabled(!enabled));
  // A previously opted-in listener may resume only after a genuine user gesture.
  if(enabled){const unlock=()=>{if(enabled&&menuActive)start();document.removeEventListener('pointerdown',unlock);document.removeEventListener('keydown',unlock)};document.addEventListener('pointerdown',unlock,{once:true});document.addEventListener('keydown',unlock,{once:true})}
 });
 window.DockJazz={pause,resume,setEnabled,get enabled(){return enabled}};
})();