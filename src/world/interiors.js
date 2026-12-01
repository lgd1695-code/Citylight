"use strict";
/* Kota Neon — fasad pintu dan ruangan dalam */
const RM={w:18,d:14};
const facades=build(o=>{for(const j of JOBS){const{x}=j.door,z=j.wallZ,c=j.color,dim=c.map(v=>v*.35);
 box(o,x,.1,z-.28,4.6,4.3,.3,dim);box(o,x,.14,z-.46,2.5,2.9,.1,[.1,.2,.26],6);
 for(const s of[-1.3,0,1.3])box(o,x+s,.14,z-.53,.09,2.95,.07,[.85,.87,.9],6);
 for(const s of[-2.25,2.25])box(o,x+s,.14,z-.5,.16,4.3,.16,c,4);box(o,x,4.35,z-.5,4.66,.16,.16,c,4);
 box(o,x,3.15,z-1.15,4.4,.18,1.6,c);box(o,x,3.1,z-1.96,4.4,.12,.06,c,4);box(o,x,3.5,z-.5,3.2,.65,.1,[.04,.04,.07]);
 for(let k=-4;k<=4;k++)box(o,x+k*.31,3.68+(k&1)*.1,z-.57,.18,.18,.05,c,4);
 box(o,x,.11,z-1.1,2.8,.07,1.2,c.map(v=>v*.6),8);}});
function table(o,x,z){tube(o,[x,0,z],[x,.75,z],.09,.09,8,[.2,.2,.22],6);tube(o,[x,.75,z],[x,.82,z],.85,.85,18,[.6,.38,.2]);ball(o,[x+.25,.86,z],.2,.04,.2,[.95,.95,.95],0,10,5);}
function chair(o,x,z,back){box(o,x,.42,z,.6,.1,.6,[.35,.2,.12]);box(o,x,.52,z+back*.28,.6,.6,.08,[.35,.2,.12]);for(const a of[-.23,.23])for(const b of[-.23,.23])box(o,x+a,0,z+b,.07,.42,.07,[.15,.1,.08]);}
function shelf(o,x,z,w,cols){for(const y of[.15,.85,1.55,2.25]){box(o,x,y,z,w,.08,.7,[.55,.57,.6],6);if(y<2.2)for(let k=0;k<Math.floor(w/.42);k++){const c=cols[(k*3+Math.round(y*7))%cols.length];box(o,x-w/2+.3+k*.42,y+.08,z,.3,.28+((k*7)%3)*.1,.4,c);}}
 for(const s of[-w/2,w/2])box(o,x+s,0,z,.09,2.4,.72,[.3,.32,.36],6);}
