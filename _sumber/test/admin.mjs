import { HAL, S, TMP, CHROME } from './alat.mjs';
import { chromium, devices } from 'playwright';
const F=HAL;let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});const c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta'});await c.clock.setFixedTime(new Date('2026-12-26T13:10:00+07:00'));
const p=await c.newPage();p.on('pageerror',e=>ok(false,'error '+e.message));p.on('console',m=>{if(m.type()=='error')ok(false,m.text())});p.on('dialog',d=>d.accept());
const tun=()=>p.waitForSelector('#lembar',{state:'hidden'}),k=i=>p.locator('.kartu').nth(i),kaki=()=>p.locator('.kaki button').textContent();
const isi=async t=>{await p.click('#tambah');await p.click('#menu >> text=Ketik cepat');await p.fill('#lembar textarea',t);await p.click('text=Lanjut cek');await p.waitForTimeout(400)};
// HP yang banknya udah dipilih BCA. Yang belum milih dites di atur.mjs.
await p.addInitScript(()=>{const k='catatan-pengeluaran-v1';if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({v:1,trx:[],bank:'BCA'}))});
await p.goto(F);
const M=['Mutasi','26/12','BI-FAST DB TRANSFER KE 451 RINA CONTOH','320,000.00 DB','25/12','BI-FAST DB TRANSFER KE 009 RINA CONTOH','400,000.00 DB'];
await isi(M.join('\n'));ok(await p.locator('text=Tambah biaya admin').count()==2,'dua transfer, dua tombol');
await k(0).locator('.isi-t',{hasText:'Tabungan anak'}).click();ok(await p.locator('text=Tambah biaya admin').count()==2,'tombol tetep ada habis milih pos');
await k(0).locator('text=Tambah biaya admin').click();await p.waitForTimeout(200);
ok(await p.locator('.kartu').count()==3&&await k(1).locator('select').inputValue()=='Hiburan & pribadi','jadi baris sendiri di bawah transfernya, pos Hiburan & pribadi');
ok((await kaki()).includes('nabung Rp720.000')||(await kaki()).includes('Rp2.500'),await kaki());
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
const by=()=>p.locator('.kartu',{hasText:'Biaya admin transfer'}),cek=async i=>by().nth(i).locator('input[type=checkbox]').isChecked();
await baca(g1);ok(await p.locator('.kartu').count()==8&&await by().count()==2,'enam baris, dua biaya otomatis: '+await p.locator('.kartu').count()+'/'+await by().count());
ok(await cek(0)&&await cek(1),'dua transfer di tanggal yang sama, dua-duanya dicentang');
ok((await k(1).textContent()).includes('ke BRI')&&(await k(3).textContent()).includes('ke BNI'),'letaknya di bawah transfernya masing-masing');
ok(await by().nth(0).locator('select').inputValue()=='Hiburan & pribadi'&&await by().nth(0).locator('.jml').inputValue()=='2.500','pos dan nominalnya');
ok(await p.locator('text=Tambah biaya admin').count()==1,'tombol lama cuma di yang banknya gak pasti');
await k(1).scrollIntoViewIfNeeded();await p.screenshot({path:S+'admin-otomatis.png'});
await by().nth(1).locator('text=Ubah').first().click();await by().nth(1).locator('.jml').fill('6500');ok((await by().nth(1).textContent()).includes('6.500'),'nominal biaya bisa diubah');
await k(0).locator('text=Ubah').first().click();await k(0).locator('input[type=date]').fill('2026-12-24');await k(0).locator('input[type=date]').dispatchEvent('change');ok(await by().nth(0).locator('input[type=date]').inputValue()=='2026-12-24','tanggal transfer diubah, biayanya ikut');await k(0).locator('input[type=date]').fill('2026-12-26');await k(0).locator('input[type=date]').dispatchEvent('change');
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
