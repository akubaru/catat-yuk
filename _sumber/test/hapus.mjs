// Hapus catatan: Ringkasan langsung ikut walau catatannya udah kekirim ke sheet, dan bisa digeser dari tab Catat.
import { HAL, S, CHROME } from './alat.mjs';
import { chromium, devices } from 'playwright';import {createRequire} from 'module';const G=createRequire(import.meta.url)('./palsu/google.cjs');
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const PORT=8471,U=`https://script.google.com/macros/s/AKfycb${'x'.repeat(40)}/exec`;
const jan=G.berkas('jan','Keuangan Januari 2027 (25 Des - 24 Jan)','25 Des - 24 Jan 2027',[['Belanja contoh','2026-12-25','Dapur & makan',30000]]),d=G.dunia([jan]),srv=await G.server(d,PORT);
const env={...process.env};for(const k of Object.keys(env))if(/proxy/i.test(k))delete env[k];
const br=await chromium.launch({env,executablePath:CHROME,args:['--no-sandbox','--ignore-certificate-errors','--no-proxy-server',`--host-resolver-rules=MAP script.google.com 127.0.0.1:${PORT},MAP script.googleusercontent.com 127.0.0.1:${PORT},MAP * ~NOTFOUND`]});
const c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',ignoreHTTPSErrors:true});await c.clock.install({time:new Date('2026-12-26T09:00:00+07:00')});
const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>ok(false,'error '+e.message));p.on('dialog',x=>x.accept());
const tun=()=>p.waitForSelector('#lembar',{state:'hidden'}),jeda=n=>p.waitForTimeout(n),tab=async t=>{await p.click('nav >> text='+t);await jeda(300)},tot=()=>p.locator('.tab.aktif .gede').textContent();
const catat=async t=>{await p.click('text=Ketik cepat');await p.fill('#lembar textarea',t);await p.click('text=Lanjut cek');await p.click('.kaki button');await tun();await jeda(300)};
const hapus=async n=>{await p.locator('.trx',{hasText:n}).first().click();await p.click('text=Hapus catatan ini');await tun();await jeda(300)};
const cd=await c.newCDPSession(p),sentuh=(ty,a)=>cd.send('Input.dispatchTouchEvent',{type:ty,touchPoints:a.map(([x,y])=>({x,y}))});
const geser=async(n,dx,dy=0,pelan=30,lepas=true)=>{const l=p.locator('.trx',{hasText:n}).first();await l.scrollIntoViewIfNeeded();const b=await l.boundingBox(),x=b.x+b.width*.75,y=b.y+b.height/2;await sentuh('touchStart',[[x,y]]);for(let i=1;i<=10;i++){await sentuh('touchMove',[[x+dx*i/10,y+dy*i/10]]);await jeda(pelan)}if(lepas){await jeda(pelan*4);await sentuh('touchEnd',[]);await jeda(700)}};
await p.goto(HAL);
// belum nyambung sheet
await catat('bakso 20rb, parkir 5rb');await tab('Ringkasan');ok(await tot()=='Rp25.000','awal '+await tot());await tab('Catat');await hapus('Parkir');await tab('Ringkasan');ok(await tot()=='Rp20.000','tanpa sheet: Ringkasan ikut turun '+await tot());
await p.locator('.tab.aktif select.kotak').selectOption('25');await tab('Setelan');await p.locator('.tab.aktif button:has-text("Sambungin")').click();await p.fill('#lembar input[type=url]',U);await p.click('.kaki button');await p.waitForSelector('text=Udah nyambung');await p.goBack();await tun();
await p.locator('text=Kirim otomatis').click();await jeda(800);await tab('Catat');await catat('kopi 40rb, sate 60rb, bensin 70rb');await jeda(900);ok(jan.s.getLastRow()==39,'kekirim ke sheet');
const muat=async()=>{await p.clock.fastForward(7e5);await p.reload();await p.waitForSelector('text=Pilih screenshot');await jeda(1200)};await muat();
await tab('Ringkasan');ok(await tot()=='Rp220.000','sheet dan HP '+await tot());
await tab('Catat');await hapus('Sate');await tab('Ringkasan');ok(await tot()=='Rp160.000','udah kekirim terus dihapus: Ringkasan langsung turun '+await tot());
if(process.argv[2]=='awal'){await br.close();srv.s.close();process.exit(0)}
const info=p.locator('#hapusan');ok((await info.textContent()).includes('Sate')&&(await info.textContent()).includes('Rp60.000'),'dikasih tau baris mana yang masih ada di sheet');await p.screenshot({path:S+'x1.png'});
await muat();await tab('Ringkasan');ok(await tot()=='Rp160.000'&&await info.count()==1,'sheet dibaca ulang, barisnya masih ada: tetep gak dihitung '+await tot());
// urungkan dari hapusan
await tab('Catat');await hapus('Bensin');await p.locator('#roti >> text=Urungkan').click();await jeda(300);await tab('Ringkasan');ok(await tot()=='Rp160.000','diurungkan: angkanya balik '+await tot());
// barisnya dihapus di sheet
const cari=n=>jan.s.g.findIndex(r=>r[0]==n);jan.s.g.splice(cari('Sate'),1);await muat();await tab('Ringkasan');ok(await tot()=='Rp160.000'&&await info.count()==0,'baris di sheet dihapus: gak kepotong dua kali '+await tot());
await tab('Catat');await hapus('Bensin');jan.s.g.splice(cari('Bensin'),1);await tab('Ringkasan');await p.click('text=Udah kuhapus');await jeda(1000);ok(await tot()=='Rp90.000'&&await info.count()==0,'tombol Udah kuhapus '+await tot());
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('catatan-pengeluaran-v1')).hapusan.length)==0,'daftarnya bersih');
// geser
await tab('Catat');const n=()=>p.locator('.trx').count(),n0=await n();
await geser('Kopi',-60);ok(await n()==n0&&await p.locator('#lembar').isHidden()&&await p.locator('.alas').count()==0,'geser dikit: balik lagi, gak kehapus dan gak kebuka');
await geser('Kopi',200);ok(await n()==n0&&await p.locator('#lembar').isHidden(),'geser ke kanan gak ngapa-ngapain');
await geser('Kopi',-30,-200);ok(await n()==n0&&await p.locator('#lembar').isHidden(),'gulir ke atas gak ngehapus');
await geser('Kopi',-180,0,30,false);await p.screenshot({path:S+'x2.png'});await jeda(150);await sentuh('touchEnd',[]);await jeda(700);
ok(await n()==n0-1&&await p.locator('.trx',{hasText:'Kopi'}).count()==0,'geser jauh ke kiri: kehapus');await tab('Ringkasan');ok(await tot()=='Rp50.000','Ringkasan ikut '+await tot());
await p.locator('#roti >> text=Urungkan').click();await jeda(300);ok(await tot()=='Rp90.000','diurungkan '+await tot());await tab('Catat');ok(await n()==n0,'catatannya balik');
await p.locator('.trx',{hasText:'Kopi'}).tap();await p.waitForSelector('text=Ubah catatan');ok(true,'ketuk biasa tetep buka');await p.click('[aria-label=Tutup]');await tun();
await geser('Bakso',-120,0,4);ok(true,'geser cepat gak error');
await br.close();srv.s.close();console.log(g?g+' GAGAL':'semua lolos');process.exit(0)
