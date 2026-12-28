import { TMP, CHROME, VERSI, keTab } from './helpers.mjs';
import { chromium, devices } from 'playwright'; import http from 'http'; import fs from 'fs';
let akar='dist/pwa/';const T={html:'text/html; charset=utf-8',js:'text/javascript',png:'image/png',webmanifest:'application/manifest+json'};
const s=http.createServer((q,a)=>{const u=q.url.replace(/^\/catatan\//,'').split('?')[0]||'index.html';try{const d=fs.readFileSync(akar+u);a.writeHead(200,{'content-type':T[u.split('.').pop()],'cache-control':'max-age=600'});a.end(d)}catch{a.writeHead(404);a.end()}});await new Promise(o=>s.listen(8123,o));
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};const U='http://localhost:8123/catatan/';
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});const c=await b.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta'});const p=await c.newPage();p.on('pageerror',e=>ok(false,'error '+e.message));p.on('console',m=>m.type()=='error'&&ok(false,'konsol '+m.text()));
await p.goto(U);await p.waitForSelector('text=Pilih screenshot');await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);ok(true,'sw aktif');
ok(!await p.locator('text=Versi baru udah siap').count(),'pasang pertama gak bilang versi baru');
const cdp=await c.newCDPSession(p);const m=await cdp.send('Page.getAppManifest');ok(m.errors.length==0&&m.url.endsWith('manifest.webmanifest'),'manifest kebaca '+JSON.stringify(m.errors));
try{const i=await cdp.send('Page.getInstallabilityErrors');ok(i.installabilityErrors.filter(e=>e.errorId!='in-incognito').length==0,'bisa dipasang '+JSON.stringify(i.installabilityErrors))}catch(e){console.log('lewat',e.message)}
await p.click('#tambah');await p.click('#menu >> text=Isi manual');await p.fill('#lembar input[type=text] >> nth=0','Galon');await p.locator('.jml').fill('20000');await p.click('.kaki button');await p.waitForTimeout(300);
await keTab(p,'Setelan');ok((await p.locator('#versi').textContent()).includes('Versi '+VERSI),'nomor versi '+await p.locator('#versi').textContent());await p.click('text=Cek versi baru');await p.waitForSelector('text=Belum ada yang lebih baru dari versi '+VERSI);ok(true,'cek versi: udah terbaru');await c.setOffline(true);s.closeAllConnections();const srv=akar;akar='/tidak-ada/';await p.reload();await p.waitForSelector('text=Pilih screenshot');ok(await p.locator('.trx').count()==1,'kebuka tanpa internet, catatan masih ada');
await p.setInputFiles('#berkas','test/samples/04-ewallet.png');await p.waitForSelector('h1:text-is("Cek dulu")',{timeout:60000});ok(await p.locator('.kartu').count()==8,'baca screenshot tanpa internet');p.on('dialog',d=>d.accept());await p.goBack();await p.waitForSelector('#lembar',{state:'hidden'});
akar=srv;await c.setOffline(false);
// versi baru, tapi hosting masih ngasih halaman lama
const RL=/name="rilis" content="([0-9a-f]{12})"/.exec(fs.readFileSync('dist/pwa/index.html','utf8'))[1],BR='abcdefabcdef';
fs.cpSync('dist/pwa',TMP+'pwa2',{recursive:true});fs.writeFileSync(TMP+'pwa2/sw.js',fs.readFileSync('dist/pwa/sw.js','utf8').replace(RL,BR));akar=TMP+'pwa2/';
await p.reload();await p.waitForTimeout(1500);await keTab(p,'Setelan');await p.click('text=Cek versi baru');await p.waitForSelector('text=belum selesai disebar');ok((await p.locator('#versi').textContent()).includes(VERSI),'hosting telat: tetep versi lama, gak nyangkut');
fs.writeFileSync(TMP+'pwa2/index.html',fs.readFileSync('dist/pwa/index.html','utf8').replace(RL,BR).replace("VERSI = '"+VERSI,"VERSI = '7.77").replace(/script-src [^;]+;/,"script-src 'unsafe-inline' 'wasm-unsafe-eval';"));
await p.reload();await p.waitForSelector('text=Udah update ke versi 7.77',{timeout:15000});ok(await p.locator('.trx').count()==1,'dibuka: ganti sendiri ke versi baru, catatan tetep ada');
// lagi ngisi: jangan dimuat ulang
const isi2=f=>fs.readFileSync(TMP+'pwa2/'+f,'utf8').replaceAll(BR,'123456123456').replace("VERSI = '7.77","VERSI = '8.88");await p.click('#tambah');await p.click('#menu >> text=Isi manual');await p.fill('#lembar input[type=text] >> nth=0','Jangan ilang');
for(const f of ['index.html','sw.js'])fs.writeFileSync(TMP+'pwa2/'+f,isi2(f));await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()));await p.waitForSelector('#roti:has-text("Versi baru udah siap")');ok(await p.inputValue('#lembar input[type=text] >> nth=0')=='Jangan ilang','lagi ngisi gak keganggu');
{const m=JSON.parse((await import('fs')).readFileSync('dist/pwa/manifest.webmanifest','utf8'));ok(!m.theme_color&&m.background_color==='#0c1113','manifest: layar pembuka gelap, tanpa theme_color biar bar navigasi Android ikut tema HP')}
console.log(g?g+' GAGAL':'semua lolos');await b.close();s.close();
