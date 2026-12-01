"use strict";
/* Kota Neon — lampu merah, bensin, jejak ban */
/* ---------- Mekanisme: lampu lalu lintas, bensin, jejak ban ---------- */
/* 0 hijau, 1 kuning, 2 merah. axis 0 = arah timur-barat, 1 = utara-selatan */
function signalState(i,j,axis){const t=(clock+((i+j)%2)*10+(axis?10:0))%20;return t<8?0:t<10?1:2;}
let fuelBill=0,fuelWarned=null,refuelling=false;
function updateFuel(dt){
const c=player.car;refuelling=false;
if(!c)return;
if(!cfg.fuel&&!cfg.god){c.fuel=Math.max(0,c.fuel-(Math.abs(c.v)*dt/55+dt*.02));
 if(c.fuel<20&&fuelWarned!==c){fuelWarned=c;toast('Bensin menipis. Cari SPBU (titik jingga).',2.5);}
 if(c.fuel>35&&fuelWarned===c)fuelWarned=null;}
if(dist(c,SPBU)<6.5&&Math.abs(c.v)<1.5&&c.fuel<99.5){
 const add=Math.min(22*dt,100-c.fuel);
 if(save.money>0||c.fuel<25){refuelling=true;c.fuel+=add;
  if(save.money>0){fuelBill+=add*.6;const n=Math.min(save.money,Math.floor(fuelBill));if(n){save.money-=n;fuelBill-=n;persist();}}
  if(c.fuel>=99.5){c.fuel=100;toast('Tangki penuh',1.4);}}}}
const skids=[];let skidDist=0,screech=0;
function updateSkids(dt){
const c=player.car;screech-=dt;
for(const s of skids)s.t-=dt;
while(skids.length&&skids[0].t<=0)skids.shift();
if(!c)return;
const braking=(input.brake||keys.has('KeyS')||keys.has('ArrowDown'))&&c.v>13,drifting=(input.drift||keys.has('Space'))&&Math.abs(c.v)>9;
if(!braking&&!drifting)return;
skidDist+=Math.abs(c.v)*dt;
if(skidDist>.55){skidDist=0;const cs=Math.cos(c.a),sn=Math.sin(c.a),a=Math.atan2(c.vz,c.vx);
 for(const side of[-.92,.92])skids.push({x:c.x-cs*1.42-sn*side,z:c.z-sn*1.42+cs*side,a,t:12});
 while(skids.length>180)skids.shift();}
if(screech<=0){screech=.16;beep(rnd(850,1000),.12,'sawtooth',.012);}}
