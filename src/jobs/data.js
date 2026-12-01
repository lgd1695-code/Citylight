"use strict";
/* Kota Neon — data pekerjaan: gedung, ruangan, NPC, dan urutan aksi */
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]];}return b;};
const outdoorSpot=()=>{const i=1+(Math.random()*(NB-2)|0),j=1+(Math.random()*(NB-2)|0);return{x:i*BL+RW+14,z:j*BL+RW+1.6};};
function roadPoint(from,min){let q;for(let n=0;n<100;n++){const i=Math.random()*(NB+1)|0,j=Math.random()*NB|0,v=Math.random()<.5,t=roadC(j)+rnd(18,BL-18);
 q=v?{x:roadC(i)-3.4,z:t}:{x:t,z:roadC(i)+3.4};if(dist(q,from)>=min)break;}return q;}
const JOBS=[
{id:'resto',name:'Warung Senja',role:'Pramusaji & Dapur',icon:'🍜',color:[1,.42,.2],block:[2,2],base:220,boss:'Bu Ratna',
 hello:'Meja sudah terisi. Catat pesanan dengan teliti, masak, lalu antar ke meja yang benar.',
 stations:{boss:{x:3,z:3.9},dapur:{x:13.5,z:3.4},meja1:{x:4,z:8.4},meja2:{x:9,z:8.4},meja3:{x:14,z:8.4}},
 steps(){const menu=['Mie Goreng','Nasi Bakar','Es Kelapa','Sup Ikan'],orders=shuffle(menu).slice(0,3),out=[];
  shuffle([1,2,3]).forEach((n,k)=>{const dish=orders[k],at='meja'+n;
   out.push({at,act:'talk',label:'Catat pesanan meja '+n,who:'Pelanggan meja '+n,say:'Saya pesan '+dish+', ya.'});
   out.push({at:'dapur',act:'choice',label:'Ambil bahan pesanan meja '+n,ask:'Pesanan meja '+n+' yang mana?',options:shuffle(menu),answer:dish});
   out.push({at:'dapur',act:'timing',label:'Masak '+dish,hits:2,speed:.75,carry:[.95,.75,.35]});
   out.push({at,act:'hold',label:'Sajikan di meja '+n,dur:1,verb:'SAJIKAN',carry:null});});
  return out;}},
{id:'bengkel',name:'Bengkel Cahaya',role:'Mekanik',icon:'🔧',color:[.15,.75,1],block:[3,3],base:260,boss:'Pak Darto',
 hello:'Ada mobil pelanggan. Periksa, ambil suku cadang yang tepat, lalu pasang dengan presisi.',
 stations:{boss:{x:3,z:3.9},mobil:{x:9,z:9.3},rak:{x:14.5,z:3.4}},
 steps(){const faults=[['Ban depan kempis dan sobek.','Ban baru'],['Mesin tidak mau menyala, lampu redup.','Aki'],['Oli hitam pekat dan hampir habis.','Oli mesin'],['Rem berdecit dan jarak berhenti panjang.','Kampas rem'],['Lampu depan sebelah mati.','Bohlam']],out=[],parts=faults.map(f=>f[1]);
  shuffle(faults).slice(0,3).forEach(([sign,part],k)=>{
   out.push({at:'mobil',act:'hold',label:'Diagnosis kerusakan '+(k+1),dur:2.2,verb:'PERIKSA',after:'Temuan: '+sign});
   out.push({at:'rak',act:'choice',label:'Ambil suku cadang',ask:sign+' Suku cadang apa yang dibutuhkan?',options:shuffle(parts),answer:part,carry:[.3,.32,.36]});
   out.push({at:'mobil',act:'timing',label:'Pasang '+part,hits:3,speed:.85,carry:null});});
  return out;}},
{id:'klinik',name:'Klinik Pelita',role:'Asisten Perawat',icon:'🏥',color:[.25,1,.55],block:[1,2],base:250,boss:'dr. Sari',
 hello:'Bantu tiga pasien. Dengarkan keluhannya, periksa, lalu ambil perlengkapan yang sesuai. Ini simulasi game, bukan panduan medis.',
 stations:{boss:{x:3,z:3.9},lemari:{x:14.5,z:3.4},bed1:{x:4,z:8.6},bed2:{x:9,z:8.6},bed3:{x:14,z:8.6}},
 steps(){const cases=[['Lutut saya lecet karena jatuh.','Plester & antiseptik'],['Pergelangan kaki saya terkilir.','Kompres dingin'],['Saya haus sekali habis olahraga.','Air minum'],['Badan saya terasa hangat.','Termometer']],items=cases.map(c=>c[1]),out=[];
  shuffle(cases).slice(0,3).forEach(([say,item],k)=>{const at='bed'+(k+1);
   out.push({at,act:'talk',label:'Dengarkan pasien '+(k+1),who:'Pasien '+(k+1),say});
   out.push({at,act:'hold',label:'Periksa pasien '+(k+1),dur:2,verb:'PERIKSA'});
   out.push({at:'lemari',act:'choice',label:'Ambil perlengkapan',ask:'"'+say+'" Apa yang diambil?',options:shuffle(items),answer:item,carry:[.9,.95,1]});
   out.push({at,act:'timing',label:'Bantu pasien '+(k+1),hits:2,speed:.65,carry:null});});
  return out;}},
{id:'toko',name:'Toko Pijar',role:'Kasir',icon:'🛒',color:[1,.85,.2],block:[1,3],base:200,boss:'Ko Heri',
 hello:'Antrean sudah panjang. Pindai semua barang, lalu hitung kembalian dengan benar.',
 stations:{boss:{x:15,z:3.9},kasir:{x:5,z:7.3}},
 steps(){const goods=[['Roti',8],['Susu',12],['Sabun',6],['Beras',25],['Telur',18],['Teh',9],['Apel',14],['Tisu',7]],out=[];
  for(let k=0;k<3;k++){const basket=shuffle(goods).slice(0,3+(Math.random()*2|0)),total=basket.reduce((s,g)=>s+g[1],0),paid=Math.ceil((total+1)/50)*50,change=paid-total;
   out.push({at:'kasir',act:'scan',label:'Pindai belanjaan pembeli '+(k+1),items:basket});
   out.push({at:'kasir',act:'choice',label:'Beri kembalian pembeli '+(k+1),ask:'Total '+total+' ribu. Dibayar '+paid+' ribu. Kembaliannya?',options:shuffle([change,change+10,Math.abs(change-5)+ (change===5?15:0),change+2]).map(v=>v+' ribu'),answer:change+' ribu'});}
  return out;}},
{id:'kurir',name:'Gudang Kilat',role:'Sortir & Kurir',icon:'📦',color:[.7,.45,1],block:[4,3],base:300,boss:'Mbak Dina',vehicle:{model:1,col:[.5,.3,.85]},
 hello:'Sortir paket sesuai warna label, lalu antar dua kiriman. Mobil operasional ada di depan gudang.',
 stations:{boss:{x:3,z:3.9},meja:{x:9,z:5},merah:{x:4,z:9.6},hijau:{x:9,z:9.6},biru:{x:14,z:9.6}},
 steps(){const kinds=[['merah',[.9,.18,.15]],['hijau',[.15,.75,.3]],['biru',[.18,.4,.95]]],out=[];
  for(let k=0;k<4;k++){const[n,c]=kinds[Math.random()*3|0];
   out.push({at:'meja',act:'hold',label:'Ambil paket '+(k+1),dur:.7,verb:'ANGKAT',carry:c});
   out.push({at:'meja',sortTo:n,act:'sort',label:'Taruh di rak sesuai warna paket',carry:null});}
  let from={x:4*BL+RW+20,z:3*BL+RW};
  for(let k=0;k<2;k++){const p=roadPoint(from,90);from=p;
   out.push({p,act:'drive',label:'Antar kiriman '+(k+1)+' dengan mobil'});
   out.push({p,act:'hold',label:'Turun dan serahkan kiriman '+(k+1),dur:1.4,verb:'SERAHKAN',radius:8});}
  return out;}},
{id:'damkar',name:'Pos Damkar Neon',role:'Pemadam Kebakaran',icon:'🚒',color:[1,.15,.15],block:[2,1],base:340,boss:'Komandan Bima',vehicle:{model:1,col:[.85,.07,.05]},
 hello:'Ada laporan kebakaran. Pakai perlengkapan, ambil APAR, naik mobil dinas, dan padamkan semua titik api.',
 stations:{boss:{x:3,z:3.9},loker:{x:14.5,z:3.4},apar:{x:14.5,z:9}},
 steps(){const p=outdoorSpot(),out=[
   {at:'loker',act:'hold',label:'Pakai jaket dan helm',dur:1.8,verb:'PAKAI'},
   {at:'apar',act:'hold',label:'Cek dan ambil APAR',dur:1.2,verb:'AMBIL'},
   {p:{x:p.x+4,z:p.z-5},act:'drive',label:'Berkendara ke lokasi kebakaran',fire:[0,1,2].map(k=>({x:p.x+k*4,z:p.z}))}];
  for(let k=0;k<3;k++)out.push({p:{x:p.x+k*4,z:p.z},act:'hold',label:'Padamkan titik api '+(k+1),dur:3.2,verb:'SEMPROT',spray:true,radius:3.8});
  return out;}}];
const JOB=Object.fromEntries(JOBS.map(j=>[j.id,j]));
/* pintu tiap gedung: bangunan di sudut barat laut blok, sisi menghadap jalan utara */
for(const j of JOBS){const x0=j.block[0]*BL+RW,z0=j.block[1]*BL+RW,inBlock=solids.filter(s=>s.x0>x0&&s.x1<x0+BL-RW&&s.z0>z0&&s.z1<z0+BL-RW);
 inBlock.sort((a,b)=>(a.z0+a.x0*.1)-(b.z0+b.x0*.1));
 const s=inBlock.reduce((best,q)=>(q.z0-z0)+(q.x0-x0)<(best.z0-z0)+(best.x0-x0)?q:best,inBlock[0]);
 j.wallZ=s.z0;j.door={x:(s.x0+s.x1)/2,z:s.z0-.8};}
