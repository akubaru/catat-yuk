// Pindah dari alamat skrip lama ke yang baru: yang belum kekirim gak ilang, yang udah gak dobel, dan alamat lama mati.
import { HAL, S, CHROME, setel } from './alat.mjs';import fs from 'fs';
import { chromium, devices } from 'playwright';import {createRequire} from 'module';const G=createRequire(import.meta.url)('./palsu/google.cjs');
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const PORT=8479,al=x=>`https://script.google.com/macros/s/AKfycb${x.repeat(40)}/exec`,LAMA=al('l'),BARU=al('b'),N='catatan-pengeluaran-v1';
// Satu proyek, dua deployment: isi sheet dan propertinya barengan.
const jan=G.berkas('jan','Keuangan Januari 2027 (25 Des - 24 Jan)','Jan',[['Ketikan sendiri','2026-12-25','Dapur & makan',30000]]),prop={};
const lama=G.dunia([jan],'Kode-1.gs',{prop,isi:process.env.SKRIP_LAMA&&fs.readFileSync(process.env.SKRIP_LAMA,'utf8')}),baru=G.dunia([jan],undefined,{prop});
const srv=await G.server({post:(b,u)=>(u.includes('lll')?lama:baru).post(b),box:baru.box},PORT);
const env={...process.env};for(const k of Object.keys(env))if(/proxy/i.test(k))delete env[k];
const br=await chromium.launch({env,executablePath:CHROME,args:['--no-sandbox','--ignore-certificate-errors','--no-proxy-server',`--host-resolver-rules=MAP script.google.com 127.0.0.1:${PORT},MAP script.googleusercontent.com 127.0.0.1:${PORT},MAP * ~NOTFOUND,EXCLUDE 127.0.0.1`]});
const c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',ignoreHTTPSErrors:true});await c.clock.setFixedTime(new Date('2026-12-26T09:00:00+07:00'));
const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>ok(false,'error '+e.message));p.on('dialog',x=>x.accept());
const jeda=n=>p.waitForTimeout(n),tun=()=>p.waitForSelector('#lembar',{state:'hidden'}),tab=async t=>{await p.click('nav >> text='+t);await jeda(300)},isi=(k='')=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),N+k);
const catat=async t=>{await tab('Catat');await p.click('#tambah');await p.click('#menu >> text=Ketik cepat');await p.fill('#lembar textarea',t);await p.click('text=Lanjut cek');await p.click('.kaki button');await tun();await jeda(700)};
const brs=()=>jan.s.g.slice(34).filter(r=>r[0]!=='').map(r=>r[0]+' '+r[3]).join(', '),sisa=async()=>(await isi()).trx.filter(t=>!t.kirim).map(t=>t.nama).sort().join();
const buka=async t=>{await tab('Setelan');await setel(p,'sheet');await p.locator('.tab.aktif button',{hasText:RegExp('^'+t+'$')}).click();await p.waitForSelector('[aria-label="Kode sambung"]');await jeda(300)},kode=k=>p.fill('[aria-label="Kode sambung"]',k),alamat=u=>p.fill('#lembar input[type=url]',u),sambung=()=>p.click('.kaki button'),beres=async()=>{await p.waitForSelector('text=Transaksi terakhir');await p.goBack();await tun();await jeda(900)};
await p.goto(HAL);await buka('Sambungin');await alamat(LAMA);await sambung();await beres();await tab('Setelan');await setel(p,'sheet');await p.locator('text=Kirim otomatis').click();await catat('kopi 40rb');ok(brs().includes('Kopi 40000'),'alamat lama jalan: '+brs());
// Yang ketinggalan: satu udah ketulis tapi jawabannya putus, dua belum kekirim sama sekali
srv.o.rusak=true;await catat('sate 60rb');ok(brs().includes('Sate 60000')&&await sisa()==='Sate','ketulis di sheet, tapi HP belum tau');
const asli=lama.post;lama.post=()=>({ok:false,kode:'sibuk',pesan:'x'});await catat('teh 10rb, bensin 70rb');
ok(await sisa()==='Bensin,Sate,Teh','tiga nunggu: '+await sisa());
await buka('Sambungin ulang');ok(await p.locator('text=jangan bikin proyek baru').count()===1,'petunjuknya buat proyek yang sama');await p.screenshot({path:S+'pindah1.png',fullPage:false});
// Gagal nyambung: sambungan dan catatan yang lama utuh
const s0=JSON.stringify(await isi('-sambungan'));await alamat(BARU);await sambung();await p.waitForSelector('text=Isi dulu kode sambungnya');const k=baru.kode();await kode('SALAH-SALAH');await sambung();await p.waitForSelector('text=Kode sambungnya salah');await jeda(300);await p.screenshot({path:S+'pindah2.png'});ok(JSON.stringify(await isi('-sambungan'))===s0&&await sisa()==='Bensin,Sate,Teh','kode salah: sambungan lama dan antrean utuh');
// Kode bener tapi jawabannya putus, terus dicoba lagi
srv.o.rusak=true;await kode(k);await sambung();await p.waitForSelector('text=Jawabannya bukan dari skrip ini');await sambung();await beres();
ok(brs()==='Ketikan sendiri 30000, Kopi 40000, Sate 60000, Bensin 70000, Teh 10000'||brs()==='Ketikan sendiri 30000, Kopi 40000, Sate 60000, Teh 10000, Bensin 70000','habis pindah, semua ada dan cuma sekali: '+brs());ok(await sisa()===''&&(await isi()).trx.length===4,'gak ada yang nunggu, gak ada yang ilang');
lama.post=asli;const s1=await isi('-sambungan');ok(s1.url===BARU&&s1.otomatis===true&&s1.kunci!==JSON.parse(s0).kunci,'alamat dan kuncinya ganti, kirim otomatisnya tetep');
ok(['pasang','lihat','kirim'].every(aksi=>[JSON.parse(s0).kunci,s1.kunci,'c'.repeat(64)].every(kunci=>lama.post({aksi,kunci,hari:'2026-12-26',baris:[{id:'zz0001aaaa',tgl:'2026-12-26',pos:'Laundry',jumlah:1,ket:'x'}]}).kode==='kunci')),'alamat lama mati total');
const n=srv.cat.length;await catat('roti 15rb');ok(brs().includes('Roti 15000')&&srv.cat.slice(n).every(x=>!x.u.includes('lll')),'catatan baru cuma ke alamat baru');
// HP diputus dari editor, terus disambungin lagi tanpa ganti alamat
baru.box.resetKunci();await catat('jus 7rb');ok(!brs().includes('Jus')&&await sisa()==='Jus','diputus: gak bisa nulis, catatannya aman di HP');
await buka('Sambungin ulang');await kode(baru.kode());await sambung();await beres();ok(brs().split('Jus 7000').length===2&&await sisa()==='','disambungin lagi, alamat dikosongin: kekirim sekali');
// Putusin dari HP, nyatet, terus nyambung lagi
await tab('Setelan');await setel(p,'sheet');await p.locator('.tab.aktif button:has-text("Putusin")').click();await jeda(300);await catat('sabun 12rb');ok(await sisa()==='Sabun','lagi putus: kesimpen di HP');await buka('Sambungin');await alamat(BARU);await kode(baru.kode());await sambung();await beres();await tab('Setelan');await setel(p,'sheet');await p.locator('text=Kirim otomatis').click();await jeda(1000);
const h=brs();ok(['Kopi','Sate','Teh','Bensin','Roti','Jus','Sabun'].every(x=>h.split(x+' ').length===2),'semua tetep sekali: '+h);
// Telanjur bikin proyek baru, jadi skripnya gak punya ingatan: yang kembar ditanyain, bukan didobelin
srv.o.rusak=true;await catat('es teh 3rb');for(const q of Object.keys(prop))delete prop[q];await buka('Sambungin ulang');await alamat(BARU);await kode(baru.kode());await sambung();await beres();ok(brs().split('Es teh 3000').length===2&&await sisa()==='Es teh','proyek baru: yang udah ketulis nunggu dicek, gak ditulis dua kali');
await br.close();srv.s.close();console.log(g?g+' GAGAL':'semua lolos');process.exit(0);
