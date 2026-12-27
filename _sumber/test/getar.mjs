// Getaran: pencet, simpan, salah isi, geser hapus, dan bisa dimatiin.
import { HAL, S, CHROME } from './alat.mjs';
import { chromium, devices } from 'playwright';
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']}),c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta'});
await c.addInitScript(()=>{window.G=[];Object.defineProperty(Navigator.prototype,'vibrate',{configurable:true,value:v=>{window.G.push([].concat(v).join('-'));return true}})});
const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>ok(false,'error '+e.message));p.on('dialog',x=>x.accept());
const jeda=n=>p.waitForTimeout(n),ambil=async()=>{await jeda(500);return p.evaluate(()=>window.G.splice(0).join(' '))},cek=async(mau,m)=>{const v=await ambil();ok(v===mau,m+': '+(v||'(diam)'))},tun=()=>p.waitForSelector('#lembar',{state:'hidden'});
const P='10',J='12-70-22',X='30-50-30-50-30',H='35',SI='18';
await p.goto(HAL);await p.waitForSelector('text=Pilih screenshot');await cek('','baru dibuka');
await p.tap('nav >> text=Ringkasan');await cek(P,'pindah tab');await p.tap('nav >> text=Setelan');await cek(P,'pindah lagi');await p.tap('.tab.aktif h1');await cek('','pencet tulisan biasa');await p.tap('nav >> text=Catat');await ambil();
await p.tap('#tambah');await p.tap('#menu >> text=Ketik cepat');await p.fill('#lembar textarea','halo');await ambil();await p.tap('text=Lanjut cek');await cek(P+' '+X,'gak ada angkanya');
await p.fill('#lembar textarea','bakso 20rb, parkir 5rb');await p.tap('text=Lanjut cek');await jeda(500);await ambil();await p.tap('.kaki button');await tun();await cek(P+' '+J,'disimpan');
await p.locator('.trx',{hasText:'Bakso'}).tap();await cek(P,'buka catatan');await p.fill('#lembar .jml','');await p.tap('text=Simpan perubahan');await cek(P+' '+X,'jumlahnya kosong');await p.fill('#lembar .jml','21000');await p.tap('text=Simpan perubahan');await tun();await cek(P+' '+J,'perubahan disimpan');
const cd=await c.newCDPSession(p),sentuh=(t,a)=>cd.send('Input.dispatchTouchEvent',{type:t,touchPoints:a.map(([x,y])=>({x,y}))});
const geser=async(n,dx)=>{const b=await p.locator('.trx',{hasText:n}).boundingBox(),x=b.x+b.width*.8,y=b.y+b.height/2;await sentuh('touchStart',[[x,y]]);for(let i=1;i<=10;i++){await sentuh('touchMove',[[x+dx*i/10,y]]);await jeda(40)}await jeda(150);await sentuh('touchEnd',[]);await jeda(700)};
await jeda(300);await geser('Parkir',-60);await cek('','geser dikit terus dilepas');await geser('Parkir',-200);await cek(SI+' '+H,'geser sampai kehapus');
await p.tap('nav >> text=Setelan');await ambil();const k=p.locator('#getaran input');ok(await k.isChecked(),'awalnya nyala');await p.locator('#getaran').scrollIntoViewIfNeeded();await jeda(300);await p.locator('#getaran').screenshot({path:S+'g1.png'});
await p.locator('#getaran label').tap();ok(!await k.isChecked(),'dimatiin');await cek(P,'pencetan terakhir');await p.tap('nav >> text=Catat');await cek('','habis dimatiin: diam');
await p.reload();await p.waitForSelector('text=Pilih screenshot');await p.tap('nav >> text=Setelan');await cek('','dibuka lagi: tetep diam');ok(!await k.isChecked(),'pilihannya keinget');await p.locator('#getaran label').tap();await cek(J,'dinyalain: langsung kerasa');
// data lama belum punya pilihannya
await p.evaluate(()=>{const K='catatan-pengeluaran-v1',d=JSON.parse(localStorage.getItem(K));delete d.getar;localStorage.setItem(K,JSON.stringify(d))});await p.reload();await p.waitForSelector('text=Pilih screenshot');await p.tap('nav >> text=Ringkasan');await cek(P,'data lama: nyala');
// browser yang gak bisa getar
const c2=await br.newContext({...devices['Pixel 7'],locale:'id-ID'});await c2.addInitScript(()=>{delete Navigator.prototype.vibrate});const q=await c2.newPage();q.on('pageerror',e=>ok(false,'error '+e.message));await q.goto(HAL);await q.tap('nav >> text=Setelan');await q.waitForSelector('#versi');ok(await q.locator('#getaran').count()===0,'HP yang gak bisa getar: pilihannya gak muncul');
await br.close();console.log(g?g+' GAGAL':'semua lolos');process.exit(0)
