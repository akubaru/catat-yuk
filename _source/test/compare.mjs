// Bandingin periode di Ringkasan: hitungannya, periode yang masih jalan, tanggal gajian, sheet, dan bahasa.
import { HAL, S, CHROME } from './helpers.mjs';
import { chromium, devices } from 'playwright';
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});let no=0;
const t=(tgl,pos,jml)=>({id:'t'+no++,nama:'Contoh '+no,tgl,pos,jml,cat:'',ubah:1,salin:false});
const buka=async(kapan,trx,o={},lain={})=>{const c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',...lain.c});await c.clock.setFixedTime(new Date(kapan+'T13:10:00+07:00'));
 await c.addInitScript(v=>{for(const k in v)if(!localStorage.getItem(k))localStorage.setItem(k,v[k])},{'catatan-pengeluaran-v1':JSON.stringify({v:1,trx,anggaran:{},mulai:1,cadangan:Date.parse(kapan)+1e9,dicoba:true,...o}),...lain.ls});
 const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>ok(false,'error '+e.message));await p.goto(HAL);await p.click('nav [data-tab=ringkas]');await p.waitForTimeout(300);return p};
const isi=async p=>await p.locator('#banding').count()?(await p.locator('#banding').innerText()).replace(/\s+/g,' '):'',baris=p=>p.locator('#banding .beda').evaluateAll(a=>a.map(e=>[...e.querySelectorAll('b,span,p')].map(x=>x.textContent).join(' | ')));
const ada=(s,m,k)=>ok(s.includes(m),k+': '+(s.includes(m)?m:s));
const T=[t('2026-12-01','Dapur & makan',50000),t('2026-12-10','Dapur & makan',100000),t('2026-12-05','Transportasi',20000),t('2026-12-06','Laundry',30000),t('2026-12-07','',7000),t('2026-12-08','Dana darurat',900000),
 t('2026-11-01','Dapur & makan',100000),t('2026-11-10','Transportasi',80000),t('2026-11-11','Dapur & makan',400000),t('2026-11-03','Laundry',30000),t('2026-11-04','Listrik',5000),t('2026-11-05','Dana darurat',100000),t('2026-10-31','Dapur & makan',200000),t('2026-10-01','Transportasi',10000)];
