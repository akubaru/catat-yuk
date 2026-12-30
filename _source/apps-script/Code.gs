/**
 * Penghubung catatan pengeluaran ke Google Sheets.
 * Tugasnya nambah baris di "Catatan transaksi", baca ringkasan sheet, dan ngerapiin baris kirimannya sendiri
 * waktu catatannya dihapus atau diubah di HP. Kalau kamu minta dari HP, bisa juga bikin file buat periode yang
 * belum ada, dan ganti angka di kolom Anggaran.
 * Baris yang kamu ketik sendiri gak pernah disentuh. Baris kiriman juga dibiarin kalau isinya udah kamu ubah di
 * sheet, ada kembarannya, atau ada isi lain di baris yang sama.
 *
 * Belum punya sheet-nya, atau periodenya udah ganti? Pilih fungsi buatSheet di atas, pencet Jalankan.
 * Nyambungin HP, ganti HP, atau pindah alamat? Pilih fungsi kodeSambung, pencet Jalankan, lalu ketik kodenya di halaman.
 * HP hilang atau kuncinya bocor? Pilih fungsi resetKunci, pencet Jalankan. Semua HP langsung putus.
 */

// Diisi cuma kalau sheet gak ketemu otomatis. Contoh: ['https://docs.google.com/spreadsheets/d/.../edit']
var LINK_SHEET = [];

// Isi sheet yang dibikin buatSheet: tanggal mulai periode, terus nama pos dan anggarannya. Diisi halaman waktu skripnya disalin.
var CONTOH = { mulai: 1, pos: [['Sewa', 0], ['Keluarga', 0], ['Internet', 0], ['Listrik', 0], ['Air', 0], ['Langganan', 0], ['Dapur & makan', 0], ['Transportasi', 0], ['Kebutuhan rumah', 0], ['Laundry', 0], ['Hiburan & pribadi', 0]] };

var VERSI = 6; // dibaca halaman, biar tau skripnya udah bisa apa aja
var KEPALA = ['Keterangan', 'Tanggal', 'Pos', 'Jumlah', 'Catatan'];
var BULAN = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, agt: 8, ags: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };

// Kunci HP cuma disimpan sidiknya, di properti "sidik". Properti "kunci" itu punya skrip versi 1 dan 2: di sana kunci yang
// kosong bisa diisi siapa aja yang tau alamatnya. Jadi jangan pernah dikosongin, soalnya deployment lama masih bacanya.
var DITUTUP = 'ditutup';

// Mutusin semua HP. Habis ini gak ada yang bisa nyambung sebelum kodeSambung dijalankan.
function resetKunci() {
  var P = PropertiesService.getScriptProperties(), L = LockService.getScriptLock();
  L.tryLock(30000); // nunggu kiriman yang lagi jalan. Kalau kelamaan tetep diputus, soalnya ini buat keadaan darurat.
  P.setProperty('kunci', DITUTUP); P.deleteProperty('sidik'); P.deleteProperty('sambung'); L.releaseLock();
  Logger.log('Semua HP udah diputus. Buat nyambungin lagi, jalankan kodeSambung.');
}

