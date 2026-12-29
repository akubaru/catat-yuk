// Ekspor Excel: berkasnya sah, isinya sama persis kayak catatannya, dan teks aneh gak ngerusak.
import {HAL,S,CHROME,keTab,setel} from './helpers.mjs';
import {chromium,devices} from 'playwright';import fs from 'fs';import zlib from 'zlib';
let g=0;const ok=(c,m)=>{if(!c)g++;console.log((c?'ok   ':'GAGAL ')+m)};
const D={v:1,mulai:1,bahasa:'id',tambahan:['Sewa'],trx:[
 {id:'a',nama:'=1+1 & <b>"Kopi"</b>\u0007',tgl:'2027-02-03',pos:'Dapur & makan',jml:18000,cat:'baris 1\nbaris 2 😀',ubah:2,salin:false},
 {id:'b',nama:'Warung Contoh',tgl:'2027-01-31',pos:'Dapur & makan',jml:70500,cat:'',ubah:1,salin:true,brg:[{n:'Sate',q:2,s:'',j:45000,d:5000},{n:'Jeruk',q:0.75,s:'kg',j:22500}],pjk:6000,pot:3000},
 {id:'c',nama:'Nabung',tgl:'2027-02-01',pos:'Dana darurat',jml:100000,cat:'',ubah:3,salin:false}]};
// ZIP-nya dibaca sendiri lewat daftar isinya, sekalian ngecek CRC.
const buka=b=>{const e=b.length-22;ok(b.readUInt32LE(e)===0x06054b50&&b.readUInt32LE(e+16)+b.readUInt32LE(e+12)===e,'daftar isi ZIP pas');let p=b.readUInt32LE(e+16),r={},bener=true;for(let i=b.readUInt16LE(e+10);i--;){const n=b.readUInt32LE(p+24),l=b.readUInt16LE(p+28),o=b.readUInt32LE(p+42),nm=b.toString('utf8',p+46,p+46+l),d=b.subarray(o+30+l,o+30+l+n);bener&&=b.readUInt32LE(o)===0x04034b50&&b.toString('utf8',o+30,o+30+l)===nm&&zlib.crc32(d)===b.readUInt32LE(p+16);r[nm]=d.toString();p+=46+l}ok(bener,'semua isi ZIP utuh');return r};
const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']}),c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',acceptDownloads:true});await c.clock.install({time:new Date('2027-02-09T10:00:00+07:00')});
const p=await c.newPage();p.on('pageerror',e=>ok(false,'error '+e.message));await p.goto(HAL);await p.evaluate(d=>localStorage.setItem('catatan-pengeluaran-v1',d),JSON.stringify(D));await p.reload();
// tiap tab jadi baris-baris isi sel, dibaca pakai pembaca XML browser yang nolak XML rusak
const baca=async b=>{const z=buka(b);return p.evaluate(z=>{const X=s=>{const d=new DOMParser().parseFromString(s,'application/xml');if(d.querySelector('parsererror'))throw Error('XML rusak');return d};Object.values(z).forEach(X);return [...X(z['xl/workbook.xml']).querySelectorAll('sheet')].map((s,i)=>({nama:s.getAttribute('name'),b:[...X(z[`xl/worksheets/sheet${i+1}.xml`]).querySelectorAll('row')].map(r=>Object.fromEntries([...r.children].map(x=>[x.getAttribute('r')[0],(x.getAttribute('s')||'')+'|'+x.textContent])))}))},z)};
const unduh=async()=>{const [d]=await Promise.all([p.waitForEvent('download'),p.click('#excel .utama')]);return [fs.readFileSync(await d.path()),d.suggestedFilename()]};
const J=x=>JSON.stringify(x);
await keTab(p,'Setelan');await setel(p,'excel');await p.waitForTimeout(500);await p.screenshot({path:S+'excel.png'});
{const [b,n]=await unduh();fs.writeFileSync(S+'contoh.xlsx',b);ok(n==='catat-yuk-2027-02-09.xlsx','namanya '+n);const t=await baca(b);ok(J(t.map(x=>x.nama))===J(['Pengeluaran','Tabungan','Rincian barang']),'tabnya: '+t.map(x=>x.nama));
ok(J(Object.values(t[0].b[0]))===J(['1|Keterangan','1|Tanggal','1|Pos','1|Jumlah','1|Catatan']),'kolomnya sama kayak di sheet');
ok(t[0].b.length===3&&t[0].b[1].A==='|Warung Contoh'&&t[0].b[1].B==='2|46418'&&t[0].b[1].D==='3|70500'&&!('E' in t[0].b[1]),'urut tanggal, tanggal dan jumlahnya angka: '+J(t[0].b[1]));
ok(t[0].b[2].A==='|=1+1 & <b>"Kopi"</b>'&&t[0].b[2].E==='|baris 1\nbaris 2 😀'&&!/<f[ >]/.test(b.toString('latin1')),'teks yang mirip rumus tetep teks, tanda bacanya aman');
ok(t[1].b.length===2&&t[1].b[1].A==='|Nabung','tabungan di tab sendiri');
const r=t[2].b.slice(1),J8=r.reduce((s,x)=>s+ +x.H.split('|')[1],0);ok(r.length===4&&J8===70500,'jumlah Dibayar pas sama total catatannya: '+J8);ok(r[0].D==='|2'&&r[0].F==='3|50000'&&r[0].G==='3|5000'&&r[0].H==='3|45000'&&r[1].D==='|0.75'&&r[1].E==='|kg','banyaknya, harga, dan diskon tiap barang');
await p.selectOption('#excel select','ini');const u=await baca((await unduh())[0]);ok(J(u.map(x=>x.b.length))===J([2,2])&&u[0].b[1].D==='3|18000','periode ini: cuma yang Februari, tab barangnya gak ada')}
ok(J(JSON.parse(await p.evaluate(()=>localStorage.getItem('catatan-pengeluaran-v1'))).trx.map(t=>t.salin))===J([false,true,false]),'ekspor gak ngubah tanda udah disalin');
// kosong, dan banyak
await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('catatan-pengeluaran-v1'));d.bahasa='en';d.trx=Array.from({length:20000},(_,i)=>({id:'n'+i,nama:'Kopi '+i,tgl:'2027-01-'+String(i%28+1).padStart(2,'0'),pos:'Dapur & makan',jml:1000+i,cat:'',ubah:i,salin:false}));localStorage.setItem('catatan-pengeluaran-v1',JSON.stringify(d))});await p.reload();await p.waitForSelector('nav button');await p.locator('nav button').nth(2).click();await setel(p,'excel');
{const t0=Date.now(),t=await baca((await unduh())[0]);ok(t[0].b.length===20001&&t[0].nama==='Spending'&&t[0].b[0].A==='1|Description','20.000 catatan, bahasa Inggris, '+(Date.now()-t0)+' ms')}
await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('catatan-pengeluaran-v1'));d.trx=[];d.bahasa='id';localStorage.setItem('catatan-pengeluaran-v1',JSON.stringify(d))});await p.reload();await keTab(p,'Setelan');await setel(p,'excel');await p.click('#excel .utama');await p.waitForSelector('#roti:has-text("Gak ada catatan")');ok(true,'belum ada catatan: dikasih tau');
await br.close();console.log(g?g+' GAGAL':'semua lolos');process.exit(g?1:0);