function counter(o,x,z,w,d,c){box(o,x,0,z,w,1,d,c);box(o,x,1,z,w+.14,.09,d+.14,[.88,.86,.8],6);}
function bed(o,x,z){box(o,x,.35,z,1.5,.28,2.3,[.93,.95,.97]);box(o,x,.63,z-.85,1.1,.16,.45,[.75,.85,1]);box(o,x,.05,z,1.4,.3,2.2,[.4,.45,.52],6);}
const rooms={};
function makeRoom(j){
const{w,d}=RM,obs=[],npcs=[],c=j.color,wallCol={resto:[.86,.68,.5],bengkel:[.5,.54,.6],klinik:[.88,.93,.94],toko:[.93,.88,.72],kurir:[.66,.62,.7],damkar:[.72,.35,.3]}[j.id];
const block=(x,z,bw,bd,h=1)=>obs.push({x0:x-bw/2,x1:x+bw/2,z0:z-bd/2,z1:z+bd/2,h});
const person=(name,x,z,a,extra={})=>npcs.push(Object.assign({name,x,z,a,y:0,walk:0,down:0,look:makeLook()},extra));
const core=build(o=>{
 flat(o,0,0,w,d,0,j.id==='bengkel'||j.id==='kurir'?[.38,.39,.41]:j.id==='resto'?[.55,.36,.22]:[.78,.78,.75],j.id==='bengkel'||j.id==='kurir'?2:8);
 flat(o,w/2-1.3,d-1.5,w/2+1.3,d-.1,.012,c.map(v=>v*.55));
 const B=(x,z,bw,bd,col,h=1)=>{counter(o,x,z,bw,bd,col);block(x,z,bw,bd,h);};
 if(j.boss){if(j.id==='toko'){B(15,2.6,2.6,.8,c.map(v=>v*.55));person(j.boss,15,1.7,Math.PI/2,{boss:true});}else{B(3,2.6,2.8,.8,c.map(v=>v*.55));person(j.boss,3,1.7,Math.PI/2,{boss:true});}}
 if(j.id==='resto'){B(13.5,2.2,5,.9,[.5,.52,.56]);for(const dx of[-1.5,0,1.5]){box(o,13.5+dx,1.09,2.2,.8,.06,.6,[.08,.08,.09]);tube(o,[13.5+dx,1.15,2.2],[13.5+dx,1.42,2.2],.27,.3,12,[.6,.62,.66],6);}box(o,13.5,2.4,.35,5,.5,.5,[.7,.72,.75],6);
  [4,9,14].forEach((x,k)=>{table(o,x,10);block(x,10,1.7,1.7);chair(o,x,11.15,1);person('Pelanggan meja '+(k+1),x,11.1,-Math.PI/2,{sit:true});});
  for(const x of[6.5,11.5])ball(o,[x,2.9,.3],.25,.25,.25,[1,.8,.5],4,10,7);}
 if(j.id==='bengkel'){block(9,7.2,5,2.6,1.6);for(const x of[7.2,10.8]){box(o,x,0,7.2,.4,.28,2.5,[.95,.7,.05]);}shelf(o,14.5,2,4,[[.1,.1,.12],[.8,.15,.1],[.15,.35,.7],[.6,.62,.65]]);block(14.5,2,4.1,.8,2.4);
  for(let k=0;k<3;k++){tube(o,[16.6,.15+k*.32,10],[16.6,.43+k*.32,10],.55,.55,16,[.05,.05,.06]);}block(16.6,10,1.2,1.2);B(1.5,8,1,3,[.7,.12,.08]);}
 if(j.id==='klinik'){shelf(o,14.5,2,4,[[.95,.96,.98],[.3,.75,.9],[.9,.35,.35],[.4,.85,.55]]);block(14.5,2,4.1,.8,2.4);
  [4,9,14].forEach((x,k)=>{bed(o,x,10.3);block(x,10.3,1.6,2.35,.7);person('Pasien '+(k+1),x,10.2,-Math.PI/2,{sit:true});box(o,x+1.9,0,10.4,.08,2.2,2.4,[.55,.78,.8]);});
  box(o,8,1.9,.18,1.4,.4,.1,[.15,1,.4],4);box(o,8,1.4,.18,.4,1.4,.1,[.15,1,.4],4);}
 if(j.id==='toko'){B(5,6,3.4,.9,[.2,.32,.55]);box(o,5.9,1.09,6,.6,.45,.4,[.08,.09,.1]);box(o,5.9,1.3,6.21,.5,.18,.02,[.3,1,.7],4);box(o,4.4,1.09,6,.9,.04,.5,[.05,.05,.05],6);
  person('Pembeli',5,4.8,Math.PI/2);person('Antrean',3.2,4.7,.4);
  for(const z of[4.5,8,11]){shelf(o,12.5,z,5,[[.9,.2,.2],[.95,.75,.15],[.2,.6,.9],[.35,.75,.3],[.8,.4,.8]]);block(12.5,z,5.1,.8,2.4);}}
 if(j.id==='kurir'){B(9,3.6,3,1,[.4,.34,.28]);for(let k=0;k<5;k++)box(o,8+k*.5,1.09,3.6+(k%2)*.15-.07,.38,.26+(k%3)*.08,.38,[.62,.46,.28]);
  [['merah',4,[.85,.12,.1]],['hijau',9,[.1,.65,.25]],['biru',14,[.12,.35,.9]]].forEach(([,x,col])=>{shelf(o,x,11,3,[col,col.map(v=>v*.7)]);block(x,11,3.1,.8,2.4);box(o,x,2.45,11,2.4,.35,.12,col,4);});
  for(const[x,z]of[[16.3,3],[16.3,4.4],[15,3]]){box(o,x,0,z,1.1,1,1.1,[.6,.45,.27]);block(x,z,1.1,1.1);}}
 if(j.id==='damkar'){for(let k=0;k<5;k++){box(o,12.5+k*.95,0,1.3,.86,2.3,.8,[.75,.1,.08]);box(o,12.5+k*.95,1.7,1.73,.3,.07,.04,[.8,.82,.85],6);}block(14.4,1.3,4.8,.9,2.4);
  for(let k=0;k<4;k++){const x=16.8,z=7.8+k*.55;tube(o,[x,0,z],[x,.75,z],.18,.18,10,[.85,.05,.04],5);tube(o,[x,.75,z],[x,.92,z],.05,.05,8,[.1,.1,.1]);}block(16.8,8.6,.7,2.4);
  block(8,8,5,2.6,1.9);}});
/* dinding dibuat terpisah agar sisi dekat kamera bisa disembunyikan */
const wall=(x,z,ww,wd,ax)=>build(o=>{box(o,x,0,z,ww,3.4,wd,wallCol);box(o,x,0,z,ww+(ax?0:.06),.3,wd+(ax?.06:0),wallCol.map(v=>v*.55));box(o,x,2.9,z,ww+(ax?0:.1),.08,wd+(ax?.1:0),c,4);});
const walls={n:wall(w/2,0,w,.24,false),s:wall(w/2,d,w,.24,false),w:wall(0,d/2,.24,d,true),e:wall(w,d/2,.24,d,true)};
const decor=build(o=>{box(o,w/2,0,.14,2.2,.02,.02,c);for(const x of[6,11]){box(o,x,1.5,.15,1.8,1.1,.06,[.15,.17,.2]);box(o,x,1.58,.19,1.62,.94,.03,c.map(v=>v*.6+.2),4);}});
return{core,walls,decor,obs,npcs};}
function getRoom(id){return rooms[id]||(rooms[id]=makeRoom(JOB[id]));}
const DIAMOND=build(o=>ball(o,[0,0,0],.2,.32,.2,[1,.9,.15],4,4,2));
const ITEM=build(o=>{box(o,0,0,0,.34,.24,.4,[1,1,1],14);box(o,0,.24,0,.36,.02,.08,[.95,.93,.85]);});
const FLAME=build(o=>ball(o,[0,0,0],1,1,1,[1,.45,.05],4,8,6));
const DROP=build(o=>ball(o,[0,0,0],1,1,1,[.55,.8,1],4,6,4));
