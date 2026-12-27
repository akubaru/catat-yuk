// Struk kasir difoto siang, terus baris banknya kebaca malam: dicocokin, gak pernah kehitung dobel, dan yang ragu tetep ditanya.
import { HAL, S, CHROME } from './alat.mjs';import { chromium, devices } from 'playwright';import { createRequire } from 'module';
const U=createRequire(import.meta.url)('../src/parse.js');let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
// pembaca teksnya dulu
const kini=new Date(2027,1,10,19),baca=(s,j)=>U.urai(s,{kini,jenis:j}),satu=s=>{const u=baca(s),x=u.item[0]||{};return [u.jenis,x.nama,x.tanggal,x.jumlah,!!x.kontan,x.yakin>=80].join('|')};
const TUNAI='CONTOH MART\nJL. UMPAMA RAYA NO. 12\n10.02.27-12:22 2.1.7 104 RINA\nSUSU KOTAK 2 18.000 36.000\nROTI TAWAR 1 15.500 15.500\nHARGA JUAL : 51.500\nTOTAL : Rp 51.500\nTUNAI : 100.000\nKEMBALI : 48.500\nPPN : DPP=46.396 PPN=5.104';
const DEBIT='SWALAYAN PELANGI\nPT CONTOH JAYA TBK\nNPWP : 00.000.000.0-000.000\nSABUN CAIR 1 43,000 43,000\nTotal Item 1 43,000\nTotal Disc. 0\nTotal Belanja Rp 43,000\nKartu Debit 43,000\nKembalian 0\nTgl. 10-02-2027 10:41:07';
ok(satu(TUNAI)==='kasir|Contoh Mart|2027-02-10|51500|true|true','bayar tunai: '+satu(TUNAI));ok(satu(DEBIT)==='kasir|Swalayan Pelangi|2027-02-10|43000|false|true','bayar debit: '+satu(DEBIT));
{const x=baca(DEBIT.replace(/43,000/g,'43,900').replace('Total Belanja Rp 43,900','Total Belanja Rp 48,900'),'kasir').item[0];ok(x.yakin<80,'angkanya gak saling cocok: ditandai kurang jelas')}
{const s='Pembayaran Berhasil\n10 Feb 2027 12:30\nMerchant KOPI CONTOH\nSubtotal Rp 20.000\nTotal Rp 20.000';ok(baca(s).jenis==='struk','struk di layar HP tetep dibaca cara lama')}
ok(!/kasir/.test(baca('10/02\nTARIKAN ATM 10/02\n100,000.00 DB\n10/02\nKARTU DEBIT WARUNG CONTOH\n25,000.00 DB').jenis),'mutasi bukan struk kasir');
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']}),K='catatan-pengeluaran-v1';
const c=await b.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta'});await c.clock.install({time:new Date('2027-02-10T19:00:00+07:00')});const p=await c.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>ok(false,'error '+e.message));p.on('dialog',x=>x.accept());await p.goto(HAL);await p.waitForSelector('.tab.aktif .tb.besar');
const jeda=n=>p.waitForTimeout(n),data=()=>p.evaluate(K=>JSON.parse(localStorage.getItem(K)),K),A=async()=>(await data())?.trx||[],roti=()=>p.locator('#roti').textContent();
const ketik=async t=>{await p.click('#tambah');await p.click('#menu >> text=Ketik cepat');await p.fill('#lembar textarea',t);await p.click('text=Lanjut cek');await p.waitForSelector('#lembar .kartu');await jeda(350)};
const simpan=async()=>{await p.click('#lembar .kaki button');await p.waitForSelector('#lembar',{state:'hidden'});await jeda(300)},tutup=async()=>{await p.click('[aria-label=Tutup]');await p.waitForSelector('#lembar',{state:'hidden'});await jeda(300)},KT=p.locator('#lembar .kartu'),cek=i=>KT.nth(i).locator('.pilih input').isChecked(),isi=i=>KT.nth(i).textContent();
const bank=(...r)=>r.map(([h,n,a])=>`${h}\nKARTU DEBIT ${n}\n${a} DB`).join('\n');
// kamera
ok(await p.locator('#kamera').getAttribute('capture')==='environment'&&!await p.locator('label:has(#kamera)').isVisible(),'tombol Foto struk minta kamera belakang');await p.screenshot({path:S+'struk1.png'});
const gb=await b.newPage({viewport:{width:760,height:1000},deviceScaleFactor:2});await gb.setContent(`<body style="margin:0;background:#765"><div style="width:560px;margin:90px auto;background:#f6f4ee;color:#222;padding:24px;font:20px/1.45 'Liberation Mono',monospace;transform:rotate(2deg);white-space:pre-wrap">${['     SWALAYAN PELANGI','    PT CONTOH JAYA TBK','---------------------------','SABUN CAIR   1 43,000 43,000','Total Item 1          43,000','Total Belanja         43,000','Kartu Debit           43,000','Kembalian                  0','Tgl. 10-02-2027 10:41:07'].join('\n')}</div>`);
const foto=await gb.screenshot({type:'jpeg',quality:80});await gb.close();await p.setInputFiles('#kamera',{name:'f.jpg',mimeType:'image/jpeg',buffer:foto});await KT.first().waitFor({timeout:60000});await jeda(400);await p.screenshot({path:S+'struk2.png'});
ok(await KT.count()===1&&await cek(0)&&/Swalayan Pelangi/.test(await isi(0))&&/43\.000/.test(await isi(0)),'fotonya kebaca: '+(await isi(0)).slice(0,60));ok(await KT.nth(0).locator('.potong').isVisible(),'potongan gambarnya ada');await simpan();
{const t=(await A())[0];ok(t.jml===43000&&t.tgl==='2027-02-10'&&t.struk==='','kesimpan, nunggu pasangan dari bank')}
// dari galeri: dibaca pakai cara yang sama, boleh beberapa sekaligus
ok(await p.locator('#galeri').getAttribute('capture')===null&&!await p.locator('#menu').isVisible(),'tombol galeri gak buka kamera');await p.setInputFiles('#galeri',[1,2].map(i=>({name:i+'.jpg',mimeType:'image/jpeg',buffer:foto})));await KT.nth(1).waitFor({timeout:60000});await jeda(400);
ok(await p.locator('#lembar .grup select').first().inputValue()==='kasir'&&/Swalayan Pelangi/.test(await isi(0))&&/43\.000/.test(await isi(0)),'dari galeri kebaca sebagai struk kasir');ok(!await cek(0)&&!await cek(1),'struk yang udah dicatat gak dicentang lagi');await tutup();
for(const w of [320,412]){await p.setViewportSize({width:w,height:839});await jeda(200);await p.screenshot({path:S+'struk-'+w+'.png'});ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'muat di layar '+w)}
await p.reload();await p.waitForSelector('.trx');ok((await A())[0].struk===''&&!/data:image/.test(JSON.stringify(await data())),'habis dimuat ulang tetep ada, fotonya gak disimpan');
// malamnya: dua baris bank sejumlah sama, yang cocok cuma satu
await ketik(bank(['10/02','PLG RETAIL 0021','43,000.00'],['10/02','TOKO LAIN CONTOH','43,000.00'],['10/02','WARUNG CONTOH','25,000.00']));await p.screenshot({path:S+'struk3.png',fullPage:true});
ok(!await cek(0)&&(await isi(0)).includes('Cocok sama struk "Swalayan Pelangi"'),'namanya beda tapi ketemu');ok(await cek(1)&&await cek(2)&&!(await isi(1)).includes('struk'),'satu struk cuma buat satu baris');await simpan();
{const a=await A();ok(a.length===3&&a.reduce((s,t)=>s+t.jml,0)===111000,'gak dobel');ok(/plg retail/i.test(a[0].struk),'pasangannya diinget: '+a[0].struk)}
await ketik(bank(['10/02','PLG RETAIL 0021','43,000.00'],['10/02','TOKO LAIN CONTOH','43,000.00']));ok(!await cek(0)&&!await cek(1),'mutasi yang sama kebaca lagi: gak ada yang dicentang');await tutup();
await ketik(bank(['11/02','APOTEK CONTOH','43,000.00']));ok(await cek(0),'struk yang udah punya pasangan gak dipakai lagi');await tutup();
// cuma satu baris dan cocok: tombolnya Selesai, bisa diurungkan
const DB2=DEBIT.replace(/43,000/g,'61,000');
await ketik(DB2);ok(await cek(0),'struk kedua');await simpan();const n=(await A()).length;await ketik(bank(['11/02','PLG RETAIL 0021','61,000.00']));ok(!await cek(0),'bank nulis besoknya: tetep cocok');ok(await p.locator('#lembar .kaki button').textContent()==='Selesai','tinggal Selesai');await simpan();ok((await A()).length===n&&/plg/i.test((await A()).at(-1).struk)&&(await roti()).includes('1 baris bank cocok'),'ketandai tanpa catatan baru');
await p.locator('#roti button').click();await jeda(200);ok((await A()).at(-1).struk==='','diurungkan');
await p.clock.setFixedTime(new Date('2027-02-13T19:00:00+07:00'));await ketik(bank(['13/02','PLG RETAIL 0021','61,000.00']));ok(await cek(0)&&(await isi(0)).includes('Jumlahnya sama kayak struk'),'telat tiga hari: cuma diingetin');await tutup();
// bayar tunai: gak ditandain, dan baris bank yang kebetulan sama cuma diingetin
await ketik(TUNAI);await simpan();ok((await A()).at(-1).struk===undefined,'bayar tunai: gak nunggu bank');await ketik(bank(['10/02','PLG RETAIL 0021','51,500.00']));ok(await cek(0)&&/Jangan sampai/.test(await isi(0)),'baris bank yang kebetulan sama: diingetin, gak diputusin sendiri');await tutup();
// kebalik: banknya duluan
await ketik(bank(['10/02','PLG RETAIL 0021','77,000.00']));await simpan();await ketik(DEBIT.replace(/43,000/g,'77,000'));ok(!await cek(0)&&(await isi(0)).includes('Udah ada dari bank'),'struk belakangan: gak dobel');await tutup();
// tarik tunai sejumlah sama bukan pasangannya
await ketik(DEBIT.replace(/43,000/g,'100,000'));await simpan();await ketik('10/02\nTARIKAN ATM 10/02\n100,000.00 DB\n10/02\nKARTU DEBIT WARUNG CONTOH\n26,000.00 DB');ok(await p.locator('.kartu.tunai .tanya').isVisible()&&!(await isi(0)).includes('Cocok sama struk'),'tarik tunai tetep ditanya');await tutup();
await b.close();console.log(g?g+' GAGAL':'semua lolos');process.exit(0);
