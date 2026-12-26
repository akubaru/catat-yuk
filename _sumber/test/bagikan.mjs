// Bagikan dari galeri: gambar masuk lewat service worker, langsung dibaca, titipannya kehapus, dan gak ada yang ke jaringan.
import { HAL, S, CHROME } from './alat.mjs';
import { chromium, devices } from 'playwright'; import fs from 'fs';
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']}),c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta'});await c.clock.setFixedTime(new Date('2026-12-26T13:10:00+07:00'));
const p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>ok(false,'error '+e.message));p.on('dialog',d=>d.accept());
const T=JSON.parse(fs.readFileSync('jadi/pwa/manifest.webmanifest','utf8')).share_target,nama=T.params.files[0].name;ok(T.method=='POST'&&T.enctype=='multipart/form-data'&&T.params.files[0].accept.includes('image/*'),'manifest nerima gambar');
await p.goto(HAL);await p.waitForSelector('text=Pilih screenshot');await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
const m=await(await c.newCDPSession(p)).send('Page.getAppManifest');ok(!m.errors.length,'manifest kebaca Chromium '+JSON.stringify(m.errors));
// Kayak Android: browser yang ngirim formulirnya, bukan halaman app.
const bagi=async f=>{await p.goto('about:blank');await p.setContent(`<form method="${T.method}" enctype="${T.enctype}" action="${new URL(T.action,HAL+'manifest.webmanifest').href}"><input type=file multiple name="${nama}"><button>kirim</button></form>`);if(f.length)await p.setInputFiles('input',f);await p.click('button')};
const titipan=()=>p.evaluate(()=>caches.has('bagikan')),tun=()=>p.waitForSelector('#lembar',{state:'hidden'}),bersih=async m=>{await p.waitForFunction(()=>caches.has('bagikan').then(x=>!x));ok(!await titipan()&&p.url()==HAL,m+': titipan dan alamatnya bersih '+p.url().slice(HAL.length))},cek=()=>p.waitForSelector('h1:text-is("Cek dulu")');
await c.setOffline(true);
await bagi(['test/contoh/06-qrisB.png']);await cek();const n=await p.locator('.kartu').count();ok(n>=1,'satu gambar kebaca, tanpa internet: '+n);await bersih('satu gambar');await p.screenshot({path:S+'g1.png'});
await p.click('.kaki button');await tun();ok(await p.locator('.trx').count()==n,'kesimpen');await p.reload();await p.waitForSelector('.trx');await p.waitForTimeout(500);ok(await p.locator('#lembar').isHidden(),'dimuat ulang: gak kebaca dua kali');
await bagi(['test/contoh/06-qrisB.png','test/contoh/04-ewallet.png']);await cek();ok(await p.locator('.kartu').count()==n+8,'dua gambar sekaligus '+await p.locator('.kartu').count());ok(!await p.locator('.kartu input[type=checkbox]').first().isChecked(),'yang udah dicatat gak dicentang lagi');await bersih('dua gambar');
await p.goBack();await tun();ok(await p.locator('.trx').count()==n&&p.url()==HAL,'tombol balik: nutup lembar, tetep di app');
// bukan gambar, kosong, dan titipan yang gagal
await bagi([{name:'rusak.png',mimeType:'image/png',buffer:Buffer.from('bukan gambar')}]);await p.waitForSelector('text=gak bisa dibuka sebagai gambar');ok(true,'gambar rusak: dikasih tau');await p.goBack();await tun();
await bagi([]);await p.waitForSelector('text=Pilih screenshot');await p.waitForTimeout(400);ok(await p.locator('#lembar').isHidden()&&p.url()==HAL,'gak ada gambarnya: kebuka biasa');
await p.goto(HAL+'?bagikan=gagal');await p.waitForSelector('#roti:has-text("gagal diambil")');ok(p.url()==HAL,'gagal nitip: dikasih tau');
await p.evaluate(()=>caches.open('bagikan').then(c=>c.put('./bagikan/0',new Response('x'))));await p.goto(HAL);await p.waitForSelector('.trx');await bersih('sisa titipan lama');
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('catatan-pengeluaran-v1')).trx.length)==n,'catatan lain gak keganggu');
await br.close();console.log(g?g+' GAGAL':'semua lolos');
