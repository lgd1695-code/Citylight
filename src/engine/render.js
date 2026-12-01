"use strict";
/* Kota Neon — menggambar satu frame */
/* ---------- Render ---------- */
let W=1,H=1,fogView=300,Q=null;
const PRESET=[{dpr:.8,shadow:0,view:190},{dpr:1.25,shadow:1024,view:270},{dpr:1.8,shadow:2048,view:390}];
function applyGraphics(){const level=cfg.quality?cfg.quality-1:autoLevel;Q=PRESET[level];
const native=window.devicePixelRatio||1,r=cfg.sharp===1?Math.min(Math.max(native,1.35),2.5):Math.min(native,Q.dpr)*(cfg.sharp===2?.75:1),w=Math.max(1,innerWidth*r|0),h=Math.max(1,innerHeight*r|0);
if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}W=w;H=h;
fogView=Q.view*[1,.65,1.45][cfg.distance];
const size=cfg.shadows===2?0:cfg.shadows===1?Math.max(1024,Q.shadow):Q.shadow;setShadow(size);
const rc=$('rain');rc.width=innerWidth;rc.height=innerHeight;}
function skyState(){
const fixed=[null,.07,.23,.468,.76][cfg.time];
const day=fixed!==null?fixed:(clock/[600,240,1200][cfg.cycle]+.4)%1,elev=Math.sin(day*TAU),night=clamp((.1-elev)/.35,0,1),dusk=clamp(1-Math.abs(elev)/.6,0,1)*(1-night*.5);
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const cover=[0,.6,.9][cfg.weather];
let fog=mix(mix([.68,.81,.93],[.95,.62,.47],dusk),[.07,.075,.15],night),top=mix(mix([.17,.42,.8],[.22,.25,.54],dusk),[.008,.014,.05],night);
const gray=mix([.55,.58,.62],[.05,.055,.08],night);fog=mix(fog,gray,cover*.75);top=mix(top,gray,cover*.7);
const sx=Math.cos(day*TAU),sun=night>.9?norm([-.45,.55,-.4]):norm([sx*.85,Math.max(.14,Math.abs(elev)),.42]);
const sunCol=mix(mix([.82,.76,.64],[.98,.55,.28],dusk),[.1,.14,.28],night);
return{night,cover,fog,top,sun,sunCol};}
function lightMatrix(sun,cx,cz,half,size){
const f=[-sun[0],-sun[1],-sun[2]],r=norm(cross(f,[0,1,0])),u=cross(r,f),center=[cx,0,cz],texel=half*2/size;
const snap=v=>Math.round(v/texel)*texel,a=snap(dot(r,center)),b=snap(dot(u,center)),c=dot(f,center),range=220;
return new Float32Array([r[0]/half,u[0]/half,f[0]/range,0,r[1]/half,u[1]/half,f[1]/range,0,r[2]/half,u[2]/half,f[2]/range,0,-a/half,-b/half,-c/range,1]);}
function render(){
if(inside){renderRoom();return;}
cam.pitch=clamp(cam.pitch,-.22,1.15);
const c=player.car,{eye,target:focus_}=updateCamera(frameDt),fx=Math.cos(camYaw),fz=Math.sin(camYaw);
const f=norm(sub(focus_,eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f);
const aspect=W/H,fov=[60,50,72][cfg.fov]+(aspect<1?16:0)+(c?Math.max(0,c.v-18)*.35:0),ty=Math.tan(fov*Math.PI/360),tx=ty*aspect,near=.6,far=2600,A22=(far+near)/(near-far),A23=2*far*near/(near-far);
const proj=new Float32Array([1/tx,0,0,0,0,1/ty,0,0,0,0,A22,-1,0,0,A23,0]);
const view=new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,eye),-dot(u,eye),dot(f,eye),1]);
const vp=mul(proj,view);lastVP=vp;const E=skyState(),reach=Math.min(fogView*1.15,470);
const seen=(x,z,rad)=>{const dx=x-eye[0],dz=z-eye[2];return dx*dx+dz*dz<(reach+rad)**2&&dx*fx+dz*fz>-rad-8;};
let lvp=IDENT;
const useShadow=shadow&&E.night<.85&&E.cover<.8;
if(useShadow){const half=shadow.size>1500?70:55,cx=player.x+fx*half*.55,cz=player.z+fz*half*.55;lvp=lightMatrix(E.sun,cx,cz,half,shadow.size);
 gl.bindFramebuffer(gl.FRAMEBUFFER,shadow.fb);gl.viewport(0,0,shadow.size,shadow.size);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.useProgram(depth);for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);bound=null;pass.d=true;
 gl.uniformMatrix4fv(D.lvp,false,lvp);
 for(const b of blocks)if(Math.abs(b.x-cx)<half+80&&Math.abs(b.z-cz)<half+80)draw(b.m,IDENT);
 draw(ground,IDENT);draw(facades,IDENT);
 for(const q of cars)if(Math.hypot(q.x-cx,q.z-cz)<half+4)drawCar(q);
 for(const p of peds)if(Math.hypot(p.x-cx,p.z-cz)<half*.8)human(p,p.look);
 if(!c)human(player,HERO);
 pass.d=false;gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
