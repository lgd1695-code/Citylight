"use strict";
/* Kota Neon — kamera orang ketiga */
/* ---------- Kamera orang ketiga ---------- */
const cam={pitch:.2,dist:5,zoom:1,idle:9};
const followOn=()=>cfg.follow===1||(cfg.follow===0&&MOBILE);
function look(dx,dy,scale){
const s=scale*[1,.55,1.7][cfg.camSens];
camYaw=wrap(camYaw+dx*s);cam.pitch=clamp(cam.pitch+dy*s*.75*(cfg.invertY?-1:1),-.22,1.15);
camHold=1.8;cam.idle=0;}
function recenter(){camYaw=player.car?player.car.a:player.a;cam.pitch=player.car?.24:.2;camHold=0;}
/* jarak aman pertama sepanjang sinar dari titik fokus ke kamera */
function rayClear(o,d,len){let best=len;const pad=.32;
for(const s of solids){let t0=0,t1=best;const lo=[s.x0-pad,0,s.z0-pad],hi=[s.x1+pad,s.h+pad,s.z1+pad];let hit=true;
 for(let a=0;a<3;a++){if(Math.abs(d[a])<1e-6){if(o[a]<lo[a]||o[a]>hi[a]){hit=false;break;}continue;}
  let n=(lo[a]-o[a])/d[a],f=(hi[a]-o[a])/d[a];if(n>f){const q=n;n=f;f=q;}t0=Math.max(t0,n);t1=Math.min(t1,f);if(t0>t1){hit=false;break;}}
 if(hit&&t0<best)best=t0;}
return best;}
function updateCamera(dt){
const c=player.car;camHold-=dt;cam.idle+=dt;
if(c){if(camHold<=0){const k=1-Math.exp(-4*dt);camYaw=wrap(camYaw+wrap((c.v<-3?c.a+Math.PI:c.a)-camYaw)*k);cam.pitch=lerp(cam.pitch,.24,k*.5);}}
else if(!inside&&!work&&followOn()&&cam.idle>1.2&&player.speed>1){const diff=wrap(player.a-camYaw);
 if(Math.abs(diff)<2.2)camYaw=wrap(camYaw+diff*(1-Math.exp(-1.1*dt)));}
const zoom=[1,.76,1.4][cfg.camDist]*cam.zoom,fx=Math.cos(camYaw),fz=Math.sin(camYaw);
const want=(c?8.6+Math.abs(c.v)*.07:4.7)*zoom;
let side=c?0:.55;
let px=player.x-fz*side,pz=player.z+fx*side;
if(!c&&blocked(px,pz)){px=player.x;pz=player.z;}
const pivot=[px,(c?1.75:1.72)+(c?0:player.y*.6),pz],cp=Math.cos(cam.pitch),dir=[-fx*cp,Math.sin(cam.pitch),-fz*cp];
const free=Math.max(.05,rayClear(pivot,dir,want)-.05);
/* mendekat seketika, menjauh perlahan agar tidak bergetar */
cam.dist=free<cam.dist?free:lerp(cam.dist,free,1-Math.exp(-5*dt));
const eye=[pivot[0]+dir[0]*cam.dist,Math.max(.4,pivot[1]+dir[1]*cam.dist),pivot[2]+dir[2]*cam.dist];
const target=[pivot[0]+fx*(c?2.5:.6),pivot[1]-(c?.2:.05)-Math.sin(cam.pitch)*(c?2.5:.6),pivot[2]+fz*(c?2.5:.6)];
return{eye,target};}
