"use strict";
/* Kota Neon — aksi kerja (tahan, tepat waktu, pilih, pindai) dan dialog */
let work=null,workHeld=false;
function panel(title,text){
$('wTitle').textContent=title;$('wText').textContent=text||'';$('wBody').textContent='';$('wMsg').textContent='';
$('work').style.display='block';document.body.classList.add('working');}
function button(label,fn,cls){const b=document.createElement('button');b.textContent=label;if(cls)b.className=cls;
b.addEventListener('click',()=>{if(!running||!work||performance.now()-work.born<280)return;fn(b);});$('wBody').appendChild(b);return b;}
function closeWork(){if(!work)return;work=null;workHeld=false;$('work').style.display='none';document.body.classList.remove('working');if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();}
function beginWork(kind,extra){clearInput();releaseMouse();work=Object.assign({kind,born:performance.now(),age:0},extra);}
function succeed(){closeWork();completeStep();}
function openAction(s){
beginWork(s.act,{step:s,progress:0,hits:0,cursor:0,dir:1,cool:0,scanned:0,x:player.x,z:player.z});
panel(s.label,'');
if(s.act==='talk'){$('wText').textContent=s.who+': "'+s.say+'"';button('Siap, dicatat',succeed);}
else if(s.act==='choice'){$('wText').textContent=s.ask;s.options.forEach((o,i)=>button((i+1)+'. '+o,b=>{
  if(o===s.answer)succeed();else{shift.mistakes++;b.disabled=true;$('wMsg').textContent='Belum tepat, coba pilihan lain.';beep(180,.25,'sawtooth',.08);}},'alt'));}
else if(s.act==='scan'){$('wText').textContent='Ketuk setiap barang untuk memindainya.';let sum=0;s.items.forEach(([name,price],i)=>button((i+1)+'. '+name+' · '+price+' ribu',b=>{
  b.disabled=true;sum+=price;work.scanned++;beep(1200,.07,'square',.06);$('wMsg').textContent='Total: '+sum+' ribu';if(work.scanned===s.items.length)work.finish=.7;},'alt'));}
else if(s.act==='hold'){$('wText').textContent='Tahan tombol (atau Spasi / F) sampai penuh.';meter(false);holdButton(s.verb);}
else if(s.act==='timing'){$('wText').textContent='Tekan saat penanda berada di zona hijau ('+s.hits+'×).';meter(true);newZone();const b=document.createElement('button');b.textContent='TEKAN!';b.className='big';
  b.addEventListener('pointerdown',e=>{e.preventDefault();strike();});$('wBody').appendChild(b);}}
