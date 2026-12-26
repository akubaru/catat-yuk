// Tempat dan browser buat semua tes, biar jalan dari folder mana aja.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
export const AKAR = fileURLToPath(new URL('../', import.meta.url));
process.chdir(AKAR);
export const HAL = pathToFileURL(AKAR + 'jadi/catatan-pengeluaran.html').href;
export const S = AKAR + 'uji/tangkap/'; fs.mkdirSync(S, { recursive: true });
export const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'catat-')) + '/';
export const VERSI = fs.readFileSync(AKAR + 'versi.txt', 'utf8').trim().split(' ')[0];
// Urutannya: CHROMIUM=/alamat/chrome kalau diisi, lalu Chromium dari paket npm (gak perlu unduhan Playwright).
export const CHROME = process.env.CHROMIUM || await (await import('@sparticuz/chromium')).default.executablePath();
