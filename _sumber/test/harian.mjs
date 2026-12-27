import { HAL, S, CHROME, setel } from './alat.mjs';
import { chromium, devices } from 'playwright';import {createRequire} from 'module';const G=createRequire(import.meta.url)('./palsu/google.cjs');
const F=HAL;let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const PORT=8461,U=`https://script.google.com/macros/s/AKfycb${'x'.repeat(40)}/exec`;
const jan=G.berkas('jan','Keuangan Januari 2027 (25 Des - 24 Jan)','25 Des - 24 Jan 2027',[['Istri contoh','2026-12-25','Uang istri',150000],['Belanja contoh','2026-12-25','Dapur & makan',30000]]),d=G.dunia([jan]),srv=await G.server(d,PORT);
const env={...process.env};for(const k of Object.keys(env))if(/proxy/i.test(k))delete env[k];
const br=await chromium.launch({env,executablePath:CHROME,args:['--no-sandbox','--ignore-certificate-errors','--no-proxy-server',`--host-resolver-rules=MAP script.google.com 127.0.0.1:${PORT},MAP script.googleusercontent.com 127.0.0.1:${PORT},MAP * ~NOTFOUND,EXCLUDE 127.0.0.1`]});
const c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',ignoreHTTPSErrors:true});await c.clock.install({time:new Date('2026-12-26T09:00:00+07:00')});
const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>ok(false,'error '+e.message));p.on('dialog',x=>x.accept());
const catat=async t=>{await p.click('#tambah');await p.click('#menu >> text=Ketik cepat');await p.fill('#lembar textarea',t);await p.click('text=Lanjut cek');await p.click('.kaki button');await p.waitForSelector('#lembar',{state:'hidden'})},T=async s=>(await p.locator(s).first().textContent());
await p.goto(F);ok(await p.locator('#jatah').count()==0,'tanpa anggaran gak ada jatah');
await p.click('nav >> text=Ringkasan');await p.locator('.tab.aktif select.kotak').selectOption('25');
await p.click('nav >> text=Setelan');await setel(p,'sheet');await p.click('button:has-text("Sambungin")');await p.fill('#lembar input[type=url]',U);await p.fill('[aria-label="Kode sambung"]',d.kode());await p.click('.kaki button');await p.waitForSelector('text=Udah nyambung');await p.goBack();await p.waitForSelector('#lembar',{state:'hidden'});
// harian tiruan: Dapur 550rb, bayi 600, transport 650, rumah 700, laundry 750, bersih 800, hiburan 850 = 4.900.000, kepakai 30.000. hari ke-2 dari 31, sisa 30 hari
await p.click('nav >> text=Catat');const j=await T('#jatah');const jatah=Math.floor(4870000/30);ok(j.includes(jatah.toLocaleString('id-ID')),'jatah harian '+j);
await catat('bakso 100rb');ok((await T('#roti')).includes('Dapur & makan kecepetan'),'kabar: '+await T('#roti'));
const j2=await T('#jatah');ok(j2.includes((jatah-100000).toLocaleString('id-ID')),'sesudah belanja '+j2);
await catat('bakso 350rb');ok((await T('#roti')).includes('tinggal'),'kabar: '+await T('#roti'));ok((await T('#jatah')).includes('kelewat'),await T('#jatah'));
await p.click('nav >> text=Ringkasan');await p.waitForTimeout(300);await p.screenshot({path:S+'h1.png',fullPage:true});const h=await T('#harian');ok(h.includes('Hari ini kelewat')&&h.includes('Mulai besok'),h);
const tot=await T('.tab.aktif .gede');ok(tot=='Rp630.000','total sheet + belum kirim '+tot);
// kirim: angkanya gak boleh dobel
await p.click('nav >> text=Catat');await p.click('button:has-text("Kirim 2 ke sheet")');await p.waitForTimeout(400);await p.click('.kaki button');await p.waitForSelector('text=2 baris masuk');await p.waitForTimeout(800);
await p.click('nav >> text=Ringkasan');ok(await T('.tab.aktif .gede')=='Rp630.000','sesudah kirim tetep '+await T('.tab.aktif .gede'));
await p.reload();await p.waitForTimeout(800);await p.click('nav >> text=Ringkasan');ok(await T('.tab.aktif .gede')=='Rp630.000','buka lagi tetep '+await T('.tab.aktif .gede'));
await p.clock.fastForward(7e5);await p.reload();await p.waitForTimeout(1200);await p.click('nav >> text=Ringkasan');ok(await T('.tab.aktif .gede')=='Rp630.000','habis baca ulang sheet '+await T('.tab.aktif .gede'));
// otomatis
await p.click('nav >> text=Setelan');await setel(p,'sheet');await p.locator('text=Kirim otomatis').click();await p.click('nav >> text=Catat');await catat('parkir 5rb');await p.waitForTimeout(1200);ok(jan.s.getLastRow()-34==5,'otomatis masuk');await p.click('nav >> text=Ringkasan');ok(await T('.tab.aktif .gede')=='Rp635.000','otomatis gak dobel '+await T('.tab.aktif .gede'));
// tujuan tabungan
await p.click('text=Atur target tabungan');await p.fill('[aria-label="Target Dana darurat"]','100000');await p.fill('[aria-label="Target akhir Dana darurat"]','3500000');await p.fill('[aria-label="Saldo sekarang Dana darurat"]','500000');await p.click('text=Per periode >> nth=0');await p.screenshot({path:S+'h2.png',fullPage:true});await p.click('button:has-text("Selesai")');
const tb=await T('#tabungan');ok(tb.includes('Terkumpul Rp500.000 dari Rp3.500.000')&&tb.includes('2 tahun 6 bulan'),tb);await p.reload();await p.waitForTimeout(500);await p.click('nav >> text=Ringkasan');ok((await T('#tabungan')).includes('Terkumpul Rp500.000'),'target akhir kesimpen');
await p.screenshot({path:S+'h3.png',fullPage:true});
console.log(g?g+' GAGAL':'semua lolos');await br.close();srv.s.close();
