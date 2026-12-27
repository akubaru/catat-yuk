// Kondisi susah: simpanan ditolak, worker ditolak, mode gelap, layar kecil, batal di tengah.
import { HAL, S, TMP, CHROME, setel } from './alat.mjs';
import { chromium, devices } from 'playwright'; import fs from 'fs';
const F=HAL;let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
async function hal(init,o={}){const c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',acceptDownloads:true,...o});if(init)await c.addInitScript(init);const p=await c.newPage();p.on('pageerror',e=>{ok(false,'error '+e.message)});p.on('dialog',d=>d.accept());await p.goto(F);await p.waitForSelector('text=Pilih screenshot');return p}
const tolakLS=()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('x','SecurityError')}});
await Promise.all([(async()=>{
 const p=await hal(tolakLS);await p.click('#tambah');await p.click('#menu >> text=Ketik cepat');await p.fill('#lembar textarea','kopi 20rb');await p.click('text=Lanjut cek');await p.click('.kaki button');await p.waitForSelector('text=Catatan pertama');await p.reload();await p.waitForSelector('.trx');ok(true,'localStorage ditolak: pindah ke IndexedDB, tetep kesimpen');
})(),(async()=>{
 const p=await hal(()=>{Object.defineProperty(window,'localStorage',{get(){throw new DOMException('x','SecurityError')}});Object.defineProperty(window,'indexedDB',{get(){throw new DOMException('x','SecurityError')}})});ok(await p.locator('text=Chrome gak ngasih').count()==1,'dua-duanya ditolak: ada peringatan');await p.screenshot({path:S+'9-tanpa.png'});
 await p.click('#tambah');await p.click('#menu >> text=Ketik cepat');await p.fill('#lembar textarea','kopi 20rb');await p.click('text=Lanjut cek');await p.click('.kaki button');ok(await p.locator('.trx').count()==1,'tetep bisa nyatet');await p.click('nav >> text=Setelan');await setel(p,'cadangan');const [d]=await Promise.all([p.waitForEvent('download'),p.click('button:has-text("Simpan cadangan")')]);await d.saveAs(TMP+'c2.json');await p.reload();await p.setInputFiles('#pulih',TMP+'c2.json');await p.waitForSelector('text=1 catatan balik');ok(true,'balik lewat berkas cadangan');
})(),(async()=>{
 const p=await hal(()=>{window.Worker=function(){throw new Error('x')}});await p.setInputFiles('#berkas','test/contoh/04-ewallet.png');await p.waitForSelector('h1:text-is("Cek dulu")',{timeout:90000});ok(await p.locator('.kartu').count()==8,'tanpa worker tetep kebaca 8');ok(await p.evaluate(()=>Pembaca.cara())=='langsung','cara langsung');
})(),(async()=>{
 const p=await hal(null,{colorScheme:'dark',viewport:{width:320,height:640}});await p.setInputFiles('#berkas','test/contoh/22-mybca-gelap.png');await p.waitForSelector('text=Baca gambar');await p.click('text=Batal');await p.waitForTimeout(500);ok(await p.locator('#lembar').isHidden(),'batal');
 await p.setInputFiles('#berkas',['test/contoh/22-mybca-gelap.png','test/contoh/14-transfer.png']);await p.waitForSelector('h1:text-is("Cek dulu")',{timeout:90000});ok(await p.locator('.kartu').count()==10,'habis batal bisa baca lagi: '+await p.locator('.kartu').count());ok(await p.locator('.kartu',{hasText:'Biaya admin transfer'}).count()==1,'biaya transfer jadi baris sendiri');await p.waitForTimeout(400);await p.screenshot({path:S+'10-gelap.png'});
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.getElementById('lembar').scrollWidth<=innerWidth),'gak melebar di layar 320');
 await p.locator('.kartu.ringkas >> text=Ubah').first().click();await p.screenshot({path:S+'11-ubah.png'});await p.locator('select[aria-label="Cara baca gambar 2"]').selectOption('daftar');ok(await p.locator('.kartu').count()>=9,'ganti cara baca');
 await p.click('.kaki button');await p.click('nav >> text=Ringkasan');await p.screenshot({path:S+'12-ringkas.png'});
})()]);
await br.close();console.log(g?'ADA GAGAL':'semua lolos');
