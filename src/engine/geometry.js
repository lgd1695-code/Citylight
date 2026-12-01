"use strict";
/* Kota Neon — pembentuk bentuk 3D */
/* ---------- Geometri ---------- */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function vert(o,v,n,c,m){o.push(v[0],v[1],v[2],n[0],n[1],n[2],c[0],c[1],c[2],m);}
function tri(o,a,b,c,n,col,m){vert(o,a,n,col,m);vert(o,b,n,col,m);vert(o,c,n,col,m);}
function quad(o,a,b,c,d,n,col,m){tri(o,a,b,c,n,col,m);tri(o,a,c,d,n,col,m);}
function face(o,a,b,c,d,col,m){quad(o,a,b,c,d,norm(cross(sub(c,a),sub(d,b))),col,m);}
function box(o,x,y,z,w,h,d,col,m=0){const a=x-w/2,b=x+w/2,e=y,f=y+h,g=z-d/2,k=z+d/2;
quad(o,[a,f,g],[a,f,k],[b,f,k],[b,f,g],[0,1,0],col,m===1||m===13||m===7||m===12?0:m);
quad(o,[b,e,g],[b,f,g],[b,f,k],[b,e,k],[1,0,0],col,m);quad(o,[a,e,k],[a,f,k],[a,f,g],[a,e,g],[-1,0,0],col,m);
quad(o,[a,e,k],[b,e,k],[b,f,k],[a,f,k],[0,0,1],col,m);quad(o,[b,e,g],[a,e,g],[a,f,g],[b,f,g],[0,0,-1],col,m);}
function flat(o,x0,z0,x1,z1,y,col,m=0){quad(o,[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],[0,1,0],col,m);}
/* tabung meruncing antara dua titik, normal halus */
function tube(o,p0,p1,r0,r1,seg,col,m=0,caps=true){const ax=norm(sub(p1,p0)),u=norm(cross(ax,Math.abs(ax[1])<.9?[0,1,0]:[1,0,0])),v=cross(ax,u);
const ring=(p,r,a)=>{const n=[u[0]*Math.cos(a)+v[0]*Math.sin(a),u[1]*Math.cos(a)+v[1]*Math.sin(a),u[2]*Math.cos(a)+v[2]*Math.sin(a)];return[[p[0]+n[0]*r,p[1]+n[1]*r,p[2]+n[2]*r],n];};
for(let i=0;i<seg;i++){const a=i/seg*TAU,b=(i+1)/seg*TAU,A=ring(p0,r0,a),B=ring(p0,r0,b),C=ring(p1,r1,b),E=ring(p1,r1,a);
 vert(o,A[0],A[1],col,m);vert(o,B[0],B[1],col,m);vert(o,C[0],C[1],col,m);vert(o,A[0],A[1],col,m);vert(o,C[0],C[1],col,m);vert(o,E[0],E[1],col,m);
 if(caps){tri(o,p0,B[0],A[0],[-ax[0],-ax[1],-ax[2]],col,m);tri(o,p1,E[0],C[0],ax,col,m);}}}
function ball(o,c,rx,ry,rz,col,m=0,seg=10,rings=7){
const pt=(i,j)=>{const t=j/rings*Math.PI,a=i/seg*TAU,n=[Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)];return[[c[0]+n[0]*rx,c[1]+n[1]*ry,c[2]+n[2]*rz],norm([n[0]/rx,n[1]/ry,n[2]/rz])];};
for(let i=0;i<seg;i++)for(let j=0;j<rings;j++){for(const q of[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j),pt(i+1,j+1),pt(i,j+1)])vert(o,q[0],q[1],col,m);}}
/* badan halus dari irisan penampang: ring = daftar titik [x,y,z] */
function loft(o,rings,style){const R=rings.length,P=rings[0].length;
const nrm=rings.map((r,i)=>r.map((p,j)=>{const a=rings[Math.max(0,i-1)][j],b=rings[Math.min(R-1,i+1)][j],c=r[(j+P-1)%P],d=r[(j+1)%P];let n=norm(cross(sub(b,a),sub(d,c)));
 const mid=r.reduce((s,q)=>s+q[1],0)/P,midZ=r.reduce((s,q)=>s+q[2],0)/P;if(n[1]*(p[1]-mid)+n[2]*(p[2]-midZ)<0)n=[-n[0],-n[1],-n[2]];return n;}));
for(let i=0;i<R-1;i++)for(let j=0;j<P;j++){const k=(j+1)%P,[col,m]=style(i,j);
 for(const[a,b]of[[i,j],[i+1,j],[i+1,k],[i,j],[i+1,k],[i,k]])vert(o,rings[a][b],nrm[a][b],col,m);}
for(const[i,s]of[[0,-1],[R-1,1]]){const r=rings[i],mid=[r[0][0],r.reduce((t,q)=>t+q[1],0)/P,r.reduce((t,q)=>t+q[2],0)/P],[col,m]=style(Math.min(i,R-2),-1);
 for(let j=0;j<P;j++)tri(o,mid,r[j],r[(j+1)%P],[s,0,0],col,m);}}
function mesh(o){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.STATIC_DRAW);return{b,n:o.length/10};}
const build=fn=>{const o=[];fn(o);return mesh(o);};