const common=L=>{gl.uniform3fv(L.sun,E.sun);gl.uniform3fv(L.sunCol,E.sunCol);gl.uniform3fv(L.fog,E.fog);gl.uniform3fv(L.top,E.top);gl.uniform1f(L.night,E.night);gl.uniform1f(L.cover,E.cover);gl.uniform1f(L.time,clock%1000);};
gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(sky);
gl.enableVertexAttribArray(0);for(let i=1;i<4;i++)gl.disableVertexAttribArray(i);
gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
common(S);gl.uniform3fv(S.fw,f);gl.uniform3fv(S.rt,r);gl.uniform3fv(S.up,u);gl.uniform2f(S.tn,tx,ty);gl.drawArrays(gl.TRIANGLES,0,3);
gl.useProgram(prog);for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);gl.enable(gl.DEPTH_TEST);bound=null;
common(U);gl.uniformMatrix4fv(U.vp,false,vp);gl.uniformMatrix4fv(U.lvp,false,lvp);gl.uniform3fv(U.eye,eye);
gl.uniform1f(U.indoor,0);gl.uniform1f(U.wet,cfg.weather===2?1:0);gl.uniform1f(U.view,fogView);gl.uniform1f(U.shadowOn,useShadow?1:0);gl.uniform1f(U.texel,shadow?1/shadow.size:0);
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,useShadow?shadow.tex:null);gl.uniform1i(U.smap,0);
if(c&&E.night>.05)gl.uniform4f(U.head,c.x+Math.cos(c.a)*2,c.z+Math.sin(c.a)*2,Math.cos(c.a),Math.sin(c.a));else gl.uniform4f(U.head,0,0,0,0);
draw(ground,IDENT);draw(facades,IDENT);
for(const t of forest)if(seen(t.x,t.z,80))draw(t.m,IDENT);
for(const b of blocks)if(seen(b.x,b.z,40))draw(b.m,IDENT);
const nearCars=cars.filter(q=>seen(q.x,q.z,4)&&Math.hypot(q.x-eye[0],q.z-eye[2])<200);
for(const q of nearCars)drawCar(q);
for(const p of peds)if(seen(p.x,p.z,2)&&Math.hypot(p.x-eye[0],p.z-eye[2])<(Q===PRESET[0]?60:110))human(p,p.look);
if(!c&&cam.dist>1.25){heroPose();human(player,HERO);drawCarried();}
for(const b of blocks){if(!seen(b.x,b.z,40)||Math.hypot(b.x-eye[0],b.z-eye[2])>150)continue;
 const x0=b.i*BL+RW,z0=b.j*BL+RW,s=BL-RW;
 for(const[x,z,ni,nj]of[[x0+s-.8,z0+.8,b.i+1,b.j],[x0+.8,z0+s-.8,b.i,b.j+1]])for(let axis=0;axis<2;axis++){const st=signalState(ni,nj,axis),k=st===0?2:st===1?1:0;draw(LENS[st],at(x,3.66+k*.3,z,axis*Math.PI/2));}}
/* transparan */
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
for(const s of skids)if(seen(s.x,s.z,1))draw(SKID,at(s.x,.05,s.z,s.a),WHITE,.5*Math.min(1,s.t/4));
if(nearHouse()||!player.car&&dist(player,HOME.door)<60)draw(beam,at(HOME.door.x-.4,.15,HOME.door.z,clock,.75,.35+Math.sin(clock*3)*.05,.75),[.2,1.2,6],.35);
if(player.car&&dist(player,SPBU)<70)draw(beam,at(SPBU.x,.15,SPBU.z,clock*.5,3.2,.35,3.2),[1,.55,.2],.35);
for(const q of nearCars){draw(disc,at(q.x,.045,q.z,q.a,2.5,1,1.25),WHITE,useShadow?.2:.38);
 if(q.hp<35)for(let n=0;n<4;n++){const t=(clock*.7+n/4)%1,s=.25+t*.9;draw(SMOKE,at(q.x+Math.cos(q.a)*1.6+t*.6,1+t*2.6,q.z+Math.sin(q.a)*1.6,t*3,s,s,s),WHITE,.4*(1-t));}
 if(q.police&&q.type==='cop'){const red=Math.sin(clock*14)>0;draw(SMOKE,at(q.x,1.85,q.z,0,.7,.3,.7),red?[4,.1,.1]:[.1,.4,4],.5);}}
if(!useShadow){for(const p of peds)if(seen(p.x,p.z,1))draw(disc,at(p.x,.15,p.z,0,.38,1,.38),WHITE,.3);if(!c)draw(disc,at(player.x,.15,player.z,0,.4,1,.4),WHITE,.32);}
const goal=objective().p;
if(goal){const near_=Math.hypot(goal.x-player.x,goal.z-player.z)<6,sz=(near_?1:shift||navJob?1.6:3.5)+Math.sin(clock*4)*.12;draw(beam,at(goal.x,0,goal.z,clock,sz,near_?.5:8,sz),WHITE,.28);}
drawJobEffects();
gl.depthMask(true);gl.disable(gl.BLEND);
placeTags(outdoorTags(eye));}
const rainC=$('rain'),rg=rainC.getContext('2d');
function drawRain(){const w=rainC.width,h=rainC.height;rg.clearRect(0,0,w,h);if(cfg.weather!==2||inside)return;rg.strokeStyle='rgba(200,215,240,.32)';rg.lineWidth=1;rg.beginPath();
const n=Math.min(260,w*h/4200|0);for(let i=0;i<n;i++){const x=(i*97.13+clock*60)%w,y=(i*53.7+clock*(900+i%7*60))%(h+40)-30;rg.moveTo(x,y);rg.lineTo(x-4,y+18);}rg.stroke();}
