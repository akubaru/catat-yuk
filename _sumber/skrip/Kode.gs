/**
 * Penghubung catatan pengeluaran ke Google Sheets.
 * Tugasnya nambah baris di "Catatan transaksi", baca ringkasan sheet, dan ngerapiin baris kirimannya sendiri
 * waktu catatannya dihapus atau diubah di HP.
 * Baris yang kamu ketik sendiri gak pernah disentuh. Baris kiriman juga dibiarin kalau isinya udah kamu ubah di
 * sheet, ada kembarannya, atau ada isi lain di baris yang sama.
 *
 * Ganti HP atau kuncinya bocor? Pilih fungsi resetKunci di atas, pencet Jalankan, lalu sambungin lagi dari halaman.
 */

// Diisi cuma kalau sheet gak ketemu otomatis. Contoh: ['https://docs.google.com/spreadsheets/d/.../edit']
var LINK_SHEET = [];

var VERSI = 2; // dibaca halaman, biar tau skripnya udah bisa ngerapiin baris atau belum
var KEPALA = ['Keterangan', 'Tanggal', 'Pos', 'Jumlah', 'Catatan'];
var BULAN = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, agt: 8, ags: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };

function resetKunci() {
  PropertiesService.getScriptProperties().deleteProperty('kunci');
}

// Jalankan sekali dari editor buat ngasih izin sekaligus mastiin sheet-nya ketemu.
function cekSheet() {
  var s = daftarPeriode_();
  Logger.log(s.length ? 'Ketemu:\n' + s.map(function (p) { return p.nama; }).join('\n') : 'Belum ada file yang namanya kayak "Keuangan Januari 2027 (25 Des - 24 Jan)".');
}

function doGet() {
  return ContentService.createTextOutput('Penghubungnya jalan. Tempel alamat halaman ini di Setelan halaman catatan.');
}

function doPost(e) {
  var h;
  try {
    h = layani_(JSON.parse(e.postData.contents));
    h.ok = true;
  } catch (g) {
    h = { ok: false, kode: g.kode || 'skrip', pesan: g.kode ? g.message : 'Skrip di Google error: ' + g.message };
  }
  return ContentService.createTextOutput(JSON.stringify(h)).setMimeType(ContentService.MimeType.JSON);
}

function galat_(kode, pesan) { var g = new Error(pesan); g.kode = kode; return g; }

function layani_(d) {
  var P = PropertiesService.getScriptProperties(), L = LockService.getScriptLock();
  if (!L.tryLock(25000)) throw galat_('sibuk', 'Sheet-nya lagi dipakai kiriman lain. Coba lagi sebentar.');
  try {
    var kunci = P.getProperty('kunci');
    if (typeof d.kunci !== 'string' || !/^[0-9a-f]{64}$/.test(d.kunci)) throw galat_('kunci', 'Kuncinya gak cocok.');
    if (d.aksi === 'pasang' && !kunci) { P.setProperty('kunci', d.kunci); kunci = d.kunci; }
    if (d.kunci !== kunci) throw galat_('kunci', 'Skrip ini udah terpasang ke HP atau Chrome lain.');
    if (d.aksi === 'pasang' || d.aksi === 'lihat') return lihat_(String(d.hari || ''));
    if (d.aksi === 'cek') return proses_(d.baris, false);
    if (d.aksi === 'kirim') return proses_(d.baris, true);
    if (d.aksi === 'hapus') return rapikan_(d.baris, true);
    if (d.aksi === 'ubah') return rapikan_(d.baris, false);
    throw galat_('aksi', 'Permintaannya gak dikenal.');
  } finally { L.releaseLock(); }
}

