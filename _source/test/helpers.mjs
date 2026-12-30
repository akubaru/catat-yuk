// Tempat dan browser buat semua tes, biar jalan dari folder mana aja.
import fs from 'fs'; import http from 'http'; import os from 'os'; import path from 'path'; import { fileURLToPath } from 'url';
export const AKAR = fileURLToPath(new URL('../', import.meta.url));
process.chdir(AKAR);
// Halamannya dibuka lewat server lokal, sama kayak pengguna. Lewat file:// Chromium kadang ngasih simpanan kosong habis dimuat ulang, jadi tesnya gagal acak.
const JENIS = { html: 'text/html; charset=utf-8', js: 'text/javascript', png: 'image/png', webmanifest: 'application/manifest+json' };
const server = http.createServer((q, a) => {
  const f = path.basename(q.url.split('?')[0]) || 'index.html';
  fs.readFile(AKAR + 'dist/pwa/' + f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': JENIS[f.split('.').pop()] || 'text/plain' }); a.end(e ? '' : d); });
});
await new Promise(ok => server.listen(0, '127.0.0.1', ok)); server.unref(); // unref: tes yang udah selesai gak ketahan server
export const HAL = `http://127.0.0.1:${server.address().port}/`;
export const S = AKAR + 'tmp/tangkap/'; fs.mkdirSync(S, { recursive: true });
export const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'catat-')) + '/';
export const VERSI = fs.readFileSync(AKAR + 'version.txt', 'utf8').replace(/ \(.*/s, '').trim();
// Urutannya: CHROMIUM=/alamat/chrome kalau diisi, lalu Chromium dari paket npm (gak perlu unduhan Playwright).
export const CHROME = process.env.CHROMIUM || await (await import('@sparticuz/chromium')).default.executablePath();
// Buka satu baris di Setelan kalau belum kebuka.
export const setel = async (p, k) => { const b = p.locator('[data-setel=' + k + ']'); await b.waitFor(); if (await b.getAttribute('aria-expanded') !== 'true') { await b.click(); await p.waitForTimeout(400); } };
// Pindah tab. Kalau menunya lagi nyusut gara-gara digulir, ikonnya dipencet dulu.
export const keTab = async (p, t, c = 'click') => { if (await p.evaluate(() => document.documentElement.classList.contains('ciut'))) { await p[c]('nav button[aria-current]'); await p.waitForSelector('html:not(.ciut)'); } await p[c]('nav >> text=' + t); };
// Cek dulu: lipatan Gak dicatat dibuka, terus kartunya dibuka kalau masih ringkas.
export const lipatan = async p => { const b = p.locator('button.judul-b[aria-expanded=false]'); if (await b.isVisible()) { await b.click(); await p.waitForTimeout(350); } };
export const bukaK = async (p, k) => { if (!await k.isVisible()) await lipatan(p); const b = k.locator('.kepala'); if (await b.getAttribute('aria-expanded') !== 'true') { await b.click(); await p.waitForTimeout(450); } };