// Bikin kode sekali pakai buat nyambungin HP. HP yang lagi nyambung tetep jalan sampai kodenya dipakai.
function kodeSambung() {
  var P = PropertiesService.getScriptProperties(), L = LockService.getScriptLock(), H = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', k = '';
  if (!L.tryLock(25000)) { Logger.log('Skripnya lagi sibuk. Coba lagi sebentar.'); return; }
  try {
    while (k.length < 12) { var u = Utilities.getUuid(); for (var i = 0; i < 8; i += 2) k += H.charAt(parseInt(u.slice(i, i + 2), 16) % 32); }
    if (!P.getProperty('kunci')) P.setProperty('kunci', DITUTUP);
    P.setProperty('sambung', JSON.stringify({ sidik: sidik_(k), habis: Date.now() + 10 * 60000, salah: 0 }));
  } finally { L.releaseLock(); }
  Logger.log('Kode sambung: ' + k.replace(/(.{4})(?=.)/g, '$1-') + '\nBerlaku 10 menit, sekali pakai. Jangan dikasih ke siapa-siapa.');
}
function sidik_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
// Sidiknya kosong berarti terkunci. Kunci dari skrip versi 1 dan 2 sengaja gak diterima, jadi semua HP lewat kode sambung.
function cocok_(P, kunci) { return P.getProperty('sidik') === sidik_(kunci); }
// Batas salahnya cuma buat kode sambung, jadi orang iseng gak bisa bikin HP yang udah nyambung ikut kekunci.
// Dicek dua kali: sebelum ngantre biar kiriman orang asing gak bikin antrean, dan sekali lagi di dalam antrean.
// Di sini gak ada yang ditulis atau dihapus, soalnya di luar antrean bisa nabrak kode yang baru dibikin.
function kodeAktif_(P, k) {
  var j = JSON.parse(P.getProperty('sambung') || 'null');
  if (!k) throw galat_('sambung', 'Isi dulu kode sambungnya. Kodenya didapat dari fungsi kodeSambung di skrip.');
  if (!j || Date.now() > j.habis) throw galat_('sambung', 'Kode sambungnya udah gak berlaku. Jalankan kodeSambung lagi.');
  return j;
}
function rapiKode_(kode) { return String(kode || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20); }
function sambung_(P, kunci, kode) {
  var k = rapiKode_(kode), j = kodeAktif_(P, k);
  if (j.sidik !== sidik_(k)) {
    if (++j.salah >= 5) P.deleteProperty('sambung'); else P.setProperty('sambung', JSON.stringify(j));
    throw galat_('sambung', 'Kode sambungnya salah. Habis 5 kali salah, kodenya hangus.');
  }
  P.deleteProperty('sambung'); P.setProperty('kunci', DITUTUP); P.setProperty('sidik', sidik_(kunci));
}

// Jalankan sekali dari editor buat ngasih izin sekaligus mastiin sheet-nya ketemu.
function cekSheet() {
  var s = daftarPeriode_();
  Logger.log(s.length ? 'Ketemu:\n' + s.map(function (p) { return p.nama; }).join('\n') : 'Belum ada file yang namanya kayak "Keuangan Januari 2027 (25 Des - 24 Jan)". Mau dibikinin? Jalankan buatSheet.');
}

