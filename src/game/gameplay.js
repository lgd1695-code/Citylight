"use strict";
/* Kota Neon — pejalan kaki, misi, aksi, update dunia */
/* ---------- Pejalan kaki ---------- */
function pedPoint(p){const x0=p.bi*BL+RW+2.9,z0=p.bj*BL+RW+2.9,s=BL-RW-5.8,t=((p.t%4)+4)%4,k=t%1*s;
return t<1?[x0+k,z0]:t<2?[x0+s,z0+k]:t<3?[x0+s-k,z0+s]:[x0,z0+s-k];}
function makePed(){const p={bi:Math.random()*NB|0,bj:Math.random()*NB|0,t:Math.random()*4,dir:Math.random()<.5?1:-1,x:0,z:0,a:0,walk:0,down:0,look:makeLook(),vx:0,vz:0,flee:0};[p.x,p.z]=pedPoint(p);return p;}
function updatePed(p,dt){
if(p.down>0){p.down-=dt;if(p.down<=0){p.flee=3;}return;}
const c=player.car;
if(c){const d=dist(p,c);
 if(d<2.2&&Math.abs(c.v)>5){p.down=5;p.vx=0;crime(1);beep(110,.15,'triangle',.15);c.v*=.8;return;}
 if(d<9&&Math.abs(c.v)>7){p.flee=1;p.vx=(p.x-c.x)/(d||1);p.vz=(p.z-c.z)/(d||1);}}
if(p.flee>0){p.flee-=dt;p.x+=p.vx*5*dt;p.z+=p.vz*5*dt;if(p.vx||p.vz)p.a=Math.atan2(p.vz,p.vx);p.walk+=dt*14;pushCircle(p,.4);return;}
const goal=pedPoint(p),dx=goal[0]-p.x,dz=goal[1]-p.z,d=Math.hypot(dx,dz);
if(d<1.2)p.t+=p.dir*dt*1.5/(BL-RW-5.8);
if(d>.05){const step=Math.min(d,(d>1.2?3:1.6)*dt);p.x+=dx/d*step;p.z+=dz/d*step;p.a=Math.atan2(dz,dx);p.walk+=dt*7;}
pushCircle(p,.4);}

/* ---------- Misi ---------- */
function roadSpot(from,minD){let q;for(let n=0;n<100;n++){const i=Math.random()*(NB+1)|0,j=Math.random()*NB|0,v=Math.random()<.5,t=roadC(j)+rnd(16,BL-16);
 q=v?{x:roadC(i)-3.4,z:t}:{x:t,z:roadC(i)+3.4};if(dist(q,from)>=minD)break;}return q;}
function newMission(){
const type=save.done%3;
mission={type,step:0,p:roadSpot(player,type===2?60:70),t:0};}
function missionText(){if(cfg.missions)return'Jelajah bebas';const m=mission;if(!m)return'Menunggu pekerjaan baru…';
if(m.type===0)return m.step?'Antar paket ke tujuan':'Ambil paket';
if(m.type===1)return m.step?'Antar penumpang':'Jemput penumpang (pakai mobil)';
return m.step?'Balapan: checkpoint '+m.step+'/5':'Menuju start balapan (pakai mobil)';}
function updateMission(dt){
if(shift){mission=null;missionWait=4;return;}
if(cfg.missions){mission=null;missionWait=1;return;}
if(!mission){missionWait-=dt;if(missionWait<=0)newMission();return;}
const m=mission;
if(m.t>0){m.t-=dt;if(m.t<=0){toast('Waktu habis! Misi gagal.');mission=null;missionWait=4;return;}}
if(dist(player,m.p)>4.5)return;
if(m.type>0&&(!player.car||Math.abs(player.car.v)>(m.type===1?4:99)))return;
const last=m.type===2?5:1;
if(m.step<last){const from=m.p;m.step++;m.p=roadSpot(from,m.type===2?60:150);
 const need=Math.abs(m.p.x-from.x)+Math.abs(m.p.z-from.z);
 if(m.type<2)m.t=(need/7+25)*DIFF().time;else m.t+=(need/9+(m.step===1?15:6))*DIFF().time;
 beep(660,.12,'square',.08);toast(m.type===2?'Checkpoint!':'Bagus! Lanjut ke tujuan.',1.5);}
else{const pay=Math.round(([300,450,800][m.type]+Math.round(m.t)*3)*DIFF().pay);save.money+=pay;save.done++;persist();mission=null;missionWait=4;toast('MISI SELESAI  +$'+pay);beep(880,.3,'square',.09);}}

