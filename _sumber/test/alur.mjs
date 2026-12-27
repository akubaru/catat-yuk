import { HAL, S, TMP, CHROME, setel } from './alat.mjs';
import { chromium, devices } from 'playwright'; import fs from 'fs';
const F=HAL; fs.mkdirSync(S,{recursive:true});
let n=0,g=0;const ok=(c,m)=>{n++;if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
const cx=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',acceptDownloads:true,permissions:[]});
await cx.clock.install({time:new Date('2026-12-25T21:10:00+07:00')});
const p=await cx.newPage();const req=[],err=[];
p.on('request',r=>req.push(r.url().slice(0,80)));p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()=='error'||m.type()=='warning')err.push(m.text())});p.on('dialog',d=>d.accept());
await p.goto(F);await p.waitForSelector('text=Pilih screenshot');await p.screenshot({path:S+'1-awal.png'});
// manual
await p.click('#tambah');await p.click('#menu >> text=Isi manual');await p.fill('#lembar input[type=text] >> nth=0','Galon air');await p.locator('.jml').fill('20000');ok(await p.locator('.jml').inputValue()=='20.000','format ribuan');
await p.locator('.isian select').selectOption('Kebutuhan rumah');await p.screenshot({path:S+'2-manual.png'});await p.click('.kaki button');await p.waitForSelector('text=Catatan pertama tersimpan');
ok(await p.locator('.trx').count()==1,'catatan manual tersimpan');
// tutup & buka lagi
await p.reload();ok(await p.locator('.trx').count()==1,'masih ada setelah dibuka lagi');
// ketik cepat
await p.click('#tambah');await p.click('#menu >> text=Ketik cepat');await p.fill('#lembar textarea','bakso 30rb, parkir 5rb\nlistrik 1,5jt kemarin');await p.click('text=Lanjut cek');ok(await p.locator('.kartu').count()==3,'ketik cepat jadi 3');await p.click('.kaki button');ok(await p.locator('.trx').count()==4,'4 catatan');
// screenshot
await p.setInputFiles('#berkas',['test/contoh/01-mbca.png','test/contoh/06-qrisB.png']);await p.screenshot({path:S+'3-baca.png'});
await p.waitForSelector('h1:text-is("Cek dulu")',{timeout:60000});await p.waitForTimeout(500);await p.screenshot({path:S+'4-cek.png'});
ok(await p.locator('.kartu').count()==8,'8 transaksi dari 2 gambar: '+await p.locator('.kartu').count());
ok(await p.locator('.potong img').first().evaluate(i=>i.naturalWidth>0),'potongan gambar tampil');
const t=await p.locator('.kaki button').textContent();console.log('   ',t);await p.click('.kaki button');
ok(await p.locator('.trx').count()==12,'tersimpan 12');await p.waitForTimeout(300);await p.screenshot({path:S+'5-daftar.png'});
// gambar sama lagi -> ganda
await p.setInputFiles('#berkas',['test/contoh/01-mbca.png']);await p.waitForSelector('text=Udah pernah dicatat',{timeout:60000});ok(await p.locator('.kaki button').isDisabled(),'duplikat gak dicentang');await p.screenshot({path:S+'6-ganda.png'});
await p.goBack();await p.waitForSelector('#lembar',{state:'hidden'});ok(true,'tombol balik nutup lembar');ok(p.url()==F,'gak pindah halaman');
// ringkasan
await p.click('nav >> text=Ringkasan');await p.click('text=Atur anggaran dan target');await p.locator('[aria-label="Anggaran Dapur & makan"]').fill('500000');await p.locator('[aria-label="Anggaran Transportasi"]').fill('3000');await p.click('text=Selesai');await p.screenshot({path:S+'7-ringkas.png',fullPage:true});
await p.locator('.tab.aktif select.kotak').selectOption('25');ok((await p.locator('.geser h2').textContent())=='25 Des sampai 24 Jan 2027','periode '+await p.locator('.geser h2').textContent());
await p.click('[aria-label="Periode sebelumnya"]');ok((await p.locator('.geser h2').textContent())=='25 Nov sampai 24 Des 2026','periode lalu '+await p.locator('.geser h2').textContent());
// cadangan
await p.click('nav >> text=Setelan');await p.screenshot({path:S+'8-data.png',fullPage:true});
await setel(p,'salin');let [d]=await Promise.all([p.waitForEvent('download'),p.click('text=Unduh CSV')]);const csv=fs.readFileSync(await d.path(),'utf8');ok(csv.split('\r\n').length==13&&csv.startsWith('\ufeffKeterangan,Tanggal,Pos,Jumlah,Catatan'),'CSV 12 baris + judul');console.log(csv.split('\r\n').slice(0,4).join('\n'));
await setel(p,'cadangan');[d]=await Promise.all([p.waitForEvent('download'),p.click('button:has-text("Simpan cadangan")')]);await d.saveAs(TMP+'cad.json');ok(JSON.parse(fs.readFileSync(TMP+'cad.json')).trx.length==12,'cadangan JSON 12, '+d.suggestedFilename());
await cx.grantPermissions(['clipboard-read','clipboard-write']);await setel(p,'salin');await p.click('text=Salin baris');await p.waitForSelector('text=catatan disalin');const cb=await p.evaluate(()=>navigator.clipboard.readText()).catch(e=>'X'+e.message);ok(cb.split('\n').length==12&&cb.split('\n')[0].split('\t').length==5,'salin 12 baris x 5 kolom');ok((await p.locator('.tab.aktif select.kotak option').first().textContent()).includes('(0)'),'ditandai udah disalin');
await setel(p,'hapus');await p.click('text=Hapus semua catatan');await p.click('nav >> text=Catat');ok(await p.locator('.trx').count()==0,'hapus semua');
await p.setInputFiles('#pulih',TMP+'cad.json');await p.waitForSelector('text=balik dari cadangan');ok(await p.locator('.trx').count()==12,'balik 12 dari cadangan');
await p.locator('.trx').first().click();await p.click('text=Hapus catatan ini');ok(await p.locator('.trx').count()==11,'hapus satu');await p.click('text=Urungkan');ok(await p.locator('.trx').count()==12,'urungkan');
fs.writeFileSync(TMP+'jahat.json',JSON.stringify({trx:[{id:'x',nama:'<img src=x onerror=alert(1)>',tgl:'2026-12-25',jml:5,pos:'<b>',cat:'=HYPERLINK("http://a")'},{nama:1,tgl:'zz',jml:-1}],anggaran:JSON.parse('{"__proto__":5}'),mulai:99}));await p.setInputFiles('#pulih',TMP+'jahat.json');await p.waitForSelector('text=1 catatan balik');ok(await p.locator('main img, main b b').count()==0,'isi aneh gak jadi HTML');
await p.setInputFiles('#pulih','test/contoh/01-mbca.png');await p.waitForSelector('text=bukan berkas cadangan');ok(true,'berkas salah ditolak');
console.log('PERMINTAAN:',[...new Set(req.map(u=>u.replace(/[0-9a-f-]{36}/,'…')))]);console.log('KESALAHAN:',err);
// CSP: coba bocorin
const b=await p.evaluate(async()=>{const h={};for(const [k,f] of Object.entries({fetch:()=>fetch('https://example.com/'),xhr:()=>new Promise((o,n)=>{const x=new XMLHttpRequest();x.onload=o;x.onerror=n;x.open('GET','https://example.com/');x.send()}),img:()=>new Promise((o,n)=>{const i=new Image();i.onload=o;i.onerror=n;i.src='https://example.com/a.png'}),ws:()=>new Promise((o,n)=>{const w=new WebSocket('wss://example.com');w.onopen=o;w.onerror=n}),font:()=>new FontFace('a','url(https://example.com/a.woff)').load(),skrip:()=>new Promise((o,n)=>{const s=document.createElement('script');s.src='https://example.com/a.js';s.onload=o;s.onerror=n;document.head.append(s)}),inline:()=>new Promise((o,n)=>{const s=document.createElement('script');s.textContent='window.bocor=1';document.head.append(s);window.bocor?o():n()}),beacon:()=>navigator.sendBeacon('https://example.com/','x')?Promise.reject():Promise.reject(),pekerja:async()=>{const w=new Worker(URL.createObjectURL(new Blob(["fetch('https://example.com/').then(()=>postMessage(1),()=>postMessage(0))"])));if(!await new Promise(r=>w.onmessage=e=>r(e.data)))throw 0}})){try{await f();h[k]='TEMBUS'}catch(e){h[k]='ditolak'}}return h});console.log(b);ok(!Object.values(b).includes('TEMBUS'),'CSP nolak semua jalur');
ok(!req.some(u=>!u.startsWith(HAL)&&/^https?:|^wss?:/.test(u.replace('https://example.com',''))),'gak ada permintaan jaringan');
console.log(n-g+'/'+n,'lolos');await br.close();
