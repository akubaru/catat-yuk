// Jalanin semua tes satu-satu. Pakai: npm run tes, atau npm run tes admin pwa
import { spawnSync } from 'child_process'; import { AKAR } from './alat.mjs';
const S = ['skrip.cjs', 'skrip-rapi.cjs', 'aman.cjs', 'pindah.mjs', 'skrip-buat.cjs', 'salin.mjs', 'bank.cjs', 'alur.mjs', 'baru.mjs', 'sulit.mjs', 'pos.mjs', 'tabungan.mjs', 'admin.mjs', 'harian.mjs', 'sambung.mjs', 'pwa.mjs', 'bahasa.mjs', 'hapus.mjs', 'atur.mjs', 'cari.mjs', 'bagikan.mjs', 'banding.mjs', 'rutin.mjs', 'rapi.mjs', 'getar.mjs', 'gaya.mjs', 'tunai.mjs', 'struk.mjs', 'tambah.mjs', 'geser.mjs', 'laci.mjs', 'simpanan.mjs', 'versi-skrip.mjs', 'cocok.mjs', 'kunci.mjs', 'lengket.mjs', 'folder.mjs'], pilih = process.argv.slice(2);
let gagal = 0;
for (const f of S.filter(f => !pilih.length || pilih.includes(f.split('.')[0]))) {
  const t = Date.now(), r = spawnSync(process.execPath, ['test/' + f], { cwd: AKAR, encoding: 'utf8', timeout: 300000 }), o = r.stdout + r.stderr;
  const lolos = r.status === 0 && !/GAGAL/.test(o) && /semua lolos|(\d+)\/\1 lolos/.test(o); if (!lolos) gagal++;
  console.log((lolos ? 'lolos ' : 'GAGAL ') + f.padEnd(14) + Math.round((Date.now() - t) / 1000) + ' dtk'); if (!lolos) console.log(o.split('\n').filter(x => !/^ok /.test(x)).slice(-25).join('\n'));
}
console.log(gagal ? gagal + ' kelompok tes gagal' : 'Semua kelompok tes lolos'); process.exit(gagal ? 1 : 0);
