// Bikin screenshot karangan, baca pakai mesin aslinya, terus cocokin. Beberapa menit. Butuh huruf Roboto di komputer biar angkanya sebanding.
import { spawnSync, spawn } from 'child_process'; import { AKAR } from './alat.mjs';
const jalan = a => new Promise(o => { const p = spawn(process.execPath, a, { cwd: AKAR, stdio: ['ignore', 'pipe', 'inherit'] }); let s = ''; p.stdout.on('data', x => s += x); p.on('close', k => { if (k) throw Error(a.join(' ') + ' gagal'); o(s); }); });
const BUAT = { shots: ['test/gen.mjs'], panjang: ['test/gen-panjang.mjs', '7'], aktivitas: ['test/gen-aktivitas.mjs'], tujuh: ['test/gen-aktivitas.mjs', 'tujuh'], kasir: ['test/gen-kasir.mjs'] }, pilih = process.argv.slice(2);
for (const n of Object.keys(BUAT).filter(n => !pilih.length || pilih.includes(n))) {
  await jalan(BUAT[n]); await Promise.all([0, 1, 2, 3].map(i => jalan(['test/lab.mjs', 'ind', '11', n, i + '/4'])));
  console.log('== ' + n + '\n' + (await jalan(n === 'kasir' ? ['test/nilai-kasir.cjs', n, n] : ['test/nilai.cjs', n])).trim());
}
console.log(spawnSync(process.execPath, ['test/bank.cjs'], { cwd: AKAR, encoding: 'utf8' }).stdout);
