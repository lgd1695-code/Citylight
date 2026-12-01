"use strict";
/* Kota Neon — utilitas dan konstanta kota */
const $=id=>document.getElementById(id);
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
let seed=20261129;const srand=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];

/* ---------- Konstanta kota ---------- */
const NB=6,BL=64,RW=14,SIZE=NB*BL+RW,SEA=SIZE+34;
const solids=[],parks=[];
const roadC=i=>i*BL+RW/2;
/* blok yang gedung barat lautnya menjadi tempat kerja (harus sama dengan JOBS.block) */
const JOB_BLOCKS=['2,2','3,3','1,2','1,3','4,3','2,1'];
const GARAGE={x:roadC(2)+32,z:roadC(3)};
/* petak khusus: rumah di blok (2,3), SPBU di blok (3,2) */
const HX=2*BL+RW,HZ=3*BL+RW,PX=3*BL+RW,PZ=2*BL+RW;
const HOME={door:{x:HX+12.4,z:HZ+13},spawn:{x:HX+9,z:HZ+13},park:{x:HX+11,z:HZ+29.5}};
const SPBU={x:PX+16,z:PZ+25};