let p=await buka('2026-12-10',T),s=await isi(p);
// Des 1-10: 207rb. Nov 1-10: 215rb, yang tanggal 11 gak ikut
ada(s,'1 Nov sampai 10 Nov. Dua-duanya dihitung sampai hari ke-10.','sampai hari yang sama');ada(s,'Turun Rp8.000','total turun');ada(s,'Dari Rp215.000 jadi Rp207.000 (4%)','totalnya, tabungan gak ikut');
let b=await baris(p);ok(b.join('\n')==['Transportasi | Turun Rp60.000 | Dari Rp80.000 jadi Rp20.000 (75%)','Dapur & makan | Naik Rp50.000 | Dari Rp100.000 jadi Rp150.000 (50%)','Belum ada pos | Naik Rp7.000 | Sebelumnya gak ada','Listrik | Turun Rp5.000 | Sebelumnya Rp5.000, sekarang gak ada'].join('\n'),'urut dari yang paling beda, yang sama gak ditampilin:\n     '+b.join('\n     '));
ok(!/mungkin belum lengkap|di sheet/.test(s),'gak ada keterangan yang gak perlu');await p.locator('#banding').screenshot({path:S+'d1.png'});
await p.click('[aria-label="Periode sebelumnya"]');s=await isi(p);ada(s,'1 Okt sampai 31 Okt Naik Rp405.000','periode lama dihitung penuh');ada(s,'Dari Rp210.000 jadi Rp615.000 (193%)','totalnya');
await p.click('[aria-label="Periode sebelumnya"]');ada(await isi(p),'Belum ada catatan pengeluaran di 1 Sep sampai 30 Sep','gak ada pembanding');await p.click('[aria-label="Periode sebelumnya"]');ok(await p.locator('#banding').count()==0,'dua-duanya kosong: gak ditampilin');
await p.context().close();
// Hari terakhir periode: dibandingin penuh walau bulannya beda panjang. 28 Feb vs Januari
p=await buka('2027-02-28',[t('2027-02-28','Air',9000),t('2027-01-31','Air',4000),t('2027-01-01','Air',5000)]);s=await isi(p);ada(s,'1 Jan sampai 31 Jan','hari terakhir');ada(s,'Sama persis','sama');ok((await baris(p)).length==0,'gak ada baris');await p.context().close();
// 31 Mar sebelum habis vs Februari yang lebih pendek
p=await buka('2027-03-30',[t('2027-03-30','Air',9000),t('2027-02-28','Air',4000),t('2027-02-02','Air',1000)]);s=await isi(p);ada(s,'1 Feb sampai 28 Feb Naik Rp4.000','bulan lalu lebih pendek');ada(s,'Catatan paling lamamu mulai 2 Feb','catatan baru mulai di tengah');await p.context().close();
// Gajian tanggal 25, lewat tahun baru
p=await buka('2027-01-02',[t('2026-12-25','Air',1000),t('2027-01-02','Air',2000),t('2026-11-25','Air',500),t('2026-12-03','Air',700),t('2026-12-04','Air',90000),t('2026-10-01','Air',1)],{mulai:25,nama:{Air:'PDAM'}});s=await isi(p);ada(s,'25 Nov sampai 3 Des. Dua-duanya dihitung sampai hari ke-9.','gajian tanggal 25');ada((await baris(p)).join(),'PDAM | Naik Rp1.800 | Dari Rp1.200 jadi Rp3.000 (150%)','nama pos yang diganti');await p.context().close();
p=await buka('2026-12-01',[t('2026-12-01','Air',1000),t('2026-11-01','Air',3000)]);ada(await isi(p),'1 Nov. Dua-duanya dihitung sampai hari ke-1.','hari pertama');await p.click('text=Atur anggaran dan target');ok(await p.locator('#lembar').isVisible()&&await p.locator('#lembar #banding').count()==0,'lagi ngatur anggaran: disembunyiin');await p.context().close();
// Banyak pos, layar sempit, Inggris
const P=['Sewa','Listrik','Air','Internet','BPJS','Laundry','Transportasi'];p=await buka('2026-12-10',P.flatMap((x,i)=>[t('2026-12-02',x,123456789+i*1000),t('2026-11-02',x,1000)]).concat(t('2026-10-01','Air',1)),{bahasa:'en'},{c:{viewport:{width:320,height:640},colorScheme:'dark'}});
s=await isi(p);ok(!/%/.test(s),'persen yang kelewat gede gak ditulis');ada(s,'Compared with last period 1 Nov to 10 Nov. Both counted up to day 10.','Inggris');ok(await p.locator('#banding > .beda').count()==5,'lima teratas');await p.click('#banding summary');await p.waitForTimeout(700);ok(await p.locator('#banding summary').textContent()=='2 other categories'&&await p.locator('#banding .beda:visible').count()==7,'sisanya dibuka');ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#banding *')].every(e=>e.getBoundingClientRect().right<=innerWidth-16&&e.scrollWidth<=Math.max(e.clientWidth,e.offsetWidth))),'gak melebar di 320');await p.locator('#banding').screenshot({path:S+'d2.png'});await p.context().close();
// Nyambung sheet: periodenya ikut sheet, angkanya tetep dari HP
const kapan='2026-12-26',pos=[{pos:'Air',anggaran:100000,terpakai:77000}];p=await buka(kapan,[t('2026-12-26','Air',5000),t('2026-11-25','Air',2000),t('2026-11-27','Air',9000),t('2026-11-01','Air',1)],{},{ls:{'catatan-pengeluaran-v1-anggaran':JSON.stringify({a:'2026-12-25',z:'2027-01-24',waktu:Date.parse(kapan+'T13:09:00+07:00'),pos}),'catatan-pengeluaran-v1-sambungan':JSON.stringify({url:`https://script.google.com/macros/s/AKfycb${'x'.repeat(40)}/exec`,kunci:'0'.repeat(64),otomatis:false})}});
s=await isi(p);ada(s,'25 Nov sampai 26 Nov','periode dari sheet');ada(s,'Dari Rp2.000 jadi Rp5.000','angka dari HP');ada(s,'Yang diketik langsung di sheet gak ikut.','dikasih tau');
await br.close();console.log(g?g+' GAGAL':'semua lolos');
