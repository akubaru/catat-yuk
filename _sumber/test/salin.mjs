// Skrip yang disalin dari halaman bawa tanggal mulai, pos, dan anggaran di HP, dan sheet bikinannya langsung cocok.
import { HAL, S, CHROME, setel } from './alat.mjs';
import { chromium, devices } from 'playwright';import {createRequire} from 'module';const G=createRequire(import.meta.url)('./palsu/google.cjs');
let g=0;const ok=(c,m)=>{if(!c)g++;console.log(c?'ok  ':'GAGAL',m)};
const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']}),c=await br.newContext({...devices['Pixel 7'],locale:'id-ID',timezoneId:'Asia/Jakarta',permissions:['clipboard-read','clipboard-write']});
const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>ok(false,'error '+e.message));
await p.goto(HAL);await p.waitForSelector('text=Pilih screenshot');const K='catatan-pengeluaran-v1',aneh="Jajan $& 'enak' \"$1\"";
await p.evaluate(([K,aneh])=>localStorage.setItem(K,JSON.stringify({v:1,trx:[{id:'a1b2c3d4',tgl:'2026-12-27',nama:'Zxqwarung',pos:'Internet',jml:5000,ubah:1}],anggaran:{Air:150000,[aneh]:70000},tambahan:[aneh,'Dana tabungan'],mulai:25,nama:{'Uang istri':'Keluarga'},sembunyi:['BPJS','Internet'],bahasa:'id'})),[K,aneh]);await p.reload();await p.waitForSelector('text=Pilih screenshot');
await p.click('nav >> text=Setelan');await setel(p,'sheet');await p.locator('.tab.aktif button:has-text("Sambungin")').click();await p.waitForSelector('text=buatSheet');await p.waitForTimeout(400);await p.screenshot({path:S+'z1.png'});await p.click('text=Salin skrip');await p.waitForSelector('text=Skrip disalin');
const isi=await p.evaluate(()=>navigator.clipboard.readText()),jam=class extends Date{constructor(...a){a.length?super(...a):super('2026-12-27T10:00:00+07:00')}},files=[],d=G.dunia(files,undefined,{isi,Date:jam});d.box.buatSheet();
ok(files.length===1&&files[0].nama==='Keuangan Januari 2027 (25 Des - 24 Jan)','ikut tanggal mulai: '+files[0]?.nama);const r=d.post({aksi:'pasang',kunci:'a'.repeat(64),hari:'2026-12-27',kode:d.kode()}),n=r.pos.map(x=>x.pos);
ok(n.includes('Keluarga')&&!n.includes('Uang istri'),'pakai nama ganti');ok(n.includes(aneh)&&r.pos.find(x=>x.pos===aneh).anggaran===70000&&r.pos.find(x=>x.pos==='Air').anggaran===150000,'pos sendiri dan anggarannya, tanda aneh aman');
ok(!n.includes('BPJS')&&n.includes('Internet'),'yang disembunyiin gak ikut, kecuali masih dipakai catatan');ok(!n.some(x=>/tabungan/i.test(x)),'tabungan gak ikut');ok(new Set(n).size===n.length,'gak ada yang dobel');ok(!isi.includes('Zxqwarung'),'catatannya gak kebawa ke skrip');
await br.close();console.log(g?g+' GAGAL':'semua lolos');process.exit(0)
