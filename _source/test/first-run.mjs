import { HAL, S, TMP, CHROME, setel, keTab, bukaK, lipatan } from './helpers.mjs';
import { chromium, devices } from 'playwright'; import fs from 'fs';
const F=HAL;let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
async function hal(o={},init,url=F){const c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',acceptDownloads:true,...o});if(init)await c.addInitScript(init);const p=await c.newPage();p.on('pageerror',e=>ok(false,'error '+e.message));p.on('console',m=>{if(m.type()=='error'&&!m.text().includes('blob:null/salah'))ok(false,'konsol '+m.text())});p.on('dialog',d=>d.accept());await p.goto(url);await p.waitForSelector('.mulai');return p}
const cek='h1:text-is("Cek dulu")';
await Promise.all([(async()=>{ // penampil gambar
 const p=await hal();await p.screenshot({path:S+'n1.png'});
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.locator('.pilih-g').first().tap()]);ok(fc.isMultiple(),'tombol pilih screenshot buka pemilih');await fc.setFiles(['test/samples/01-mbca.png','test/samples/06-qrisB.png']);
 await p.waitForTimeout(400);await p.screenshot({path:S+'n2.png'});await p.waitForSelector(cek,{timeout:60000});await p.waitForTimeout(700);await p.screenshot({path:S+'n3.png'});
 await lipatan(p);await bukaK(p,p.locator('.kartu[data-no="3"]'));await p.locator('.kartu[data-no="3"] .potong').tap();await p.waitForSelector('#lihat .lihat-b img');await p.waitForTimeout(900);await p.screenshot({path:S+'n4.png'});
 const w=()=>p.locator('.lihat-b').evaluate(e=>Math.round(e.offsetWidth));const w0=await w();
 const s=await p.locator('.sorot').boundingBox(),v=p.viewportSize();ok(s.y>=0&&s.y+s.height<=v.height,'bagian yang ditekan kelihatan dan disorot');
 await p.touchscreen.tap(200,300);await p.waitForTimeout(600);ok(await w()==w0,'sekali ketuk gak ngapa-ngapain');
 await p.touchscreen.tap(200,300);await p.touchscreen.tap(200,300);await p.waitForTimeout(700);ok(await w()>w0*2,'ketuk dua kali ngegedein '+w0+' ke '+await w());await p.screenshot({path:S+'n5.png'});
 const cd=await p.context().newCDPSession(p);const t=(ty,a)=>cd.send('Input.dispatchTouchEvent',{type:ty,touchPoints:a.map(([x,y],i)=>({x,y,id:i}))});
 await p.touchscreen.tap(200,300);await p.touchscreen.tap(200,300);await p.waitForTimeout(600);ok(await w()==w0,'ketuk dua kali lagi balik');
 await t('touchStart',[[180,400],[230,400]]);for(let i=1;i<=8;i++)await t('touchMove',[[180-i*8,400],[230+i*8,400]]);await t('touchEnd',[]);await p.waitForTimeout(200);ok(await w()>w0*2,'cubit ngegedein ke '+await w());ok(await p.evaluate(()=>visualViewport.scale)==1,'halamannya sendiri gak ikut ke-zoom');
 await p.click('[aria-label=Kecilin]');await p.waitForTimeout(400);
 await p.goBack();await p.waitForSelector('#lihat',{state:'hidden'});ok(await p.locator('#lembar').isVisible()&&await p.locator('.kartu').count()==8,'tombol balik HP nutup gambar, hasil baca masih ada');
 await p.locator('.kartu[data-no="3"] .potong').tap();await p.waitForTimeout(500);await p.locator('.alat >> text=Tutup').tap();await p.waitForSelector('#lihat',{state:'hidden'});ok(await p.locator('#lembar').isVisible(),'tombol Tutup juga');
 await p.waitForTimeout(200);await p.click('.kaki button');await p.waitForSelector('#lembar',{state:'hidden'});await p.waitForTimeout(900);ok(await p.locator('.trx').count()==8,'tersimpan 8');await p.screenshot({path:S+'n6.png'});ok(p.url()==F,'gak pindah halaman');
 await keTab(p,'Ringkasan');await p.waitForTimeout(700);await p.screenshot({path:S+'n7.png'});await keTab(p,'Setelan');await p.waitForTimeout(600);
 await setel(p,'warna');await p.click('[aria-label=Ungu]');ok(await p.evaluate(()=>document.documentElement.style.getPropertyValue('--h'))=='300','ganti warna');
 fs.writeFileSync(TMP+'wp.png',await (async()=>{const q=await br.newPage({viewport:{width:200,height:300}});await q.setContent('<body style="margin:0;background:linear-gradient(#e07a20,#f0b060)">');const b=await q.screenshot();await q.close();return b})());
 await p.setInputFiles('#wallpaper',TMP+'wp.png');await p.waitForTimeout(500);const h=+await p.evaluate(()=>document.documentElement.style.getPropertyValue('--h'));ok(h>=40&&h<=80,'warna dari wallpaper oranye: '+h);await p.screenshot({path:S+'n8.png',fullPage:true});await p.reload();ok(await p.evaluate(()=>document.documentElement.style.getPropertyValue('--h'))==String(h),'warna kesimpen');
})(),(async()=>{ // versi lama ke baru
 const c=await br.newContext({...devices['Pixel 7'],acceptDownloads:true});const L=JSON.parse(fs.readFileSync('test/old-data.json'));fs.writeFileSync(TMP+'lama.json',L.cadanganV1);
 const b=await c.newPage();await b.goto(F);await b.evaluate(v=>localStorage.setItem('catatan-pengeluaran-v1',v),L.v1);await b.reload();await b.waitForSelector('.trx');ok(await b.locator('.trx').count()==2,'versi baru langsung lihat catatan versi lama (berkas beda, Chrome sama)');
 const p=await hal();await p.setInputFiles('#pulih',TMP+'lama.json');await p.waitForSelector('text=2 catatan balik');ok(true,'cadangan versi lama kebuka di versi baru');
})(),(async()=>{ // gambar bermasalah
 const p=await hal();fs.writeFileSync(TMP+'rusak.png',Buffer.concat([Buffer.from([137,80,78,71]),Buffer.alloc(500,7)]));fs.writeFileSync(TMP+'foto.heic',Buffer.from('0000001866747970686569630000','hex'));fs.writeFileSync(TMP+'kosong.png','');
 for(const [f,t] of [[TMP+'rusak.png','gak bisa dibuka sebagai gambar'],[TMP+'foto.heic','HEIC'],[TMP+'kosong.png','gak dikasih izin']]){await p.setInputFiles('#berkas',f);await p.waitForSelector(cek);ok(await p.locator('.info',{hasText:t}).count()==1,'pesan buat '+f);if(f.includes('rusak'))await p.screenshot({path:S+'n9.png'});await p.locator('[aria-label=Tutup]').click();await p.waitForSelector('#lembar',{state:'hidden'});await p.waitForTimeout(150)}
 const q=await hal({},()=>{window.WebAssembly=undefined;window.Worker=function(){throw new Error('x')}});await q.setInputFiles('#berkas','test/samples/06-qrisB.png');await q.waitForSelector(cek);ok(await q.locator('text=gagal nyala').count()==1,'mesin mati: ada pesan');await q.locator('.pratinjau').click();await q.waitForSelector('#lihat img');ok(true,'gambarnya tetep bisa dibuka');
 const r=await hal({},()=>{const o=URL.createObjectURL;URL.createObjectURL=b=>/^image/.test(b.type)?'blob:null/salah':o(b)});await r.setInputFiles('#berkas','test/samples/06-qrisB.png').catch(()=>{});await r.waitForSelector(cek,{timeout:30000});ok(await r.locator('.potong img').first().evaluate(i=>i.src.startsWith('data:')&&i.naturalWidth>0),'alamat blob ditolak: pindah ke data');
})().catch(e=>ok(false,e.message.slice(0,200))),(async()=>{ // gerak dikurangi + gelap + webview
 const p=await hal({reducedMotion:'reduce',colorScheme:'dark',viewport:{width:320,height:640}});ok(await p.evaluate(()=>document.getAnimations().filter(a=>a.timeline===document.timeline||a.effect.getKeyframes().some(k=>k.transform)).length)==0,'gerak dikurangi: gak ada animasi');await p.fill('#cepat','kopi 20rb, bakso 30rb');await p.click('#kirim');await p.click('.kaki button');await p.screenshot({path:S+'n10.png'});for(const t of ['Catat','Ringkasan','Setelan']){await keTab(p,t);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'gak melebar 320: '+t)}
 const q=await hal({userAgent:'Mozilla/5.0 (Linux; Android 16; Pixel 7; wv) AppleWebKit/537.36 Chrome/150.0 Mobile'});ok(await q.locator('text=di dalam aplikasi lain').count()==1,'dibuka di dalam aplikasi lain: ada peringatan');
})()]);
await br.close();console.log(g?g+' GAGAL':'semua lolos');
