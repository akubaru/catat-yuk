// Hapus dan ubah nyampe ke sheet lewat skrip versi 2: otomatis, manual, offline, diurungkan, dan yang ragu dibiarin.
import { HAL, S, CHROME, setel } from './alat.mjs';
import { chromium, devices } from 'playwright';import {createRequire} from 'module';const G=createRequire(import.meta.url)('./palsu/google.cjs');
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const PORT=8476,U=`https://script.google.com/macros/s/AKfycb${'x'.repeat(40)}/exec`;
const jan=G.berkas('jan','Keuangan Januari 2027 (25 Des - 24 Jan)','Jan',[['Ketikan sendiri','2026-12-25','Dapur & makan',30000]]),lama=G.dunia([jan],'Kode-1.gs'),baru=G.dunia([jan]),dunia={kini:lama};
const srv=await G.server({post:b=>dunia.kini.post(b),box:lama.box},PORT);
const env={...process.env};for(const k of Object.keys(env))if(/proxy/i.test(k))delete env[k];
const br=await chromium.launch({env,executablePath:CHROME,args:['--no-sandbox','--ignore-certificate-errors','--no-proxy-server',`--host-resolver-rules=MAP script.google.com 127.0.0.1:${PORT},MAP script.googleusercontent.com 127.0.0.1:${PORT},MAP * ~NOTFOUND,EXCLUDE 127.0.0.1`]});
const c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',ignoreHTTPSErrors:true});await c.clock.install({time:new Date('2026-12-26T09:00:00+07:00')});
const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>ok(false,'error '+e.message));p.on('dialog',x=>x.accept());
const jeda=n=>p.waitForTimeout(n),tun=()=>p.waitForSelector('#lembar',{state:'hidden'}),tab=async t=>{await p.click('nav >> text='+t);await jeda(300)};
const catat=async t=>{await p.click('#tambah');await p.click('#menu >> text=Ketik cepat');await p.fill('#lembar textarea',t);await p.click('text=Lanjut cek');await p.click('.kaki button');await tun();await jeda(1000)};
const hapus=async n=>{await p.locator('.trx',{hasText:n}).first().click();await p.click('text=Hapus catatan ini');await tun();await jeda(300)};
const ubah=async(n,f)=>{await p.locator('.trx',{hasText:n}).first().click();await f();await p.click('text=Simpan perubahan');await tun();await jeda(1300)};
const jml=v=>()=>p.locator('#lembar .jml').fill(v),nm=v=>()=>p.locator('.isian input').first().fill(v),brs=()=>jan.s.g.slice(34).filter(r=>r[0]!=='').map(r=>r[0]+' '+r[3]).join(', '),simp=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('catatan-pengeluaran-v1'))),roti=()=>p.locator('#roti').textContent();
const tot=async(n,m)=>{await tab('Ringkasan');const t=await p.locator('.tab.aktif .gede').textContent();ok(+t.replace(/\D/g,'')===n,m+' '+t);await tab('Catat')};
const lewat=async()=>{await p.clock.fastForward(9000);await jeda(1300)},muat=async()=>{await p.clock.fastForward(7e5);await p.reload();await p.waitForSelector('text=Pilih screenshot');await jeda(1500)};
// nyambung ke skrip lama, catatannya udah kekirim
await p.goto(HAL);await tab('Ringkasan');await p.locator('.tab.aktif select.kotak').selectOption('25');await tab('Setelan');await setel(p,'sheet');await p.locator('.tab.aktif button:has-text("Sambungin")').click();await p.fill('#lembar input[type=url]',U);await p.click('.kaki button');await p.waitForSelector('text=Udah nyambung');await p.goBack();await tun();
await setel(p,'sheet');await p.locator('text=Kirim otomatis').click();await jeda(500);await setel(p,'sheet');ok(await p.locator('#skrip-lama').count()==1,'skrip lama: ditawarin perbarui');
await tab('Catat');await catat('kopi 40rb, sate 60rb, bensin 70rb, teh 10rb');ok(brs().includes('Kopi 40000')&&brs().includes('Teh 10000'),'kekirim: '+brs());
await hapus('Sate');await lewat();ok(brs().includes('Sate 60000')&&!srv.cat.some(x=>/"aksi":"(hapus|ubah)"/.test(x.b)),'skrip lama: baris dibiarin, gak ada perintah hapus');await tab('Ringkasan');await p.screenshot({path:S+'y1.png'});
await p.click('text=Biar kehapus sendiri');await p.waitForSelector('text=Kelola deployment');await jeda(400);await p.screenshot({path:S+'y2.png'});ok(await p.locator('[aria-label="Kode sambung"]').isVisible(),'petunjuk ganti skrip kebuka');
// ganti skrip: properti (kunci dan id kiriman) tetep, sama kayak deployment yang sama di Google
Object.assign(baru.prop,lama.prop);dunia.kini=baru;await p.fill('[aria-label="Kode sambung"]',baru.kode());await p.click('.kaki button');await p.waitForSelector('text=Transaksi terakhir');await p.goBack();await tun();await jeda(1500);ok(!brs().includes('Sate'),'habis diganti, yang nunggu langsung kehapus: '+brs());ok(brs().startsWith('Ketikan sendiri 30000'),'ketikan sendiri utuh');
await tot(150000,'totalnya bener');await tab('Setelan');await setel(p,'sheet');ok(await p.locator('#skrip-lama').count()==0,'tawarannya hilang');await tab('Catat');await muat();await tot(150000,'dibaca ulang');ok((await simp()).hapusan.length==0,'antreannya bersih');
// urungkan sebelum dan sesudah barisnya kehapus
await hapus('Bensin');ok((await roti()).includes('sebentar lagi'),await roti());ok(brs().includes('Bensin'),'nunggu Urungkan dulu');await p.locator('#roti >> text=Urungkan').click();await lewat();ok(brs().includes('Bensin 70000')&&(await simp()).hapusan.length==0,'diurungkan: baris di sheet gak disentuh');
await hapus('Bensin');await lewat();ok(!brs().includes('Bensin'),'dihapus: '+brs());await tot(80000,'totalnya turun sekali');await muat();await tot(80000,'dibaca ulang');
// ubah jumlah: baris lama dihapus, yang baru masuk
await ubah('Teh',jml('12000'));ok(brs().includes('Teh 12000')&&!brs().includes('Teh 10000'),'ubah jumlah: '+brs());await tot(82000,'totalnya ikut');
// ganti nama: barisnya ditulis ulang di tempat
let n0=srv.cat.length;await ubah('Teh',nm('Teh manis'));ok(brs().includes('Teh manis 12000')&&!srv.cat.slice(n0).some(x=>x.b.includes('"aksi":"kirim"')),'ganti nama di tempat, gak ngirim baris baru: '+brs());ok(!(await simp()).trx.some(t=>t.ks!==undefined),'penandanya bersih');
// offline: antre, jalan waktu online lagi
await c.setOffline(true);await hapus('Teh manis');await lewat();ok(brs().includes('Teh manis'),'offline: belum kehapus');await tot(70000,'tapi Ringkasan udah ikut');await c.setOffline(false);await jeda(2000);ok(!brs().includes('Teh'),'online lagi: kehapus '+brs());await tot(70000,'gak kepotong dua kali');
// jawaban putus di tengah: diulang, gak ngapus yang lain
await catat('roti 5rb, susu 6rb');srv.o.putus=true;await hapus('Roti');await lewat();ok(!brs().includes('Roti')&&brs().includes('Susu 6000'),'jawabannya putus');await muat();ok((await simp()).hapusan.length==0&&brs().includes('Susu 6000'),'diulang: beres, yang lain utuh');await tot(76000,'totalnya bener');
// isinya udah diganti di sheet: dibiarin, dan orangnya dikasih tau
jan.s.g.find(r=>r[0]=='Susu')[0]='Susu kotak';await hapus('Susu');await lewat();ok(brs().includes('Susu kotak 6000'),'udah diganti di sheet: gak dihapus');await tot(70000,'di Ringkasan tetep gak dihitung');await tab('Ringkasan');ok((await p.locator('#hapusan').textContent()).includes('Isinya udah diganti di sheet'),'alasannya ditulis');await p.screenshot({path:S+'y3.png'});
jan.s.g.splice(jan.s.g.findIndex(r=>r[0]=='Susu kotak'),1);await muat();ok((await simp()).hapusan.length==0,'dihapus sendiri: pesannya hilang');
// balik dari cadangan lama
await tab('Catat');const kopi=await simp();await hapus('Kopi');await lewat();await muat();ok(!brs().includes('Kopi'),'kopi kehapus');await tab('Setelan');
{await p.setInputFiles('#pulih',{name:'cadangan.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(kopi))});await jeda(600)}
{const t=(await simp()).trx.find(x=>x.nama=='Kopi');ok(t&&!t.kirim&&t.kid,'balik dari cadangan: ditandai belum kekirim')}
await tab('Catat');
// tanpa otomatis: lewat lembar Kirim
await tab('Setelan');await setel(p,'sheet');await p.locator('text=Kirim otomatis').click();await tab('Catat');await catat('bakso 9rb');await p.locator('button',{hasText:/Kirim \d+ ke sheet/}).click();await p.locator('.kaki button',{hasText:/Kirim \d+ baris/}).click();await tun();await jeda(1200);ok(brs().includes('Bakso 9000')&&brs().includes('Kopi 40000'),'kirim manual: '+brs());
await hapus('Bakso');await ubah('Kopi',nm('Kopi susu'));await lewat();ok(brs().includes('Bakso')&&brs().includes('Kopi 40000'),'tanpa otomatis: nunggu dipencet');
await p.locator('button',{hasText:/Kirim 2 ke sheet/}).click();await p.waitForSelector('#bakal-hapus');ok((await p.locator('#bakal-hapus').textContent()).includes('Bakso')&&(await p.locator('#bakal-ganti').textContent()).includes('Sebelumnya: Kopi'),'ditunjukin dulu apa yang berubah');await jeda(400);await p.screenshot({path:S+'y4.png'});
await p.click('text=Kirim 2 perubahan');await tun();await jeda(1300);ok(!brs().includes('Bakso')&&brs().includes('Kopi susu 40000'),'dua-duanya kejadian: '+brs());await muat();await tot(70000,'akhirnya');
ok(brs()=='Ketikan sendiri 30000, Kopi susu 40000','isi sheet akhirnya persis: '+brs());
await br.close();srv.s.close();console.log(g?g+' GAGAL':'semua lolos');process.exit(0)
