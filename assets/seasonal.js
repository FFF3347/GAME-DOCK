'use strict';
(()=>{
 const now=new Date(),year=now.getFullYear();
 const seasonYear=now.getMonth()===0?year-1:year;
 const start=new Date(seasonYear,11,15),end=new Date(seasonYear+1,0,7);
 // The seasonal skin is active from December 15 through January 6, local time.
 const active=now>=start&&now<end;
 if(!active)return;
 document.body.classList.add('christmas-theme');
 const banner=document.createElement('div');
 banner.className='holiday-banner';
 banner.setAttribute('role','status');
 banner.innerHTML='<span class="holiday-star" aria-hidden="true">✦</span><span>Édition de Noël · que la magie commence</span><span class="holiday-star" aria-hidden="true">✦</span>';
 document.body.insertBefore(banner,document.body.querySelector('main'));
 const snow=document.createElement('div');
 snow.id='holiday-snow';
 snow.setAttribute('aria-hidden','true');
 const count=window.matchMedia('(max-width: 680px)').matches?30:54;
 for(let i=0;i<count;i++){
  const flake=document.createElement('i');
  flake.className='holiday-flake';
  flake.style.setProperty('--x',(Math.random()*100).toFixed(2)+'vw');
  flake.style.setProperty('--size',(2+Math.random()*4).toFixed(1)+'px');
  flake.style.setProperty('--opacity',(0.3+Math.random()*0.55).toFixed(2));
  flake.style.setProperty('--duration',(9+Math.random()*13).toFixed(1)+'s');
  flake.style.setProperty('--delay',(-Math.random()*22).toFixed(1)+'s');
  flake.style.setProperty('--drift',(-35+Math.random()*70).toFixed(1)+'px');
  snow.appendChild(flake);
 }
 document.body.appendChild(snow);
})();