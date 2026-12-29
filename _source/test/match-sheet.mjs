// Samain dengan sheet: tiap beda ditanya, dikonfirmasi, baru diterapin. Semua datanya karangan.
import { HAL, S, CHROME, setel, keTab } from './helpers.mjs';
import { chromium, devices } from 'playwright';import {createRequire} from 'module';const G=createRequire(import.meta.url)('./fake/google.cjs');
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const PORT=8493,U=`https://script.google.com/macros/s/AKfycb${'x'.repeat(40)}/exec`;
const jan=G.berkas('jan','Keuangan Januari 2027 (25 Des - 24 Jan)','Jan',[['Kiriman rumah','2026-12-25','Dapur & makan',30000,'ketikan sendiri']]),lama=G.dunia([jan],'Code-4.gs'),baru=G.dunia([jan]),dunia={kini:lama};
const srv=await G.server({post:b=>dunia.kini.post(b),box:lama.box},PORT);
const env={...process.env};for(const k of Object.keys(env))if(/proxy/i.test(k))delete env[k];
const br=await chromium.launch({env,executablePath:CHROME,args:['--no-sandbox','--ignore-certificate-errors','--no-proxy-server',`--host-resolver-rules=MAP script.google.com 127.0.0.1:${PORT},MAP script.googleusercontent.com 127.0.0.1:${PORT},MAP * ~NOTFOUND,EXCLUDE 127.0.0.1`]});
const c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',ignoreHTTPSErrors:true});await c.clock.install({time:new Date('2026-12-26T09:00:00+07:00')});
const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>ok(false,'error '+e.message));p.on('dialog',x=>x.accept());
const jeda=n=>p.waitForTimeout(n),tun=()=>p.waitForSelector('#lembar',{state:'hidden'}),tab=async t=>{await keTab(p,t);await jeda(300)};
const catat=async t=>{await p.fill('#cepat',t);await p.click('#kirim');await p.click('.kaki button');await tun();await jeda(1000)};
const hapus=async n=>{await p.locator('.trx',{hasText:n}).first().click();await p.click('text=Hapus catatan ini');await tun();await jeda(300)};
const brs=()=>jan.s.g.slice(34).filter(r=>r[0]!=='').map(r=>r[0]+' '+r[3]).join(', '),simp=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('catatan-pengeluaran-v1'))),roti=()=>p.locator('#roti').textContent();
const lewat=async()=>{await p.clock.fastForward(9000);await jeda(1300)},muat=async()=>{await p.clock.fastForward(7e5);await p.reload();await p.waitForSelector('.mulai');await jeda(1500)};
const cari=n=>jan.s.g.findIndex(r=>r[0]==n),buang=n=>jan.s.g.splice(cari(n),1),tulis=(...a)=>{const i=jan.s.g.findIndex((r,i)=>i>=34&&r[0]==='');jan.s.g[i].splice(0,5,a[0],{hari:G.serial(a[1])},a[2],a[3],a[4]||'')};
const nama=async()=>(await simp()).trx.map(t=>t.nama).sort().join(),kartu=n=>p.locator('.beda-k',{hasText:n}),pilih=(n,t)=>kartu(n).first().locator('button',{hasText:t}).click();
const buka=async()=>{await tab('Ringkasan');await p.click('#beda button');await p.waitForSelector('.beda-k');await jeda(300)},terap=async()=>{await p.click('.kaki button');await p.click('text=Ya, terapkan');await tun();await jeda(600)};
// skrip 4: fiturnya belum ada, ditawarin perbarui, yang lain tetep jalan
await p.goto(HAL);await tab('Ringkasan');await p.locator('.tab.aktif select.kotak').selectOption('25');await tab('Setelan');await setel(p,'sheet');await p.locator('.tab.aktif button:has-text("Sambungin")').click();await p.fill('#lembar input[type=url]',U);await p.fill('[aria-label="Kode sambung"]',lama.kode());await p.click('.kaki button');await p.waitForSelector('text=Udah nyambung');await p.goBack();await tun();
await setel(p,'sheet');await p.locator('text=Kirim otomatis').click();await jeda(500);await setel(p,'sheet');ok(await p.locator('#skrip-baris').count()==1&&await p.locator('.tab.aktif button',{hasText:'Samain'}).count()==0,'skrip 4: ditawarin perbarui, tombolnya belum ada');
await tab('Catat');await catat('kopi 40rb, sate 60rb, bensin 70rb, teh 10rb');await muat();await tab('Ringkasan');ok(await p.locator('#beda').count()==0,'skrip 4: gak ada kabar beda');
// alamat dan sambungan yang sama, cuma isi skripnya ganti
Object.assign(baru.prop,lama.prop);dunia.kini=baru;await muat();await tab('Ringkasan');ok((await p.locator('#beda').textContent()).includes('1 hal beda'),'skrip 5: ketikan sendiri di sheet ketauan');
tulis('Kopi','2026-12-26','Dapur & makan',40000);buang('Teh');await muat();await tab('Ringkasan');ok((await p.locator('#beda').textContent()).includes('3 hal beda'),'tiga beda');const s0=JSON.stringify((await simp()).trx),b0=brs();await p.screenshot({path:S+'ms1.png'});
await buka();ok(await p.locator('[data-beda=sheet] .beda-k').count()==1&&await p.locator('[data-beda=hilang] .beda-k').count()==1&&await p.locator('[data-beda=dobel] .beda-k').count()==1,'dikelompokin menurut jenisnya');ok(await p.locator('.kaki button').isDisabled(),'belum milih: belum bisa lanjut');
await pilih('Kiriman rumah','Masukin ke HP');await pilih('Teh','Hapus dari HP');await pilih('Kopi','Memang dua');await p.screenshot({path:S+'ms2.png'});await p.click('.kaki button');const y=await p.locator('.yakin').textContent();await jeda(400);await p.screenshot({path:S+'ms3.png'});
ok(y.includes('2 catatan masuk ke HP')&&y.includes('1 catatan dihapus dari HP')&&y.includes('Teh'),'konfirmasi nyebut semuanya: '+y);ok(JSON.stringify((await simp()).trx)===s0&&brs()===b0,'sebelum disetujui gak ada yang berubah');
await p.click('text=Balik ke daftar');ok(await p.locator('.beda-k [aria-pressed=true]').count()==3,'balik ke daftar: pilihannya masih ada');const k0=srv.cat.filter(x=>/"aksi":"(kirim|hapus|ubah)"/.test(x.b)).length;await terap();
ok(await nama()=='Bensin,Kiriman rumah,Kopi,Kopi,Sate','diterapin: '+await nama());{const t=(await simp()).trx.find(x=>x.nama=='Kiriman rumah');ok(t.kirim&&t.cat=='ketikan sendiri'&&t.tgl=='2026-12-25'&&t.pos=='Dapur & makan','isi barisnya lengkap dan ditandai udah di sheet')}
await p.screenshot({path:S+'ms4.png'});await p.locator('#roti >> text=Urungkan').click();await jeda(300);ok((await nama()).includes('Teh'),'yang dihapus dari HP bisa diurungkan');await lewat();
ok(srv.cat.filter(x=>/"aksi":"(kirim|hapus|ubah)"/.test(x.b)).length===k0&&brs()===b0,'sheet gak ditulis sama sekali: '+brs());
{await tab('Ringkasan');const t=+(await p.locator('.tab.aktif .gede').textContent()).replace(/\D/g,'');ok(t==240000,'totalnya sama kayak sheet '+t)}
// kirim lagi: masuk sekali
await buka();await pilih('Teh','Kirim lagi');await terap();await jeda(1500);ok(brs().split('Teh 10000').length==2,'dikirim lagi, cuma sekali: '+brs());await muat();await tab('Ringkasan');ok(await p.locator('#beda').count()==0,'udah sama: kabarnya hilang');
// biarin diinget, tapi cuma buat satu baris itu
tulis('Parkir','2026-12-26','Transportasi',5000);await muat();await buka();await pilih('Parkir','Biarin');await terap();await muat();await tab('Ringkasan');ok(await p.locator('#beda').count()==0,'dibiarin: gak ditanya lagi');tulis('Parkir','2026-12-26','Transportasi',5000);await muat();await tab('Ringkasan');ok((await p.locator('#beda').textContent()).includes('1 hal'),'baris kedua yang sama tetep ditanya');buang('Parkir');buang('Parkir');await muat();
// keburu berubah di antara ditanya dan disetujui
tulis('Galon','2026-12-26','Air',20000);await muat();await buka();await pilih('Galon','Masukin ke HP');buang('Galon');await terap();ok(!(await nama()).includes('Galon')&&(await roti()).includes('1 dilewat'),'keburu dihapus di sheet: dilewat, '+await roti());await muat();
// tanggal rusak dikasih tau, dan nama jahil gak jadi HTML
tulis('<img src=x onerror=alert(1)>','2026-12-26','Air',3000);await muat();await buka();ok(await p.locator('#lembar img').count()==0&&await kartu('<img').count()==1,'nama aneh jadi tulisan biasa');await pilih('<img','Biarin');await terap();
// kartu urungkan
await tab('Catat');await hapus('Bensin');let r=await roti();ok(r.includes('Bensin dihapus')&&r.includes('Rp70.000')&&r.includes('Di sheet ikut dihapus')&&await p.locator('#roti .mundur b').textContent()=='8','kartunya nyebut nama, jumlah, dan hitung mundur: '+r);await jeda(400);await p.screenshot({path:S+'ms5.png'});await p.clock.fastForward(1000);ok(+await p.locator('#roti .mundur b').textContent()<8,'angkanya turun');
await p.locator('#roti >> text=Urungkan').click();await jeda(300);r=await roti();ok(r.includes('Bensin balik lagi')&&r.includes('Di sheet gak ada yang berubah'),'diurungkan: '+r);await lewat();ok(brs().includes('Bensin'),'sheet utuh');
await hapus('Bensin');await p.clock.fastForward(9000);await p.waitForSelector('#roti:has-text("Udah dihapus di HP dan sheet")');ok(!brs().includes('Bensin'),'dikabarin sesudah beneran kehapus');await jeda(1200);
jan.s.g[cari('Sate')][0]='Sate ayam';await hapus('Sate');await p.clock.fastForward(9000);await p.waitForSelector('#roti:has-text("Di sheet belum kehapus")');await jeda(400);await p.screenshot({path:S+'ms6.png'});await p.click('#roti >> text=Cek');await p.waitForSelector('.kaki button');ok(brs().includes('Sate ayam'),'udah diganti di sheet: gak dihapus, dan Cek kebuka');await jeda(400);await p.screenshot({path:S+'ms7.png'});await p.goBack();await tun();buang('Sate ayam');await muat();
// tanpa otomatis: cuma yang dipilih yang dihapus
await tab('Setelan');await setel(p,'sheet');await p.locator('text=Kirim otomatis').click();await tab('Catat');await hapus('Teh');await hapus('Kopi');await muat();await tab('Setelan');await setel(p,'sheet');await p.locator('.tab.aktif button',{hasText:'Samain dengan sheet'}).click();await p.waitForSelector('[data-beda=hapus]');const jk=await p.locator('[data-beda=hapus] .beda-k').count();ok(jk==2,'dua yang nunggu dihapus '+jk);
await pilih('Teh','Hapus di sheet');await terap();await jeda(1500);ok(!brs().includes('Teh')&&brs().split('Kopi 40000').length==3,'cuma yang dipilih yang kehapus: '+brs());
await tab('Setelan');await setel(p,'sheet');await p.locator('.tab.aktif button',{hasText:'Samain dengan sheet'}).click();await p.waitForSelector('[data-beda=hapus]');await pilih('Kopi','Balikin ke HP');await terap();const q=await simp();ok(q.hapusan.length==0&&q.trx.filter(t=>t.nama=='Kopi').length==2&&new Set(q.trx.map(t=>t.id)).size==q.trx.length,'dibalikin ke HP, id-nya gak kembar');
await br.close();srv.s.close();console.log(g?g+' GAGAL':'semua lolos');process.exit(0)
