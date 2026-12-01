"use strict";
/* Kota Neon — kontrol jalan kaki */
/* ---------- Pemain: kontrol jalan kaki ---------- */
function jump(){if(!running||work||inside||player.car||player.y>0)return;player.vy=5.2;player.y=.001;}
function updateFoot(ix,iy,dt){
let mag=Math.min(1,Math.hypot(ix,iy));
if(mag<.14)mag=0;
const slow=keys.has('KeyZ')||keys.has('AltLeft');
const wantRun=(keys.has('ShiftLeft')||keys.has('ShiftRight')||!!input.run)&&mag>.3;
if(player.stamina<=0)player.tired=true;else if(player.stamina>30)player.tired=false;
const sprint=wantRun&&!player.tired&&!slow;
player.stamina=cfg.god?100:clamp(player.stamina+(sprint?-16:mag?9:20)*dt,0,100);
/* joystick didorong sedikit = berjalan, penuh = joging */
const top_=slow?2:sprint?7.8:mag<.65?2.4:4.4,amount=mag?(slow||sprint?1:Math.max(.6,mag)):0;
let tx=0,tz=0;
if(mag){const a=camYaw+Math.atan2(ix,iy);tx=Math.cos(a)*top_*amount;tz=Math.sin(a)*top_*amount;}
const k=1-Math.exp(-(player.y>0?2.5:mag?11:16)*dt);
player.vx=lerp(player.vx,tx,k);player.vz=lerp(player.vz,tz,k);
if(mag){const goal=Math.atan2(tz,tx);player.a=wrap(player.a+clamp(wrap(goal-player.a),-13*dt,13*dt));}
const ox=player.x,oz=player.z;
player.x+=player.vx*dt;player.z+=player.vz*dt;
if(player.y>0){player.vy-=15*dt;player.y+=player.vy*dt;if(player.y<=0){player.y=0;player.vy=0;}}
pushCircle(player,.45);
for(const c of inside?[]:cars){const d=dist(player,c);if(d<1.7&&d>1e-4){if(Math.abs(c.v)>6&&c.hit<=0){if(!cfg.god)player.hp=Math.max(0,player.hp-Math.abs(c.v)*1.4*DIFF().dmg);c.hit=1;vibrate(90);}
 player.x+=(player.x-c.x)/d*(1.7-d);player.z+=(player.z-c.z)/d*(1.7-d);}}
pushCircle(player,.45);
const moved=Math.hypot(player.x-ox,player.z-oz)/dt;
player.walk=moved>.35?(player.walk+moved*dt*(sprint?1.55:2.05))%(TAU*100):0;
player.speed=moved;}