function meter(timing){const m=document.createElement('div');m.id='meter';m.innerHTML=(timing?'<span id="zoneOk"></span><b id="cursor"></b>':'<i id="fill"></i>');$('wBody').appendChild(m);}
function holdButton(verb){const b=document.createElement('button');b.textContent='TAHAN: '+verb;b.className='big';
b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(err){}workHeld=true;});
for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>workHeld=false);$('wBody').appendChild(b);}
function newZone(){work.size=Math.max(.14,.24-work.hits*.03);work.start=rnd(.08,.92-work.size);const z=$('zoneOk');z.style.left=work.start*100+'%';z.style.width=work.size*100+'%';}
function strike(){
if(!running||!work||work.kind!=='timing'||work.cool>0||work.age<.3)return;work.cool=.35;
if(work.cursor>=work.start-.015&&work.cursor<=work.start+work.size+.015){work.hits++;beep(900,.1,'square',.08);vibrate(25);
 if(work.hits>=work.step.hits){succeed();return;}$('wMsg').textContent='Bagus! '+work.hits+'/'+work.step.hits;newZone();}
else{shift.mistakes++;$('wMsg').textContent='Meleset, ulangi.';beep(180,.2,'sawtooth',.08);}}
function updateWork(dt){
if(!work)return;work.age+=dt;work.cool-=dt;
/* pemain terdorong menjauh (mis. tertabrak) membatalkan aksi */
if(work.x!==undefined&&Math.hypot(player.x-work.x,player.z-work.z)>2.5){closeWork();toast('Aksi terputus.',1.4);return;}
if(work.finish!==undefined){work.finish-=dt;if(work.finish<=0)succeed();return;}
if(work.kind==='hold'){work.progress=clamp(work.progress+(workHeld?dt:-dt*.35)/work.step.dur,0,1);const f=$('fill');if(f)f.style.width=work.progress*100+'%';
 if(workHeld&&work.step.spray&&Math.random()<dt*12)beep(rnd(200,420),.08,'sawtooth',.018);
 if(work.progress>=1)succeed();}
else if(work.kind==='timing'){work.cursor+=work.dir*work.step.speed*dt*[.8,1,1.18][cfg.diff];if(work.cursor>=1){work.cursor=1;work.dir=-1;}if(work.cursor<=0){work.cursor=0;work.dir=1;}const c=$('cursor');if(c)c.style.left=work.cursor*100+'%';}}
function workKey(e,down){
if(!work)return false;
if(['Space','KeyF','KeyE','Enter'].includes(e.code)){e.preventDefault();
 if(work.kind==='hold')workHeld=down;else if(work.kind==='timing'){if(down&&!e.repeat)strike();}
 else if(down&&!e.repeat){const b=$('wBody').querySelector('button:not(:disabled)');if(b&&(work.kind==='talk'||work.kind==='report'))b.click();}return true;}
const n=/^(Digit|Numpad)([1-9])$/.exec(e.code);
if(n&&down&&!e.repeat){const b=$('wBody').querySelectorAll('button')[+n[2]-1];if(b&&!b.disabled)b.click();return true;}
if(e.code==='KeyX'&&down){closeWork();return true;}
return false;}
function openBoss(j){
beginWork('dialog',{});panel(j.icon+' '+j.boss+' — '+j.name,j.hello);
const st=jobStat(j.id);$('wMsg').textContent=j.role+' · Level '+jobLevel(j.id)+' ('+TITLES[jobLevel(j.id)-1]+') · '+st.shifts+' shift';
if(shift&&shift.job===j.id)button('Batalkan shift ini',()=>{cancelShift('Shift dibatalkan.');},'alt');
else button('Mulai shift kerja',()=>{closeWork();startShift(j);});
if(j.id==='resto')button('Makan ($25, energi +35)',()=>{if(save.money<25){$('wMsg').textContent='Uang belum cukup.';return;}if(save.energy>=100&&player.hp>=100){$('wMsg').textContent='Kamu masih kenyang.';return;}
 save.money-=25;save.energy=Math.min(100,save.energy+35);player.hp=Math.min(100,player.hp+30);persist();$('wMsg').textContent='Kenyang! Energi '+Math.round(save.energy)+'%.';},'alt');
button('Nanti saja',closeWork,'alt');}
function showReport(j,r){
beginWork('report',{});panel('SHIFT SELESAI — '+j.name,'★'.repeat(r.rating)+'☆'.repeat(5-r.rating)+'  Upah +$'+r.pay);
$('wMsg').textContent=r.up?'Naik jabatan! Level '+r.level+' · '+TITLES[r.level-1]:'Level '+r.level+' · '+TITLES[r.level-1];
button('Lanjut',closeWork);}
/* ---------- Panel karier ---------- */
let careerOpen=false;
function openCareer(){
if(!running||work)return;running=false;careerOpen=true;clearInput();releaseMouse();
const list=$('jobList');list.textContent='';
for(const j of JOBS){const row=document.createElement('div');row.className='job';const info=document.createElement('span');
 info.textContent=j.icon+' '+j.name+' — '+j.role+' · Lv '+jobLevel(j.id)+(jobStat(j.id).best?' · terbaik '+jobStat(j.id).best+'★':'');
 const b=document.createElement('button');b.className='alt';b.textContent=navJob===j.id?'Dipilih':'Arahkan';b.addEventListener('click',()=>{navJob=j.id;closeCareer();toast('Ikuti panah ke '+j.name,2);});
 row.append(info,b);list.appendChild(row);}
$('cEnergy').textContent=needEnergy()?'Energi: '+Math.round(save.energy)+'% (satu shift memakai 22%)':'Mode santai: energi tidak dipakai';
$('cCancel').style.display=shift?'inline-block':'none';$('career').style.display='flex';}
function closeCareer(){if(!careerOpen)return;careerOpen=false;$('career').style.display='none';if(document.activeElement)document.activeElement.blur();running=true;hudT=0;}
function bindJobs(){
$('wClose').addEventListener('click',()=>{if(running)closeWork();});
$('cClose').addEventListener('click',closeCareer);
$('cCancel').addEventListener('click',()=>{cancelShift('Shift dibatalkan.');closeCareer();});
$('jobBtn').addEventListener('click',openCareer);}
