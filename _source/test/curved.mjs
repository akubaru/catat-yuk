// Struk melengkung, separuhnya kena bayangan kuning, dan angka yang kebaca beda-beda: labelnya tetep dapet harga yang bener. Semua data karangan.
import fs from 'fs';import { HAL, CHROME } from './helpers.mjs';import { chromium, devices } from 'playwright';import { createRequire } from 'module';
const U=createRequire(import.meta.url)('../src/parse.js');let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
// 1. hitungan: tiap bacaan salah di tempat yang beda
const kini=new Date(2027,1,10,21),kata=b=>b.trim().split('\n').flatMap((r,i)=>{let x=10;return r.trim().split(' ').map(t=>{const q={t,c:85,l:String(i),x0:x,x1:x+t.length*12,y0:i*40,y1:i*40+24};x=q.x1+12;return q})});
const S0=`Warung Contoh
Date 10 Feb 2027, 20:29
1 Sayap Pedas 42,173
1x Kentang (+11,000 00)
1 Ayam Contoh 1pcs 20,164
SUBTOTAL Rp62.337
TAKEAWAY CHARGE Rp3.000
PB1 (10%) Rp6.534
GRAND TOTAL Rp71.871
QRIS Rp71.871`;
const ubah=(...z)=>kata(z.reduce((s,[a,b])=>{if(!s.includes(a))throw Error(a);return s.replaceAll(a,b)},S0)),isi=(...b)=>{const x=U.gabungKasir(b,kini);return x.barang.map(q=>q.q+'x'+q.n+'='+q.j).join('|')+' pungut '+(x.pungut||0)+' total '+x.jumlah+(x.yakin>=80?'':' ragu')+(x.mantap?' mantap':'')},BENAR='1xSayap Pedas=42173|1xAyam Contoh 1pcs=20164 pungut 9534 total 71871',sama=(a,h,m)=>ok(a===h,m+': '+a);
sama(isi(ubah(),ubah()),BENAR,'semua kebaca');sama(isi(ubah(),ubah(),ubah()),BENAR+' mantap','tiga bacaan sepakat: gak perlu baca lagi');
sama(isi(ubah(['20,164','20,184']),ubah(['20,164','20,184']),ubah()),BENAR+' mantap','harga yang kebaca dua kali kalah sama yang bikin subtotalnya pas');
sama(isi(ubah(['20,164','20,184']),ubah(['20,164','20,184'])),BENAR,'semua bacaan salah satu angka: dihitung balik dari subtotal');
sama(isi(ubah(['20,164','20,194']),ubah(['20,164','20,194'])),'1xSayap Pedas=42173|1xAyam Contoh 1pcs=20194 pungut 9504 total 71871','6 gak pernah kebaca 9: gak ditebak');
ok(!/42173.*20164.*mantap/.test(isi(ubah(['20,164','20,184'],['42,173','42,113']),ubah(['20,164','20,184'],['42,173','42,113']))),'dua harga salah: gak ditebak');
sama(isi(ubah(['Rp71.871','P71 871x']),ubah(),ubah(['Rp71.871','P71 871x'])),BENAR+' mantap','total cuma kebaca sekali, tapi hitungannya pas');
{const a=isi(ubah(['Rp71.871','Rp71.879']),ubah(['Rp71.871','Ana 001']));ok(/ ragu$/.test(a),'total salah satu angka: gak dianggap yakin: '+a)}
{const a=isi(ubah(['Rp71.871','Ana 001']),ubah(['Rp71.871','Ana 001']));ok(/total 71871 ragu$/.test(a),'total gak kebaca: dihitung dari subtotal dan pajak, tapi minta dicek: '+a)}
sama(isi(ubah(['1 Ayam Contoh 1pcs 20,164','1 Ayam Contoh 1pcs 7 20,164']),ubah(['1 Ayam Contoh 1pcs 20,164','1 Ayam Contoh 1pcs 7 20,164'])),BENAR,'coretan yang kebaca angka 7 bukan banyaknya');
sama(isi(ubah(['SUBTOTAL Rp62.337','Tau Rp62.337']),ubah(['SUBTOTAL Rp62.337','Tau Rp62.337']),ubah()),BENAR+' mantap','baris subtotal yang labelnya rusak bukan barang');
{const L=['Toko Contoh','10/02/2027','ROTI 2 3,000 6,000','SUSU 1 9,000 9,000','HARGA JUAL 15,000','TOTAL 15,000','TUNAI 20,000','KEMBALI 5,000','PPN DPP=13,514 PPN=1,486'].join('\n');sama(isi(kata(L),kata(L)),'2xROTI=6000|1xSUSU=9000 pungut 0 total 15000','PPN yang udah termasuk harga tetep gak ditambah')}
{const D=(a,b)=>U.gabungKasir([ubah(['10 Feb',a]),ubah(['10 Feb',a]),ubah(['10 Feb',b])],kini).tanggal;ok(D('18 Feb','10 Feb')==='2027-02-10','tanggal beda satu angka: yang hari ini dipakai');ok(D('05 Feb','10 Feb')==='2027-02-05','beda dua angka: tetep suara terbanyak')}
// 2. gambarnya: kertas lengkung dan bayangan kuning
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']}),G=await b.newPage({viewport:{width:900,height:1500}});
await G.setContent('<canvas id=c width=900 height=1500></canvas>');
await G.addScriptTag({content:fs.readFileSync('src/prep.js','utf8')});
const foto=await G.evaluate(()=>{const a=document.createElement('canvas');a.width=900;a.height=1500;const x=a.getContext('2d');x.fillStyle='#33383c';x.fillRect(0,0,900,1500);x.fillStyle='#f4f3ee';x.fillRect(90,120,720,1240);x.fillStyle='#222';x.font='30px "DejaVu Sans Mono", monospace';
 [['      Warung Contoh',''],['------------------------------------',''],['Date  10 Feb 2027, 20:29',''],['Type  Takeaway',''],['------------------------------------',''],['1 Sayap Pedas','42,173'],['  1x Saus Contoh',''],['  1x Kentang',''],['1 Ayam Contoh','20,164'],['  1x Dada',''],['  1x Tanpa Es',''],['------------------------------------',''],['SUBTOTAL','Rp62.337'],['TAKEAWAY CHARGE','Rp3.000'],['PB1 (10%)','Rp6.534'],['GRAND TOTAL','Rp71.871'],['QRIS','Rp71.871'],['------------------------------------',''],['  Terima kasih atas kunjungannya','']].forEach(([l,h],i)=>{const y=230+i*54;x.textAlign='left';x.fillText(l,125,y);x.textAlign='right';x.fillText(h,775,y)});
 const p=x.getImageData(0,0,900,1500).data,o=new Uint8ClampedArray(p.length),turun=(u,v)=>(.13*v)*u*900+(-.16*v)*u*u*900;
 for(let y=0;y<1500;y++)for(let q=0;q<900;q++){const u=q/900-.5,v=y/1500-.5,ys=Math.max(0,Math.min(1498,y+turun(u,v))),z=ys|0,f=ys-z,k=(y*900+q)*4,m=(z*900+q)*4,s=Math.max(0,Math.min(1,(u+.05)/.4));[.42,.46,.7].forEach((r,c)=>{o[k+c]=(p[m+c]*(1-f)+p[m+3600+c]*f)*(1-s*r)});o[k+3]=255}
 const c=document.getElementById('c');c.getContext('2d').putImageData(new ImageData(o,900,1500),0,0);
 const kc=document.createElement('canvas');kc.width=144;kc.height=240;const kx=kc.getContext('2d');kx.drawImage(c,0,0,144,240);window.K=cariKertas(kx.getImageData(0,0,144,240).data,144,240).map(k=>[k.x,k.y,k.w,k.h].map(Math.round));
 const ab=ratakan(o,900,1500,true),l=ukurLengkung(ab,900,1500),l2=l&&ukurLengkung(ratakan(luruskanLengkung(o,900,1500,l.c),900,1500,true),900,1500),d=ratakan(p,900,1500,true);window.L=[!!l,l&&Math.max(...[-.3,-.1,.1,.3].map(v=>Math.abs(turunLengkung(l.c,.3,v)-turunLengkung(l.c,-.3,v)+(turun(.3,v)-turun(-.3,v))/900))),l2,ukurLengkung(d,900,1500)];
 return c.toDataURL('image/jpeg',.9)});
