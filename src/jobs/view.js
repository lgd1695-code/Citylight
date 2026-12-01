"use strict";
/* Kota Neon — render ruangan, penanda pekerjaan, api, dan label nama */
let lastVP=null;
const tagPool=[];
function placeTags(list){
let n=0;
if(lastVP&&!work)for(const t of list){const m=lastVP,w=m[3]*t.x+m[7]*t.y+m[11]*t.z+m[15];if(w<.5)continue;
 const x=(m[0]*t.x+m[4]*t.y+m[8]*t.z+m[12])/w,y=(m[1]*t.x+m[5]*t.y+m[9]*t.z+m[13])/w;if(Math.abs(x)>.95||y>.82||y<-.8)continue;
 let el=tagPool[n];if(!el){el=document.createElement('div');el.className='tag';$('tags').appendChild(el);tagPool.push(el);}
 if(el.textContent!==t.text)el.textContent=t.text;el.style.display='block';el.style.left=(x*.5+.5)*innerWidth+'px';el.style.top=(.5-y*.5)*innerHeight+'px';n++;}
for(;n<tagPool.length;n++)tagPool[n].style.display='none';}
function heroPose(){HERO.carry=!!(shift&&shift.carry);HERO.working=!!(work&&(work.kind==='hold'||work.kind==='timing'));}
function drawCarried(){if(!shift||!shift.carry)return;draw(ITEM,at(player.x+Math.cos(player.a)*.46,1.12+(player.y||0),player.z+Math.sin(player.a)*.46,player.a),shift.carry);}
/* api & semprotan (dipanggil saat blending aktif) */
function drawJobEffects(){
if(!shift)return;
const started=shift.steps.findIndex(s=>s.fire),fireDef=started>=0?shift.steps[started]:null;
if(fireDef&&shift.i>=started){const done=Math.max(0,shift.i-started-1);
 fireDef.fire.forEach((f,k)=>{if(k<done)return;const cur=k===done&&work&&work.kind==='hold',left=cur?1-work.progress*.85:1;
  for(let n=0;n<7;n++){const t=(clock*1.7+n/7+k*.31)%1,r=(.55-t*.4)*left;draw(FLAME,at(f.x+Math.sin(n*2.4)*.6*(1-t),.2+t*2.1*left,f.z+Math.cos(n*1.9)*.5*(1-t),0,r,r*1.5,r),WHITE,.75*(1-t*.6));}
  for(let n=0;n<4;n++){const t=(clock*.45+n/4+k*.2)%1,r=.35+t*1.1;draw(SMOKE,at(f.x+t,2+t*5,f.z,0,r,r,r),WHITE,.35*(1-t));}});}
const s=curStep();
if(s&&s.spray&&work&&workHeld){const sx=player.x+Math.cos(player.a)*.5,sz=player.z+Math.sin(player.a)*.5;
 for(let n=0;n<16;n++){const t=(clock*2.6+n/16)%1;draw(DROP,at(lerp(sx,s.p.x,t)+Math.sin(n*5)*.14*t,1.25+Math.sin(t*Math.PI)*.55-t*.75,lerp(sz,s.p.z,t)+Math.cos(n*3)*.14*t,0,.07+t*.07,.07+t*.07,.07+t*.07),WHITE,.7);}}}
