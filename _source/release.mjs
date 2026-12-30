// Salin hasil bangun ke akar repo, yaitu berkas yang ditampilin situs. Dua berkas ini harus selalu naik bareng.
import fs from 'fs'; import { fileURLToPath } from 'url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const b = f => fs.readFileSync(f, 'utf8'), html = b('dist/pwa/index.html'), sw = b('dist/pwa/sw.js'), lama = b('../index.html');
const rilis = s => (/name="rilis" content="([0-9a-f]{12})"/.exec(s) || [])[1], versi = s => (/VERSI = '([^'(]+?) \(/.exec(s) || [])[1];
if (!rilis(html) || !sw.includes(`VER = '${rilis(html)}'`)) throw Error('Nomor rilis index.html dan sw.js gak sama. Bangun ulang dulu.');
if (rilis(html) === rilis(lama)) { console.log('Rilisnya sama kayak yang tampil (' + versi(lama) + '), gak ada yang disalin.'); process.exit(0); }
if (versi(html) === versi(lama)) throw Error('Isinya berubah tapi version.txt masih ' + versi(lama) + '. Naikin dulu nomornya.');
for (const f of ['index.html', 'sw.js']) fs.copyFileSync('dist/pwa/' + f, '../' + f);
console.log('Disalin: versi ' + versi(lama) + ' jadi ' + versi(html) + '. Tinggal commit index.html, sw.js, dan perubahan di _source.');