const K=await G.evaluate(()=>K),L=await G.evaluate(()=>L);ok(K.length===1&&K[0][2]>108&&K[0][2]<130,'sisi yang kena bayangan kuning tetep bagian kertasnya: '+JSON.stringify(K));
ok(L[0]&&L[1]<.02,'lengkungnya kebaca, meleset paling jauh '+(+L[1]).toFixed(3)+' lebar kertas');ok(L[2]===null,'habis dilurusin: udah rata');ok(L[3]===null,'kertas yang rata gak diapa-apain');
const c=await b.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta'});await c.clock.install({time:new Date('2027-02-10T21:00:00+07:00')});const p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>ok(false,'error '+e.message));
await p.goto(HAL);await p.waitForSelector('.mulai');await p.setInputFiles('#kamera',{name:'f.jpg',mimeType:'image/jpeg',buffer:Buffer.from(foto.split(',')[1],'base64')});await p.waitForSelector('#lembar .kartu',{state:'attached'});await p.waitForTimeout(700);
const t=await p.locator('#lembar .kartu').first().innerText();ok(/71\.871/.test(t)&&/Sayap Pedas/.test(t)&&/Ayam Contoh/.test(t),'di app: total dan barangnya bener: '+t.replace(/\n+/g,' | ').slice(0,160));
await b.close();console.log(g?g+' GAGAL':'semua lolos');process.exit(0)
