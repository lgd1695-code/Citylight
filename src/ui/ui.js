"use strict";
/* Kota Neon — menu dan input */
/* ---------- Menu & pengaturan ---------- */
function releaseMouse(){try{if(document.pointerLockElement)document.exitPointerLock();}catch(e){}}
function applyUI(){MOBILE=cfg.mode===0?touchDev:cfg.mode===2;setMode(MOBILE);if(cfg.lock)releaseMouse();
document.body.classList.toggle('swap',cfg.swap===1);document.body.classList.toggle('fixedjoy',cfg.float===1);
document.documentElement.style.setProperty('--btn',[1,.85,1.18][cfg.btn]);
$('map').style.display=cfg.minimap?'none':'block';$('fps').style.display=cfg.fps?'block':'none';}
function setMode(m){MOBILE=m;document.body.classList.toggle('mobile',m);
$('help').innerHTML=m?'<b>Jalan kaki</b>: joystick, <b>LARI</b>, <b>LOMPAT</b><br><b>Menyetir</b>: joystick belok, <b>GAS / REM / DRIFT</b><br>Geser layar untuk kamera · ◎ luruskan kamera<br>Tombol 💼 daftar pekerjaan · tahan 📢 untuk reset mobil':'<b>WASD / Panah</b> gerak &amp; setir · <b>Shift</b> lari · <b>Z</b> jalan pelan<br><b>Spasi</b> lompat / drift · <b>F / E</b> aksi · <b>H</b> klakson<br><b>J</b> pekerjaan · <b>1–9</b> pilih jawaban<br><b>V</b> luruskan kamera · <b>C</b> jarak · <b>R</b> reset mobil · <b>M</b> suara · <b>P</b> jeda<br>Klik layar untuk kunci mouse, roda mouse untuk zoom';
$('device').textContent='Perangkat: '+({desktop:'Komputer',phone:'Ponsel',tablet:'Tablet'})[DEVICE]+' · kontrol '+(m?'sentuh':'keyboard');}
const selects={};
function buildSettings(){const root=$('settings');
for(const[group,items]of SCHEMA){const h=document.createElement('h2');h.textContent=group;root.appendChild(h);
 for(const[key,label,opts]of items){const row=document.createElement('label');row.textContent=label;const sel=document.createElement('select');sel.id='set-'+key;
  opts.forEach((o,i)=>sel.add(new Option(o,i)));sel.value=cfg[key];selects[key]=sel;
  sel.addEventListener('change',()=>{cfg[key]=+sel.value;saveCfg();changed(key);});row.appendChild(sel);root.appendChild(row);}}}
