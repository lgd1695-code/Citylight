"use strict";
/* Kota Neon — shader, langit, bayangan */
/* ---------- WebGL & shader ---------- */
const canvas=$('gl');
const gl=canvas.getContext('webgl',{antialias:true,powerPreference:'high-performance'});
if(!gl){$('mTitle').textContent='Browser ini tidak mendukung WebGL.';$('play').disabled=true;throw new Error('WebGL tidak tersedia');}
const PREC=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
const SKYLIB=`uniform vec3 sun,fog,top,sunCol;uniform float night,time,cover;
float h21(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.52+vn(p*2.13)*.27+vn(p*4.37)*.14+vn(p*8.9)*.07;}
vec3 skyBase(vec3 r){float y=max(r.y,0.);vec3 c=mix(fog,top,pow(clamp(y*1.7,0.,1.),.6));
float s=max(dot(r,sun),0.);c+=sunCol*(pow(s,8.)*.18+pow(s,90.)*.35)*(1.-cover*.8);return c;}`;
const VS=`attribute vec3 p,n,c;attribute float m;uniform mat4 vp,md,lvp;
varying vec3 W,N,C;varying vec4 L;varying float M;
void main(){vec4 w=md*vec4(p,1.);W=w.xyz;N=(md*vec4(n,0.)).xyz;C=c;M=m;L=lvp*w;gl_Position=vp*w;}`;
const FS=PREC+SKYLIB+`
varying vec3 W,N,C;varying vec4 L;varying float M;
uniform vec3 tint,eye;uniform float alpha,wet,shadowOn,texel,view,indoor;uniform vec4 head;uniform sampler2D smap;
float unpack(vec4 v){return dot(v,vec4(1.,1./255.,1./65025.,1./16581375.));}
float shade(float nl){if(shadowOn<.5)return 1.;vec3 q=L.xyz/L.w*.5+.5;
if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;float b=.0007+.0016*(1.-nl),s=0.;
for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 p=(q.xy+(vec2(float(i),float(j))-.5)*texel*1.3)/texel-.5,f=fract(p),o=(floor(p)+.5)*texel;
 float a=step(q.z-b,unpack(texture2D(smap,o))),c1=step(q.z-b,unpack(texture2D(smap,o+vec2(texel,0.)))),c2=step(q.z-b,unpack(texture2D(smap,o+vec2(0.,texel)))),d=step(q.z-b,unpack(texture2D(smap,o+vec2(texel))));
 s+=mix(mix(a,c1,f.x),mix(c2,d,f.x),f.y);}
float edge=smoothstep(.38,.5,max(abs(q.x-.5),abs(q.y-.5)));return mix(s*.25,1.,edge);}
bool is(float k){return abs(M-k)<.5;}
void main(){vec3 n=normalize(N),col=C,glow=vec3(0.);vec3 toEye=eye-W;float dist=length(toEye);vec3 V=toEye/dist;
float spec=0.,gloss=40.,refl=0.;float detail=1.-smoothstep(25.,110.,dist);
float u=abs(n.x)>abs(n.z)?W.z:W.x;bool wall=abs(n.y)<.5;
if(is(5.)){col*=tint;spec=1.;gloss=90.;refl=.09;}
else if(is(6.)){col+=fog*.12;refl=.42;spec=1.2;gloss=160.;}
else if(is(14.)){col*=tint;}
else if(is(1.)||is(13.)){
 if(is(13.)&&wall){vec2 b=vec2(u*2.6,W.y*6.5);b.x+=step(1.,mod(b.y,2.))*.5;vec2 f=fract(b);col*=mix(1.,(.88+.24*h21(floor(b)))*(f.x<.07||f.y<.13?1.25:1.),detail);}
 col*=.93+.12*vn(vec2(u,W.y)*1.7);col*=.78+.22*smoothstep(0.,7.,W.y);
 if(wall&&W.y>4.2){vec2 g=vec2(u/2.4,(W.y-.9)/3.2),f=fract(g),id=floor(g);
  if(f.x>.16&&f.x<.84&&f.y>.24&&f.y<.82){float r=h21(id+floor(vec2(n.x,n.z)*7.));
   bool frame=f.x<.2||f.x>.8||f.y<.28||f.y>.77||abs(f.x-.5)<.015;
   if(frame&&dist<90.)col=vec3(.75,.74,.7);else{col=mix(vec3(.05,.08,.12),vec3(.2,.24,.26),r*(1.-f.y));if(r>.82)col=vec3(.45,.4,.32);refl=.28;if(fract(r*7.3)>.52)glow=vec3(1.,.74,.42)*night*(.45+r*.5);}}
  else if(f.y<.06||(f.y>.19&&f.y<.24&&f.x>.13&&f.x<.87))col*=1.22;else if(f.y>.13&&f.y<.19&&f.x>.16&&f.x<.84)col*=.7;}}
else if(is(7.)){if(wall){vec2 g=vec2(u/1.5,W.y/3.4),f=fract(g),id=floor(g);float r=h21(id);
  if(f.x<.045||f.y<.07)col=vec3(.5,.54,.58);else{col=C*(.45+.2*r)*(f.y>.74?.72:1.);refl=.5;spec=.8;gloss=120.;if(r>.6)glow=vec3(.75,.86,1.)*night*(r-.4)*.8;}}}
else if(is(12.)){if(wall){float bay=floor(u/4.),fx=fract(u/4.),r=h21(vec2(bay,floor(n.x*3.+n.z*5.)));
  if(fx>.08&&fx<.92&&W.y>.5&&W.y<3.){bool fr=abs(fx-.5)<.012||fx<.1||fx>.9||W.y>2.9;col=fr?vec3(.18):vec3(.07,.11,.14);if(!fr){refl=.3;glow=mix(vec3(1.,.72,.45),vec3(.55,.8,1.),step(.5,r))*night*(.35+.25*vn(vec2(u*2.,W.y*3.)));}}
  else if(W.y>3.25&&W.y<3.95){col=.35+.4*vec3(fract(r*3.1),fract(r*5.7),fract(r*9.3));if(fx>.2&&fx<.8&&abs(W.y-3.6)<.14&&fract(u*2.2)>.3)col=vec3(.95);glow=col*night*.55;}}}
else if(is(2.)){float a=vn(W.xz*.18),g=h21(floor(W.xz*14.));col*=.86+.2*a+(g-.5)*.22*detail;
 float puddle=wet*smoothstep(.42,.62,vn(W.xz*.23));col*=1.-wet*.35;spec=.08+wet*.9;gloss=30.+puddle*200.;refl=wet*.1+puddle*.35;}
else if(is(8.)){vec2 f=fract(W.xz/1.2);float joint=(f.x<.035||f.y<.035)?1.:0.;col*=(.9+.16*h21(floor(W.xz/1.2)))*(1.-joint*.28*detail)*(.94+.12*vn(W.xz*3.));col*=1.-wet*.3;spec=wet*.5;refl=wet*.12;}
else if(is(9.)){col*=.7+.45*fbm(W.xz*.7)+(h21(floor(W.xz*9.))-.5)*.3*detail;}
else if(is(10.)){float shore=smoothstep(418.,430.,W.x);col*=(.9+.16*fbm(W.xz*.35)+(h21(floor(W.xz*11.))-.5)*.16*detail)*(1.-shore*.28);}
else if(is(11.)){col*=.78+.4*vn(W.xz*2.3+W.y);col+=sunCol*vec3(.04,.07,.01)*max(dot(-V,sun),0.);}
else if(is(3.)){vec2 q=W.xz;float fade=1./(1.+dist*.012);
 vec2 g=vec2(cos(q.x*.31+q.y*.11+time*1.3)*.5+cos(q.x*.83-q.y*.52+time*1.9)*.3,cos(q.y*.37-time*1.1)*.4+cos((q.x+q.y)*1.27+time*2.4)*.22);
 g+=vec2(vn(q*.9+time*.6),vn(q*.9-time*.5))-.5;n=normalize(vec3(g.x*.14*fade,1.,g.y*.14*fade));
 float fr=.04+.96*pow(1.-max(dot(n,V),0.),5.);vec3 rr=reflect(-V,n);rr.y=max(abs(rr.y),.09);
 vec3 o=mix(col*(.35+.65*(1.-night)),skyBase(rr)*vec3(.74,.82,.88),clamp(fr+.08,0.,1.))+sunCol*pow(max(dot(rr,sun),0.),220.)*3.*(1.-cover);
 float foam=(1.-smoothstep(0.,7.,W.x-432.))*smoothstep(.45,.75,vn(vec2(W.x*.8-time*1.2,W.z*.35)));o=mix(o,vec3(.9)*(1.-night*.7),foam);
 float f=1.-exp(-pow(dist/(view*3.),1.5));gl_FragColor=vec4(mix(o,fog*vec3(.8,.87,.93),f),1.);return;}
else if(is(4.)){glow=C*(.15+night*1.1);col*=.8;}
if(dot(n,V)<0.&&is(11.))n=-n;
float nl=max(dot(n,sun),0.),sh=shade(nl);
vec3 amb=mix(mix(vec3(.36,.33,.3),vec3(.5,.6,.76),n.y*.5+.5),mix(vec3(.17,.16,.23),vec3(.27,.32,.52),n.y*.5+.5),night)*(1.-cover*.12);
vec3 light=amb+sunCol*nl*sh*(1.-cover*.65);
if(night>.01&&W.x>0.&&W.x<398.&&W.z>0.&&W.z<398.){vec2 q=W.xz-14.8;
 vec2 a=mod(q+32.,64.)-32.,b=mod(q-48.4+32.,64.)-32.;float k=max(0.,1.-length(a)/13.),j=max(0.,1.-length(b)/13.);
 light+=vec3(1.,.72,.4)*(k*k+j*j)*night*1.1*(1.-smoothstep(1.,9.,W.y));}
if(head.z!=0.||head.w!=0.){vec2 d=W.xz-head.xy;float l=length(d);if(l>.5&&l<34.){float cone=smoothstep(.84,.96,dot(d/l,head.zw));light+=vec3(1.,.95,.8)*cone*(1.-l/34.)*night*1.5*(1.-smoothstep(1.5,3.,W.y));}}
if(indoor>.5){vec3 key=normalize(vec3(.35,.85,.4));light=mix(vec3(.46,.43,.42),vec3(.66,.64,.6),n.y*.5+.5)+vec3(.36,.32,.26)*max(dot(n,key),0.);
 light*=.8+.2*smoothstep(0.,1.4,W.y+max(n.y,0.)*1.4);sh=0.;spec*=.15;refl*=.35;}
vec3 o=col*light+glow;
if(refl>0.){vec3 rr=reflect(-V,n);vec3 env=rr.y>0.?skyBase(rr):mix(fog*.35,vec3(.06,.06,.07),clamp(-rr.y*3.,0.,1.));
 float fr=refl+(1.-refl)*pow(1.-max(dot(n,V),0.),5.)*refl*1.6;o=mix(o,env,clamp(fr,0.,.85));}
if(spec>0.)o+=sunCol*spec*sh*(1.-cover)*pow(max(dot(reflect(-sun,n),V),0.),gloss);
float f=1.-exp(-pow(dist/view,1.7));o=mix(o,fog,clamp(f,0.,1.));
o=mix(o,o*o*(3.-2.*o),.22);gl_FragColor=vec4(clamp(o,0.,1.),alpha);}`;
const SVS=`attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}`;
const SFS=PREC+SKYLIB+`varying vec2 v;uniform vec3 fw,rt,up;uniform vec2 tn;
float ridge(float a,float k,float o){return sin(a*k+o)*.5+sin(a*k*2.3+o*2.)*.3+sin(a*k*5.1+o*3.)*.14+sin(a*k*11.7)*.06;}
void main(){vec3 r=normalize(fw+rt*v.x*tn.x+up*v.y*tn.y);vec3 c=skyBase(r);
float s=dot(r,sun);
if(night>.05&&r.y>0.){vec2 g=vec2(atan(r.z,r.x)*190.,r.y*260.);float st=h21(floor(g));if(st>.992){float d=length(fract(g)-.5);c+=vec3(.9)*smoothstep(.35,.05,d)*night*(1.-cover)*smoothstep(.03,.25,r.y);}}
c+=mix(vec3(1.,.92,.7)*1.4,vec3(.7,.76,.88),night)*smoothstep(.99955,.9998,s)*(1.-cover);
if(r.y>0.){vec2 q=r.xz/(r.y+.09)*1.25+vec2(time*.006,time*.002);float d=fbm(q+fbm(q*1.7)*.55);
 float a=smoothstep(.62-cover*.34,.86-cover*.3,d)*smoothstep(0.,.14,r.y);
 vec3 lit=mix(fog*1.12+sunCol*.22,vec3(.09,.1,.17),night),dark=mix(fog,top,.45)*(.84-cover*.18);
 c=mix(c,mix(lit,dark,smoothstep(.68,.98,d)),a*.92);}
float az=atan(r.z,r.x),west=smoothstep(.35,-.35,r.x/max(length(r.xz),.001));
float far=west*(.075+.035*ridge(az,5.,1.3))+(1.-west)*max(0.,ridge(az,7.,4.)-.45)*.05;
if(r.y<far)c=mix(fog,mix(vec3(.2,.3,.42),vec3(.03,.04,.09),night),.34*(1.-cover*.6)+.5*smoothstep(far,0.,r.y)*0.);
float near=west*(.036+.025*ridge(az,9.,.4));
if(r.y<near)c=mix(fog,mix(vec3(.1,.22,.2),vec3(.015,.025,.05),night),(.55-cover*.3)*smoothstep(-.01,.025,r.y));
if(r.y<0.)c=mix(c,fog*mix(vec3(.8,.87,.93),vec3(1.),west),smoothstep(0.,-.004,r.y));
gl_FragColor=vec4(c,1.);}`;
const DVS=`attribute vec3 p;uniform mat4 md,lvp;void main(){gl_Position=lvp*md*vec4(p,1.);}`;
const DFS=PREC+`void main(){vec4 v=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));v-=v.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=v;}`;
function program(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);}
['p','n','c','m'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(gl.getProgramInfoLog(p));return p;}
let prog,sky,depth;
try{prog=program(VS,FS);sky=program(SVS,SFS);depth=program(DVS,DFS);}catch(e){console.error(e);$('mTitle').textContent='Grafik perangkat ini tidak didukung.';$('play').disabled=true;throw e;}
const loc=(p,names)=>Object.fromEntries(names.split(' ').map(n=>[n,gl.getUniformLocation(p,n)]));
const U=loc(prog,'vp md lvp tint eye sun sunCol fog top night time cover alpha wet shadowOn texel view head smap indoor');
const S=loc(sky,'fw rt up tn sun sunCol fog top night time cover');
const D=loc(depth,'md lvp');
const skyBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
let shadow=null;
function setShadow(size){if((shadow?shadow.size:0)===size)return;
if(shadow){gl.deleteFramebuffer(shadow.fb);gl.deleteTexture(shadow.tex);gl.deleteRenderbuffer(shadow.rb);shadow=null;}
if(!size)return;
const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null);
shadow={fb,tex,rb,size};if(!ok){gl.deleteFramebuffer(fb);gl.deleteTexture(tex);gl.deleteRenderbuffer(rb);shadow=null;}}
