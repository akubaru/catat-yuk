// Bagikan dari galeri: gambar masuk lewat service worker, langsung dibaca, titipannya kehapus, dan gak ada yang ke jaringan.
import { HAL, S, CHROME } from './helpers.mjs';
import { chromium, devices } from 'playwright'; import fs from 'fs';
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']}),c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta'});await c.clock.setFixedTime(new Date('2026-12-26T13:10:00+07:00'));
const p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>ok(false,'error '+e.message));p.on('dialog',d=>d.accept());
const T=JSON.parse(fs.readFileSync('dist/pwa/manifest.webmanifest','utf8')).share_target,nama=T.params.files[0].name;ok(T.method=='POST'&&T.enctype=='multipart/form-data'&&T.params.files[0].accept.includes('image/*'),'manifest nerima gambar');
await p.goto(HAL);await p.waitForSelector('.mulai');await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
const m=await(await c.newCDPSession(p)).send('Page.getAppManifest');ok(!m.errors.length,'manifest kebaca Chromium '+JSON.stringify(m.errors));
// Kayak Android: browser yang ngirim formulirnya, bukan halaman app.
const bagi=async f=>{await p.goto('about:blank');await p.setContent(`<form method="${T.method}" enctype="${T.enctype}" action="${new URL(T.action,HAL+'manifest.webmanifest').href}"><input type=file multiple name="${nama}"><button>kirim</button></form>`);if(f.length)await p.setInputFiles('input',f);await p.click('button')};
const titipan=()=>p.evaluate(()=>caches.has('bagikan')),tun=()=>p.waitForSelector('#lembar',{state:'hidden'}),bersih=async m=>{await p.waitForFunction(()=>caches.has('bagikan').then(x=>!x));ok(!await titipan()&&p.url()==HAL,m+': titipan dan alamatnya bersih '+p.url().slice(HAL.length))},cek=()=>p.waitForSelector('h1:text-is("Cek dulu")');
await c.setOffline(true);
await bagi(['test/samples/06-qrisB.png']);await cek();const n=await p.locator('.kartu').count();ok(n>=1,'satu gambar kebaca, tanpa internet: '+n);await bersih('satu gambar');await p.screenshot({path:S+'g1.png'});
await p.click('.kaki button');await tun();ok(await p.locator('.trx').count()==n,'kesimpen');await p.reload();await p.waitForSelector('.trx');await p.waitForTimeout(500);ok(await p.locator('#lembar').isHidden(),'dimuat ulang: gak kebaca dua kali');
await bagi(['test/samples/06-qrisB.png','test/samples/04-ewallet.png']);await cek();ok(await p.locator('.kartu').count()==n+8,'dua gambar sekaligus '+await p.locator('.kartu').count());ok(!await p.locator('.kartu[data-no="0"] input[type=checkbox]').isChecked(),'yang udah dicatat gak dicentang lagi');await bersih('dua gambar');
await p.goBack();await tun();ok(await p.locator('.trx').count()==n&&p.url()==HAL,'tombol balik: nutup lembar, tetep di app');
// bukan gambar, kosong, dan titipan yang gagal
await bagi([{name:'rusak.png',mimeType:'image/png',buffer:Buffer.from('bukan gambar')}]);await p.waitForSelector('text=gak bisa dibuka sebagai gambar');ok(true,'gambar rusak: dikasih tau');await p.goBack();await tun();
await bagi([]);await p.waitForSelector('.mulai');await p.waitForTimeout(400);ok(await p.locator('#lembar').isHidden()&&p.url()==HAL,'gak ada gambarnya: kebuka biasa');
await p.goto(HAL+'?bagikan=gagal');await p.waitForSelector('#roti:has-text("gagal diambil")');ok(p.url()==HAL,'gagal nitip: dikasih tau');
await p.evaluate(()=>caches.open('bagikan').then(c=>c.put('./bagikan/0',new Response('x'))));await p.goto(HAL);await p.waitForSelector('.trx');await bersih('sisa titipan lama');
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('catatan-pengeluaran-v1')).trx.length)==n,'catatan lain gak keganggu');
// Situs lain juga bisa ngirim ke ./bagikan, jadi jumlah, ukuran, dan jenisnya dibatasi, dan gak pernah kesimpen sendiri.
const isiC=()=>p.evaluate(()=>localStorage.getItem('catatan-pengeluaran-v1')),kabar=()=>p.locator('#roti').textContent(),png=fs.readFileSync('test/samples/06-qrisB.png'),lama=await isiC();
await p.route('**/never',r=>r.abort());
// Halaman lama ditandai dulu: yang ditunggu halaman barunya, yang udah selesai nerima dan ngebersihin titipan.
const terima=async()=>{await p.waitForFunction(()=>!window.halamanLama&&!!document.querySelector('.mulai')&&!/bagikan=/.test(location.search)&&caches.has('bagikan').then(x=>!x))};
await p.addInitScript(()=>{if(!window.Cache)return;const a=Cache.prototype.match;window.ambil=0;Cache.prototype.match=function(x){if(/bagikan\//.test(String(x.url||x)))window.ambil++;return a.apply(this,arguments)}});
await p.evaluate(()=>{window.halamanLama=1});await bagi(Array.from({length:14},(_,i)=>({name:i+'.png',mimeType:'image/png',buffer:png})));await terima();ok(await p.evaluate(()=>window.ambil)===10,'14 gambar: yang diambil 10, kebaca '+await p.evaluate(()=>window.ambil));ok(/4 gambar dilewat/.test(await kabar()),'yang dilewat dikasih tau: '+await kabar());
await p.goBack().catch(()=>{});await p.goto(HAL);await p.waitForSelector('.trx');
await bagi([{name:'gede.png',mimeType:'image/png',buffer:Buffer.concat([png,Buffer.alloc(15*1048576+1)])}]);await terima();await p.waitForTimeout(500);ok(await p.locator('#lembar').isHidden()&&/dilewat/.test(await kabar()),'lebih dari 15 MB: ditolak');
await bagi([{name:'a.html',mimeType:'text/html',buffer:Buffer.from('<b>x')},{name:'b.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')}]);await terima();await p.waitForTimeout(500);ok(await p.locator('#lembar').isHidden()&&/2 gambar dilewat/.test(await kabar()),'bukan gambar: ditolak '+await kabar());
await p.goto(HAL+'?bagikan=300000&lewat=99999');await terima();ok(await p.evaluate(()=>window.ambil)<=10,'angka di alamat gak dipercaya: '+await p.evaluate(()=>window.ambil));await p.waitForTimeout(300);
await bagi(['test/samples/06-qrisB.png']);await cek();await p.waitForTimeout(1500);ok(await isiC()===lama,'kiriman gak pernah kesimpen sebelum dipencet simpan');
await br.close();console.log(g?g+' GAGAL':'semua lolos');
