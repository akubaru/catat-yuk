// Atur pos (ganti nama, urutan, sembunyiin, jenis) dan pilihan bank. Data lama harus tetep persis.
import { HAL, S, TMP, CHROME, setel } from './alat.mjs';
import { chromium, devices } from 'playwright';import fs from 'fs';import {createRequire} from 'module';const G=createRequire(import.meta.url)('./palsu/google.cjs');
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const PORT=8467,U=`https://script.google.com/macros/s/AKfycb${'y'.repeat(40)}/exec`,K='catatan-pengeluaran-v1';
const jan=G.berkas('jan','Keuangan Januari 2027 (25 Des - 24 Jan)','25 Des - 24 Jan 2027',[['Istri contoh','2026-12-25','Uang istri',150000]]),dunia=G.dunia([jan]),srv=await G.server(dunia,PORT);
const env={...process.env};for(const k of Object.keys(env))if(/proxy/i.test(k))delete env[k];
const br=await chromium.launch({env,executablePath:CHROME,args:['--no-sandbox','--ignore-certificate-errors','--no-proxy-server',`--host-resolver-rules=MAP script.google.com 127.0.0.1:${PORT},MAP script.googleusercontent.com 127.0.0.1:${PORT},MAP * ~NOTFOUND,EXCLUDE 127.0.0.1`]});
const baru=async v=>{const c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',ignoreHTTPSErrors:true,acceptDownloads:true});await c.clock.install({time:new Date('2026-12-26T09:00:00+07:00')});const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>ok(false,'error '+e.message));p.on('dialog',x=>x.accept());await p.goto(HAL);if(v){await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[K,v]);await p.reload()}return p};
let p;const tab=async t=>{await p.click('nav >> text='+t);await p.waitForTimeout(400)},tutup=async()=>{await p.click('#lembar [aria-label=Tutup]');await p.waitForSelector('#lembar',{state:'hidden'})},isi=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K);
const ketik=async t=>{await p.click('#tambah');await p.click('#menu >> text=Ketik cepat');await p.fill('#lembar textarea',t);await p.click('text=Lanjut cek');await p.waitForTimeout(400)},catat=async t=>{await ketik(t);await p.click('.kaki button');await p.waitForSelector('#lembar',{state:'hidden'})};
const pos=n=>p.locator('#lembar [data-pos="'+n+'"]'),atur=async()=>{await tab('Setelan');await p.click('[data-setel=pos]');await p.waitForSelector('#lembar [data-pos]')},pencet=n=>pos(n).locator('.nama-pos').click(),nama=async(n,v)=>{await pencet(n);const i=pos(n).locator('input[type=text]');await i.fill(v);await i.blur();await p.waitForTimeout(150)};
const pilihan=async()=>{await tab('Catat');await p.click('#tambah');await p.click('#menu >> text=Isi manual');const a=await p.locator('.l-pos option').allTextContents();await tutup();return a};
// HP baru
p=await baru();let a=await pilihan();ok(a.includes('Keluarga')&&a.includes('Langganan')&&!a.includes('Uang istri'),'HP baru: nama posnya umum');
const T=(b,n)=>['Transfer Berhasil','24 Des 2026 10:00','Nama Penerima',n||'RINA CONTOH','Bank Tujuan',b,'Nominal','Rp 150.000'].join('\n'),by=()=>p.locator('.kartu',{hasText:'Biaya admin transfer'});
await ketik(T('BANK BRI'));ok(await by().count()==0&&await p.locator('text=Tambah biaya admin Rp2.500').count()==1&&await p.locator('text=Pilih bankmu di Setelan').count()==1,'bank belum dipilih: gak nebak, tombolnya ada');await tutup();
await tab('Setelan');await setel(p,'bank');await p.locator('#bank').scrollIntoViewIfNeeded();await setel(p,'bank');await p.selectOption('#bank select','BRI');await setel(p,'bank');await p.fill('#bank input','6500');await setel(p,'bank');await p.locator('#bank input').blur();await p.screenshot({path:S+'atur-bank.png'});await p.reload();
await ketik(T('BANK BRI'));ok(await by().count()==0&&await p.locator('text=Tambah biaya admin').count()==0,'bankku BRI, ke BRI: gak ada biaya');await tutup();
await ketik(T('BCA'));ok(await by().count()==1&&await by().locator('.jml').inputValue()=='6.500'&&(await by().textContent()).includes('ke BCA'),'bankku BRI, ke BCA: biaya 6.500 otomatis');await tutup();
await tab('Setelan');await setel(p,'bank');await p.fill('#bank input','');await setel(p,'bank');await p.locator('#bank input').blur();await tab('Catat');await ketik(T('BCA'));ok(await by().count()==0&&await p.locator('text=Tambah biaya admin').count()==0,'biaya dikosongin: gratis');await tutup();
// cadangan lama masuk ke HP kosong: namanya ikut yang lama
const lama=JSON.parse(JSON.parse(fs.readFileSync('test/data-lama.json')).v3);fs.writeFileSync(TMP+'l.json',JSON.stringify({aplikasi:'catatan-pengeluaran',...lama}));
await p.setInputFiles('#pulih',TMP+'l.json');await p.waitForSelector('text=balik dari cadangan');a=await pilihan();ok(a.includes('Uang istri')&&!a.includes('Keluarga')&&(await isi()).bank=='BCA'&&(await isi()).admin==2500,'cadangan lama: nama pos dan bank kayak dulu');await p.context().close();
// data lama
p=await baru({...lama,anggaran:{'Dapur & makan':500000,Laundry:100000},tambahan:['Kucing']});a=await pilihan();ok(a.includes('Uang istri')&&a.includes('YouTube Premium')&&a.includes('Kucing'),'data lama: pos gak berubah');
await catat('Kiriman 20rb');await atur();await p.screenshot({path:S+'atur1.png'});ok(await p.locator('#lembar [data-pos]').count()==20,'20 pos');
await nama('Dapur & makan','Makan');ok(await pos('Dapur & makan').locator('b').textContent()=='Makan','ganti nama');await p.screenshot({path:S+'atur2.png'});
await pos('Dapur & makan').locator('input[type=text]').fill('laundry');await pos('Dapur & makan').locator('input[type=text]').blur();ok(await p.locator('#roti').textContent()=='Nama itu udah dipakai pos Laundry.'&&(await isi()).nama['Dapur & makan']=='Makan','nama kembar ditolak');
await pencet('Kucing');await pos('Kucing').locator('text=Tagihan tetap').click();ok((await pos('Kucing').locator('.nama-pos .kecil').textContent())=='Tetap','jadi tagihan tetap');
await pencet('Laundry');await pos('Laundry').locator('text=Tampilin di pilihan').click();ok(await p.locator('#lembar .hari',{hasText:'Disembunyiin'}).locator('[data-pos=Laundry]').count()==1,'disembunyiin');
await pos('Kucing').locator('[aria-label="Naikin Kucing"]').click();ok(await p.evaluate(()=>document.activeElement.getAttribute('aria-label'))=='Naikin Kucing','fokus tetep di tombolnya');for(let i=0;i<20&&await pos('Kucing').locator('[aria-label="Naikin Kucing"]').isEnabled();i++)await pos('Kucing').locator('[aria-label="Naikin Kucing"]').click();
await p.setViewportSize({width:320,height:640});ok(await p.evaluate(()=>{const l=document.getElementById('lembar');return l.scrollWidth<=l.clientWidth}),'gak melebar di 320');await p.screenshot({path:S+'atur3.png'});await p.setViewportSize(devices['Pixel 7'].viewport);
await p.fill('[aria-label="Nama pos baru"]','sewa');await p.locator('#lembar button:has-text("Tambah pos")').click();ok((await isi()).tambahan.length==1,'pos kembar gak ketambah');await p.fill('[aria-label="Nama pos baru"]','Olahraga');await p.locator('#lembar button:has-text("Tambah pos")').click();ok(await pos('Olahraga').count()==1,'pos baru');
// ganti nama terus langsung ditutup
await pencet('Air');await pos('Air').locator('input[type=text]').fill('PDAM');await p.goBack();await p.waitForSelector('#lembar',{state:'hidden'});ok((await isi()).nama.Air=='PDAM','ditutup langsung: nama tetep kesimpen');
await p.reload();a=await pilihan();ok(a[1]=='Kucing'&&a.includes('Makan')&&a.includes('PDAM')&&!a.includes('Laundry')&&!a.includes('Dapur & makan'),'pilihan ikut urutan dan nama baru: '+a.slice(0,5));
const d=await isi();ok(d.trx.filter(t=>t.pos=='Dapur & makan').length==lama.trx.filter(t=>t.pos=='Dapur & makan').length&&!d.trx.some(t=>t.pos=='Makan'),'catatan lama gak diubah');
await catat('bakso 30rb');ok((await p.locator('.trx',{hasText:'Bakso'}).first().textContent()).includes('Makan')&&(await isi()).trx.at(-1).pos=='Dapur & makan','tebakan jalan, tampilnya nama baru');
await ketik('laundry 45rb');ok(await p.locator('.kartu select').inputValue()=='','pos yang disembunyiin gak ditebak');await tutup();
await tab('Ringkasan');const rk=await p.locator('.tab.aktif').textContent();ok(rk.includes('Makan')&&rk.includes('anggaran Rp500.000')&&!rk.includes('Laundry'),'Ringkasan pakai nama baru, anggaran yang disembunyiin gak dihitung');await p.screenshot({path:S+'atur4.png',fullPage:true});
// nyambung ke sheet yang masih pakai nama lama
await tab('Setelan');await setel(p,'sheet');await p.click('button:has-text("Sambungin")');await p.fill('#lembar input[type=url]',U);await p.fill('[aria-label="Kode sambung"]',dunia.kode());await p.click('.kaki button');await p.waitForSelector('text=Udah nyambung');await p.goBack();await p.waitForSelector('#lembar',{state:'hidden'});await tab('Setelan');await setel(p,'sheet');await p.click('text=Kirim otomatis');await p.waitForTimeout(1200);
const brs=()=>jan.s.g.slice(34).filter(r=>r[0]).map(r=>r[0]+':'+r[2]+':'+r[3]);await tab('Catat');await catat('soto 21rb');await p.waitForTimeout(1200);ok(brs().includes('Soto:Dapur & makan:21000'),'ke sheet tetep nama yang ada di sheet: '+brs());
await tab('Ringkasan');ok(await p.locator('.tab.aktif .pos b',{hasText:/^Makan$/}).count()==1&&await p.locator('.tab.aktif .pos b',{hasText:'Dapur & makan'}).count()==0,'angka sheet masuk ke pos yang diganti nama');
// di sheet ikut diganti namanya
for(const r of jan.s.g)for(let i=0;i<r.length;i++)if(r[i]==='Dapur & makan')r[i]='Makan';await tab('Catat');await p.click('text=Lihat sheet');await p.waitForSelector('text=Transaksi terakhir');await tutup();
await catat('sate 22rb');await p.waitForTimeout(1200);ok(brs().includes('Sate:Makan:22000'),'sheet udah ganti nama: kirimannya ikut: '+brs().at(-1));
await tab('Ringkasan');ok(await p.locator('.tab.aktif .pos b',{hasText:/^Makan$/}).count()==1,'tetep satu baris');
// Hapus semua: pengaturan pos tetep
await tab('Setelan');await setel(p,'hapus');await p.click('text=Hapus semua catatan');const z=await isi();ok(!z.trx.length&&z.nama.Air=='PDAM'&&z.tambahan.includes('Olahraga')&&z.sembunyi.includes('Laundry'),'hapus semua gak ngapus pengaturan pos');
await p.context().close();
// HP baru langsung nyambung ke sheet: nama di sheet yang menang
for(const r of jan.s.g)for(let i=0;i<r.length;i++)if(r[i]==='Makan')r[i]='Dapur & makan';
p=await baru();await tab('Setelan');await setel(p,'sheet');await p.click('button:has-text("Sambungin")');await p.fill('#lembar input[type=url]',U);await p.fill('[aria-label="Kode sambung"]',dunia.kode());await p.click('.kaki button');await p.waitForSelector('text=Udah nyambung');await p.goBack();await p.waitForSelector('#lembar',{state:'hidden'});a=await pilihan();ok(a.includes('Uang istri')&&!a.includes('Keluarga'),'HP baru nyambung ke sheet: ikut nama di sheet');
await br.close();srv.s.close();console.log(g?g+' GAGAL':'semua lolos');
