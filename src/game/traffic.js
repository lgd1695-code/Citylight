"use strict";
/* Kota Neon — tabrakan, lalu lintas, polisi */
/* ---------- Navigasi & tabrakan ---------- */
const DIR=[[1,0],[0,1],[-1,0],[0,-1]];
const laneOff=d=>[DIR[d][1]*3.4,-DIR[d][0]*3.4]; /* lajur kiri */
const okNode=(i,j)=>i>=0&&j>=0&&i<=NB&&j<=NB;
function route(c){const ni=c.i+DIR[c.d][0],nj=c.j+DIR[c.d][1];
const opts=[0,1,2,3].filter(d=>d!==(c.d+2)%4&&okNode(ni+DIR[d][0],nj+DIR[d][1]));
c.nd=opts.includes(c.d)&&Math.random()<.6?c.d:pick(opts);
const a=laneOff(c.d),b=laneOff(c.nd);
c.tx=roadC(ni)+a[0]+(c.nd===c.d?0:b[0]);c.tz=roadC(nj)+a[1]+(c.nd===c.d?0:b[1]);}
function makeCar(type){return{type,police:type==='cop',x:0,z:0,a:0,v:0,vx:0,vz:0,hp:100,col:pick(PAINT),model:Math.random()*3|0,fuel:rnd(45,100),roll:0,pitch:0,prevV:0,spin:0,steer:0,i:0,j:0,d:0,nd:0,tx:0,tz:0,stuck:0,ghost:0,hit:0};}
function placeOnRoad(c,near,minD,maxD){let best=null;
for(let n=0;n<80;n++){const d=Math.random()*4|0,i=Math.random()*(NB+1)|0,j=Math.random()*(NB+1)|0;if(!okNode(i+DIR[d][0],j+DIR[d][1]))continue;
 const t=rnd(.25,.75),o=laneOff(d),x=roadC(i)+DIR[d][0]*BL*t+o[0],z=roadC(j)+DIR[d][1]*BL*t+o[1],q={x,z};
 const r=dist(q,near),free=cars.every(k=>k===c||dist(k,q)>9);
 if(free){best={d,i,j,x,z};if(r>=minD&&r<=maxD)break;}}
if(!best)return false;
Object.assign(c,best);c.police=c.type==='cop';c.fuel=rnd(45,100);c.a=Math.atan2(DIR[c.d][1],DIR[c.d][0]);c.v=0;c.stuck=0;c.hp=100;route(c);return true;}
function pushCircle(o,r){if(inside&&o===player)return roomPush(o,r);let hit=false;
for(const s of solids){const cx=clamp(o.x,s.x0,s.x1),cz=clamp(o.z,s.z0,s.z1),dx=o.x-cx,dz=o.z-cz,d2=dx*dx+dz*dz;
 if(d2>=r*r)continue;hit=true;
 if(d2>1e-6){const d=Math.sqrt(d2);o.x+=dx/d*(r-d);o.z+=dz/d*(r-d);}
 else{const e=[o.x-s.x0,s.x1-o.x,o.z-s.z0,s.z1-o.z],k=e.indexOf(Math.min(...e));if(k===0)o.x=s.x0-r;else if(k===1)o.x=s.x1+r;else if(k===2)o.z=s.z0-r;else o.z=s.z1+r;}}
const nx=clamp(o.x,r,SIZE+32),nz=clamp(o.z,r,SIZE-r);if(nx!==o.x||nz!==o.z){o.x=nx;o.z=nz;hit=true;}return hit;}
function collideWalls(c){let hit=false;
for(const off of[1.25,-1.25,0]){const p={x:c.x+Math.cos(c.a)*off,z:c.z+Math.sin(c.a)*off},ox=p.x,oz=p.z;
 if(pushCircle(p,1.1)){c.x+=p.x-ox;c.z+=p.z-oz;hit=true;}}
return hit;}
const blocked=(x,z)=>solids.some(s=>x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1);
function sight(a,b){const n=Math.ceil(dist(a,b)/3);for(let k=1;k<n;k++)if(blocked(lerp(a.x,b.x,k/n),lerp(a.z,b.z,k/n)))return false;return true;}

function drive(c,thr,steer,drift,dt){
const max=c.type==='cop'?DIFF().cop+stars():[34,26,42][cfg.speed];
c.steer=lerp(c.steer,steer,1-Math.exp(-10*dt));
if(c.hp<=0)thr=0;
if(c===player.car&&!cfg.fuel&&!cfg.god&&c.fuel<=0&&(thr>0?c.v>=-.5:c.v<=.5))thr=0;
if(thr>0)c.v+=(c.v<0?30:15*(1-Math.max(0,c.v)/(max*1.15)))*thr*dt;
else if(thr<0)c.v+=(c.v>0?30:9)*thr*dt;
c.v*=Math.exp(-(thr?0.12:0.7)*dt);if(drift)c.v*=Math.exp(-.9*dt);
c.v=clamp(c.v,-10,max);
const grip=clamp(Math.abs(c.v)/7,0,1)*(1-Math.abs(c.v)/max*.45);
c.a=wrap(c.a+steer*(drift?2.9:1.9)*grip*(c.v<0?-1:1)*dt);
const k=1-Math.exp(-(drift?2:9)*dt);
c.vx=lerp(c.vx,Math.cos(c.a)*c.v,k);c.vz=lerp(c.vz,Math.sin(c.a)*c.v,k);
c.x+=c.vx*dt;c.z+=c.vz*dt;
if(collideWalls(c)){const sp=Math.abs(c.v);if(sp>9&&c.hit<=0){damage(c,(sp-8)*.8);c.hit=.5;}c.v*=Math.exp(-5*dt);c.vx*=.6;c.vz*=.6;}}
function damage(c,v){if(c===player.car){if(cfg.god)return;v*=DIFF().dmg;vibrate(Math.min(120,v*8));}c.hp=Math.max(0,c.hp-v);if(c===player.car){beep(70,.18,'sawtooth',.12);if(v>10)player.hp=Math.max(0,player.hp-v*.25);if(c.hp===0)toast('Mobil rusak! Turun dan cari mobil lain.');}}

