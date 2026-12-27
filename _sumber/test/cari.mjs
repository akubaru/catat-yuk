// Cari dan saring di tab Catat: nama, pos, tanggal, dan angka di atasnya gak ikut berubah.
import { HAL, S, CHROME, setel } from './alat.mjs';
import { chromium, devices } from 'playwright';
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']}),c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta'});await c.clock.setFixedTime(new Date('2026-12-26T13:10:00+07:00'));
const t=(id,nama,tgl,pos,jml,cat='')=>({id,nama,tgl,pos,jml,cat,ubah:1,salin:false});
const trx=[t('a','Kopi Contoh','2026-12-26','Dapur & makan',20000),t('b','Kopi Contoh','2026-12-10','Dapur & makan',30000,'bareng tim'),t('c','Ojek Contoh','2026-12-10','Transportasi',12000),t('d','Kafé Misal','2026-11-30','',25000),t('e','Setor','2026-11-20','Dana darurat',100000),t('f','Kiriman','2026-11-05','Uang istri',50000)];
for(let i=0;i<60;i++)trx.push(t('z'+i,'Warung Lama','2026-0'+(1+i%9)+'-1'+i%7,'Laundry',1000));
await c.addInitScript(s=>{if(!localStorage.getItem('catatan-pengeluaran-v1'))localStorage.setItem('catatan-pengeluaran-v1',s)},JSON.stringify({v:1,trx,anggaran:{},tambahan:[],mulai:1,ingat:{},cadangan:Date.now(),dicoba:true,nama:{'Uang istri':'Keluarga'}}));
const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>ok(false,'error '+e.message));p.on('console',m=>{if(m.type()=='error')ok(false,m.text())});p.on('dialog',d=>d.accept());
const id=()=>p.locator('.trx').evaluateAll(a=>a.map(e=>e.dataset.id).join()),kata=async(v,mau,m)=>{await p.fill('#cari',v);ok(await id()==mau,m+': '+await id())},hasil=()=>p.locator('.hasil span').first().textContent(),simpanan=()=>p.evaluate(()=>localStorage.getItem('catatan-pengeluaran-v1'));
const pos=()=>p.locator('#saringan select'),dari=()=>p.locator('#saringan input').first(),sampai=()=>p.locator('#saringan input').last(),bersih=async()=>{await p.click('text=Bersihin');ok(await p.locator('.hasil').count()==0&&await p.inputValue('#cari')==''&&await p.locator('#saringan').isHidden(),'dibersihin')};
await p.goto(HAL);await p.waitForSelector('#cari');const awal=await id(),s0=await simpanan(),atas=await p.locator('.atas').textContent();ok(await p.locator('.hasil').count()==0,'awalnya gak ada saringan');
// kata
await kata('kopi','a,b','nama');ok(await hasil()=='2 catatan ketemu, Rp50.000','jumlahnya '+await hasil());ok(await p.locator('.atas').textContent()==atas,'angka di atas tetep');await p.screenshot({path:S+'c1.png'});
await p.waitForTimeout(700);{const y=(await p.locator('#cari').boundingBox()).y;ok(y>=0&&y<40,'kolomnya naik biar hasilnya gak ketutup keyboard '+y)}await p.screenshot({path:S+'c4.png'});await kata('KOPI tim','b','semua kata harus ada, catatan ikut dicari');await kata('kafe','d','huruf beraksen');await kata('transport','c','nama pos');await kata('keluarga','f','nama pos yang diganti');await kata('istri','','nama pos lama gak ikut');ok(await hasil()=='Gak ada catatan yang cocok.','kosong: '+await hasil());
await kata('setor','e','tabungan');ok(await hasil()=='1 catatan ketemu, Rp0, nabung Rp100.000','tabungan dipisah '+await hasil());await kata('  ',awal,'spasi doang bukan pencarian');ok(await p.locator('.hasil').count()==0,'gak ada baris hasil');await kata('.*(','','tanda baca aman');
// ngetik satu-satu gak kehilangan kursor, juga waktu layarnya digambar ulang dari tab lain
await p.fill('#cari','');await p.locator('#cari').pressSequentially('kopi');ok(await p.inputValue('#cari')=='kopi'&&await p.evaluate(()=>document.activeElement.id)=='cari','ngetik lancar');
await p.evaluate(()=>{const k=document.getElementById('cari');k.setSelectionRange(2,2);k.lama=1;dispatchEvent(new StorageEvent('storage',{key:'catatan-pengeluaran-v1',newValue:localStorage.getItem('catatan-pengeluaran-v1')}))});ok(await p.evaluate(()=>{const k=document.getElementById('cari');return !k.lama&&document.activeElement===k&&k.selectionStart===2&&k.value==='kopi'}),'digambar ulang: kursor dan isinya balik');
await p.press('#cari','Enter');ok(await p.evaluate(()=>document.activeElement.id)!='cari','Enter nutup keyboard');await bersih();ok(await id()==awal,'daftarnya balik');
// saring
await p.click('[aria-label=Saring]');ok((await pos().locator('option').allTextContents()).join()=='Semua pos,Belum ada pos,Keluarga,Dapur & makan,Transportasi,Laundry,Dana darurat','pilihan pos: '+(await pos().locator('option').allTextContents()).join());
await pos().selectOption('Dapur & makan');ok(await id()=='a,b','per pos');await dari().fill('2026-12-11');ok(await id()=='a','pos dan tanggal');await p.screenshot({path:S+'c2.png'});
await pos().selectOption('Belum ada pos');await dari().fill('');ok(await id()=='d','belum ada pos');await pos().selectOption('');await dari().fill('2026-11-20');await sampai().fill('2026-12-10');ok(await id()=='b,c,d,e','rentang, ujungnya ikut '+await id());
await dari().fill('2026-12-10');await sampai().fill('2026-11-20');ok(await id()=='b,c,d,e','tanggal kebalik tetep jalan');await p.fill('#cari','kopi');ok(await id()=='b','kata dan tanggal');
await p.click('[aria-label=Saring]');ok(await p.locator('#saringan').isHidden()&&await id()=='b'&&await p.locator('[aria-label=Saring].utama').count()==1,'ditutup: saringannya tetep kepakai dan tombolnya nyala');
// pindah tab, ubah, hapus, urungkan
await p.click('nav >> text=Ringkasan');await p.click('nav >> text=Catat');ok(await id()=='b','pindah tab gak ngilangin');await p.locator('.trx').click();await p.locator('.isian input').first().fill('Kopi Baru');await p.click('text=Simpan perubahan');await p.waitForSelector('#lembar',{state:'hidden'});ok(await id()=='b'&&(await p.locator('.trx').textContent()).includes('Kopi Baru'),'diubah dari hasil cari');
await p.locator('.trx').click();await p.click('text=Hapus catatan ini');await p.waitForSelector('#lembar',{state:'hidden'});ok(await id()=='','dihapus dari hasil cari');await p.locator('#roti >> text=Urungkan').click();ok(await id()=='b','diurungkan');await bersih();
// banyak
await p.fill('#cari','warung');const n=await p.locator('.trx').count();ok(n>=40&&n<60,'yang lama dicicil '+n);await p.click('text=Tampilin yang lebih lama');ok(await p.locator('.trx').count()==60&&(await hasil()).startsWith('60 '),'semuanya kebuka');
// catatan baru selalu kelihatan
await p.click('#tambah');await p.click('#menu >> text=Ketik cepat');await p.fill('#lembar textarea','parkir 5rb');await p.click('text=Lanjut cek');await p.click('.kaki button');await p.waitForSelector('#lembar',{state:'hidden'});ok(await p.locator('.trx',{hasText:'Parkir'}).count()==1&&await p.locator('.hasil').count()==0,'habis nyatet: saringannya lepas');
ok(!/saringan/.test(await simpanan())&&JSON.parse(await simpanan()).trx.length==JSON.parse(s0).trx.length+1,'saringannya gak ikut kesimpen');
await p.click('[aria-label=Saring]');for(const w of [320,412]){await p.setViewportSize({width:w,height:640});ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.cari>*,#saringan input')].every(e=>e.getBoundingClientRect().right<=innerWidth-15)),'gak melebar '+w);await p.locator('.cari').scrollIntoViewIfNeeded();await p.screenshot({path:S+'c3-'+w+'.png'})}
// Inggris
await p.click('nav >> text=Setelan');await setel(p,'bahasa');await p.click('#bahasa >> text=English');await p.click('nav >> text=Log');await p.fill('#cari','transport ojek');ok(await id()=='c'&&await hasil()=='1 entry found, Rp12.000','Inggris: '+await hasil());ok(await p.getAttribute('#cari','placeholder')=='Search entries','kolomnya Inggris');
await br.close();console.log(g?g+' GAGAL':'semua lolos');