/* ---------- Aksi pemain ---------- */
function useCar(){
if(!running||inside||work)return;
const c=player.car;
if(c){if(Math.abs(c.v)>7){toast('Pelankan dulu sebelum turun',1.2);return;}
 let spot=null;
 for(const[side,len]of[[1,2.3],[-1,2.3],[1,3.4],[-1,3.4]]){const q={x:c.x-Math.sin(c.a)*len*side,z:c.z+Math.cos(c.a)*len*side},ox=q.x,oz=q.z;pushCircle(q,.5);
  if(Math.hypot(q.x-ox,q.z-oz)<.05&&cars.every(k=>k===c||dist(k,q)>1.8)){spot=q;break;}}
 if(!spot){spot={x:c.x-Math.cos(c.a)*3.4,z:c.z-Math.sin(c.a)*3.4};pushCircle(spot,.5);}
 Object.assign(player,{x:spot.x,z:spot.z,a:c.a,y:0,vy:0,vx:0,vz:0,walk:0,speed:0,car:null});c.v=0;c.vx=c.vz=0;c.type='parked';clearInput();return;}
let best=null,bd=4.2;for(const k of cars){const d=dist(player,k);if(d<bd&&k.hp>0){bd=d;best=k;}}
if(!best){toast('Dekati mobil dulu',1.2);return;}
if(best.type==='cop')crime(2);else if(best.type==='traffic')crime(.6);
clearInput();best.type='player';player.car=best;player.y=0;best.v=0;best.vx=best.vz=0;camHold=0;beep(300,.08,'square',.07);}
function interact(){if(!running)return;if(jobInteract())return;if(inside){toast('Dekati penanda untuk berinteraksi',1.2);return;}if(nearHouse())openHouse();else useCar();}
function unstick(){const c=player.car;if(!c||!running)return;if(Math.abs(c.v)>3){toast('Berhenti dulu',1);return;}
const hp=c.hp,fuel=c.fuel,police=c.police;if(placeOnRoad(c,c,0,45)){c.hp=hp;c.fuel=fuel;c.police=police;c.vx=c.vz=0;player.x=c.x;player.z=c.z;camYaw=c.a;}}
function respawn(msg,fee){cancelShift();closeWork();toast(msg+'  −$'+Math.min(fee,save.money),3.5);save.money=Math.max(0,save.money-fee);persist();
if(player.car){player.car.type='parked';player.car.v=0;player.car=null;}
Object.assign(player,{x:HOME.spawn.x,z:HOME.spawn.z,a:Math.PI,y:0,vy:0,vx:0,vz:0,stamina:100});camYaw=Math.PI;player.hp=100;heat=0;bustT=0;mission=null;missionWait=4;
cars=cars.filter(c=>c.type!=='cop');clearInput();}

function spawnAll(){cars=[];loadHome();
for(let n=0;n<traffTarget();n++){const c=makeCar('traffic');if(placeOnRoad(c,player,20,300))cars.push(c);}
peds=[];syncPeds();}
function syncPeds(){const n=pedTarget();while(peds.length<n)peds.push(makePed());if(peds.length>n)peds.length=n;}
function syncTraffic(){let list=cars.filter(c=>c.type==='traffic');const n=traffTarget();
if(list.length<n){const c=makeCar('traffic');if(placeOnRoad(c,player,70,300))cars.push(c);}
else if(list.length>n){const c=list.find(q=>dist(q,player)>60);if(c)cars.splice(cars.indexOf(c),1);}}

