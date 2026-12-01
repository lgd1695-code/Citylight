"use strict";
/* Kota Neon — rumah save, ekspor/impor */
/* ---------- Rumah save ---------- */
let houseOpen=false;
const nearHouse=()=>!inside&&!player.car&&dist(player,HOME.door)<2.8;
const carAtHome=()=>cars.find(c=>c.type!=='cop'&&c.type!=='traffic'&&c.hp>0&&dist(c,HOME.park)<8);
function houseInfo(msg){
const h=save.home,c=carAtHome();
$('hInfo').textContent='Uang $'+save.money.toLocaleString('id-ID')+' · Misi selesai '+save.done+' · '+(c?'Mobil di halaman akan ikut disimpan':'Parkir mobil di halaman agar ikut tersimpan');
$('hMsg').textContent=msg||(h?'Terakhir disimpan: '+new Date(h.stamp).toLocaleString('id-ID'):'Belum pernah disimpan di rumah.');}
function saveAtHome(){
const c=carAtHome();
save.home={hp:Math.round(player.hp),clock:Math.round(clock),stamp:Date.now(),car:c?{model:c.model,col:c.col.slice(),hp:Math.round(c.hp),fuel:Math.round(c.fuel),police:!!c.police}:null};
return persist();}
function openHouse(){
if(!running||!nearHouse())return;
if(stars()){toast('Lolos dari polisi dulu!',1.8);return;}
running=false;houseOpen=true;clearInput();releaseMouse();houseInfo();$('house').style.display='flex';}
function closeHouse(){if(!houseOpen)return;houseOpen=false;$('house').style.display='none';if(document.activeElement)document.activeElement.blur();running=true;}
function sleep(phase,label){
if(cfg.time){cfg.time=0;selects.time.value=0;saveCfg();}
const length=[600,240,1200][cfg.cycle],now=(clock/length+.4)%1;
clock+=((phase-now+1)%1)*length;
player.hp=100;player.stamina=100;save.energy=100;mission=null;missionWait=3;
const ok=saveAtHome();houseInfo(ok?'Tidur sampai '+label+'. Kesehatan pulih dan game tersimpan.':'Tidur sampai '+label+'. Browser menolak penyimpanan, gunakan Ekspor.');}
/* simpanan dari berkas divalidasi sebelum dipakai */
function cleanSave(s){
const num=(v,a,b)=>Number.isFinite(v)?clamp(v,a,b):null;
if(!s||typeof s!=='object'||num(s.money,0,1e9)===null||num(s.done,0,1e6)===null)return null;
const out={money:Math.floor(num(s.money,0,1e9)),done:Math.floor(num(s.done,0,1e6)),home:null,energy:num(s.energy,0,100)??100,jobs:{}},h=s.home;
for(const j of JOBS){const q=s.jobs&&typeof s.jobs==='object'?s.jobs[j.id]:null;if(q&&typeof q==='object')out.jobs[j.id]={xp:num(q.xp,0,1e7)??0,shifts:num(q.shifts,0,1e6)??0,best:num(q.best,0,5)??0};}
if(h&&typeof h==='object'){out.home={hp:num(h.hp,1,100)??100,clock:num(h.clock,0,1e8)??0,stamp:num(h.stamp,0,4e12)??Date.now(),car:null};
 const c=h.car;if(c&&[0,1,2].includes(c.model)&&Array.isArray(c.col)&&c.col.length===3&&c.col.every(v=>Number.isFinite(v)))out.home.car={model:c.model,col:c.col.map(v=>clamp(v,0,1)),hp:num(c.hp,1,100)??100,fuel:num(c.fuel,0,100)??80,police:!!c.police};}
return out;}
function exportSave(){saveAtHome();
const url=URL.createObjectURL(new Blob([JSON.stringify(save)],{type:'application/json'})),a=document.createElement('a');
a.href=url;a.download='kota-neon-simpanan.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
houseInfo('Berkas simpanan dibuat.');}
function importSave(file){
if(!file)return;
if(file.size>20000){houseInfo('Berkas terlalu besar, bukan simpanan Kota Neon.');return;}
const r=new FileReader();
r.onload=()=>{let s=null;try{s=cleanSave(JSON.parse(r.result));}catch(e){}
 if(!s){houseInfo('Berkas simpanan tidak valid.');return;}
 save=s;persist();loadHome();mission=null;missionWait=2;hudT=0;houseInfo('Simpanan berhasil dimuat.');};
r.readAsText(file);}
/* menempatkan pemain & mobil tersimpan di rumah */
function loadHome(){
inside=null;cancelShift();closeWork();navJob=null;
player.car=null;Object.assign(player,{x:HOME.spawn.x,z:HOME.spawn.z,a:Math.PI,y:0,vy:0,vx:0,vz:0,stamina:100});
camYaw=Math.PI;cam.pitch=.2;heat=0;bustT=0;
cars=cars.filter(c=>c.type!=='cop'&&dist(c,HOME.park)>8);
const h=save.home,c=makeCar('parked');
Object.assign(c,{x:HOME.park.x,z:HOME.park.z,a:Math.PI,col:PAINT[6],model:2,fuel:80});
if(h){player.hp=h.hp;clock=h.clock;if(h.car)Object.assign(c,h.car,{col:h.car.col.slice()});else Object.assign(c,{col:pick(PAINT)});}
cars.unshift(c);}
function bindHouse(){
$('hSave').addEventListener('click',()=>houseInfo(saveAtHome()?'Game tersimpan.':'Browser menolak penyimpanan, gunakan Ekspor.'));
$('hDay').addEventListener('click',()=>sleep(.07,'pagi'));
$('hNight').addEventListener('click',()=>sleep(.72,'malam'));
$('hExport').addEventListener('click',exportSave);
$('hImport').addEventListener('click',()=>$('hFile').click());
$('hFile').addEventListener('change',e=>{importSave(e.target.files[0]);e.target.value='';});
$('hClose').addEventListener('click',closeHouse);}
