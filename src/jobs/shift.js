"use strict";
/* Kota Neon — masuk gedung, shift kerja, karier */
let inside=null,outsidePos=null,shift=null,navJob=null;
const EXIT={x:RM.w/2,z:RM.d-.9};
const jobStat=id=>save.jobs[id]||(save.jobs[id]={xp:0,shifts:0,best:0});
const jobLevel=id=>Math.min(10,1+Math.floor(jobStat(id).xp/150));
const TITLES=['Magang','Staf','Staf','Senior','Senior','Ahli','Ahli','Kepala Tim','Kepala Tim','Legenda'];
const needEnergy=()=>!cfg.sim;
const curStep=()=>shift?shift.steps[shift.i]:null;
const nearDoor=()=>!inside&&!player.car?JOBS.find(j=>dist(player,j.door)<2.2)||null:null;
const inReach=(a,b,r)=>dist(a,b)<r;
function enterBuilding(j){
if(stars()){toast('Lolos dari polisi dulu!',1.8);return;}
outsidePos={x:j.door.x,z:j.door.z-.5};inside=j.id;if(navJob===j.id)navJob=null;
Object.assign(player,{x:EXIT.x,z:EXIT.z-.5,a:-Math.PI/2,y:0,vx:0,vy:0,vz:0,walk:0});
camYaw=-Math.PI/2;cam.pitch=.7;skids.length=0;clearInput();toast(j.icon+' '+j.name,1.6);beep(520,.12,'sine',.08);}
function leaveBuilding(){
if(!inside)return;const p=outsidePos;inside=null;
Object.assign(player,{x:p.x,z:p.z,a:Math.PI,y:0,vx:0,vy:0,vz:0,walk:0});camYaw=Math.PI;cam.pitch=.22;cam.dist=3;clearInput();beep(400,.12,'sine',.08);}
function startShift(j){
if(shift){toast('Selesaikan atau batalkan shift yang berjalan dulu.',2);return false;}
if(needEnergy()&&save.energy<20){toast('Energi habis. Tidur di rumah atau makan di Warung Senja.',3);return false;}
shift={job:j.id,steps:j.steps(),i:0,mistakes:0,t:0,carry:null};mission=null;missionWait=4;
if(j.vehicle){const c=makeCar('parked');Object.assign(c,{x:j.door.x+3,z:j.block[1]*BL+RW-3.4,a:Math.PI,model:j.vehicle.model,col:j.vehicle.col,fuel:100,hp:100,jobCar:true});
 cars=cars.filter(k=>k===player.car||dist(k,c)>6);cars.push(c);}
toast('Shift dimulai: '+j.role,2);beep(700,.2,'square',.07);return true;}
function dropJobCars(){for(const c of cars)c.jobCar=false;}
function cancelShift(msg){if(!shift)return;shift=null;closeWork();dropJobCars();if(msg)toast(msg,2.5);}
function finishShift(){
const j=JOB[shift.job],lvl=jobLevel(j.id),rating=clamp(5-Math.floor((shift.mistakes+1)/2),1,5);
const pay=Math.round(j.base*(1+.12*(lvl-1))*(.6+.08*rating)*DIFF().pay),st=jobStat(j.id);
save.money+=pay;save.done++;st.xp+=40+rating*14;st.shifts++;st.best=Math.max(st.best,rating);
if(needEnergy())save.energy=Math.max(0,save.energy-22);
const up=jobLevel(j.id)>lvl;shift=null;dropJobCars();persist();
beep(880,.35,'square',.09);
showReport(j,{pay,rating,up,level:jobLevel(j.id)});}
function completeStep(){
const s=curStep();if(!s)return;
if(s.carry!==undefined)shift.carry=s.carry;
if(s.after)toast(s.after,3.2);
shift.i++;beep(640,.1,'square',.07);
if(shift.i>=shift.steps.length)finishShift();else hudT=0;}
function stationOf(id){return JOB[inside].stations[id];}
/* apa yang bisa dilakukan pemain di posisinya sekarang */
function jobTarget(){
if(inside){const j=JOB[inside],s=curStep();
 if(s&&shift.job===inside&&s.at){
  if(s.act==='sort'){for(const name of['merah','hijau','biru'])if(inReach(player,j.stations[name],1.8))return{kind:'sort',name,label:'Taruh di rak '+name};}
  else if(inReach(player,j.stations[s.at],1.8))return{kind:'step',label:s.label};}
 if(inReach(player,j.stations.boss,1.9))return{kind:'boss',label:'Bicara dengan '+j.boss};
 if(inReach(player,EXIT,1.6))return{kind:'exit',label:'Keluar gedung'};
 return null;}
const s=curStep();
if(s&&s.p&&s.act!=='drive'&&!player.car&&inReach(player,s.p,s.radius||4))return{kind:'step',label:s.label};
const d=nearDoor();if(d)return{kind:'door',job:d,label:'Masuk '+d.name};
return null;}
function jobInteract(){
if(work)return true;
const t=jobTarget();if(!t)return false;
if(t.kind==='door')enterBuilding(t.job);
else if(t.kind==='exit')leaveBuilding();
else if(t.kind==='boss')openBoss(JOB[inside]);
else if(t.kind==='sort'){const s=curStep();if(t.name===s.sortTo)completeStep();else{shift.mistakes++;toast('Warna rak tidak cocok.',1.5);beep(180,.25,'sawtooth',.08);}}
else{const s=curStep();if(s.p)player.a=Math.atan2(s.p.z-player.z,s.p.x-player.x);else{const n=stationOf(s.at);if(dist(player,n)>.4)player.a=Math.atan2(n.z-player.z,n.x-player.x);}openAction(s);}
return true;}
function updateShift(dt){
if(!shift)return;shift.t+=dt;const s=curStep();
if(s&&s.act==='drive'&&!inside&&player.car&&dist(player.car,s.p)<8&&Math.abs(player.car.v)<2){completeStep();toast('Sampai tujuan. Turun dari mobil.',2.2);}}
/* teks tujuan + titik yang ditunjuk panah */
function objective(){
const s=curStep();
if(s){const j=JOB[shift.job],head=j.icon+' ';
 if(s.at){if(inside===shift.job)return{text:head+s.label,p:j.stations[s.act==='sort'?s.sortTo:s.at]};
  return inside?{text:head+'Keluar, lalu kembali ke '+j.name,p:EXIT}:{text:head+'Kembali ke '+j.name,p:j.door};}
 return inside?{text:head+'Keluar gedung: '+s.label,p:EXIT}:{text:head+s.label,p:s.p};}
if(inside)return{text:'Bicara dengan '+JOB[inside].boss+' untuk bekerja',p:JOB[inside].stations.boss};
if(navJob)return{text:'Menuju '+JOB[navJob].name,p:JOB[navJob].door};
return{text:missionText(),p:mission?mission.p:null,timer:mission?mission.t:0};}
function updateInside(dt){
const kx=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
const ky=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
if(work){player.walk=0;player.vx=player.vz=0;}else updateFoot(clamp(kx+input.x,-1,1),clamp(ky+input.y,-1,1),dt);
updateShift(dt);updateWork(dt);}
function roomPush(o,r){
const R=getRoom(inside);let hit=false;
const list=R.obs.concat(R.npcs.filter(n=>!n.sit).map(n=>({x0:n.x-.25,x1:n.x+.25,z0:n.z-.25,z1:n.z+.25})));
for(let pass_=0;pass_<2;pass_++){for(const s of list){const cx=clamp(o.x,s.x0,s.x1),cz=clamp(o.z,s.z0,s.z1),dx=o.x-cx,dz=o.z-cz,d2=dx*dx+dz*dz;
 if(d2>=r*r)continue;hit=true;
 if(d2>1e-8){const d=Math.sqrt(d2);o.x+=dx/d*(r-d);o.z+=dz/d*(r-d);}
 else{const e=[o.x-s.x0,s.x1-o.x,o.z-s.z0,s.z1-o.z],k=e.indexOf(Math.min(...e));if(k===0)o.x=s.x0-r;else if(k===1)o.x=s.x1+r;else if(k===2)o.z=s.z0-r;else o.z=s.z1+r;}}
 o.x=clamp(o.x,r+.15,RM.w-r-.15);o.z=clamp(o.z,r+.15,RM.d-r-.15);}
return hit;}