function updateTraffic(c,dt){
if(Math.hypot(c.tx-c.x,c.tz-c.z)<3.2){c.i+=DIR[c.d][0];c.j+=DIR[c.d][1];c.d=c.nd;route(c);}
const want=Math.atan2(c.tz-c.z,c.tx-c.x),err=wrap(want-c.a);
let goal=Math.abs(err)>.35||Math.hypot(c.tx-c.x,c.tz-c.z)<9?5.5:11;
c.ghost-=dt;
if(c.ghost<=0){const fx=Math.cos(c.a),fz=Math.sin(c.a),obs=cars.filter(k=>k!==c);if(!player.car)obs.push(player);
 for(const k of obs){const dx=k.x-c.x,dz=k.z-c.z,f=dx*fx+dz*fz,s=Math.abs(dz*fx-dx*fz);if(f>0&&f<8.5&&s<2.1){goal=0;break;}}}
let waiting=false;
if(!cfg.lights){const ni=c.i+DIR[c.d][0],nj=c.j+DIR[c.d][1],along=(roadC(ni)-c.x)*DIR[c.d][0]+(roadC(nj)-c.z)*DIR[c.d][1],light=signalState(ni,nj,c.d%2);
 if(light&&along<(light===1?16:15)&&along>(light===1?13:10.5)){goal=0;waiting=true;}}
c.stuck=Math.abs(c.v)<1&&!waiting?c.stuck+dt:0;
if(c.stuck>13)c.ghost=1.5;
c.v+=clamp(goal-c.v,-24*dt,6*dt);c.steer=clamp(err,-1,1);
c.a=wrap(c.a+clamp(err,-3.2*dt,3.2*dt));
c.x+=Math.cos(c.a)*c.v*dt;c.z+=Math.sin(c.a)*c.v*dt;collideWalls(c);
const far=dist(c,player);
if((c.stuck>18&&far>35)||c.stuck>28||Math.hypot(c.tx-c.x,c.tz-c.z)>BL*1.6)placeOnRoad(c,player,70,220);}

function updateCop(c,dt){
let tx=player.x,tz=player.z;
if(!sight(c,player)){const ci=clamp(Math.round((c.x-RW/2)/BL),0,NB),cj=clamp(Math.round((c.z-RW/2)/BL),0,NB);
 const here={x:roadC(ci),z:roadC(cj)};
 if(dist(c,here)>8){ /* kembali ke jalan, lalu ke persimpangan */
  if(Math.abs(c.x-here.x)<7){tx=here.x;tz=here.z;}else if(Math.abs(c.z-here.z)<7){tx=here.x;tz=here.z;}else{tx=here.x;tz=c.z;}}
 else{let bd=1e9;for(const[dx,dz]of DIR){if(!okNode(ci+dx,cj+dz))continue;const q={x:roadC(ci+dx),z:roadC(cj+dz)},d=dist(q,player);if(d<bd){bd=d;tx=q.x;tz=q.z;}}}}
const err=wrap(Math.atan2(tz-c.z,tx-c.x)-c.a),near=dist(c,player);
c.stuck=Math.abs(c.v)<1.5&&near>7?c.stuck+dt:0;
if(c.stuck>1.2&&c.ghost<=0){c.ghost=1;c.stuck=0;}
c.ghost-=dt;
let thr=Math.abs(err)>.8&&c.v>10?-.6:c.v<(near<14?9:20+stars()*2)?1:0,st=clamp(err*2.5,-1,1);
if(!player.car&&near<7)thr=c.v>.5?-1:0;
if(c.ghost>0){thr=-1;st=-st;}
drive(c,thr,st,false,dt);}

function carCollisions(){
for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
 if(d>=3||d<1e-4)continue;const nx=dx/d,nz=dz/d,push=(3-d)/2;a.x-=nx*push;a.z-=nz*push;b.x+=nx*push;b.z+=nz*push;
 const mine=a===player.car?a:b===player.car?b:null;
 const rel=Math.hypot(Math.cos(a.a)*a.v-Math.cos(b.a)*b.v,Math.sin(a.a)*a.v-Math.sin(b.a)*b.v);
 if(rel>6&&a.hit<=0&&b.hit<=0){a.hit=b.hit=.6;a.v*=.55;b.v*=.55;
  if(mine){const other=mine===a?b:a;damage(mine,rel*(other.type==='cop'?.28:.45));if(other.type!=='cop'&&rel>9)crime(.35);}}
 collideWalls(a);collideWalls(b);}}
