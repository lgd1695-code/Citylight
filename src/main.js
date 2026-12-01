"use strict";
/* Kota Neon — titik mulai dan loop utama */
(function loadStored(){let s=null;
try{s=cleanSave(JSON.parse(localStorage.getItem(KEY)));if(!s)s=cleanSave(JSON.parse(localStorage.getItem(OLDKEY)));}catch(e){}
if(s)save=s;})();
buildSettings();bindHouse();bindJobs();applyUI();applyGraphics();spawnAll();
let last=performance.now(),fpsNow=60,slowT=0;
function frame(now){const real=Math.max(0,(now-last)/1000),dt=Math.min(real,.1);last=now;frameDt=running?dt:0;
if(real>0&&real<1)fpsNow=lerp(fpsNow,1/real,.05);
if(running){const n=Math.max(1,Math.ceil(dt*60-.01));for(let i=0;i<n;i++)update(dt/n);
 /* kualitas otomatis: turunkan bila lambat */
 if(!cfg.quality&&autoLevel>0){slowT=fpsNow<28?slowT+dt:0;if(slowT>5){slowT=0;fpsNow=60;autoLevel--;applyGraphics();toast('Grafik disesuaikan agar lancar',2);}}}
render();drawRain();hud(dt);audio(dt);requestAnimationFrame(frame);}
requestAnimationFrame(frame);
window.KotaNeon={JOBS,get inside(){return inside;},get shift(){return shift;},player,input,cfg,useCar,interact,jump,crime,HOME,SPBU,cam,get yaw(){return camYaw;},get save(){return save;},get clock(){return clock;},device:DEVICE,get cars(){return cars;},get peds(){return peds;},get mission(){return mission;},get heat(){return heat;},get running(){return running;},get mobile(){return MOBILE;}};
