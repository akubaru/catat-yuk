import { HAL, S, TMP, CHROME, bukaK, lipatan } from './helpers.mjs';
import fs from 'fs';import { chromium, devices } from 'playwright';
const F=HAL;let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});const c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta'});await c.clock.setFixedTime(new Date('2026-12-26T13:10:00+07:00'));
const p=await c.newPage();p.on('pageerror',e=>ok(false,'error '+e.message));p.on('console',m=>{if(m.type()=='error')ok(false,m.text())});p.on('dialog',d=>d.accept());
const tun=()=>p.waitForSelector('#lembar',{state:'hidden'}),k=i=>p.locator('.kartu[data-no=\"'+i+'\"]'),kaki=()=>p.locator('.kaki button').textContent();
const isi=async t=>{await p.fill('#cepat',t);await p.click('#kirim');await p.waitForTimeout(400)};
// HP yang banknya udah dipilih BCA. Yang belum milih dites di settings.mjs.
await p.addInitScript(()=>{const k='catatan-pengeluaran-v1';if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({v:1,trx:[],bank:'BCA'}))});
await p.goto(F);
const M=['Mutasi','26/12','BI-FAST DB TRANSFER KE 451 RINA CONTOH','320,000.00 DB','25/12','BI-FAST DB TRANSFER KE 009 RINA CONTOH','400,000.00 DB'];
await isi(M.join('\n'));ok(await p.locator('text=Tambah biaya admin').count()==2,'dua transfer, dua tombol');
await k(0).locator('.isi-t',{hasText:'Tabungan anak'}).click();ok(await p.locator('text=Tambah biaya admin').count()==2,'tombol tetep ada habis milih pos');
await k(0).locator('text=Tambah biaya admin').click();await p.waitForTimeout(200);
ok(await p.locator('.kartu').count()==3&&await k(1).locator('select').inputValue()=='Hiburan & pribadi','jadi baris sendiri di bawah transfernya, pos Hiburan & pribadi');
{const j=await p.locator('.lembar-isi>.kecil').first().textContent();ok(j.includes('nabung Rp720.000')||j.includes('Rp2.500'),j)}
await k(0).scrollIntoViewIfNeeded();await p.screenshot({path:S+'admin.png'});
await k(2).locator('text=Bukan pengeluaran').first().click().catch(()=>{});await k(2).locator('text=Tambah biaya admin').click();await p.waitForTimeout(200);
await p.click('.kaki button');await tun();const d=await p.locator('.trx').allTextContents();console.log(d);
ok(d.filter(x=>x.includes('Biaya admin transfer')).length==2,'dua biaya kesimpen, transfer sendiri gak ngilangin biayanya');
ok(await p.locator('.trx',{hasText:'Biaya admin transfer'}).first().textContent().then(x=>x.includes('2.500')),'nominal 2.500');
// tanggal sama lagi: dikasih tau
await isi(['Mutasi','26/12','BI-FAST DB TRANSFER KE 451 DODI CONTOH','90,000.00 DB'].join('\n'));await p.click('text=Tambah biaya admin');await p.waitForTimeout(200);ok(await p.locator('text=udah ada 1 biaya admin').count()==1,'dikasih tau kalau tanggal itu udah ada');await p.click('#lembar [aria-label="Tutup"], #lembar button >> nth=0');await p.waitForTimeout(500);
// mutasi yang udah punya baris biaya
await p.reload();await isi(['Mutasi','26/12','BI-FAST DB TRANSFER KE 451 DODI CONTOH','90,000.00 DB','26/12','BI-FAST DB BIAYA TXN KE 451 DODI CONTOH','2,500.00 DB'].join('\n'));ok(await p.locator('text=Tambah biaya admin').count()==0,'baris biaya udah ada: gak ditawarin lagi');console.log(await p.locator('.kartu').allTextContents().then(a=>a.map(x=>x.slice(0,120))));
// struk
await p.reload();const st=['Transfer Berhasil','24 Des 2026 10:00','Nama Penerima','RINA CONTOH','Nominal','Rp 150.000','Biaya Transaksi','Rp 2.500'].join('\n');await isi(st);
ok(await p.locator('.kartu').count()==2&&await k(1).locator('input[type=checkbox]').isChecked()&&await k(1).locator('select').inputValue()=='Hiburan & pribadi','struk transfer: biaya otomatis jadi baris');ok(!(await k(0).textContent()).includes('152.500'),'nominal transfer gak berubah');
await p.click('.kaki button');await tun();await isi(st);ok(!(await k(1).locator('input[type=checkbox]').isChecked()),'struk yang sama dibaca lagi: gak dobel');