// Bikin file baru buat periode hari ini. File yang udah ada gak disentuh. Pos dan anggarannya ikut file terakhir kalau ada.
function buatSheet() {
  var zona = Session.getScriptTimeZone(), p = periodeBaru_(Utilities.formatDate(new Date(), zona, 'yyyy-MM-dd'), CONTOH.mulai), d = daftarPeriode_();
  var tabrak = d.filter(function (x) { return x.a <= p.z && p.a <= x.z; })[0];
  if (tabrak) { Logger.log('Gak jadi dibikin, tanggalnya udah masuk di file ini: ' + tabrak.nama); return; }
  var pos = CONTOH.pos;
  if (d.length) try { var l = buka_(d[0]).pos.map(function (x) { return [x.pos, x.anggaran]; }); if (l.length) pos = l; } catch (g) {}
  var ss = tulisPeriode_(p, pos);
  Logger.log('Jadi: ' + p.nama + '\n' + ss.getUrl() + (LINK_SHEET.length ? '\nTambahin alamat itu ke LINK_SHEET di atas.' : ''));
}
// Namanya baru dipasang kalau isinya udah lengkap, jadi yang gagal di tengah gak pernah dikira file periode.
function tulisPeriode_(p, pos) {
  var P = PropertiesService.getScriptProperties(), zona = Session.getScriptTimeZone(), ss = SpreadsheetApp.create('Belum jadi, hapus aja: ' + p.nama);
  ss.setSpreadsheetLocale('id_ID'); ss.setSpreadsheetTimeZone(zona); isiContoh_(ss.getSheets()[0], p, pos); ss.rename(p.nama);
  P.setProperty('bikinan', JSON.stringify(bikinan_(P).concat([{ id: ss.getId(), nama: p.nama, waktu: Date.now() }]).slice(-60)));
  return ss;
}
// File yang dibikin skrip ini. Pencarian Drive kadang telat beberapa menit, jadi yang baru dibikin diinget sendiri biar gak dibikin dua kali.
function bikinan_(P) { return JSON.parse(P.getProperty('bikinan') || '[]'); }
function periodeBaru_(hari, mulai) {
  var N = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], t = hari.split('-').map(Number);
  var m = Math.min(28, Math.max(1, Math.round(+mulai) || 1)), b = t[1] - 1 - (t[2] < m ? 1 : 0), a = new Date(Date.UTC(t[0], b, m)), z = new Date(Date.UTC(t[0], b + 1, m - 1));
  var tgl = function (x) { return x.getUTCDate() + ' ' + N[x.getUTCMonth()].slice(0, 3); }, i = function (x) { return iso_(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()); };
  return { a: i(a), z: i(z), tab: tgl(a) + ' - ' + tgl(z), nama: 'Keuangan ' + N[z.getUTCMonth()] + ' ' + z.getUTCFullYear() + ' (' + tgl(a) + ' - ' + tgl(z) + ')' };
}
function isiContoh_(sh, p, pos) {
  var n = pos.length, awal = 5, total = awal + n, kepala = total + 3, rupiah = '"Rp"#,##0;[Red]-"Rp"#,##0;"-"', i;
  sh.setName(p.tab);
  sh.getRange(1, 1).setValue(p.nama).setFontWeight('bold').setFontSize(14);
  sh.getRange(2, 1).setValue('Anggaran diisi sendiri. Terpakai dan Sisa kehitung dari Catatan transaksi di bawah.');
  sh.getRange(awal - 1, 1, 1, 4).setValues([['Pos', 'Anggaran', 'Terpakai', 'Sisa']]).setFontWeight('bold').setBackground('#cde6da');
  sh.getRange(awal, 1, n, 2).setValues(pos.map(function (x) { return [bersih_(x[0], 60), Math.max(0, Math.round(+x[1]) || 0)]; }));
  // Pemisah di rumus beda-beda tergantung setelan negara sheet-nya, jadi dicoba dulu mana yang jalan.
  var pisah = ';', pakai = function (r) { return '=SUMIF(C$' + kepala + ':C' + pisah + 'A' + r + pisah + 'D$' + kepala + ':D)'; };
  sh.getRange(awal, 3).setFormula(pakai(awal)); SpreadsheetApp.flush();
  if (typeof sh.getRange(awal, 3).getValues()[0][0] !== 'number') pisah = ',';
  for (i = awal; i < total; i++) { sh.getRange(i, 3).setFormula(pakai(i)); sh.getRange(i, 4).setFormula('=B' + i + '-C' + i); }
  sh.getRange(total, 1).setValue('Total');
  ['B', 'C', 'D'].forEach(function (k, j) { sh.getRange(total, j + 2).setFormula('=SUM(' + k + awal + ':' + k + (total - 1) + ')'); });
  sh.getRange(total, 1, 1, 4).setFontWeight('bold'); sh.getRange(awal, 2, n + 1, 3).setNumberFormat(rupiah);
  sh.getRange(kepala - 1, 1).setValue('Catatan transaksi').setFontWeight('bold');
  sh.getRange(kepala, 1, 1, 5).setValues([KEPALA]).setFontWeight('bold').setBackground('#cde6da');
  var sisa = sh.getMaxRows() - kepala;
  sh.getRange(kepala + 1, 2, sisa, 1).setNumberFormat('d mmm yyyy'); sh.getRange(kepala + 1, 4, sisa, 1).setNumberFormat('"Rp"#,##0;-"Rp"#,##0;"-"');
  [220, 120, 160, 120, 220].forEach(function (w, j) { sh.setColumnWidth(j + 1, w); });
  SpreadsheetApp.flush();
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
  // Kunci dicek sebelum ngantre, jadi kiriman asal-asalan gak bikin antrean macet.
  if (typeof d.kunci !== 'string' || !/^[0-9a-f]{64}$/.test(d.kunci)) throw galat_('kunci', 'Kuncinya gak cocok.');
  if (!cocok_(P, d.kunci)) { if (d.aksi !== 'pasang') throw galat_('kunci', 'Sambungannya udah gak berlaku. Sambungin ulang pakai kode sambung.'); kodeAktif_(P, rapiKode_(d.kode)); }
  if (!L.tryLock(25000)) throw galat_('sibuk', 'Sheet-nya lagi dipakai kiriman lain. Coba lagi sebentar.');
  try {
    // Dicek sekali lagi, siapa tau kuncinya diputus atau diganti waktu kiriman ini masih ngantre.
    if (!cocok_(P, d.kunci)) { if (d.aksi !== 'pasang') throw galat_('kunci', 'Sambungannya udah gak berlaku. Sambungin ulang pakai kode sambung.'); sambung_(P, d.kunci, d.kode); }
    if (d.aksi === 'pasang' || d.aksi === 'lihat') return lihat_(String(d.hari || ''), d);
    if (d.aksi === 'cek') return proses_(d.baris, false, d.mulai);
    if (d.aksi === 'kirim') return proses_(d.baris, true, d.mulai);
    if (d.aksi === 'bikin') return bikin_(d);
    if (d.aksi === 'anggaran') return anggaran_(d);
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
  bikinan_(PropertiesService.getScriptProperties()).forEach(function (f) {
    if (ada[f.id]) return;
    if (LINK_SHEET.length) { try { masuk(f.id, SpreadsheetApp.openById(f.id).getName()); } catch (g) {} } // udah dihapus
    else if (Date.now() - f.waktu < 10 * 60000) masuk(f.id, f.nama);
  });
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
  s.pos = []; s.tabel = null;
  for (var y = 0; y < s.kepala && !s.pos.length; y++) for (var x = 0; x + 4 <= s.v[y].length; x++) {
    if (['Pos', 'Anggaran', 'Terpakai', 'Sisa'].every(function (k, n) { return String(s.v[y][x + n]).trim() === k; })) {
      for (var r = y + 1; r < s.kepala && String(s.v[r][x]).trim() && !/^total$/i.test(String(s.v[r][x]).trim()); r++) s.pos.push({ pos: String(s.v[r][x]).trim(), anggaran: +s.v[r][x + 1] || 0, terpakai: +s.v[r][x + 2] || 0, sisa: +s.v[r][x + 3] || 0 });
      s.tabel = { baris: y + 2, kol: x + 1 };
      break;
    }
  }
  return s;
}

function isiBaris_(b, zona) {
  return { ket: String(b[0]), tgl: b[1] instanceof Date ? Utilities.formatDate(b[1], zona, 'yyyy-MM-dd') : String(b[1]), pos: String(b[2]).trim(), jumlah: +b[3] || 0, cat: String(b[4]) };
}

function lihat_(hari, minta) {
  var d = daftarPeriode_();
  if (!d.length && minta.bikin) return { versi: VERSI, nama: '', lewat: true, pos: [], terakhir: [], baris: [], usul: usul_(d, hari, minta.mulai) };
  if (!d.length) throw galat_('kosong', 'Belum ada file yang namanya kayak "Keuangan Januari 2027 (25 Des - 24 Jan)".');
  var pas = d.filter(function (p) { return p.a <= hari && hari <= p.z; });
  if (pas.length > 1) throw galat_('ganda', 'Ada ' + pas.length + ' file buat periode yang sama. Ganti nama atau hapus salinannya dulu.');
  var p = pas[0] || d[0], s = buka_(p);
  return { versi: VERSI, nama: p.nama, tab: s.sh.getName(), a: p.a, z: p.z, lewat: !pas.length, usul: pas.length ? null : usul_(d, hari, minta.mulai), link: s.ss.getUrl(), pos: s.pos, terakhir: s.baris.slice(-10).reverse(),
    // Semua baris periode ini, buat dicocokin sama catatan di HP. Cuma dibaca.
    baris: s.baris.slice(0, 3000).map(function (x) { return { no: x.no, ket: x.ket.slice(0, 200), tgl: x.tgl, pos: x.pos, jumlah: x.jumlah, cat: x.cat.slice(0, 500) }; }) };
}

// ---------- Bikin file periode dan ganti anggaran, cuma kalau diminta dari HP ----------
// Tanggal mulainya ikut file yang paling baru, biar periodenya nyambung. Kosong kalau tanggalnya nabrak file lain.
function usul_(d, hari, mulai) {
  if (!/^\d{4}-\d\d-\d\d$/.test(hari)) return null;
  var p = periodeBaru_(hari, d.length ? +d[0].a.slice(8) : mulai);
  return d.some(function (x) { return x.a <= p.z && p.a <= x.z; }) ? null : { nama: p.nama, a: p.a, z: p.z };
}
function pos_(a) {
  var ada = {}, isi = [];
  (Array.isArray(a) ? a : []).slice(0, 100).forEach(function (x) {
    if (!Array.isArray(x)) return; var n = bersih_(x[0], 60); if (!n || /^total$/i.test(n) || ada['_' + n]) return;
    ada['_' + n] = 1; isi.push([n, Math.min(1e12, Math.max(0, Math.round(+x[1]) || 0))]);
  });
  return isi;
}
function bikin_(m) {
  var hari = String(m.hari || ''), d = daftarPeriode_(), kini = Date.now(), t = Date.parse(hari + 'T00:00:00Z'), pos = pos_(m.pos);
  if (!/^\d{4}-\d\d-\d\d$/.test(hari) || !(t < kini + 864e5) || t < kini - 5 * 366 * 864e5) throw galat_('salah', 'Tanggalnya gak wajar, jadi filenya gak dibikin.');
  if (!pos.length) throw galat_('salah', 'Daftar posnya kosong, jadi filenya gak dibikin.');
  var ada = d.filter(function (x) { return x.a <= hari && hari <= x.z; })[0]; if (ada) return { versi: VERSI, nama: ada.nama, a: ada.a, z: ada.z, baru: false };
  var u = usul_(d, hari, m.mulai); if (!u) throw galat_('tabrak', 'Tanggalnya nabrak file lain, jadi filenya gak dibikin. Bikin sendiri di sheet.');
  tulisPeriode_(periodeBaru_(hari, +u.a.slice(8)), pos);
  return { versi: VERSI, nama: u.nama, a: u.a, z: u.z, baru: true };
}
function anggaran_(m) {
  var hari = String(m.hari || ''), pas = daftarPeriode_().filter(function (x) { return x.a <= hari && hari <= x.z; });
  if (pas.length !== 1) throw galat_(pas.length ? 'ganda' : 'kosong', 'File buat tanggal itu gak ketemu, atau ada dua.');
  var s = buka_(pas[0]), hasil = pos_(m.pos).map(function (x) {
    var i = s.pos.map(function (p) { return p.pos; }).indexOf(x[0]); if (i < 0) return { pos: x[0], status: 'pos_asing' };
    var no = s.tabel.baris + i, r = s.sh.getRange(no, s.tabel.kol + 1);
    // Dibaca sekali lagi tepat sebelum diganti. Angka yang datang dari rumus punyamu gak ditimpa.
    if (String(s.sh.getRange(no, s.tabel.kol).getValues()[0][0]).trim() !== x[0]) return { pos: x[0], status: 'beda' };
    if (r.getFormula()) return { pos: x[0], status: 'rumus' };
    r.setValue(x[1]); return { pos: x[0], status: 'diubah' };
  });
  SpreadsheetApp.flush(); return { versi: VERSI, hasil: hasil };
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

function proses_(masuk, tulis, mulai) {
  if (!Array.isArray(masuk) || !masuk.length || masuk.length > 100) throw galat_('isi', 'Jumlah barisnya gak wajar.');
  var P = PropertiesService.getScriptProperties(), daftar = daftarPeriode_(), file = {}, hasil = [], lihatId = {};
  masuk.forEach(function (b) {
    var id = String(b.id || ''), r = { id: id };
    hasil.push(r);
    var t = /^(\d{4})-(\d\d)-(\d\d)$/.exec(b.tgl), n = Number(b.jumlah);
    if (!/^[a-z0-9]{6,40}$/i.test(id) || lihatId[id] || !t || !(n > 0) || n > 1e11 || Math.round(n) !== n) { r.status = 'salah'; return; }
    lihatId[id] = 1;
    var p = daftar.filter(function (x) { return x.a <= b.tgl && b.tgl <= x.z; });
    if (p.length !== 1) { r.status = p.length ? 'ganda' : 'tanpa_sheet'; if (!p.length) r.usul = usul_(daftar, b.tgl, mulai); return; }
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