function outdoorTags(eye){
const out=[];
for(const j of JOBS)if(dist(player,j.door)<45&&sight(player,{x:j.door.x,z:j.door.z-.4}))out.push({x:j.door.x,y:4.9,z:j.wallZ-.6,text:j.icon+' '+j.name});
if(dist(player,HOME.door)<30)out.push({x:HOME.door.x,y:3.4,z:HOME.door.z,text:'🏠 Rumahmu'});
return out;}
function renderRoom(){
const j=JOB[inside],R=getRoom(inside),{w,d}=RM;
cam.pitch=clamp(cam.pitch,.32,1.15);
const fx=Math.cos(camYaw),fz=Math.sin(camYaw),aspect=W/H,length=(aspect<1?7.4:5.8)*cam.zoom*[1,.85,1.2][cfg.camDist];
const tiltUp=Math.min(1.2,cam.pitch+(aspect<1?.24:0)),cp=Math.cos(tiltUp),look_=[player.x+fx*.7,1.15,player.z+fz*.7],eye=[look_[0]-fx*cp*length,look_[1]+Math.sin(tiltUp)*length,look_[2]-fz*cp*length];
const f=norm(sub(look_,eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f),ty=Math.tan((aspect<1?68:56)*Math.PI/360),tx=ty*aspect,near=.2,far=80;
const proj=new Float32Array([1/tx,0,0,0,0,1/ty,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]);
const view=new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,eye),-dot(u,eye),dot(f,eye),1]);
const vp=mul(proj,view);lastVP=vp;
gl.viewport(0,0,W,H);gl.clearColor(.035,.03,.06,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
gl.useProgram(prog);for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);bound=null;pass.d=false;
gl.uniformMatrix4fv(U.vp,false,vp);gl.uniformMatrix4fv(U.lvp,false,IDENT);gl.uniform3fv(U.eye,eye);gl.uniform3f(U.sun,.35,.85,.4);gl.uniform3f(U.sunCol,.4,.36,.3);gl.uniform3f(U.fog,.5,.52,.58);gl.uniform3f(U.top,.35,.42,.55);
gl.uniform1f(U.night,.4);gl.uniform1f(U.cover,0);gl.uniform1f(U.time,clock%1000);gl.uniform1f(U.wet,0);gl.uniform1f(U.view,900);gl.uniform1f(U.shadowOn,0);gl.uniform1f(U.indoor,1);gl.uniform4f(U.head,0,0,0,0);
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.uniform1i(U.smap,0);
draw(R.core,IDENT);draw(R.decor,IDENT);
if(eye[2]>.15)draw(R.walls.n,IDENT);if(eye[2]<d-.15)draw(R.walls.s,IDENT);if(eye[0]>.15)draw(R.walls.w,IDENT);if(eye[0]<w-.15)draw(R.walls.e,IDENT);
if(inside==='bengkel')drawCar({x:9,z:7.2,a:0,model:0,col:[.15,.4,.75],hp:100,steer:0,spin:0,roll:0,pitch:0});
if(inside==='damkar')drawCar({x:8,z:8,a:0,model:1,col:[.85,.07,.05],hp:100,steer:0,spin:0,roll:0,pitch:0});
for(const n of R.npcs){if(!n.sit)n.a=dist(n,player)<3.5?Math.atan2(player.z-n.z,player.x-n.x):n.a;human(n,n.look);}
heroPose();human(player,HERO);drawCarried();
const o=objective();
if(o.p){const y=o.p===EXIT?2.2:2.55;draw(DIAMOND,at(o.p.x,y+Math.sin(clock*4)*.12,o.p.z,clock*2));}
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
for(const n of R.npcs.concat([player]))draw(disc,at(n.x,.02,n.z,0,.42,1,.42),WHITE,.28);
draw(beam,at(EXIT.x,.02,EXIT.z,clock,.8,.25,.8),WHITE,.35);
if(o.p&&o.p!==EXIT)draw(beam,at(o.p.x,.02,o.p.z,clock,.65,.2,.65),WHITE,.4);
gl.depthMask(true);gl.disable(gl.BLEND);
const tags=R.npcs.filter(n=>dist(n,player)<9).map(n=>({x:n.x,y:n.sit?1.75:2.15,z:n.z,text:n.name}));
tags.push({x:EXIT.x,y:.9,z:EXIT.z+.4,text:'🚪 Keluar'});
const names={dapur:'Dapur',rak:inside==='bengkel'?'Rak suku cadang':'Rak',lemari:'Lemari obat',kasir:'Kasir',meja:'Meja sortir',merah:'Rak merah',hijau:'Rak hijau',biru:'Rak biru',loker:'Loker',apar:'APAR',mobil:'Mobil pelanggan'};
for(const[k,p]of Object.entries(j.stations))if(names[k])tags.push({x:p.x,y:1.9,z:p.z-.5,text:names[k]});
placeTags(tags);}
