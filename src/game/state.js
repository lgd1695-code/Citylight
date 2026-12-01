"use strict";
/* Kota Neon — pengaturan, perangkat, status */
/* ---------- Pengaturan ---------- */
const SCHEMA=[
['Gameplay',[['diff','Tingkat kesulitan',['Santai','Normal','Sulit'],1],['police','Polisi',['Aktif','Mati'],0],['missions','Misi',['Aktif','Mati (jelajah bebas)'],0],['god','Kebal kerusakan',['Mati','Aktif'],0],['sim','Mode permainan',['Kota Neon (energi & karier)','Santai (tanpa energi)'],0],['traffic','Lalu lintas',['Sepi','Normal','Ramai'],1],['peds','Pejalan kaki',['Sepi','Normal','Ramai'],1],['speed','Kecepatan mobil',['Normal','Santai','Kencang'],0],['fuel','Bensin',['Aktif','Tanpa batas'],0],['lights','Lalu lintas & lampu merah',['Patuhi','Abaikan'],0]]],
['Dunia',[['time','Waktu',['Siklus otomatis','Pagi','Siang','Senja','Malam'],0],['cycle','Durasi satu hari',['10 menit','4 menit','20 menit'],0],['weather','Cuaca',['Cerah','Berawan','Hujan'],0]]],
['Kontrol',[['mode','Tampilan kontrol',['Otomatis','Desktop','Sentuh'],0],['camSens','Sensitivitas kamera',['Normal','Rendah','Tinggi'],0],['steer','Sensitivitas setir',['Normal','Halus','Tajam'],0],['camDist','Jarak kamera',['Normal','Dekat','Jauh'],0],['follow','Kamera ikuti saat jalan',['Otomatis (sentuh saja)','Selalu','Mati'],0],['invertY','Gerak vertikal kamera',['Normal','Terbalik'],0],['lock','Kunci mouse (komputer)',['Aktif','Mati'],0],['float','Joystick sentuh',['Mengambang','Tetap'],0],['btn','Ukuran tombol sentuh',['Normal','Kecil','Besar'],0],['swap','Posisi joystick',['Kiri','Kanan'],0],['vibrate','Getar (jika didukung)',['Aktif','Mati'],0]]],
['Grafik & Suara',[['quality','Kualitas grafik',['Otomatis','Rendah','Sedang','Tinggi'],0],['sharp','Ketajaman gambar',['Normal','Tajam','Hemat'],0],['shadows','Bayangan',['Ikut kualitas','Paksa aktif','Mati'],0],['distance','Jarak pandang',['Normal','Dekat','Jauh'],0],['fov','Sudut pandang',['Normal','Sempit','Lebar'],0],['minimap','Minimap',['Tampil','Sembunyi'],0],['fps','Penghitung FPS',['Mati','Aktif'],0],['volume','Volume',['70%','Mati','35%','100%'],0]]]];
const CKEY='kotaNeonSettings2';
const ITEMS=SCHEMA.flatMap(g=>g[1]);
const cfg=Object.fromEntries(ITEMS.map(i=>[i[0],i[3]]));
try{const s=JSON.parse(localStorage.getItem(CKEY));if(s)for(const[k,,o]of ITEMS)if(Number.isInteger(s[k])&&s[k]>=0&&s[k]<o.length)cfg[k]=s[k];}catch(e){}
const saveCfg=()=>{try{localStorage.setItem(CKEY,JSON.stringify(cfg));}catch(e){}};
const DIFF=()=>[{dmg:.5,cop:23,bust:4,time:1.5,pay:.8},{dmg:1,cop:29,bust:2.5,time:1,pay:1},{dmg:1.5,cop:32,bust:1.8,time:.78,pay:1.35}][cfg.diff];
/* ---------- Deteksi perangkat ---------- */
const coarse=matchMedia('(pointer:coarse)').matches,touchDev=coarse||(navigator.maxTouchPoints>0&&!matchMedia('(pointer:fine)').matches);
const DEVICE=!touchDev?'desktop':Math.min(screen.width,screen.height)<600?'phone':'tablet';
let MOBILE=touchDev,autoLevel=DEVICE==='desktop'?2:1,frameDt=0;
const traffTarget=()=>Math.round([8,22,32][cfg.traffic]*(DEVICE==='phone'?.65:DEVICE==='tablet'?.8:1));
const pedTarget=()=>Math.round([14,44,70][cfg.peds]*(DEVICE==='phone'?.55:DEVICE==='tablet'?.75:1));
/* ---------- Status ---------- */
const PAINT=[[.9,.12,.16],[.1,.4,.85],[.95,.75,.1],[.92,.92,.94],[.12,.13,.15],[.1,.65,.55],[.95,.35,.62],[.95,.45,.1]];
const SKINSHIRT=[[.95,.3,.5],[.2,.7,.9],[.95,.85,.3],[.4,.8,.4],[.9,.9,.9],[.55,.35,.8]];
const KEY='kotaNeonSave3',OLDKEY='kotaNeonSave1';
let save={money:0,done:0,home:null,energy:100,jobs:{}};
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(save));return true;}catch(e){return false;}};
const player={x:HOME.spawn.x,z:HOME.spawn.z,a:Math.PI,car:null,hp:100,walk:0,y:0,vy:0,vx:0,vz:0,speed:0,stamina:100,tired:false};
let cars=[],peds=[],heat=0,evade=0,bustT=0,mission=null,missionWait=1,running=false,started=false,clock=0,toastT=0,garageCd=0;
const input={x:0,y:0,gas:0,brake:0,drift:0,run:0};
const keys=new Set();
let camYaw=player.a,camHold=0,camFar=0;
const stars=()=>Math.min(5,Math.ceil(heat-.001));
function toast(t,s=2.5){$('toast').textContent=t;$('toast').style.opacity=1;toastT=s;}
function crime(v){if(cfg.police)return;const before=stars();heat=clamp(heat+v,0,5);evade=0;if(stars()>before)toast('★ Polisi mengejar!',1.6);}
