"use strict";
/* Kota Neon — kota, rumah, SPBU */
/* ---------- Pohon & kota ---------- */
function palm(o,x,z){const hh=5.5+srand()*2.5,lx=(srand()-.5)*1.4,lz=(srand()-.5)*1.4;let prev=[x,0,z];
for(let k=1;k<=6;k++){const t=k/6,p=[x+lx*t*t,hh*t,z+lz*t*t];tube(o,prev,p,.27-.11*t+.025,.27-.11*t,7,k%2?[.42,.31,.2]:[.36,.27,.17],0,false);prev=p;}
const c=prev;ball(o,[c[0],c[1],c[2]],.35,.3,.35,[.3,.34,.12],0,7,5);
for(let f=0;f<9;f++){const a=f/9*TAU+srand()*.4,dx=Math.cos(a),dz=Math.sin(a),len=2.8+srand()*1.1,lift=.7+srand()*.9,green=[.1+srand()*.08,.36+srand()*.14,.13];
 const at=t=>[c[0]+dx*len*t,c[1]+lift*Math.sin(t*2.2)-t*t*1.5,c[2]+dz*len*t];
 for(let k=0;k<6;k++){const t=k/6,t2=(k+1)/6,p=at(t),q=at(t2),w=Math.sin(Math.PI*(t*.85+.12))*.58,w2=Math.sin(Math.PI*(t2*.85+.12))*.58*(k===5?0:1);
  for(const s of[-1,1])face(o,p,q,[q[0]-dz*w2*s,q[1]-w2*.4,q[2]+dx*w2*s],[p[0]-dz*w*s,p[1]-w*.4,p[2]+dx*w*s],green,11);}}}