// ---------- Cari file periode dari namanya: "Keuangan Januari 2027 (25 Des - 24 Jan)" ----------
function bacaNama_(nama) {
  var m = /^\s*Keuangan\s+[A-Za-z]+\s+(\d{4})\s*\(\s*(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s*[-–—]\s*(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s*\)\s*$/.exec(nama);
  if (!m) return null;
  var ba = BULAN[m[3].toLowerCase()], bz = BULAN[m[5].toLowerCase()], th = +m[1];
  if (!ba || !bz) return null;
  // Tahun di nama ikut bulan akhir. Kalau mulainya Des dan akhirnya Jan, awalnya tahun sebelumnya.
  return { a: iso_(ba > bz ? th - 1 : th, ba, +m[2]), z: iso_(th, bz, +m[4]) };
}
function iso_(t, b, h) { return t + '-' + ('0' + b).slice(-2) + '-' + ('0' + h).slice(-2); }

function daftarPeriode_() {
  var isi = [], ada = {};
  var masuk = function (id, nama) { var p = bacaNama_(nama); if (p && !ada[id]) { ada[id] = 1; isi.push({ id: id, nama: nama, a: p.a, z: p.z }); } };
  LINK_SHEET.forEach(function (l) { var m = /\/d\/([\w-]+)/.exec(l); if (m) masuk(m[1], SpreadsheetApp.openById(m[1]).getName()); });
  if (!isi.length) {
    var q = "name contains 'Keuangan' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false and 'me' in owners", t = null;
    do {
      var r = Drive.Files.list({ q: q, pageSize: 100, pageToken: t, fields: 'nextPageToken, files(id, name)' });
      (r.files || []).forEach(function (f) { masuk(f.id, f.name); });
      t = r.nextPageToken;
    } while (t);
  }
  return isi.sort(function (x, y) { return x.a < y.a ? 1 : -1; });
}

// ---------- Kenali isi sheet dari tulisan kepalanya, bukan dari nomor baris ----------
function buka_(p) {
  var ss = SpreadsheetApp.openById(p.id), ketemu = [];
  ss.getSheets().forEach(function (sh) {
    var bn = sh.getLastRow(), kn = sh.getLastColumn();
    if (!bn || kn < 5) return;
    var v = sh.getRange(1, 1, bn, kn).getValues();
    for (var i = 0; i < bn; i++) for (var j = 0; j + 5 <= kn; j++) {
      if (KEPALA.every(function (k, n) { return String(v[i][j + n]).trim() === k; })) ketemu.push({ ss: ss, sh: sh, v: v, kepala: i, kol: j });
    }
  });
  if (ketemu.length !== 1) throw galat_('bentuk', ketemu.length ? 'Tabel Catatan transaksi ada lebih dari satu di ' + p.nama + '.' : 'Tabel Catatan transaksi gak ketemu di ' + p.nama + '.');
  var s = ketemu[0], zona = ss.getSpreadsheetTimeZone();
  s.nama = p.nama; s.zona = zona; s.baris = []; s.akhir = s.kepala + 1;
  for (var i = s.kepala + 1; i < s.v.length; i++) {
    var b = s.v[i].slice(s.kol, s.kol + 5);
    if (b.every(function (x) { return x === ''; })) continue;
    s.akhir = i + 1;
    var o = isiBaris_(b, zona); o.no = i + 1; s.baris.push(o);
    o.lain = s.v[i].some(function (x, k) { return (k < s.kol || k >= s.kol + 5) && x !== ''; });
  }
  // Tabel Pos, Anggaran, Terpakai, Sisa.
  s.pos = [];
  for (var y = 0; y < s.kepala && !s.pos.length; y++) for (var x = 0; x + 4 <= s.v[y].length; x++) {
    if (['Pos', 'Anggaran', 'Terpakai', 'Sisa'].every(function (k, n) { return String(s.v[y][x + n]).trim() === k; })) {
      for (var r = y + 1; r < s.kepala && String(s.v[r][x]).trim() && !/^total$/i.test(String(s.v[r][x]).trim()); r++) s.pos.push({ pos: String(s.v[r][x]).trim(), anggaran: +s.v[r][x + 1] || 0, terpakai: +s.v[r][x + 2] || 0, sisa: +s.v[r][x + 3] || 0 });
      break;
    }
  }
  return s;
}

function isiBaris_(b, zona) {
  return { ket: String(b[0]), tgl: b[1] instanceof Date ? Utilities.formatDate(b[1], zona, 'yyyy-MM-dd') : String(b[1]), pos: String(b[2]).trim(), jumlah: +b[3] || 0, cat: String(b[4]) };
}

function lihat_(hari) {
  var d = daftarPeriode_();
  if (!d.length) throw galat_('kosong', 'Belum ada file yang namanya kayak "Keuangan Januari 2027 (25 Des - 24 Jan)".');
  var pas = d.filter(function (p) { return p.a <= hari && hari <= p.z; });
  if (pas.length > 1) throw galat_('ganda', 'Ada ' + pas.length + ' file buat periode yang sama. Ganti nama atau hapus salinannya dulu.');
  var p = pas[0] || d[0], s = buka_(p);
  return { versi: VERSI, nama: p.nama, tab: s.sh.getName(), a: p.a, z: p.z, lewat: !pas.length, link: s.ss.getUrl(), pos: s.pos, terakhir: s.baris.slice(-10).reverse() };
}

// ---------- Tambah baris ----------
function bersih_(s, n) { // teks aja: awalan rumus dibuang supaya gak dijalanin sheet
  return String(s === undefined || s === null ? '' : s).replace(/[\u0000-\u001f]+/g, ' ').replace(/^[\s=+\-@']+/, '').trim().slice(0, n);
}
function ket_(s) { return bersih_(s, 200) || 'Tanpa keterangan'; }
function terkirim_(P, id) { var h = {}; for (var i = 0; ; i++) { var v = P.getProperty('kirim:' + id + ':' + i); if (v === null) break; v.split(',').forEach(function (x) { if (x) h[x] = 1; }); } return h; }
function catat_(P, id, baru) {
  var i = 0, v; while (P.getProperty('kirim:' + id + ':' + (i + 1)) !== null) i++;
  v = (P.getProperty('kirim:' + id + ':' + i) || '').split(',').filter(String);
  baru.forEach(function (x) { if (v.length >= 200) { P.setProperty('kirim:' + id + ':' + i, v.join(',')); i++; v = []; } v.push(x); });
  P.setProperty('kirim:' + id + ':' + i, v.join(','));
}
// Kalau kiriman sebelumnya putus di tengah, cocokin dulu: barisnya jadi ketulis atau nggak.
function bereskan_(P, id, s) {
  var j = P.getProperty('jeda:' + id); if (!j) return;
  j = JSON.parse(j);
  var ada = j.every(function (r) { return s.baris.some(function (b) { return b.no === r.no && b.tgl === r.tgl && b.jumlah === r.jumlah; }); });
  if (ada) catat_(P, id, j.map(function (r) { return r.id; }));
  P.deleteProperty('jeda:' + id);
}

function proses_(masuk, tulis) {
  if (!Array.isArray(masuk) || !masuk.length || masuk.length > 100) throw galat_('isi', 'Jumlah barisnya gak wajar.');
  var P = PropertiesService.getScriptProperties(), daftar = daftarPeriode_(), file = {}, hasil = [], lihatId = {};
  masuk.forEach(function (b) {
    var id = String(b.id || ''), r = { id: id };
    hasil.push(r);
    var t = /^(\d{4})-(\d\d)-(\d\d)$/.exec(b.tgl), n = Number(b.jumlah);
    if (!/^[a-z0-9]{6,40}$/i.test(id) || lihatId[id] || !t || !(n > 0) || n > 1e11 || Math.round(n) !== n) { r.status = 'salah'; return; }
    lihatId[id] = 1;
    var p = daftar.filter(function (x) { return x.a <= b.tgl && b.tgl <= x.z; });
    if (p.length !== 1) { r.status = p.length ? 'ganda' : 'tanpa_sheet'; return; }
    p = p[0]; r.file = p.id;
    var f = file[p.id] || (file[p.id] = { p: p, antre: [], s: buka_(p) });
    if (!f.kirim) { bereskan_(P, p.id, f.s); f.kirim = terkirim_(P, p.id); }
    if (f.kirim[id]) { r.status = 'sudah'; return; }
    var pos = String(b.pos || '').trim();
    if (!f.s.pos.some(function (x) { return x.pos === pos; })) { r.status = 'pos_asing'; return; }
    var sama = f.s.baris.filter(function (x) { return x.tgl === b.tgl && x.pos === pos && x.jumlah === n; })[0];
    if (sama && b.paksa !== true) { r.status = 'mirip'; r.mirip = { no: sama.no, ket: sama.ket }; return; }
    r.status = 'baru'; r.no = f.s.akhir + f.antre.length + 1;
    f.antre.push({ r: r, id: id, tgl: b.tgl, t: t, n: n, pos: pos, ket: ket_(b.ket), cat: bersih_(b.cat, 500) });
  });
  var out = { hasil: hasil, sheet: {} };
  Object.keys(file).forEach(function (id) {
    var f = file[id]; out.sheet[id] = { nama: f.p.nama, tab: f.s.sh.getName() };
    if (tulis && f.antre.length) tulis_(P, id, f);
  });
  return out;
}

function tulis_(P, id, f) {
  var sh = f.s.sh, mulai = f.s.akhir + 1, n = f.antre.length, kurang = mulai + n - 1 - sh.getMaxRows();
  if (kurang > 0) sh.insertRowsAfter(sh.getMaxRows(), kurang);
  var w = sh.getRange(mulai, f.s.kol + 1, n, 5);
  if (!w.isBlank()) throw galat_('isi_ada', 'Baris tujuannya ternyata udah ada isinya, jadi gak ada yang ditulis.');
  // Tanggal ditulis sebagai nomor hari, jadi gak kegeser beda zona waktu.
  var nilai = f.antre.map(function (a) { return [a.ket, Math.round((Date.UTC(+a.t[1], a.t[2] - 1, +a.t[3]) - Date.UTC(1899, 11, 30)) / 864e5), a.pos, a.n, a.cat]; });
  P.setProperty('jeda:' + id, JSON.stringify(f.antre.map(function (a, i) { return { id: a.id, no: mulai + i, tgl: a.tgl, jumlah: a.n }; })));
  w.setValues(nilai);
  var ft = sh.getRange(mulai, f.s.kol + 2, n, 1), fj = sh.getRange(mulai, f.s.kol + 4, n, 1);
  if (!/[dy]/i.test(ft.getNumberFormat())) ft.setNumberFormat('d mmm yyyy');
  if (!/Rp/.test(fj.getNumberFormat())) fj.setNumberFormat('"Rp"#,##0;-"Rp"#,##0;"-"');
  SpreadsheetApp.flush();
  catat_(P, id, f.antre.map(function (a) { return a.id; }));
  P.deleteProperty('jeda:' + id);
  f.antre.forEach(function (a, i) { a.r.status = 'terkirim'; a.r.no = mulai + i; });
}

// ---------- Hapus baris, atau ganti keterangannya ----------
// Cuma baris yang dulu dikirim halaman (id-nya kecatat) dan isinya masih persis kayak waktu dikirim.
// Ragu sedikit aja, barisnya dibiarin dan alasannya dibalikin ke halaman.
function rapikan_(masuk, hapus) {
  if (!Array.isArray(masuk) || !masuk.length || masuk.length > 100) throw galat_('isi', 'Jumlah barisnya gak wajar.');
  var P = PropertiesService.getScriptProperties(), daftar = daftarPeriode_(), file = {}, hasil = [], lihatId = {};
  masuk.forEach(function (b) {
    var id = String(b.id || ''), r = { id: id }, n = Number(b.jumlah);
    hasil.push(r);
    if (!/^[a-z0-9]{6,40}$/i.test(id) || lihatId[id] || !/^\d{4}-\d\d-\d\d$/.test(b.tgl) || !(n > 0)) { r.status = 'salah'; return; }
    lihatId[id] = 1;
    var p = daftar.filter(function (x) { return x.a <= b.tgl && b.tgl <= x.z; });
    if (p.length !== 1) { r.status = p.length ? 'ganda' : 'tanpa_sheet'; return; }
    p = p[0];
    var f = file[p.id] || (file[p.id] = { antre: [], s: buka_(p) }), pos = String(b.pos || '').trim();
    if (!f.kirim) { bereskan_(P, p.id, f.s); f.kirim = terkirim_(P, p.id); }
    if (!f.kirim[id]) { r.status = 'asing'; return; }
    if (!f.s.pos.some(function (x) { return x.pos === pos; })) { r.status = 'pos_asing'; return; }
    var sama = f.s.baris.filter(function (x) { return !x.dipakai && x.tgl === b.tgl && x.pos === pos && x.jumlah === n; });
    var pas = sama.filter(function (x) { return x.ket === ket_(b.ket); });
    // Kiriman yang keulang: keterangannya udah keganti waktu jawaban sebelumnya putus.
    if (!hapus && !pas.length) pas = sama.filter(function (x) { return x.ket === ket_(b.ketBaru); });
    if (pas.length !== 1) { r.status = pas.length ? 'kembar' : sama.length ? 'beda' : 'hilang'; return; }
    if (hapus && pas[0].lain) { r.status = 'ada_lain'; return; }
    pas[0].dipakai = true; f.antre.push({ r: r, x: pas[0], b: b });
  });
  Object.keys(file).forEach(function (id) {
    var s = file[id].s, sh = s.sh;
    // Dari bawah ke atas, biar nomor baris yang belum dikerjain gak kegeser.
    file[id].antre.sort(function (m, n) { return n.x.no - m.x.no; }).forEach(function (a) {
      try {
        var x = a.x, kini = isiBaris_(sh.getRange(x.no, s.kol + 1, 1, 5).getValues()[0], s.zona);
        // Dibaca sekali lagi tepat sebelum disentuh, siapa tau sheet-nya lagi kamu edit.
        if (['ket', 'tgl', 'pos', 'jumlah', 'cat'].some(function (k) { return kini[k] !== x[k]; })) { a.r.status = 'beda'; return; }
        if (hapus) { sh.deleteRow(x.no); a.r.status = 'dihapus'; return; }
        var catBaru = bersih_(a.b.catBaru, 500);
        if (x.ket !== ket_(a.b.ketBaru)) sh.getRange(x.no, s.kol + 1, 1, 1).setValues([[ket_(a.b.ketBaru)]]);
        // Kolom Catatan yang kamu isi sendiri di sheet gak ditimpa.
        if (x.cat === bersih_(a.b.cat, 500) && x.cat !== catBaru) sh.getRange(x.no, s.kol + 5, 1, 1).setValues([[catBaru]]);
        a.r.status = 'diubah';
      } catch (g) { a.r.status = 'gagal'; }
    });
  });
  SpreadsheetApp.flush();
  return { hasil: hasil };
}
