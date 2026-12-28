// Panduan: kartu waktu masih kosong, laci scan struk, dan halaman cara pakai yang digeser.
import { HAL, S, CHROME, keTab } from './helpers.mjs';import { chromium, devices } from 'playwright';
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
const buka=async o=>{const c=await b.newContext({...devices['Pixel 7'],locale:'id-ID',...o}),p=await c.newPage();p.setDefaultTimeout(8000);p.on('dialog',d=>d.accept());p.on('pageerror',e=>ok(false,'error '+e.message));p.on('console',m=>{if(m.type()==='error')ok(false,'konsol '+m.text())});await p.goto(HAL);await p.waitForSelector('#kenalan');return p};
const tutup=p=>p.waitForSelector('#lembar',{state:'hidden'}),gerak=p=>p.evaluate(()=>[...document.querySelectorAll('#halaman-panduan .adegan')].map(s=>s.getAnimations({subtree:true}).length));
let p=await buka();
{const t=await p.locator('#kenalan .tb').boundingBox(),k=await p.locator('#ketik').boundingBox();ok(t.y+t.height<=k.y,'tombol Lihat caranya gak ketutup kolom ketik')}
{const[m,s]=await p.locator('.mulai .tb').evaluateAll(a=>a.map(e=>e.getBoundingClientRect().height));ok(m===s&&m>=48,'dua tombolnya sama tinggi')}
// scan struk: kamera dan galeri kebuka dari laci, tombol kembali nutup
await p.tap('#scan');await p.waitForSelector('#lembar .adegan');await p.waitForTimeout(500);await p.screenshot({path:S+'panduan-scan.png'});
{const[f]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#lembar .kaki .tb').tap()]);ok(await f.element().evaluate(e=>e.id)==='kamera','Foto sekarang: buka kamera');await f.setFiles('test/samples/06-qrisB.png');await p.waitForSelector('h1:text-is("Cek dulu")',{timeout:60000});ok(true,'fotonya langsung dibaca, sampai Cek dulu')}
await p.goBack();await tutup(p);
// cara pakai: empat halaman, cuma yang dilihat yang bergerak
await p.waitForTimeout(400);await p.locator('#kenalan .tb').tap();await p.waitForSelector('#halaman-panduan');await p.waitForTimeout(500);
ok(await p.locator('#halaman-panduan section').count()===4,'empat halaman');{const a=await gerak(p);ok(a[0]>0&&a.slice(1).every(n=>!n),'cuma halaman pertama yang bergerak '+a)}
await p.locator('.kaki .tb').tap();await p.waitForTimeout(700);{const a=await gerak(p);ok(a[1]>0&&!a[0],'Lanjut: pindah ke halaman dua '+a)}
await p.evaluate(()=>{const r=document.querySelector('#halaman-panduan');r.scrollTo({left:9999,behavior:'instant'})});await p.waitForTimeout(400);ok((await p.locator('.kaki .tb').textContent())==='Mulai nyatat','digeser sampai akhir: tombolnya jadi Mulai nyatat');await p.locator('.kaki .tb').tap();await tutup(p);ok(true,'Mulai nyatat: ketutup');
// digeser pakai jari gak narik lacinya
await p.waitForTimeout(400);await p.locator('#kenalan .tb').tap();await p.waitForTimeout(700);{const c=await p.context().newCDPSession(p),r=await p.locator('#halaman-panduan').boundingBox(),y=r.y+90,t=(ty,x)=>c.send('Input.dispatchTouchEvent',{type:ty,touchPoints:x===null?[]:[{x,y}]});await t('touchStart',340);for(let i=1;i<=10;i++){await t('touchMove',340-26*i);await p.waitForTimeout(16)}await t('touchEnd',null);await p.waitForTimeout(900);ok(await p.evaluate(()=>[...document.querySelectorAll('.titik i')].findIndex(e=>e.className))===1&&await p.locator('#lembar').isVisible(),'geser jari: maju satu halaman')}
await p.goBack();await tutup(p);
// kartunya ilang begitu ada catatan, panduannya tetap ada di Setelan
await p.fill('#cepat','bakso 30rb');await p.tap('#kirim');await p.waitForSelector('#lembar .kartu');await p.locator('.kaki .tb').first().tap();await p.waitForSelector('.trx');ok(await p.locator('#kenalan').count()===0,'udah ada catatan: kartunya ilang');
await p.waitForTimeout(500);await keTab(p,'Setelan','tap');await p.locator('[data-setel=panduan]').tap();await p.waitForSelector('#halaman-panduan');ok(true,'bisa dibuka lagi dari Setelan');await p.context().close();
// nama yang persis nama posnya cuma ditulis sekali
p=await buka();await p.evaluate(()=>{const d='2026-01-05',t=(i,nama,pos)=>({id:'aaaa111'+i,tgl:d,nama,pos,jml:1000,ubah:1});localStorage.setItem('catatan-pengeluaran-v1',JSON.stringify({v:1,anggaran:{},trx:[t(1,'laundry','Laundry'),t(2,'Kaos','Laundry')]}))});await p.reload();await p.waitForSelector('.trx');{const a=await p.locator('.trx span:not(.angka):not(.lambang)').allInnerTexts();ok(a.some(x=>x.trim()==='laundry')&&a.some(x=>/Kaos\s+Laundry/.test(x)),'nama sama dengan pos: ditulis sekali '+JSON.stringify(a))}await p.context().close();
// tanpa animasi: gambar jadinya langsung kelihatan
p=await buka({reducedMotion:'reduce',viewport:{width:320,height:600}});ok(await p.evaluate(()=>document.querySelector('#kenalan .adegan').getAnimations({subtree:true}).length===0&&[...document.querySelectorAll('#kenalan .g-hasil')].every(e=>getComputedStyle(e).opacity==='1')),'gerakan dikurangi: diam, isinya kelihatan');
await p.tap('#scan');await p.waitForSelector('#lembar .kaki .tb');ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#lembar .tb')].every(e=>e.scrollWidth<=e.clientWidth+1)),'layar 320: gak ada yang kepotong');await p.screenshot({path:S+'panduan-320.png'});
await b.close();console.log(g?g+' GAGAL':'semua lolos');process.exit(g?1:0);