function tree(o,x,z,lite){const h=2.2+srand();tube(o,[x,0,z],[x,h,z],.24,.16,lite?4:7,[.33,.23,.15],0,!lite);
for(let k=0;k<(lite?3:5);k++){const r=(lite?1.15:.85)+srand()*.7;ball(o,[x+(srand()-.5)*1.8,h+.5+srand()*1.4,z+(srand()-.5)*1.8],r,r*.8,r,[.14+srand()*.1,.34+srand()*.14,.12],11,lite?6:9,lite?4:6);}}
function lampPost(o,x,z){tube(o,[x,0,z],[x,5.4,z],.12,.08,8,[.2,.22,.25],6);box(o,x,5.35,z,.8,.12,.28,[.2,.22,.25]);box(o,x,5.24,z,.6,.12,.22,[1,.85,.55],4);}
const ground=build(o=>{
flat(o,-2400,-2400,0,2800,-.06,[.24,.34,.18],9);flat(o,0,-2400,SIZE+14,0,-.06,[.24,.34,.18],9);flat(o,0,SIZE,SIZE+14,2800,-.06,[.24,.34,.18],9);
flat(o,0,0,SIZE,SIZE,0,[.17,.175,.19],2);flat(o,SIZE,0,SIZE+14,SIZE,0,[.8,.69,.49],10);
flat(o,SIZE+14,-2400,SEA,2800,-.04,[.86,.74,.52],10);flat(o,SEA,-2400,2800,2800,-.1,[.02,.2,.28],3);
for(let i=0;i<=NB;i++){const c=roadC(i);for(let j=0;j<NB;j++){const s=j*BL+RW;
 for(let t=3;t<BL-RW-3;t+=7){flat(o,s+t,c-.09,s+t+3.5,c+.09,.02,[.9,.72,.2]);flat(o,c-.09,s+t,c+.09,s+t+3.5,.02,[.9,.72,.2]);}
 for(const e of[-6.5,6.35]){flat(o,s+3,c+e,s+BL-RW-3,c+e+.15,.018,[.7,.7,.68]);flat(o,c+e,s+3,c+e+.15,s+BL-RW-3,.018,[.7,.7,.68]);}
 for(let t=-5.5;t<=5.5;t+=1.57)for(const e of[s+.5,s+BL-RW-2.4]){flat(o,e,c+t-.4,e+1.9,c+t+.4,.025,[.78,.78,.76]);flat(o,c+t-.4,e,c+t+.4,e+1.9,.025,[.78,.78,.76]);}}}
flat(o,GARAGE.x-4,GARAGE.z-6.8,GARAGE.x+4,GARAGE.z+6.8,.035,[.05,.45,.3],4);
/* dermaga dan kapal */
for(const pz of[90,286]){box(o,SEA+12,.25,pz,34,.25,5,[.45,.32,.2]);for(let x=SEA-2;x<SEA+30;x+=6)for(const s of[-2.2,2.2])tube(o,[x,-1,pz+s],[x,1.3,pz+s],.18,.18,6,[.3,.22,.15]);}
for(let k=0;k<9;k++){const x=SEA+45+srand()*260,z=-60+srand()*520,s=.8+srand();
 loft(o,[-5,-3,2,5].map((dx,i)=>{const w=[1.4,1.7,1.5,.1][i]*s;return[[x+dx*s,-.2,z-w*.6],[x+dx*s,1*s,z-w],[x+dx*s,1*s,z+w],[x+dx*s,-.2,z+w*.6]];}),()=>[[.92,.92,.9],0]);
 box(o,x-1*s,s,z,3*s,1.2*s,1.8*s,[.85,.88,.9]);tube(o,[x,s,z],[x,s*8,z],.09,.05,5,[.8,.8,.8]);face(o,[x+.1,s*2.2,z],[x+.1,s*7.6,z],[x+3.6*s,s*2.4,z],[x+3.2*s,s*2.2,z],[.95,.94,.9],0);}
for(let z=4;z<SIZE;z+=11)palm(o,SIZE+17+srand()*11,z+srand()*4);
for(let z=14;z<SIZE;z+=34){const x=SIZE+24+srand()*5,col=[[.9,.25,.25],[.15,.55,.8],[.95,.7,.15]][srand()*3|0];tube(o,[x,0,z],[x,2.1,z],.05,.05,5,[.8,.8,.8]);tube(o,[x,1.8,z],[x,2.45,z],1.5,.05,10,col,0,false);box(o,x+1.2,0,z+.4,1.9,.12,.8,[.9,.9,.85]);}});
function houseModel(o,x,z,w,d,wall,roof){
box(o,x,.12,z,w+.3,.45,d+.3,[.4,.38,.36],13);box(o,x,.5,z,w,3.9,d,wall);
const x0=x-w/2-.7,x1=x+w/2+.7,z0=z-d/2-.7,z1=z+d/2+.7,y=4.35,top_=7;
face(o,[x0,y,z0],[x1,y,z0],[x1,top_,z],[x0,top_,z],roof,0);face(o,[x0,top_,z],[x1,top_,z],[x1,y,z1],[x0,y,z1],roof,0);
for(const sx of[x-w/2,x+w/2])tri(o,[sx,y,z-d/2],[sx,y,z+d/2],[sx,top_-.25,z],[sx<x?-1:1,0,0],wall,0);
box(o,x,top_-.08,z,w+1.5,.16,.3,roof.map(v=>v*.7));box(o,x+w*.25,5,z-d*.22,.8,2.6,.8,[.5,.25,.2],13);
for(const s of[-1,1]){for(const wz of[z-d*.3,z+d*.3]){box(o,x+s*(w/2+.03),1.55,wz,.1,1.7,2.1,[.94,.92,.86]);box(o,x+s*(w/2+.07),1.68,wz,.1,1.44,1.84,[.1,.18,.26],6);box(o,x+s*(w/2+.13),1.68,wz,.04,1.44,.08,[.94,.92,.86]);}
 for(const wx of[x-w*.26,x+w*.26]){box(o,wx,1.55,z+s*(d/2+.03),2,1.7,.1,[.94,.92,.86]);box(o,wx,1.68,z+s*(d/2+.07),1.74,1.44,.1,[.1,.18,.26],6);}}
solids.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h:6.5});}
function hedge(o,x,z,w,d){box(o,x,.12,z,w,.9,d,[.16,.34,.13],11);solids.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h:1.05});}
function homeBlock(o,x0,z0,s){
flat(o,x0+1,z0+1,x0+s-1,z0+s-1,.14,[.27,.48,.19],9);
flat(o,x0,z0+11.9,x0+14,z0+14.1,.16,[.75,.7,.6],8);flat(o,x0,z0+26,x0+19,z0+33,.165,[.42,.42,.44],2);
houseModel(o,x0+21,z0+13,14,13,[.93,.86,.7],[.6,.2,.14]);
/* teras, pintu, lampu */
box(o,x0+13.6,.12,z0+13,1.2,.22,4,[.6,.55,.5],8);box(o,x0+13.93,.5,z0+13,.12,2.75,1.7,[.94,.92,.86]);box(o,x0+13.86,.5,z0+13,.12,2.6,1.45,[.08,.36,.34]);ball(o,[x0+13.74,1.7,z0+13.45],.07,.07,.07,[.9,.75,.3],6,8,5);
face(o,[x0+11.8,3.35,z0+10.6],[x0+14,3.8,z0+10.6],[x0+14,3.8,z0+15.4],[x0+11.8,3.35,z0+15.4],[.5,.17,.12],0);
for(const pz of[10.8,15.2])tube(o,[x0+12,.12,z0+pz],[x0+12,3.4,z0+pz],.09,.09,8,[.94,.92,.86]);
box(o,x0+13.85,3,z0+14.4,.16,.28,.2,[1,.82,.5],4);
/* kotak surat, tanaman, pagar hidup */
tube(o,[x0+4.4,.12,z0+16],[x0+4.4,1.1,z0+16],.06,.06,6,[.25,.2,.15]);box(o,x0+4.4,1.1,z0+16,.55,.4,.35,[.15,.4,.7],6);
for(const[a,b]of[[12.8,8],[12.8,18.4],[12.8,20],[17,5.2],[21,5.2],[25,5.2]])ball(o,[x0+a,.55,z0+b],.6,.55,.6,[.2,.44,.15],11,9,6);
hedge(o,x0+20,z0+36.5,32,.8);hedge(o,x0+31.5,z0+20,.8,28);
houseModel(o,x0+40,z0+13,9,10,[.62,.74,.78],[.22,.25,.32]);houseModel(o,x0+40,z0+37,9,11,[.86,.66,.55],[.3,.2,.18]);
tree(o,x0+8,z0+43);tree(o,x0+22,z0+43);palm(o,x0+7,z0+6);palm(o,x0+27,z0+43);}
function fuelBlock(o,x0,z0,s){
flat(o,x0+1,z0+1,x0+s-1,z0+s-1,.14,[.45,.45,.47],2);
box(o,x0+16,4.6,z0+25,18,.5,22,[.93,.93,.94]);box(o,x0+16,4.68,z0+25,18.2,.22,22.2,[1,.45,.08],4);box(o,x0+16,4.52,z0+25,14,.08,16,[1,.95,.82],4);
for(const px of[10.5,21.5]){for(const pz of[16,34]){tube(o,[x0+px,.12,z0+pz],[x0+px,4.6,z0+pz],.22,.22,10,[.8,.82,.85],6);solids.push({x0:x0+px-.25,x1:x0+px+.25,z0:z0+pz-.25,z1:z0+pz+.25,h:4.6});}
 box(o,x0+px,.12,z0+25,1.3,.2,5,[.75,.74,.7]);for(const pz of[23.8,26.2]){box(o,x0+px,.3,z0+pz,.75,1.55,.65,[.88,.2,.1],5);box(o,x0+px,1.3,z0+pz,.8,.35,.5,[.08,.16,.2],6);}
 solids.push({x0:x0+px-.65,x1:x0+px+.65,z0:z0+22.5,z1:z0+27.5,h:1.9});}
box(o,x0+39,.12,z0+25,10,4,18,[.9,.88,.83],12);box(o,x0+39,4.12,z0+25,10.5,.35,18.5,[.2,.22,.26]);solids.push({x0:x0+34,x1:x0+44,z0:z0+16,z1:z0+34,h:4.5});
tube(o,[x0+4,.12,z0+6],[x0+4,6.5,z0+6],.18,.18,8,[.3,.32,.35],6);box(o,x0+4,6.2,z0+6,.5,1.8,2.6,[1,.45,.08],4);
for(let k=0;k<4;k++)tree(o,x0+10+k*11,z0+45);}
const blocks=[];
/* hutan luar peta: dikelompokkan agar yang tidak terlihat tidak digambar */
const forest=(()=>{const cells=new Map();for(let k=0;k<220;k++){const x=-130+srand()*(SIZE+144),z=-130+srand()*(SIZE+260);if(x>-6&&z>-6&&z<SIZE+6)continue;const gx=Math.floor(x/110),gz=Math.floor(z/110),key=gx+','+gz;if(!cells.has(key))cells.set(key,{o:[],x:gx*110+55,z:gz*110+55});tree(cells.get(key).o,x,z,true);}return[...cells.values()].map(c=>({m:mesh(c.o),x:c.x,z:c.z}));})();
{const plaster=[[.84,.58,.5],[.9,.82,.68],[.52,.7,.7],[.74,.7,.8],[.9,.89,.85],[.82,.7,.52]],brick=[[.55,.27,.2],[.62,.36,.26],[.46,.32,.28]],glass=[[.28,.5,.62],[.22,.34,.5],[.3,.52,.48],[.5,.55,.6]],neons=[[1,.2,.6],[.1,.9,1],[1,.78,.2],[.55,.35,1]],choose=a=>a[srand()*a.length|0];
for(let i=0;i<NB;i++)for(let j=0;j<NB;j++){const o=[],x0=i*BL+RW,z0=j*BL+RW,s=BL-RW;
 box(o,x0+s/2,0,z0+s/2,s,.13,s,[.63,.61,.58],8);
 for(const[cx,cz,w,d]of[[s/2,.12,s,.24],[s/2,s-.12,s,.24],[.12,s/2,.24,s],[s-.12,s/2,.24,s]])box(o,x0+cx,0,z0+cz,w,.17,d,[.74,.73,.7]);
 const park=(i*7+j*3)%8===2;
 const home=i===2&&j===3,pump=i===3&&j===2;
 if(home)homeBlock(o,x0,z0,s);else if(pump)fuelBlock(o,x0,z0,s);
 else if(park){parks.push({x:x0+s/2,z:z0+s/2});flat(o,x0+4,z0+4,x0+s-4,z0+s-4,.15,[.25,.46,.18],9);
  flat(o,x0+s/2-1.4,z0+4,x0+s/2+1.4,z0+s-4,.16,[.7,.63,.5],8);flat(o,x0+4,z0+s/2-1.4,x0+s-4,z0+s/2+1.4,.165,[.7,.63,.5],8);
  tube(o,[x0+s/2,0,z0+s/2],[x0+s/2,.75,z0+s/2],3.2,3.2,20,[.72,.7,.66]);tube(o,[x0+s/2,.7,z0+s/2],[x0+s/2,.78,z0+s/2],2.8,2.8,20,[.2,.55,.65],6);tube(o,[x0+s/2,.7,z0+s/2],[x0+s/2,2.4,z0+s/2],.35,.15,8,[.75,.73,.7]);
  for(let a=0;a<4;a++)for(let b=0;b<4;b++){if((a===1||a===2)&&(b===1||b===2))continue;(srand()<.4?palm:tree)(o,x0+9+a*10.6+srand()*2,z0+9+b*10.6+srand()*2);}
  for(const dz of[-6,6]){const bx=x0+s/2+2.2,bz=z0+s/2+dz;box(o,bx,.55,bz,.6,.1,2.2,[.45,.28,.15]);box(o,bx+.32,.65,bz,.1,.55,2.2,[.45,.28,.15]);for(const q of[-.9,.9])box(o,bx,.13,bz+q,.5,.42,.1,[.15,.15,.16]);}}
 else{const half=(s-8)/2;for(let a=0;a<2;a++)for(let b=0;b<2;b++){const w=half-1.5-srand()*3,d=half-1.5-srand()*3,cx=x0+4+half*a+half/2,cz=z0+4+half*b+half/2;
   const centre=1-Math.min(1,Math.hypot(i-2.5,j-2.5)/3.5),hh=7+srand()*10+centre*srand()*40;
   const m=hh>23&&srand()<.7?7:srand()<.35?13:1,col=choose(m===7?glass:m===13?brick:plaster),trim=m===7?[.65,.68,.72]:col.map(v=>v*.65);
   box(o,cx,.12,cz,w,4,d,m===7?[.34,.34,.37]:trim,12);box(o,cx,4.12,cz,w,hh-4,d,col,m);
   box(o,cx,4.05,cz,w+.5,.22,d+.5,[.78,.76,.72]);
   for(const[px,pz,pw,pd]of[[0,d/2,w+.4,.35],[0,-d/2,w+.4,.35],[w/2,0,.35,d+.4],[-w/2,0,.35,d+.4]])box(o,cx+px,hh,cz+pz,pw,.8,pd,trim);
   flat(o,cx-w/2,cz-d/2,cx+w/2,cz+d/2,hh+.16,[.34,.33,.32],2);
   if(hh>26){box(o,cx,hh,cz,w*.6,3.5+srand()*4,d*.6,col,m);tube(o,[cx,hh,cz],[cx,hh+13+srand()*5,cz],.12,.04,5,[.7,.72,.75],6);box(o,cx,hh+13,cz,.3,.3,.3,[1,.1,.1],4);}
   else{if(srand()<.6){const tx=cx+w*.2,tz=cz-d*.2;for(const q of[-.7,.7])for(const r of[-.7,.7])box(o,tx+q,hh,tz+r,.14,1.5,.14,[.2,.2,.22]);tube(o,[tx,hh+1.4,tz],[tx,hh+3.5,tz],1.2,1.2,12,[.55,.4,.28]);tube(o,[tx,hh+3.5,tz],[tx,hh+4.2,tz],1.35,.05,12,[.3,.3,.32]);}
    for(let k=0;k<3;k++)box(o,cx-w*.28+k*1.9,hh,cz+d*.22,1.4,.9,1.1,[.68,.7,.72],6);}
   /* balkon */
   if(m===1&&srand()<.65){const side=b?1:-1,fz=cz+side*d/2;for(let y=7.4;y<hh-2;y+=3.2){box(o,cx,y,fz+side*.5,w*.72,.14,1,[.8,.78,.74]);box(o,cx,y+.95,fz+side*.97,w*.72,.07,.07,[.25,.27,.3],6);for(let q=-w*.36;q<=w*.361;q+=w*.09)box(o,cx+q,y+.14,fz+side*.97,.05,.82,.05,[.25,.27,.3]);}}
   /* kanopi toko di sisi jalan */
   const side=b?1:-1,fz=cz+side*d/2,awn=choose([[.75,.12,.15],[.1,.42,.36],[.14,.24,.55],[.85,.55,.1]]),n=!a&&!b&&JOB_BLOCKS.includes(i+','+j)?0:Math.floor(w/2.4);
   for(let k=0;k<n;k++){const ax=cx-n*1.2+k*2.4,c=k%2?awn:[.92,.9,.85];face(o,[ax,3.15,fz],[ax+2.4,3.15,fz],[ax+2.4,2.65,fz+side*1.2],[ax,2.65,fz+side*1.2],c,0);face(o,[ax,2.65,fz+side*1.2],[ax+2.4,2.65,fz+side*1.2],[ax+2.4,2.45,fz+side*1.2],[ax,2.45,fz+side*1.2],c,0);}
   if(srand()<.55){const nc=choose(neons),sx=cx+(a?1:-1)*(w/2+.16);box(o,sx,4.6,cz,.14,Math.min(6,hh-5),.55,nc,4);}
   solids.push({x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,h:hh});}}
 for(let t=10;t<s-6;t+=15){palm(o,x0+t,z0+1.5);if(!park&&!home&&!pump)tree(o,x0+1.8,z0+t+3);}
 for(const[lx,lz]of[[.8,.8],[s-.8,s-.8]])lampPost(o,x0+lx,z0+lz);
 /* lampu lalu lintas, hidran, tempat sampah */
 for(const[lx,lz]of[[s-.8,.8],[.8,s-.8]]){tube(o,[x0+lx,0,z0+lz],[x0+lx,3.7,z0+lz],.09,.09,7,[.16,.17,.19]);box(o,x0+lx,3.5,z0+lz,.38,1.05,.38,[.08,.08,.09]);}
 tube(o,[x0+13,.12,z0+s-.9],[x0+13,.75,z0+s-.9],.2,.18,8,[.75,.12,.08]);ball(o,[x0+13,.76,z0+s-.9],.2,.14,.2,[.75,.12,.08],0,8,4);
 tube(o,[x0+s-1,.12,z0+22],[x0+s-1,1.05,z0+22],.3,.34,10,[.15,.3,.24]);
 blocks.push({m:mesh(o),x:x0+s/2,z:z0+s/2,i,j});}}
