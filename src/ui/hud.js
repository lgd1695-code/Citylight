"use strict";
/* Kota Neon — HUD dan minimap */
/* ---------- HUD ---------- */
const mapC=$('map'),mg=mapC.getContext('2d');
function drawMap(){if(cfg.minimap)return;const s=1.05;mg.setTransform(1,0,0,1,0,0);mg.fillStyle='#27402c';mg.fillRect(0,0,150,150);
mg.translate(75,75);mg.rotate(-camYaw-Math.PI/2);mg.scale(s,s);mg.translate(-player.x,-player.z);
mg.fillStyle='#c9a96a';mg.fillRect(SIZE,0,34,SIZE);mg.fillStyle='#1d6f8f';mg.fillRect(SEA,-200,300,SIZE+400);
mg.fillStyle='#55586a';mg.fillRect(0,0,SIZE,SIZE);mg.fillStyle='#262a3a';for(const q of solids)mg.fillRect(q.x0,q.z0,q.x1-q.x0,q.z1-q.z0);
mg.fillStyle='#3f7a43';for(const p of parks)mg.fillRect(p.x-21,p.z-21,42,42);
const dot2=(p,col,r)=>{mg.fillStyle=col;mg.beginPath();mg.arc(p.x,p.z,r,0,TAU);mg.fill();};
dot2(GARAGE,'#2fe09a',4);
const mark=(p,col)=>{const dx=p.x-player.x,dz=p.z-player.z,d=Math.hypot(dx,dz),lim=62/s,k=d>lim?lim/d:1;mg.fillStyle=col;mg.fillRect(player.x+dx*k-4,player.z+dz*k-4,8,8);};
mark(HOME.door,'#35d8ff');mark(SPBU,'#ff8a1f');for(const q of cars)if(q.type==='cop')dot2(q,Math.sin(clock*10)>0?'#f33':'#36f',3.5);
if(mission){const m=mission.p,dx=m.x-player.x,dz=m.z-player.z,d=Math.hypot(dx,dz),lim=62/s,t=d>lim?lim/d:1;dot2({x:player.x+dx*t,z:player.z+dz*t},'#ffd814',5);}
mg.translate(player.x,player.z);mg.rotate(player.a);mg.fillStyle='#fff';mg.beginPath();mg.moveTo(6,0);mg.lineTo(-4,4);mg.lineTo(-4,-4);mg.fill();}
let hudT=0;
function hud(dt){hudT-=dt;if(hudT>0)return;hudT=.07;
$('money').textContent='$'+save.money.toLocaleString('id-ID');const s=stars();$('stars').textContent='★'.repeat(s)+'☆'.repeat(5-s);
$('hp').style.width=player.hp+'%';$('cbar').style.visibility=player.car?'visible':'hidden';if(player.car)$('chp').style.width=player.car.hp+'%';
$('speed').textContent=player.car?Math.round(Math.abs(player.car.v)*3.6)+' km/jam':'';
const goal=objective();let t=goal.text;
if(goal.p){t+=' · '+Math.round(dist(player,goal.p))+' m';if(goal.timer>0)t+=' · ⏱ '+Math.ceil(goal.timer)+' dtk';
 $('arrow').style.transform='rotate('+wrap(Math.atan2(goal.p.z-player.z,goal.p.x-player.x)-camYaw)+'rad)';}
if(shift)t+=' ('+(shift.i+1)+'/'+shift.steps.length+')';
$('arrow').style.visibility=goal.p?'visible':'hidden';
document.body.classList.toggle('inside',!!inside);
$('ebar').style.visibility=needEnergy()?'visible':'hidden';$('cenergy').style.width=save.energy+'%';if(bustT>.2)t='⚠ Kabur sekarang sebelum tertangkap!';$('mtext').textContent=t;
const near=!inside&&!player.car&&cars.some(k=>k.hp>0&&dist(player,k)<4.2),home=nearHouse();
const incar=!!player.car;document.body.classList.toggle('incar',incar);
$('fbar').style.visibility=incar&&!cfg.fuel?'visible':'hidden';if(incar)$('cfuel').style.width=player.car.fuel+'%';
$('sbar').style.visibility=!incar&&player.stamina<99.5?'visible':'hidden';$('cstam').style.width=player.stamina+'%';
const target=jobTarget();
const useText=target?{door:'MASUK',exit:'KELUAR',boss:'BICARA',step:'KERJA',sort:'TARUH'}[target.kind]:incar?'TURUN':home?'MASUK RUMAH':near?'NAIK':'AKSI';
$('bUse').textContent=useText;$('bUse').classList.toggle('ready',!!target||incar||home||near);
$('bRun').classList.toggle('on',!!input.run);
let tip=target?'F: '+target.label:home?'F: masuk rumah (simpan game)':near?'F: naik mobil':'';
if(refuelling)tip='Mengisi bensin… '+Math.round(player.car.fuel)+'%';else if(incar&&!cfg.fuel&&player.car.fuel<=0)tip='Bensin habis. Turun dan cari mobil lain.';
$('hint').style.display=tip?'block':'none';$('hint').textContent=tip;
if(cfg.fps===1)$('fps').textContent=Math.round(fpsNow)+' FPS';
drawMap();}
