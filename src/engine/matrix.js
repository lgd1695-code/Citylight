"use strict";
/* Kota Neon — matriks dan menggambar model */
/* ---------- Matriks ---------- */
function mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
/* posisi + arah hadap, skala opsional */
function at(x,y,z,yaw=0,sx=1,sy=1,sz=1){const c=Math.cos(yaw),s=Math.sin(yaw);return new Float32Array([c*sx,0,s*sx,0,0,sy,0,0,-s*sz,0,c*sz,0,x,y,z,1]);}
/* sendi: geser lalu ayun maju-mundur */
function tilt(roll,pitch){const c=Math.cos(roll),s=Math.sin(roll);
return mul(joint(0,.6,0,pitch),mul(new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]),at(0,-.6,0)));}
function joint(x,y,z,ang){const c=Math.cos(ang),s=Math.sin(ang);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,x,y,z,1]);}
const IDENT=at(0,0,0),WHITE=[1,1,1];
let pass={d:false},bound=null;
function draw(m,model,tint=WHITE,alpha=1){
if(bound!==m){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,40,24);gl.vertexAttribPointer(3,1,gl.FLOAT,false,40,36);bound=m;}
if(pass.d)gl.uniformMatrix4fv(D.md,false,model);else{gl.uniformMatrix4fv(U.md,false,model);gl.uniform3fv(U.tint,tint);gl.uniform1f(U.alpha,alpha);}
gl.drawArrays(gl.TRIANGLES,0,m.n);}
function human(p,look){
let root=at(p.x,.13+(p.y||0)-(p.sit?.28:0),p.z,p.a);const hold=p.carry||p.working;const air=p.y>0;
if(p.down>0)root=mul(root,joint(.8,.18,0,Math.PI/2));
const moving=!air&&p.walk&&!(p.down>0),t=p.walk||0,sw=moving?Math.sin(t)*.62:0,bob=moving?Math.abs(Math.cos(t))*.045:0;
const R=m=>mul(root,m);
draw(HIPS,R(joint(0,.97+bob,0,0)),look.pants);
const chest=R(joint(0,.99+bob,0,moving?-.07:0));draw(TORSO,chest,look.shirt);
const neck=mul(chest,joint(0,.66,0,0));draw(HEAD,neck,look.skin);draw(FACE,neck);draw(HAIR,neck,look.hair);
for(const s of[-1,1]){const a=p.sit?1.5:air?(s>0?.55:-.15):sw*s,knee=p.sit?-1.45:air?-.9:moving?-Math.max(0,Math.sin(t*1+(s>0?1.9:1.9+Math.PI)))*.95:0;
 const hip=R(mul(joint(0,.96+bob,s*.095,0),joint(0,0,0,a)));draw(THIGH,hip,look.pants);
 const shin=mul(hip,joint(0,-.44,0,knee));draw(SHIN,shin,look.pants);draw(SHOE,shin);
 const reachArm=p.working?1.05+Math.sin(clock*11+s)*.3:p.carry?.62:p.sit?.35:-a*.85;const sh=mul(chest,joint(0,.52,s*.265,reachArm));draw(SLEEVE,sh,look.shirt);draw(FOREARM,mul(sh,joint(0,-.29,0,hold?.9:p.sit?.7:moving?.35:.1)),look.skin);}}
const makeLook=()=>({shirt:pick(SKINSHIRT),pants:pick(PANTS),skin:pick(SKINS),hair:pick([[.08,.05,.04],[.2,.12,.06],[.5,.35,.15],[.05,.05,.06],[.55,.55,.55]])});
const HERO={shirt:[.08,.62,.6],pants:[.13,.17,.28],skin:[.72,.5,.35],hair:[.07,.05,.04]};
function drawCar(q){const base=at(q.x,0,q.z,q.a);
draw(q.police?COP:CARS[q.model],mul(base,tilt(q.roll||0,q.pitch||0)),q.police?WHITE:q.hp<=0?[.12,.12,.12]:q.col);
for(const wx of[-1.42,1.42])for(const wz of[-.94,.94]){let m=mul(base,at(wx,.42,wz,wx>0?q.steer*.45:0));draw(WHEEL,mul(m,joint(0,0,0,-q.spin)));}}