// Layar Aktivitas karangan: bank tujuan kebaca, biayanya muncul sendiri
await p.evaluate(()=>localStorage.clear());await p.reload();const g1=TMP+'akt.png',g2=TMP+'akt2.png';
const gbr=async(f,it)=>{const q=await c.newPage();await q.setContent(`<meta charset=utf8><style>*{box-sizing:border-box;margin:0}body{font-family:Roboto;background:#fff}h1{background:#14548c;color:#fff;font-size:15px;padding:14px 19px}.r{display:flex;align-items:center;border-bottom:1px solid #e8eaec;padding:19px 0 15px}.dt{width:92px;text-align:center;color:#8a9097;font-size:11px;line-height:15px}.dt b{display:block;font-size:22px;line-height:24px;font-weight:500}.dt i{font-style:normal;font-size:14px;display:block;line-height:20px}.n{color:#003366;font-weight:700;font-size:13px}.a{color:#c8161d;font-weight:700;font-size:11px;margin:5px 0}.j{color:#8a9097;font-size:11px}.s{display:inline-block;background:#c2ffc4;color:#00943c;font-size:11px;border-radius:11px;padding:4px 11px;margin-top:8px}</style><h1>Aktivitas</h1>`+it.map(x=>`<div class=r><div class=dt><b>${x[0]}</b><i>Des</i>2026</div><div><div class=n>${x[1]}</div><div class=a>IDR ${x[2]}.00</div><div class=j>${x[3]}</div><span class=s>${x[4]||'Berhasil'}</span></div></div>`).join(''));await q.screenshot({path:f,fullPage:true});await q.close()};
const A=[['26','RINA CONTOH','320,000','Transfer ke BANK BRI'],['26','BUDI PERMISAL','150,000','Transfer ke BNI'],['26','SITI FIKTIF','75,000','Transfer ke Rekening BCA'],['25','KOPI SENJA 88','24,000','Pembayaran QRIS'],['25','DODI UMPAMA','90,000','Transfer ke BANK MANDIRI','Gagal'],['25','WATI MISALNYA','60,000','Transfer ke BCA Virtual Account']];
await gbr(g1,A);await gbr(g2,[['26','JOKO SEUMPAMA','210,000','Transfer ke BSI'],...A.slice(0,3)]);
const baca=async(f,n)=>{await p.setInputFiles('#berkas',f);await p.waitForSelector('h1:text-is("Cek dulu")',{timeout:90000});await p.waitForTimeout(500)};
// Di huruf aplikasi banknya, 27 kebaca "217". Baris bawah kepotong menu, ikonnya kebaca angka 3.
{const r=await p.evaluate(()=>{const w=(t,x0,y0,x1,y1,c=90)=>({t,x0,y0,x1,y1,c,l:y0}),k=[];[0,340].forEach((d,i)=>k.push(w('TOKO',284,619+d,370,647+d),w('CONTOH'+'AB'[i],380,619+d,500,647+d),w('217',111,657+d,185,706+d,68),w('IDR',283,679+d,339,703+d),w('31,500.00',347,679+d,513,707+d),w('Des',107,739+d,187,771+d),w('2026',105,794+d,187,818+d)));k.push(w('TARIK',284,1300,370,1328),w('TUNAI',380,1300,500,1328),w('217',111,1338,185,1387,68),w('IDR',283,1360,339,1384),w('70,000.00',347,1360,513,1388),w('3',120,1440,170,1490,4),w('X',1100,60,1150,90));Urai.hariTujuh(k);const j=[{t:'17',x0:100,y0:0,x1:133,y1:49},{t:'17',x0:80,y0:300,x1:150,y1:349}].flatMap(q=>[{...q,c:90},{t:'Des',x0:77,y0:q.y1+30,x1:157,y1:q.y1+60,c:90},{t:'2026',x0:75,y0:q.y1+80,x1:157,y1:q.y1+104,c:90}]);Urai.hariTujuh(j);return[Urai.urai(k).item.map(x=>x.tanggal+' '+x.jumlah).join(),j.filter(q=>/^\d\d?$/.test(q.t)).map(q=>q.t).join()]});
ok(r[0]==='2026-12-27 31500,2026-12-27 31500,2026-12-27 70000','27 yang kebaca 217, dan baris kepotong menu: '+r[0]);ok(r[1]==='7,17','17 yang selebar satu angka itu 7, yang lebar tetep 17: '+r[1])}
// Nominal yang mepet tombol QRIS di bawah layar tetep kebaca.
{await gbr(g1,[['24','TOKO UMPAMA','31,500','Pembayaran QRIS'],['24','TARIK TUNAI','70,000','Tarik Tunai']]);const h=await p.evaluate(async d=>{const m=await createImageBitmap(new Blob([Uint8Array.from(atob(d),c=>c.charCodeAt(0))])),k=document.createElement('canvas');k.width=Math.round(m.width*.42);k.height=Math.round(k.width*.75);const x=k.getContext('2d');x.drawImage(m,0,0);const u=(await Pembaca.baca(await new Promise(o=>k.toBlob(o)))).kata.filter(a=>/^70,000/.test(a.t))[0];if(!u)return'?';const f=k.width<900?k.width/Math.round(k.width*Math.min(2,1080/k.width)):k.width>1600?k.width/1440:1,t=(u.y1-u.y0)*f;x.fillStyle='#00a0e0';x.beginPath();x.arc(u.x1*f+t*2.6,u.y1*f+t*1.2,t*2.9,0,7);x.fill();return Urai.urai((await Pembaca.baca(await new Promise(o=>k.toBlob(o)))).kata).item.map(a=>a.jumlah).join()},fs.readFileSync(g1).toString('base64'));ok(h==='31500,70000','nominal mepet tombol QRIS: '+h);await gbr(g1,A)}
const by=()=>p.locator('.kartu',{hasText:'Biaya admin transfer'}),cek=async i=>by().nth(i).locator('input[type=checkbox]').isChecked();
await baca(g1);ok(await p.locator('.kartu').count()==8&&await by().count()==2,'enam baris, dua biaya otomatis: '+await p.locator('.kartu').count()+'/'+await by().count());
ok(await cek(0)&&await cek(1),'dua transfer di tanggal yang sama, dua-duanya dicentang');
ok((await k(1).textContent()).includes('ke BRI')&&(await k(3).textContent()).includes('ke BNI'),'letaknya di bawah transfernya masing-masing');
ok(await by().nth(0).locator('select').inputValue()=='Hiburan & pribadi'&&await by().nth(0).locator('.jml').inputValue()=='2.500','pos dan nominalnya');
ok(await p.locator('text=Tambah biaya admin').count()==1,'tombol lama cuma di yang banknya gak pasti');
await k(0).scrollIntoViewIfNeeded();await p.screenshot({path:S+'admin-otomatis.png'});
await bukaK(p,by().nth(1));await by().nth(1).locator('.jml').fill('6500');ok((await by().nth(1).textContent()).includes('6.500'),'nominal biaya bisa diubah');
await bukaK(p,k(0));await k(0).locator('input[type=date]').fill('2026-12-24');await k(0).locator('input[type=date]').dispatchEvent('change');ok(await by().nth(0).locator('input[type=date]').inputValue()=='2026-12-24','tanggal transfer diubah, biayanya ikut');await k(0).locator('input[type=date]').fill('2026-12-26');await k(0).locator('input[type=date]').dispatchEvent('change');
await p.click('.kaki button');await tun();ok(await p.locator('.trx',{hasText:'Biaya admin transfer'}).count()==2,'dua biaya kesimpen');
await baca(g1);ok(await by().count()==2&&!await cek(0)&&!await cek(1),'screenshot yang sama dibaca lagi: biaya gak dicentang');p.once('dialog',()=>{});await p.goBack();await tun();
await p.reload();await baca(g2);ok(await by().count()==3&&await cek(0)&&!await cek(1)&&!await cek(2),'screenshot tumpang tindih: cuma transfer baru yang dapet biaya');await p.goBack();await tun();
// biaya lama tanpa keterangan transfer di tanggal itu
await p.evaluate(()=>localStorage.clear());await p.reload();await isi('biaya admin 2500 26/12');await p.click('.kaki button');await tun();await baca(g1);ok(await by().count()==2&&!await cek(0)&&await p.locator('text=Tanggal itu udah ada 1 biaya admin').count()==2,'tanggal yang udah punya biaya: dikasih tau, gak dicentang');await p.goBack();await tun();
// dua gambar tumpang tindih sekaligus
await p.evaluate(()=>localStorage.clear());await p.reload();await baca([g2,g1]);{let n=0;for(let i=0;i<await by().count();i++)n+=await cek(i);ok(n==3,'dua gambar tumpang tindih: tiga transfer, tiga biaya: '+n)}await p.goBack();await tun();
// struk: bank tujuan ditulis, biaya nol gak ditambahin
for(const [x,w,m] of [[['Bank Tujuan','BANK BRI'],1,'struk ke BRI tanpa baris biaya'],[['Bank Tujuan','BCA'],0,'struk ke BCA'],[['Bank Tujuan','BANK BRI','Biaya Transaksi','Rp 0'],0,'struk yang nulis biaya nol']]){await p.reload();await isi(['Transfer Berhasil','24 Des 2026 10:00','Nama Penerima','RINA CONTOH',...x.slice(0,2),'Nominal','Rp 150.000',...x.slice(2)].join('\n'));ok(await by().count()==w,m+': '+await by().count())}
await br.close();console.log(g?g+' GAGAL':'semua lolos');
