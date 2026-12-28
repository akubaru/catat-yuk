import { HAL, S, CHROME, setel, keTab } from './helpers.mjs';
import { chromium, devices } from 'playwright';import fs from 'fs';import {createRequire} from 'module';const G=createRequire(import.meta.url)('./fake/google.cjs');
const F=HAL;let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const PORT=8461,U=`https://script.google.com/macros/s/AKfycb${'x'.repeat(40)}/exec`;
const jan=G.berkas('jan','Keuangan Januari 2027 (25 Des - 24 Jan)','25 Des - 24 Jan 2027',[['Istri contoh','2026-12-25','Uang istri',150000],['Belanja contoh','2026-12-25','Dapur & makan',30000]]),d=G.dunia([jan]),srv=await G.server(d,PORT);
const env={...process.env};for(const k of Object.keys(env))if(/proxy/i.test(k))delete env[k];
const br=await chromium.launch({env,executablePath:CHROME,args:['--no-sandbox','--ignore-certificate-errors','--no-proxy-server',`--host-resolver-rules=MAP script.google.com 127.0.0.1:${PORT},MAP script.googleusercontent.com 127.0.0.1:${PORT},MAP * ~NOTFOUND,EXCLUDE 127.0.0.1`]});
const c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',ignoreHTTPSErrors:true});await c.clock.install({time:new Date('2026-12-26T09:00:00+07:00')});
const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>ok(false,'error '+e.message));p.on('dialog',x=>x.accept());
const catat=async t=>{await p.fill('#cepat',t);await p.click('#kirim');await p.click('.kaki button');await p.waitForSelector('#lembar',{state:'hidden'})},T=async s=>(await p.locator(s).first().textContent());
await p.goto(F);ok(await p.locator('#jatah').count()==0,'tanpa anggaran gak ada jatah');
await keTab(p,'Ringkasan');await p.locator('.tab.aktif select.kotak').selectOption('25');
await keTab(p,'Setelan');await setel(p,'sheet');await p.click('button:has-text("Sambungin")');await p.fill('#lembar input[type=url]',U);await p.fill('[aria-label="Kode sambung"]',d.kode());await p.click('.kaki button');await p.waitForSelector('text=Udah nyambung');await p.goBack();await p.waitForSelector('#lembar',{state:'hidden'});
// harian tiruan: Dapur 550rb, bayi 600, transport 650, rumah 700, laundry 750, bersih 800, hiburan 850 = 4.900.000, kepakai 30.000. hari ke-2 dari 31, sisa 30 hari
await keTab(p,'Catat');const j=await T('#jatah');const jatah=Math.floor(4870000/30);ok(j.includes(jatah.toLocaleString('id-ID')),'jatah harian '+j);
await catat('bakso 100rb');ok((await T('#roti')).includes('Dapur & makan kecepetan'),'kabar: '+await T('#roti'));
const j2=await T('#jatah');ok(j2.includes((jatah-100000).toLocaleString('id-ID')),'sesudah belanja '+j2);
await catat('bakso 350rb');ok((await T('#roti')).includes('tinggal'),'kabar: '+await T('#roti'));ok((await T('#jatah')).includes('kelewat'),await T('#jatah'));
await keTab(p,'Ringkasan');await p.waitForTimeout(300);await p.screenshot({path:S+'h1.png',fullPage:true});const h=await T('#harian');ok(h.includes('Hari ini kelewat')&&h.includes('Mulai besok'),h);
const tot=await T('.tab.aktif .gede');ok(tot=='Rp630.000','total sheet + belum kirim '+tot);
// kirim: angkanya gak boleh dobel
await keTab(p,'Catat');await p.click('button:has-text("Kirim 2 ke sheet")');await p.waitForTimeout(400);await p.click('.kaki button');await p.waitForSelector('text=2 baris masuk');await p.waitForTimeout(800);
await keTab(p,'Ringkasan');ok(await T('.tab.aktif .gede')=='Rp630.000','sesudah kirim tetep '+await T('.tab.aktif .gede'));
await p.reload();await p.waitForTimeout(800);await keTab(p,'Ringkasan');ok(await T('.tab.aktif .gede')=='Rp630.000','buka lagi tetep '+await T('.tab.aktif .gede'));
await p.clock.fastForward(7e5);await p.reload();await p.waitForTimeout(1200);await keTab(p,'Ringkasan');ok(await T('.tab.aktif .gede')=='Rp630.000','habis baca ulang sheet '+await T('.tab.aktif .gede'));
// otomatis
await keTab(p,'Setelan');await setel(p,'sheet');await p.locator('text=Kirim otomatis').click();await keTab(p,'Catat');await catat('parkir 5rb');await p.waitForTimeout(1200);ok(jan.s.getLastRow()-34==5,'otomatis masuk');await keTab(p,'Ringkasan');ok(await T('.tab.aktif .gede')=='Rp635.000','otomatis gak dobel '+await T('.tab.aktif .gede'));
// tujuan tabungan
await p.click('text=Atur target tabungan');await p.fill('[aria-label="Target Dana darurat"]','100000');await p.fill('[aria-label="Target akhir Dana darurat"]','3500000');await p.fill('[aria-label="Saldo sekarang Dana darurat"]','500000');await p.click('text=Per periode >> nth=0');await p.screenshot({path:S+'h2.png',fullPage:true});await p.click('button:has-text("Selesai")');
const tb=await T('#tabungan');ok(tb.includes('Terkumpul Rp500.000 dari Rp3.500.000')&&tb.includes('2 tahun 6 bulan'),tb);await p.reload();await p.waitForTimeout(500);await keTab(p,'Ringkasan');ok((await T('#tabungan')).includes('Terkumpul Rp500.000'),'target akhir kesimpen');
await p.screenshot({path:S+'h3.png',fullPage:true});
// anggaran dari sheet ikut cadangan: HP yang gak nyambung nampilin jatah yang sama, tanpa dobel
{const K='catatan-pengeluaran-v1',ambil=(q,k=K)=>q.evaluate(k=>JSON.parse(localStorage.getItem(k)),k),A=await ambil(p,K+'-anggaran'),harap=Object.fromEntries(A.pos.filter(x=>x.anggaran>0).map(x=>[x.pos,x.anggaran]));
await keTab(p,'Setelan');await setel(p,'cadangan');const [u]=await Promise.all([p.waitForEvent('download'),p.click('button:has-text("Simpan cadangan")')]);await u.saveAs(S+'dari-sheet.json');const o=JSON.parse(fs.readFileSync(S+'dari-sheet.json'));
ok(Object.keys(harap).length>5&&JSON.stringify(o.angSheet.pos)===JSON.stringify(harap)&&o.mulai===25,'cadangan bawa anggaran sheet');ok(!/AKfycb|kunci/.test(JSON.stringify(o)),'alamat dan kunci sheet gak ikut');ok(!Object.keys((await ambil(p)).anggaran).length,'data di web sendiri gak keubah');
const c2=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',ignoreHTTPSErrors:true});await c2.clock.install({time:new Date('2026-12-26T09:00:00+07:00')});const q=await c2.newPage();q.setDefaultTimeout(12000);q.on('pageerror',e=>ok(false,'error '+e.message));q.on('dialog',x=>x.accept());await q.goto(F);await q.waitForSelector('.tab.aktif .tb.besar');
const pulih=async (isi,n)=>{fs.writeFileSync(S+n,JSON.stringify(isi));await q.setInputFiles('#pulih',S+n);await q.waitForTimeout(700);return q.locator('#roti').textContent()};
await pulih(o,'p1.json');await keTab(q,'Ringkasan');await q.waitForSelector('#harian');await q.waitForTimeout(600);const r=await q.locator('.tab.aktif').innerText();ok(!/anggaran belum diisi/.test(r)&&/Hari ini/.test(r)&&/Harian/.test(r)&&/Tetap/.test(r),'HP tanpa sheet: jatah harian dan sisa per pos muncul');await q.screenshot({path:S+'h4.png',fullPage:true});
const d1=await ambil(q),tot=Object.values(harap).reduce((a,b)=>a+b,0);ok(JSON.stringify(Object.entries(d1.anggaran).sort())===JSON.stringify(Object.entries(harap).sort())&&r.includes(tot.toLocaleString('id-ID')),'angkanya sama kayak di sheet');
ok(/udah ada di sini/.test(await pulih(o,'p1.json'))&&(await ambil(q)).trx.length===d1.trx.length,'dibuka lagi: gak dobel');
// yang diubah sendiri tetap, sisanya ikut angka baru; cadangan periode lama gak nimpa
await q.locator('button:has-text("Atur anggaran dan target")').click();await q.fill('[aria-label="Anggaran Laundry"]','123000');await q.click('.kaki button');await q.waitForSelector('#lembar',{state:'hidden'});
const ganti=(x,a)=>{const y=JSON.parse(JSON.stringify(o));y.angSheet.a=a;for(const k in y.anggaran)y.anggaran[k]=y.angSheet.pos[k]=y.anggaran[k]+x;return y};
ok(/Anggarannya diperbarui/.test(await pulih(ganti(1000,'2027-01-25'),'p2.json')),'dikabarin');let e=(await ambil(q)).anggaran;ok(e.Laundry===123000&&e.Transportasi===harap.Transportasi+1000,'ubahan sendiri menang, sisanya ikut yang baru');
await pulih(ganti(5000,'2026-12-25'),'p3.json');e=(await ambil(q)).anggaran;ok(e.Transportasi===harap.Transportasi+1000,'cadangan yang lebih lama gak nimpa');
await q.reload();await q.waitForTimeout(500);ok((await ambil(q)).angSheet.a==='2027-01-25','asal angkanya kesimpen');await c2.close()}
console.log(g?g+' GAGAL':'semua lolos');await br.close();srv.s.close();