function changed(key){applyUI();
if(key==='quality'||key==='shadows'||key==='distance'){if(key==='quality')autoLevel=DEVICE==='desktop'?2:1;applyGraphics();}
if(key==='peds')syncPeds();
if(key==='police'&&cfg.police){heat=0;bustT=0;cars=cars.filter(c=>c.type!=='cop');}
if(key==='missions'){mission=null;missionWait=1;}
hudT=0;}
function showPage(settingsPage){$('main').style.display=settingsPage?'none':'block';$('settingsPage').style.display=settingsPage?'block':'none';$('box').scrollTop=0;}
function clearInput(){workHeld=false;keys.clear();input.x=input.y=input.gas=input.brake=input.drift=input.run=0;joyId=null;lookId=null;$('knob').style.transform='';$('joy').style.left=$('joy').style.top=$('joy').style.right=$('joy').style.bottom='';document.querySelectorAll('.tb').forEach(b=>b.classList.remove('on'));}
function pause(){if(!running)return;running=false;clearInput();releaseMouse();showPage(false);$('mTitle').textContent='Permainan dijeda';$('play').textContent='LANJUTKAN';$('menu').style.display='flex';}
function play(){initAudio();$('menu').style.display='none';if(document.activeElement)document.activeElement.blur();if(!started){started=true;toast('Selamat datang di Kota Neon!');}running=true;}
$('play').addEventListener('click',play);
$('openSettings').addEventListener('click',()=>showPage(true));
$('back').addEventListener('click',()=>showPage(false));
$('defaults').addEventListener('click',()=>{for(const[k,,,d]of ITEMS){cfg[k]=d;selects[k].value=d;}saveCfg();changed('quality');syncPeds();});
$('full').addEventListener('click',()=>{try{const d=document,el=d.documentElement;const p=d.fullscreenElement?d.exitFullscreen():el.requestFullscreen&&el.requestFullscreen();if(p&&p.catch)p.catch(()=>{});}catch(e){}});
if(!document.documentElement.requestFullscreen)$('full').style.display='none';
let resetArm=0;
$('reset').addEventListener('click',()=>{if(performance.now()-resetArm>3000){resetArm=performance.now();$('reset').textContent='Tekan lagi untuk hapus';return;}
resetArm=0;$('reset').textContent='Hapus Simpanan';save={money:0,done:0,home:null,energy:100,jobs:{}};persist();player.hp=100;loadHome();mission=null;missionWait=1;hudT=0;$('mTitle').textContent='Simpanan dihapus.';});
let lastVol=0;
function toggleSound(){if(cfg.volume===1)cfg.volume=lastVol;else{lastVol=cfg.volume;cfg.volume=1;}selects.volume.value=cfg.volume;saveCfg();toast(cfg.volume===1?'Suara mati':'Suara hidup',1);}
const GAMEKEY=/^(Key[WASD]|Arrow)/;
addEventListener('keydown',e=>{
if(cfg.mode===0&&MOBILE&&GAMEKEY.test(e.code))setMode(false);
if(careerOpen){if(['Escape','KeyP','KeyJ'].includes(e.code))closeCareer();return;}
if(houseOpen){if(e.code==='Escape'||e.code==='KeyP')closeHouse();return;}
if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat){if(running)pause();else if(started)play();}return;}
if(!running)return;
if(work){workKey(e,true);return;}
if(e.code==='KeyJ'){if(!e.repeat)openCareer();return;}
if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
keys.add(e.code);if(e.repeat)return;
if(e.code==='KeyF'||e.code==='KeyE')interact();else if(e.code==='Space')jump();else if(e.code==='KeyV')recenter();else if(e.code==='KeyH')horn();else if(e.code==='KeyC'){cfg.camDist=(cfg.camDist+1)%3;selects.camDist.value=cfg.camDist;saveCfg();}else if(e.code==='KeyR')unstick();else if(e.code==='KeyM')toggleSound();});
addEventListener('pointerdown',e=>{if(cfg.mode===0&&e.pointerType==='touch'&&!MOBILE)setMode(true);},true);
addEventListener('keyup',e=>{keys.delete(e.code);if(work)workKey(e,false);});
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
addEventListener('contextmenu',e=>e.preventDefault());addEventListener('resize',()=>{clearInput();applyGraphics();});
let joyId=null,lookId=null,lookX=0;
let lookY=0;
const locked=()=>document.pointerLockElement===canvas;
canvas.addEventListener('pointerdown',e=>{
if(e.pointerType==='mouse'&&!cfg.lock&&running&&!locked()&&canvas.requestPointerLock){try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch(err){}}
if(lookId===null){lookId=e.pointerId;lookX=e.clientX;lookY=e.clientY;try{canvas.setPointerCapture(e.pointerId);}catch(err){}}});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===lookId&&!locked()&&running){look(e.clientX-lookX,e.clientY-lookY,.0062);lookX=e.clientX;lookY=e.clientY;}});
for(const ev of['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(e.pointerId===lookId)lookId=null;});
document.addEventListener('mousemove',e=>{if(locked()&&running&&Math.abs(e.movementX)<300&&Math.abs(e.movementY)<300)look(e.movementX,e.movementY,.0028);});
let hadLock=false;
document.addEventListener('pointerlockchange',()=>{if(locked())hadLock=true;else if(hadLock){hadLock=false;if(running)pause();}});
canvas.addEventListener('wheel',e=>{e.preventDefault();cam.zoom=clamp(cam.zoom*(e.deltaY>0?1.1:.9),.55,1.8);},{passive:false});
const joy=$('joy');
function joyMove(e){const r=joy.getBoundingClientRect();const reach=r.width*.38;let x=(e.clientX-r.left-r.width/2)/reach,y=(e.clientY-r.top-r.height/2)/reach;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}input.x=x;input.y=-y;$('knob').style.transform=`translate(${x*r.width*.3}px,${y*r.width*.3}px)`;}
const zone=$('zone');
function joyStart(e,el){e.preventDefault();if(joyId!==null)return;joyId=e.pointerId;try{el.setPointerCapture(e.pointerId);}catch(err){}
if(el===zone){const w=joy.offsetWidth,h=joy.offsetHeight;joy.style.right=joy.style.bottom='auto';joy.style.left=clamp(e.clientX-w/2,4,innerWidth-w-4)+'px';joy.style.top=clamp(e.clientY-h/2,4,innerHeight-h-4)+'px';}
joyMove(e);}
function joyEnd(e){if(e.pointerId!==joyId)return;joyId=null;input.x=input.y=0;$('knob').style.transform='';joy.style.left=joy.style.top=joy.style.right=joy.style.bottom='';}
for(const el of[joy,zone]){el.addEventListener('pointerdown',e=>joyStart(e,el));el.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e);});
for(const ev of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,joyEnd);}
function hold(id,key){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);input[key]=1;b.classList.add('on');});
for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{input[key]=0;b.classList.remove('on');});}
hold('bGas','gas');hold('bBrake','brake');hold('bDrift','drift');
const tap=(id,fn)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();fn();});
let useHeld=0;
tap('bUse',()=>{const n=performance.now();if(n-useHeld<350)return;useHeld=n;interact();});tap('bJump',jump);tap('bRun',()=>{input.run=input.run?0:1;hudT=0;});tap('bCam',recenter);tap('bHorn',horn);tap('bPause',pause);
/* tombol unstick untuk mobile: tahan tombol klakson 1 detik */
let hornTimer=0;$('bHorn').addEventListener('pointerdown',()=>{clearTimeout(hornTimer);hornTimer=setTimeout(unstick,1000);});
for(const ev of['pointerup','pointercancel','pointerleave'])$('bHorn').addEventListener(ev,()=>clearTimeout(hornTimer));
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