function update(dt){
clock+=dt;
if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0;}
if(inside){updateInside(dt);return;}
const kx=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
const ky=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
const rawX=clamp(kx+input.x,-1,1),ix=rawX,iy=clamp(ky+input.y,-1,1);
const c=player.car;
if(c){const thr=clamp((keys.has('KeyW')||keys.has('ArrowUp')?1:0)+input.gas-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-input.brake,-1,1);
 drive(c,thr,clamp(ix*[1,.7,1.35][cfg.steer],-1,1),keys.has('Space')||!!input.drift,dt);player.x=c.x;player.z=c.z;player.a=c.a;}
else if(work){player.walk=0;player.vx=player.vz=0;}else updateFoot(ix,iy,dt);
for(const k of cars){k.spin=(k.spin+k.v*dt/.42)%TAU;k.hit-=dt;const acc=(k.v-k.prevV)/dt;k.prevV=k.v;const ease=1-Math.exp(-7*dt);k.roll=lerp(k.roll,clamp(-k.steer*k.v*.0022,-.065,.065),ease);k.pitch=lerp(k.pitch,clamp(acc*.0022,-.05,.035),ease);if(k.type==='traffic')updateTraffic(k,dt);else if(k.type==='cop')updateCop(k,dt);
 else if(k.type==='parked'){k.v*=Math.exp(-3*dt);}}
carCollisions();
if(player.car){player.x=player.car.x;player.z=player.car.z;}
for(const p of peds)updatePed(p,dt);
/* polisi */
if(cfg.police)heat=0;
if(cfg.god){player.hp=100;if(player.car)player.car.hp=100;}
const want=stars(),cops=cars.filter(k=>k.type==='cop');
if(cops.length<want){const k=makeCar('cop');if(placeOnRoad(k,player,60,150))cars.push(k);}
else if(cops.length>want){const k=cops.find(q=>dist(q,player)>(want?60:35));if(k)cars.splice(cars.indexOf(k),1);else if(!want)for(const q of cops)q.type='parked';}
let seen=false,close=false;
for(const k of cars){if(k.type!=='cop')continue;const d=dist(k,player);if(d<65&&sight(k,player))seen=true;if(d<6.5&&k.hp>0)close=true;
 if(d>190||k.hp<=0&&d>40)placeOnRoad(k,player,60,150);}
if(want){evade=seen?0:evade+dt;if(evade>9){heat=Math.max(0,Math.ceil(heat)-1);evade=0;if(!heat)toast('Kamu lolos dari polisi!');}}
const slow=!player.car||Math.abs(player.car.v)<3;
bustT=want&&close&&slow?bustT+dt:Math.max(0,bustT-dt*2);
if(bustT>DIFF().bust)respawn('TERTANGKAP!',250);
else if(player.hp<=0)respawn('PINGSAN! Dibawa pulang ke rumah.',150);
if(!player.car)player.hp=Math.min(100,player.hp+dt*1.5);
/* mobil terparkir & rongsokan yang jauh diganti */
const parked=cars.filter(k=>k.type==='parked'&&!k.jobCar&&dist(k,player)>110&&dist(k,HOME.park)>8);
if(parked.length&&cars.filter(k=>k.type==='traffic').length<traffTarget()){const k=parked[0];if(placeOnRoad(k,player,80,260)){k.type='traffic';k.police=false;}}
else if(parked.length>3)cars.splice(cars.indexOf(parked[0]),1);
syncTraffic();updateFuel(dt);updateSkids(dt);
/* bengkel */
garageCd-=dt;
if(player.car&&garageCd<=0&&Math.abs(player.x-GARAGE.x)<4&&Math.abs(player.z-GARAGE.z)<6.8&&(player.car.hp<100||heat>0)){
 garageCd=6;if(save.money>=200){save.money-=200;persist();player.car.hp=100;player.car.col=pick(PAINT);heat=0;toast('Bengkel: servis & cat baru  −$200');}else toast('Bengkel butuh $200');}
updateMission(dt);updateShift(dt);updateWork(dt);}
