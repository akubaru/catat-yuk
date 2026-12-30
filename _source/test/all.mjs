// Jalanin semua tes satu-satu. Pakai: npm test, atau npm test fee pwa
import { spawnSync } from 'child_process'; import { AKAR } from './helpers.mjs';
const S = ['script.cjs', 'script-cleanup.cjs', 'security.cjs', 'migrate.mjs', 'script-create.cjs', 'copy-script.mjs', 'bank.cjs', 'flow.mjs', 'first-run.mjs', 'edge-cases.mjs', 'category.mjs', 'savings.mjs', 'fee.mjs', 'daily.mjs', 'connect.mjs', 'pwa.mjs', 'language.mjs', 'delete.mjs', 'settings.mjs', 'search.mjs', 'share.mjs', 'compare.mjs', 'recurring.mjs', 'sheet-cleanup.mjs', 'match-sheet.mjs', 'vibrate.mjs', 'style.mjs', 'cash.mjs', 'receipt.mjs', 'parallel.mjs', 'curved.mjs', 'excel.mjs', 'add.mjs', 'drag.mjs', 'drawer.mjs', 'storage.mjs', 'script-versions.mjs', 'match.mjs', 'check.mjs', 'locked-backup.mjs', 'sticky.mjs', 'folder.mjs', 'apk.mjs', 'guide.mjs', 'cloud.mjs'], pilih = process.argv.slice(2);
const asing = pilih.filter(n => !S.some(f => f.split('.')[0] === n)); if (asing.length) { console.log('GAGAL gak ada kelompok: ' + asing.join(', ')); process.exit(1); }
let gagal = 0;
for (const f of S.filter(f => !pilih.length || pilih.includes(f.split('.')[0]))) {
  const t = Date.now(), r = spawnSync(process.execPath, ['test/' + f], { cwd: AKAR, encoding: 'utf8', timeout: 300000 }), o = r.stdout + r.stderr;
  const lolos = r.status === 0 && !/GAGAL/.test(o) && /semua lolos|(\d+)\/\1 lolos/.test(o); if (!lolos) gagal++;
  console.log((lolos ? 'lolos ' : 'GAGAL ') + f.padEnd(14) + Math.round((Date.now() - t) / 1000) + ' dtk'); if (!lolos) console.log(o.split('\n').filter(x => !/^ok /.test(x)).slice(-25).join('\n'));
}
console.log(gagal ? gagal + ' kelompok tes gagal' : 'Semua kelompok tes lolos'); process.exit(gagal ? 1 : 0);
