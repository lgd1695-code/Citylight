"use strict";
/* Kota Neon — suara sintetis */
/* ---------- Audio sintetis ---------- */
let ac=null,engine=null,engGain=null;
const volume=()=>[.7,0,.35,1][cfg.volume]/.7;
function vibrate(ms){if(!cfg.vibrate&&MOBILE&&navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive){try{navigator.vibrate(ms|0);}catch(e){}}}
function initAudio(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();engine=ac.createOscillator();engine.type='sawtooth';engGain=ac.createGain();engGain.gain.value=0;const lp=ac.createBiquadFilter();lp.frequency.value=420;engine.connect(lp);lp.connect(engGain);engGain.connect(ac.destination);engine.start();}if(ac.state==='suspended')ac.resume().catch(()=>{});}catch(e){ac=null;}}
function beep(f,d,type='square',vol=.08){if(!ac||!volume())return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol*volume(),ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d);}
let siren=0;
function audio(dt){if(!ac)return;const c=player.car,on=volume()>0&&running&&c&&c.hp>0;engGain.gain.setTargetAtTime(on?.035*volume():0,ac.currentTime,.08);if(c)engine.frequency.setTargetAtTime(45+(Math.abs(c.v)%12)*7+Math.abs(c.v)*2,ac.currentTime,.05);
siren-=dt;if(running&&stars()&&siren<=0){siren=.5;beep((clock%1)<.5?720:960,.4,'sine',.035);}}
function horn(){if(!running||inside)return;beep(392,.35,'square',.1);beep(494,.35,'square',.08);for(const p of peds)if(dist(p,player)<14&&p.down<=0){const d=dist(p,player)||1;p.flee=1.5;p.vx=(p.x-player.x)/d;p.vz=(p.z-player.z)/d;}}
