// Ubah kata hasil baca jadi daftar transaksi. Fungsi murni, bisa diuji di luar browser.
var Urai = (function () {
  var BLN = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, ags: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };
  var RE_UANG = /(?:(IDR|Rp)\s*\.?\s*)?(?<![\dA-Za-z.,\/])(\d{1,3}(?:([.,])\s?\d{3})(?:\3\s?\d{3})*(?:[.,]\s?\d{2})?)(?![\d\/])/g;
  var RE_RP = /(?:IDR|Rp)\s*\.?\s*(\d{1,3}(?:[.,]\s?\d{3})*(?:[.,]\d{2})?|\d+(?:[.,]\d{2})?)(?!\d)/gi;
  var p2 = function (n) { return String(n).padStart(2, '0'); };

  function angka(s) {
    s = s.replace(/\s/g, '').replace(/[.,]\d{2}$/, '');
    var n = parseInt(s.replace(/[.,]/g, ''), 10);
    return isFinite(n) ? n : 0;
  }
  // Betulkan huruf yang sering ketuker di dalam angka: Rp2S.O00 -> Rp25.000
  function rapikan(s) {
    return s.replace(/R[Pp]{1,2}\s*(?=[\dOolIS])/g, 'Rp ').replace(/(Rp|IDR)\s*([\dOoIlSBZ][\dOoIlSBZ.,]*)/g, function (_, a, b) {
      return /\d/.test(b) || /[.,]/.test(b) ? a + ' ' + b.replace(/[Oo]/g, '0').replace(/[Il]/g, '1').replace(/S/g, '5').replace(/B/g, '8').replace(/Z/g, '2') : a + b;
    }).replace(/\b(\d{1,3}[.,]\d?)[Oo]([\dOo]{1,2})\b/g, function (m) { return m.replace(/[Oo]/g, '0'); });
  }
  function cariUang(s) {
    var h = [], m;
    RE_UANG.lastIndex = 0;
    while ((m = RE_UANG.exec(s))) h.push({ n: angka(m[2]), a: m.index, z: m.index + m[0].length, rp: !!m[1] });
    if (!h.length) { RE_RP.lastIndex = 0; while ((m = RE_RP.exec(s))) h.push({ n: angka(m[1]), a: m.index, z: m.index + m[0].length, rp: true }); }
    return h.filter(function (x) { return x.n >= 1 && x.n < 1e10; }).map(function (x) {
      var dpn = s.slice(Math.max(0, x.a - 6), x.a), blk = s.slice(x.z, x.z + 5);
      x.arah = /\bCR\b/.test(blk) || /(?:[+#]|(?:^|\s)t)\s*(IDR|Rp)?\s*\.?\s*$/i.test(dpn) ? 'masuk' : /\bD[BR]\b/.test(blk) || /[-–—−]\s*(IDR|Rp)?\s*\.?\s*$/i.test(dpn) ? 'keluar' : '';
      return x;
    });
  }
  function tahunWajar(b, t, kini) {
    var th = kini.getFullYear(), x = new Date(th, b - 1, t);
    if (x - kini > 2 * 864e5) th--;
    return th;
  }
  function sah(t, b, th) { var x = new Date(th, b - 1, t); return x.getMonth() === b - 1 && x.getDate() === t && th > 2000 && th < 2100; }
  function cariTanggal(s, kini) {
    var m, t, b, th;
    if ((m = /(?<!\d)(\d{1,2})[\s\-\/]*([A-Za-z]{3,9})\.?[\s\-\/,]*(\d{4}|\d{2}(?![:.\d]))?/.exec(s)) && (b = BLN[m[2].slice(0, 3).toLowerCase()]) && /^(jan(uari|uary)?|feb(ruari|ruary)?|mar(et|ch)?|apr(il)?|mei|may|jun[ie]?|jul[iy]?|agu(stus)?|ags|aug(ust)?|sep(t|tember)?|okt(ober)?|oct(ober)?|nov(ember)?|des(ember)?|dec(ember)?)$/i.test(m[2])) {
      t = +m[1]; th = m[3] ? +m[3] : 0;
    } else if ((m = /(?<![\d\/])(\d{1,2})([\/\-.])(\d{1,2})\2(\d{4}|\d{2})(?!\d)/.exec(s))) { t = +m[1]; b = +m[3]; th = +m[4]; }
    else if ((m = /(?<!\d)(20\d\d)-(\d\d)-(\d\d)(?!\d)/.exec(s))) { t = +m[3]; b = +m[2]; th = +m[1]; }
    else if ((m = /(?<![\d\/])(\d{2})\/(\d{2})(?![\d\/])/.exec(s))) { t = +m[1]; b = +m[2]; th = 0; }
    else if (/\bhari ini\b/i.test(s) || /\bkemarin\b/i.test(s)) { var x = new Date(kini); if (/kemarin/i.test(s)) x.setDate(x.getDate() - 1); return x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()); }
    else return '';
    if (th && th < 100) th += 2000;
    if (!th) th = tahunWajar(b, t, kini);
    return sah(t, b, th) ? th + '-' + p2(b) + '-' + p2(t) : '';
  }

  // Ikon di kiri daftar suka kebaca jadi huruf ngawur. Buang yang ada di kiri kolom tulisan utama.
  function buangIkon(kata) {
    var kiri = {}, lebar = 0, L = 0, mak = 0, k;
    kata.forEach(function (q) { lebar = Math.max(lebar, q.x1); });
    kata.forEach(function (q) { if (q.c > 60 && q.x0 < lebar * 0.4 && (q.t.match(/[A-Za-z0-9]/g) || []).length > 1 && !kata.some(function (o) { return o !== q && o.c > 60 && o.t.length > 1 && o.x1 <= q.x0 && q.x0 - o.x1 < lebar * 0.04 && Math.abs(o.y0 + o.y1 - q.y0 - q.y1) < 24; })) { k = Math.round(q.x0 / 12); kiri[k] = (kiri[k] || 0) + 1; } });
    for (k in kiri) { var n = kiri[k] + (kiri[+k + 1] || 0); if (n > mak) { mak = n; L = +k * 12 - 8; } }
    if (mak < 4 || L < lebar * 0.08) return kata;
    return kata.filter(function (q) { return q.x1 > L || /^\W*\d{1,2}([\/-]\d{1,2}.*|\W*)$/.test(q.t) || (q.c > 80 && q.t.length > 3); });
  }
  // Mesin kadang ngeluarin kata yang sama dua kali di tempat yang sama: simpan yang paling yakin.
  function buangGanda(kata) {
    var brs = {}, nilai = function (q) { var b = brs[q.l]; return (q.l !== undefined ? b.c / b.n : q.c) + ((q.t.match(/\d/g) || []).length > 3 ? 60 : 0) + q.c / 1000; };
    kata.forEach(function (q) { var b = brs[q.l] = brs[q.l] || { c: 0, n: 0 }; b.c += q.c; b.n++; });
    return kata.filter(function (a, i) {
      return !kata.some(function (b, j) {
        if (i === j || (a.l !== undefined && a.l === b.l)) return false;
        var w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
        if (w <= 0 || h <= 0 || w * h < 0.35 * Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0))) return false;
        return nilai(b) > nilai(a) || (nilai(b) === nilai(a) && j < i);
      });
    });
  }
  function jadiBaris(kata) {
    var urut = buangIkon(buangGanda(kata)).filter(function (k) { return k.y1 - k.y0 > 6 && (k.c > 5 || (k.t.match(/[A-Za-z0-9]/g) || []).length >= Math.max(2, k.t.length * 0.7)); }).sort(function (a, b) { return (a.y0 + a.y1) - (b.y0 + b.y1); }), brs = [];
    urut.forEach(function (k) {
      var ty = (k.y0 + k.y1) / 2, r = brs[brs.length - 1];
      for (var i = brs.length - 1; i >= 0 && i > brs.length - 4; i--) { var q = brs[i], tq = (q.y0 + q.y1) / 2; if (Math.abs(tq - ty) < 0.45 * Math.min(Math.max(q.y1 - q.y0, 18), Math.max(k.y1 - k.y0, 18) * 1.6)) { r = q; r.k.push(k); r.y0 = Math.min(r.y0, k.y0); r.y1 = Math.max(r.y1, k.y1); return; } }
      brs.push({ k: [k], y0: k.y0, y1: k.y1 });
    });
    brs.sort(function (a, b) { return a.y0 - b.y0; });
    return brs.map(function (r) {
      r.k.sort(function (a, b) { return a.x0 - b.x0; });
      var s = ''; r.k.forEach(function (k) { s += (s ? ' ' : ''); k.a = s.length; s += k.t; k.z = s.length; });
      return lengkapi({ s: s, k: r.k, y0: r.y0, y1: r.y1 });
    });
  }
  function lengkapi(r) {
    r.asli = r.s; r.s = rapikan(r.s);
    r.uang = /\bsaldo\b|\bbalance\b|\blimit\b/i.test(r.s) ? [] : cariUang(r.s);
    r.huruf = (r.s.match(/[A-Za-z]/g) || []).length;
    return r;
  }
  function kotak(r, u) {
    if (!r.k || !u) return null;
    var potong = r.asli.length === r.s.length ? 0 : r.s.length - r.asli.length;
    var k = r.k.filter(function (k) { return k.z > u.a - potong && k.a < u.z; });
    if (!k.length) k = r.k.slice(-1);
    var ang = k.filter(function (q) { return /\d/.test(q.t); });
    return { c: Math.min.apply(0, (ang.length ? ang : k).map(function (q) { return q.c; })), k: k };
  }
  function hijau(kt) { // warna tulisan nominal, kalau ada
    var k = kt && kt.k && kt.k.filter(function (q) { return q.rgb; }).pop();
    return !!k && k.rgb[1] - k.rgb[0] > 35 && k.rgb[1] - k.rgb[2] > 10;
  }

  var UMUM = /^(WARUNG|WARTEG|WARKOP|MARTABAK|MINIMARKET|MIE|BAKSO|TOKO|KOPI|AYAM|NASI|SATE|SOTO|ROTI|APOTEK|BENGKEL|LAUNDRY|PARKIR|SPBU|DEPOT|KEDAI|KANTIN|RESTO|RUMAH|PECEL|SAYUR|BUAH)/;
  function bersihNama(s) {
    var a = s;
    s = s.replace(/\bT[GC]L\b\s*[:.;]?\s*(\d{2}\/?\d{2}\b)?/gi, ' ');
    s = s.replace(/\b[0O]{3,}[.,]\s?[0O]{2}\s*/g, ' \u0001').replace(/\b0{4,}[.,]?\s*/g, ' ').replace(/\u0001[O0](?=[A-Z])/g, function (m, i, t) { return UMUM.test(t.slice(i + 2)) ? '\u0001' : m; }).replace(/\u0001/g, ' ');
    s = s.replace(/\bT[GC]L\s*[:.;]?\s*\d{2}\/?\d{2}\b/gi, ' ')
      .replace(/\b(TRANSAKSI|TRX)\s+(DEBIT|KREDIT|QRIS)\b/gi, ' ').replace(/\bKARTU\s+(DEBIT|KREDIT)\b/gi, ' ')
      .replace(/\b[GOQA0]{0,2}[A-Z]?R[CO][O0Q]?\d{2,4}\b/g, ' ').replace(/\bQR(IS)?\s*[O0-9]*\b/g, ' ')
      .replace(/\bTRSF\s+E-?\s?BANKING\s*(DB|CR)?\b/gi, ' ').replace(/\bBI-?\s?FAST\s*(DB|CR)?\b/gi, ' ')
      .replace(/\b(TRANSFER|TRF)\s+(KE|DR|DARI)\s*[O0-9]{0,4}\b/gi, ' ').replace(/\bSWITCHING\s*(DB|CR)?\b/gi, ' ')
      .replace(/\b[\dO]{4}\/[A-Z0-9]{3,6}\/[A-Z0-9]+\b/g, ' ').replace(/\b\d+[.,]\d{2}\b(?!\d)/g, ' ')
      .replace(/\b(DB|CR|PEND|IDR|Rp)\b/g, ' ').replace(/\b\d{7,}\b/g, ' ').replace(/\b\d{1,2}[:.]\d{2}\b(\s*WIB)?/g, ' ');
    s = s.replace(/(^|\s)[^\sA-Za-z0-9&]+(?=\s|$)/g, ' ').replace(/^[\s.,:;|\-–—*#+'"_]+|[\s.,:;|\-–—*#+'"_]+$/g, '').replace(/\s+/g, ' ').trim();
    if ((s.match(/[A-Za-z]/g) || []).length < 2) {
      s = /TRSF|TRANSFER|BI-?FAST|SWITCHING/i.test(a) ? 'Transfer' : /BIAYA|ADM/i.test(a) ? 'Biaya admin' : /TARIK/i.test(a) ? 'Tarik tunai' : '';
    }
    return s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s(\/-])([a-z])/g, function (_, x, y) { return x + y.toUpperCase(); }) : s;
  }
  function hapusTanggal(s) {
    return s.replace(/(?<!\d)\d{1,2}[\s\-\/]*(jan|feb|mar|apr|mei|may|jun|jul|agu|ags|aug|sep|okt|oct|nov|des|dec)[a-z]*\.?[\s\-\/,]*(20\d\d)?/gi, ' ')
      .replace(/(?<![\d\/])\d{1,2}[\/\-]\d{1,2}([\/\-]\d{2,4})?(?![\d\/])/g, ' ').replace(/\b(senin|selasa|rabu|kamis|jumat|jum'at|sabtu|minggu|hari ini|kemarin|pukul|jam)\b,?/gi, ' ').replace(/\b\d{1,2}[:.]\d{2}([:.]\d{2})?\b(\s*WI[BT])?/g, ' ');
  }
  function cumaTanggal(r, kini) {
    if (r.uang.length) return '';
    var t = cariTanggal(r.s, kini);
    return t && hapusTanggal(r.s).replace(/[^A-Za-z]/g, '').length <= 2 ? t : '';
  }

  // Blok baris antar jarak: belah di celah terlebar sampai tiap blok cuma punya satu nominal.
  function belah(b) {
    var isi = b.filter(function (r) { return r.uang.length; }).length;
    if (isi <= 1 || b.length < 2) return [b];
    var g = [], i; for (i = 1; i < b.length; i++) g.push(b[i].y0 - b[i - 1].y1);
    var mak = Math.max.apply(0, g), tinggi = b[0].y1 - b[0].y0;
    var rapat = Math.min.apply(0, g);
    if (mak - rapat < Math.max(5, tinggi * 0.22)) { // jaraknya rata: ikuti letak nominal di baris pertama
      var h = [], c = [], awal = !!b[0].uang.length || !!(b[1] && b[1].uang.length && b.length < 3);
      b.forEach(function (r) { if (awal) { if (r.uang.length && c.length) { h.push(c); c = []; } c.push(r); } else { c.push(r); if (r.uang.length) { h.push(c); c = []; } } });
      if (c.length) h.push(c); return h;
    }
    var h2 = [], c2 = [b[0]];
    for (i = 1; i < b.length; i++) { if (g[i - 1] >= mak - Math.max(4, tinggi * 0.12)) { h2.push(c2); c2 = []; } c2.push(b[i]); }
    h2.push(c2);
    return h2.reduce(function (s, x) { return s.concat(x.length < b.length ? belah(x) : [x]); }, []);
  }

  function daftar(brs, kini) {
    var tglKepala = '', hasil = [], blok = [], grup = [];
    var berTanggal = brs.filter(function (r) { return /^\W{0,2}\d{2}\/\d{2}\b(?!\/)/.test(r.s); }).length;
    var nUang = brs.filter(function (r) { return r.uang.length; }).length;
    // Mutasi gaya tabel: tiap transaksi diawali tanggal di kiri.
    if (berTanggal >= 2 && berTanggal >= nUang * 0.6) {
      brs.forEach(function (r) { if (/^\W{0,2}\d{2}\/\d{2}\b(?!\/)/.test(r.s)) { blok = []; grup.push({ b: blok, t: cariTanggal(r.s.replace(/^\W+/, '').slice(0, 5), kini) }); } else if (!grup.length && r.uang.length) { blok = []; grup.push({ b: blok, t: '' }); } blok.push(r); });
      if (!grup.length) return [];
    } else {
      var semua = [];
      brs.forEach(function (r) {
        var t = cumaTanggal(r, kini);
        // "25 Des 2026, 12:10" di bawah nama = tanggal transaksi itu; berdiri sendiri = judul kelompok.
        if (t && !/\d{1,2}[:.]\d{2}/.test(r.s.replace(/20\d\d/, ''))) { if (blok.length) semua.push({ b: blok, t: tglKepala }); blok = []; tglKepala = t; }
        else blok.push(r);
      });
      if (blok.length) semua.push({ b: blok, t: tglKepala });
      semua.forEach(function (s) { belah(s.b).forEach(function (b) { grup.push({ b: b, t: s.t }); }); });
    }
    grup.forEach(function (g) {
      var ru = g.b.filter(function (r) { return r.uang.length; })[0];
      if (!ru) return;
      var u = ru.uang.filter(function (x) { return x.arah; })[0] || ru.uang.filter(function (x) { return x.rp; })[0] || ru.uang[ru.uang.length - 1];
      var teks = g.b.map(function (r) { return r === ru ? r.s.slice(0, u.a).replace(/(?:[-+#–—]|(?:^|\s)[t14*])?\s*$/, '') + ' ' + r.s.slice(u.z) : r.s; }).join(' ');
      var tr = /\bT[GC]L\s*[:.;]?\s*(\d{2}\/\d{2})/i.exec(teks), tg = (tr && cariTanggal(tr[1], kini)) || g.t || cariTanggal(teks, kini);
      var kt = kotak(ru, u), arah = u.arah;
      if (/\b(TRSF E-?\s?BANKING|BI-?\s?FAST|SWITCHING)\s+CR\b|\bSETORAN\b|\bBUNGA\b|\b(uang masuk|terima dari|diterima|refund|cashback)\b/i.test(teks) || /(^|\s)CR(\s|$)/.test(teks)) arah = 'masuk';
      else if (/(^|\s)DB(\s|$)/.test(teks)) arah = 'keluar';
      else if (hijau(kt)) arah = 'masuk';
      else if (arah === 'masuk' && /TRANSAKSI DEBIT/i.test(teks)) arah = 'keluar';
      hasil.push(catatBank({ nama: bersihNama(hapusTanggal(teks)), tanggal: tg, jumlah: u.n, masuk: arah === 'masuk', yakin: kt ? kt.c : 90, y0: g.b[0].y0, y1: g.b[g.b.length - 1].y1, tunda: /\bPEND\b/.test(teks), transfer: /\bTRSF\b|\bBI-?\s?FAST\b|\bTRANSFER\b|\bSWITCHING\b/i.test(teks), isi: /\btop\s?-?up\b|\bisi saldo\b/i.test(teks), _tanda: arah || (/TRANSAKSI DEBIT|KARTU DEBIT/i.test(teks) ? 'keluar' : '') }, bankTujuan(teks, true)));
    });
    // Kalau hampir semua baris bertanda minus dan satu nggak, tandanya kemungkinan plus yang gak kebaca.
    var minus = hasil.filter(function (x) { return x._tanda === 'keluar'; }).length;
    hasil.forEach(function (x) { if (!x._tanda && minus >= 2 && minus >= (hasil.length - minus)) { x.masuk = true; x.ragu = true; } delete x._tanda; });
    return hasil;
  }

  var L_TOTAL = [/\btotal\s*(bayar|pembayaran|tagihan|transaksi|belanja|debit)\b/i, /\b(jumlah|nominal)\s*(bayar|pembayaran|transfer|transaksi)?\b/i, /\btotal\b/i, /\b(amount|bayar|harga)\b/i];
  var L_BUKAN = /\b(biaya|admin|fee|diskon|potongan|cashback|poin|coins?|kembali(an)?|tunai|ppn|pajak|subtotal|sub total)\b/i;
  var L_NAMA = /^\W*(nama\s*(merchant|toko|penerima|pedagang)|merchant|toko|penerima|dibayar\s*ke(pada)?|bayar\s*ke|pembayaran\s*ke|transfer\s*ke|kirim\s*ke|kepada|tujuan|ke)\b\s*[:\-]?\s*/i;
  function struk(brs, kini) {
    var n = brs.length, i, j, pilih = null;
    for (var l = 0; l < L_TOTAL.length && !pilih; l++) for (i = 0; i < n && !pilih; i++) {
      if (!L_TOTAL[l].test(brs[i].s) || L_BUKAN.test(brs[i].s)) continue;
      if (brs[i].uang.length) pilih = { r: brs[i], u: brs[i].uang[brs[i].uang.length - 1] };
      else if (brs[i + 1] && brs[i + 1].uang.length && !/[A-Za-z]{4}/.test(brs[i + 1].s.replace(/IDR|Rp/g, ''))) pilih = { r: brs[i + 1], u: brs[i + 1].uang[0] };
    }
    if (!pilih) brs.forEach(function (r, k) { if (r.uang.length && !L_BUKAN.test(r.s) && !(k && L_BUKAN.test(brs[k - 1].s) && !brs[k - 1].uang.length)) { var t = (r.y1 - r.y0) || 1; if (!pilih || t > pilih.t * 1.15) pilih = { r: r, u: r.uang[r.uang.length - 1], t: t }; } });
    var nama = '', tgl = '', biaya = 0;
    for (i = 0; i < n && !tgl; i++) tgl = cariTanggal(brs[i].s, kini);
    var skor = 0;
    for (i = 0; i < n; i++) {
      var m = L_NAMA.exec(brs[i].s); if (!m) continue;
      var sisa = brs[i].s.slice(m[0].length).trim(), k = /merchant|toko|nama|dibayar|bayar|penerima/i.test(m[1]) ? 2 : 1, c = '';
      if (/[A-Za-z]{2}/.test(sisa) && !brs[i].uang.length) c = sisa;
      else if (!sisa && brs[i + 1] && /[A-Za-z]{2}/.test(brs[i + 1].s) && !brs[i + 1].uang.length) c = brs[i + 1].s;
      if (c && k > skor) { nama = c; skor = k; }
    }
    if (!nama && pilih) { j = brs.indexOf(pilih.r); for (var d = 1; d < 4 && !nama; d++) [j + d, j - d].forEach(function (q) { var r = brs[q]; if (!nama && r && !r.uang.length && /[A-Za-z]{3}/.test(r.s) && !cariTanggal(r.s, kini) && !/berhasil|sukses|success|total|nominal|jumlah|tanggal|ref|status|sumber|metode|bukti/i.test(r.s)) nama = r.s; }); }
    if (!pilih) return [];
    var berita = '';
    for (i = 0; i < n && !berita; i++) { var mb = /^\W*(berita|pesan|catatan|keterangan)\b\s*(transfer)?\s*[:\-]?\s*/i.exec(brs[i].s); if (mb) { berita = brs[i].s.slice(mb[0].length).trim() || (brs[i + 1] && !brs[i + 1].uang.length ? brs[i + 1].s : ''); if (!/[A-Za-z]{2}/.test(berita)) berita = ''; } }
    var adaBiaya = false, bt = null;
    for (i = 0; i < n && !bt; i++) { var mt = /^\W*(bank\s*(?:tujuan|penerima)|(?:rekening\s*)?tujuan)\b\s*[:\-]?\s*/i.exec(brs[i].s); if (mt) { var isiB = brs[i].s.slice(mt[0].length).trim() || (brs[i + 1] || {}).s || ''; bt = bank(/^bank/i.test(mt[1]) && !/^\W*bank\b/i.test(isiB) ? 'BANK ' + isiB : isiB, true); } }
    for (i = 0; i < n && !bt; i++) bt = bankTujuan(brs[i].s, true);
    for (i = 0; i < n; i++) if (/\bbiaya\b/i.test(brs[i].s)) { adaBiaya = true; var ub = brs[i].uang[0] || (brs[i + 1] && brs[i + 1].huruf < 4 && brs[i + 1].uang[0]); if (ub) { biaya = ub.n; break; } }
    var teksTotal = pilih.r.s + ' ' + ((brs[brs.indexOf(pilih.r) - 1] || {}).s || '');
    var kt = kotak(pilih.r, pilih.u), semua = brs.map(function (r) { return r.s; }).join(' ');
    // Struk tarik tunai gak punya nama toko, jadi judulnya yang dipakai.
    if ((!nama || /^\W*biaya/i.test(nama) || /^\W*total/i.test(nama)) && brs.some(function (r) { return r.s.length < 45 && /^[\W\d]*(tar[il1]k|penarikan)/i.test(r.s) && tunai(r.s); })) nama = 'Tarik tunai';
    return [catatBank({ nama: bersihNama(nama.replace(/\s{2,}.*/, '')), adaBiaya: adaBiaya, tanggal: tgl, jumlah: pilih.u.n, berita: berita.slice(0, 80), biaya: biaya && !/\btotal\b/i.test(teksTotal) && biaya < pilih.u.n ? biaya : 0, masuk: /\b(dana masuk|uang masuk|transfer masuk|kamu menerima|diterima dari)\b/i.test(semua), transfer: /\btransfer (ke|berhasil|sukses)|\b(nama penerima|rekening tujuan|bi-?\s?fast)\b/i.test(semua), isi: /\btop\s?-?up\b|\bisi saldo\b/i.test(semua), yakin: kt ? kt.c : 90, y0: Math.max(0, pilih.r.y0 - 20), y1: pilih.r.y1 + 20 }, bt)];
  }
  // ---------- Struk kasir dari foto: kertasnya bisa miring, dan jumlahnya dicek silang ----------
  // Miringnya diukur dari kata-kata yang sebaris, terus tiap kata digeser biar barisnya rata lagi.
  function miring(kata) {
    var per = {}, m = [], x;
    kata.forEach(function (q) { if (q.c > 50 && q.t.length > 1) (per[q.l] = per[q.l] || []).push(q); });
    for (var l in per) { var b = per[l].sort(function (p, q) { return p.x0 - q.x0; }), a = b[0], z = b[b.length - 1]; x = z.x0 + z.x1 - a.x0 - a.x1; if (x > 300) m.push({ k: (z.y0 + z.y1 - a.y0 - a.y1) / x, b: x }); }
    if (!m.length) return 0;
    m.sort(function (p, q) { return p.k - q.k; }); var tot = m.reduce(function (s, p) { return s + p.b; }, 0), n = 0, k = 0;
    for (x = 0; x < m.length; x++) { n += m[x].b; if (n >= tot / 2) { k = m[x].k; break; } }
    // Kolom kiri dan harga di kanan suka kebaca kepisah, jadi dirapiin lagi: dicari miring yang bikin paling banyak kata sebaris.
    var isi = kata.filter(function (q) { return q.c > 50 && q.t.length > 1; }), t = isi.map(function (q) { return q.y1 - q.y0; }).sort(function (p, q) { return p - q; })[isi.length >> 1] || 24, top = -1, pas = k;
    for (x = 0; x <= 24; x++) {
      var c = k + (x % 2 ? 1 : -1) * Math.ceil(x / 2) * 0.0015, nilai = 0;
      for (var g = 0; g < 2; g++) { var kol = {}; isi.forEach(function (q) { var y = Math.floor(((q.y0 + q.y1) / 2 - c * (q.x0 + q.x1) / 2) / (t * 0.5) + g / 2); kol[y] = (kol[y] || 0) + 1; }); for (var y in kol) nilai += kol[y] * kol[y]; }
      if (nilai > top * 1.01) { top = nilai; pas = c; }
    }
    return pas;
  }
  function tegakkan(kata) {
    var k = miring(kata); return kata.map(function (q) { var d = k * (q.x0 + q.x1) / 2; return { t: q.t, c: q.c, l: q.l, x0: q.x0, x1: q.x1, y0: q.y0 - d, y1: q.y1 - d, ya: q.ya === undefined ? q.y0 : q.ya, yz: q.yz === undefined ? q.y1 : q.yz }; });
  }
  var K_KALI = /\b(kasir|cashier|kembali(an)?|change|npwp|sub\s*total|harga jual|ppn|pb1|total (item|qty|belanja|disc)|tunai|cash|grand total|harga\/liter|pertalite|pertamax)\b/gi;
  var K_BUKAN = /\b(total\s*(item|qty|disc\w*|diskon|hemat|poin|barang)|dis[ck]\w*|hemat|voucher|poin|point|dpp|ppn|pb1|pajak|tax|service|npwp|telp|harga\/\w+)\b/i;
  var K_BAYAR = /\b(tunai|cash|bayar|dibayar|payment)\b/i, K_KEMBALI = /\b(kembali(an)?|change|kemb)\b/i, K_NON = /\b(non\s*tunai|[qo0]?ris|debit|debet|kredit|credit|gopay|ovo|dana|shopeepay|linkaja|kartu)\b/i;
  // Dikenali sendiri cuma kalau ada kata khas kertas kasir, soalnya struk di layar HP juga nulis subtotal dan total.
  function strukKasir(s) { var beda = {}; (s.match(K_KALI) || []).forEach(function (k) { beda[k.toLowerCase().replace(/\s+/g, '')] = 1; }); return Object.keys(beda).length > 1 && /\b(kasir|cashier|kembalian|kembali\s*:?\s*(rp)?\s*[\d.,]+|change|npwp|harga jual|harga\/liter|total item)\b/i.test(s) && !/\b(berhasil|sukses|mutasi|transfer)\b/i.test(s); }
  // Nominal di ujung baris. Titiknya kadang ilang di foto, jadi "45 500" dan "45500" juga diterima.
  function ujung(r) {
    var u = r.uang[r.uang.length - 1], s = r.s.replace(/[^\dA-Za-z]+$/, ''), m;
    if (u && u.n >= 1000 && r.s.slice(u.z).replace(/[^\dA-Za-z]/g, '').length < 2) return { n: u.n, c: r.k ? (kotak(r, u) || { c: 50 }).c : 99 };
    if ((m = /(?:^|[^\d.,])(\d{1,3}(?:[ .,]{1,2}\d{3})+|\d{4,7}|0)$/.exec(s))) return { n: +m[1].replace(/\D/g, ''), c: Math.min(75, r.k && r.k.length ? r.k[r.k.length - 1].c : 75) };
    return u ? { n: u.n, c: 40 } : null;
  }
  // Huruf printer kasir yang suka ketuker, disamain dulu sebelum dibandingin: M kebaca H, N, atau K.
  function rangka(s) { return s.toUpperCase().replace(/[HNKW]/g, 'M').replace(/[1LJ|]/g, 'I').replace(/[0Q]/g, 'O').replace(/[^A-Z]/g, ''); }
  var MERK = [['Alfamart', 'ALFAMART', 'SUMBERALFARIA'], ['Alfamidi', 'ALFAMIDI'], ['Indomaret', 'INDOMARET', 'INDOMARCO'], ['FamilyMart', 'FAMILYMART', 'FAJARMITRAINDAH'], ['Lawson', 'LAWSONSTATION'], ['Circle K', 'CIRCLEK'], ['Superindo', 'SUPERINDO'], ['Hypermart', 'HYPERMART'], ['Transmart', 'TRANSMART'], ['Guardian', 'GUARDIAN'], ['Watsons', 'WATSONS']].map(function (m) { return [m[0], m.slice(1).map(rangka)]; });
  function meleset(s, m) { // beda huruf paling sedikit antara m dan potongan mana aja dari s
    var a = [], i, j; for (j = 0; j <= s.length; j++) a[j] = 0;
    for (i = 1; i <= m.length; i++) { var b = [i]; for (j = 1; j <= s.length; j++) b[j] = Math.min(a[j - 1] + (s[j - 1] === m[i - 1] ? 0 : 1), a[j] + 1, b[j - 1] + 1); a = b; }
    return Math.min.apply(0, a);
  }
  function merk(brs) {
    for (var i = 0; i < brs.length; i++) { var r = rangka(brs[i].s); for (var j = 0; j < MERK.length; j++) if (MERK[j][1].some(function (m) { return r.indexOf(m) >= 0; })) return MERK[j][0]; }
    // Kertas kusut atau logonya gambar: nama yang khas di kaki struk boleh meleset dua huruf. Baris barang gak ikut, biar Indomie gak dikira tokonya.
    for (i = 0; i < brs.length; i++) if (!brs[i].uang.length) { r = rangka(brs[i].s); for (j = 0; j < 3; j++) if (MERK[j][1].some(function (m) { return m.length > 8 && meleset(r, m) < 3; })) return MERK[j][0]; }
    return '';
  }
  // Barang yang dibeli: baris di tengah yang ada harganya. Namanya bisa sebaris sama harga, atau di baris atasnya ("18,400 X 1   18,400").
  var B_STOP = /^\W*(grand\s*|sub\s*)?(?:[tjlo]{0,3}|la)tal\b|\b(total|tal|[il1]?)\s*ite[mnh]\b|\bsub\s*total\b|\bharga jual\b|\btagihan\b|\bharus\s*di\s?bayar\b|^\W*sum\b/i, B_JUDUL = /\bsatuan\b|\bqty\b/i, B_BUKAN = /\b(total belanja|vou?cher|\w?is[ck]|dis[ck]\w*|diskon|potongan|hemat|npwp|telp?|sms|kasir|cashier|bon|store|rct|nota|order|meja|shift|harga|volume|pulau|operator|ppn|pb1|pajak|tax|service|tunai|cash|kembali\w*|paid|changes?|sold|charge|pembulatan|rounding|ongkir)\b/i;
  function bil(t) { t = t.replace(/^[^\d|lI]+|[^\d|lI]+$/g, ''); if (/^[|lI]$/.test(t)) return 1; if (/^0[.,]\d+$|^\d+[.,]\d{1,2}$/.test(t)) return parseFloat(t.replace(',', '.')); return +t.replace(/\D/g, '') || 0; }
  // Berapa banyak dan berapa harganya. a dan b: angka sebelum jumlah akhir, bisa banyaknya dulu atau harga satuannya dulu.
  function takaran(a, b, j, sebaris) {
    if (!j && a && b) j = Math.round(a * b);
    if (a && b && Math.abs(a * b - j) <= Math.max(1, j * 0.02)) {
      var k = Math.min(a, b);
      if (sebaris && a >= 50 && b < 100) return { q: a / 1000, s: 'kg', j: j }; // ditimbang: gram kali harga per gram
      return { q: k, s: k % 1 ? 'kg' : '', j: j };
    }
    var n = [a, b].filter(function (v) { return v >= 1 && v <= 50 && v % 1 === 0 && j / v >= 100 && (j / v) % 1 === 0; })[0]; return { q: n || 1, s: '', j: j };
  }
  function barang(brs, kini) {
    var h = [], atas = null, kode = null, H = /(?<![\d.,])\d{1,3}(?:[.,]\s?\d{3})+\W*$/;
    for (var i = 0; i < brs.length; i++) {
      var r = brs[i], s = r.asli || r.s, m, n = '', c = r, yk = 99, tk = null, ak = '', sisa = ''; // sisa: angka yang masih bagian nama, kayak "80 G" yang kebaca "80 6"
      if ((m = /nama produk\W+([A-Za-z].*)/i.exec(s))) { h.push({ n: m[1].trim(), c: 60, q: 1, s: '', j: 0 }); continue; }
      if (B_STOP.test(s) && !(B_JUDUL.test(s) && !r.uang.length)) break; // "Harga satuan Qty Harga Jual" itu judul kolom
      // Tiga baris per barang: namanya, terus kode dan harga satuan, terus banyaknya dan jumlahnya.
      if (kode) {
        var kd = kode, ang = s.replace(/([.,])\s+(?=\d{3})/g, '$1'), ek = /(?:^|[^\d.,])(\d{1,3}(?:[ .,]\d{3})+)\W*$/.exec(ang); kode = null;
        if (ek && (bil(ek[1].replace(/\s/g, '')) === kd.b.h || !/[A-Za-z]{3}[^A-Za-z].*[A-Za-z]{3}/.test(ang)) && !cariTanggal(s, kini)) {
          var jk = bil(ek[1].replace(/\s/g, '')), dp = /^\W*(\d{1,3})\W+$/.exec(ang.slice(0, ek.index + 1)), kali = kd.b.h ? jk / kd.b.h : 0;
          if (kali >= 1 && kali <= 200 && kali % 1 === 0) kd.b.q = kali; else if (dp && +dp[1] && jk % +dp[1] === 0) kd.b.q = +dp[1];
          kd.b.j = jk; delete kd.b.h; atas = null; continue;
        }
        delete kd.b.h;
      }
      if (atas && (m = /^\W*\d{6,14}\W+(\d[\d.,\s]*)\W*$/.exec(s))) {
        var nk = (atas.asli || atas.s).replace(/^\W*[1lI|!]\s+(?=[A-Za-z])|^[^A-Za-z0-9]+|[^A-Za-z0-9)&]+$/g, ''), kk = (atas.k || []).filter(function (k) { return /[A-Za-z]{2}/.test(k.t); }), ck = atas.k && atas.k.length ? kk.length ? kk.reduce(function (z, k) { return z + k.c; }, 0) / kk.length : 0 : 99;
        var hs = /^\d{1,3}(?:[.,]\s?\d{3})+\W*$/.test(m[1]) ? bil(m[1].replace(/\s/g, '')) : 0; atas = null;
        if (ck >= 40 && (nk.match(/[A-Za-z]/g) || []).length > 2) { var bk = { n: nk, c: ck, q: 1, s: '', j: hs, k: 1, h: hs }; h.push(bk); kode = { b: bk }; }
        continue;
      }
      // Potongan harga nempel ke barang di atasnya.
      if (h.length && /\b(vou?cher|\w?is[ck]\w*|potongan)\b/i.test(s) && (m = /(\d{1,3}(?:[.,]\s?\d{3})+|\d{3,6})\D*$/.exec(s))) { var pt = bil(m[1].replace(/\s/g, '')); var ba = h[h.length - 1]; if (pt < ba.j) { ba.j -= pt; ba.d = (ba.d || 0) + pt; } continue; }
      if (B_BUKAN.test(s) || K_NON.test(s) || cariTanggal(s, kini) || /\d\.\d{3}\.\d{3}\.\d|\d-\d{3}\.\d{3}/.test(s)) { atas = null; continue; }
      if (/^\W*\d[\d.,]*\s*(pcs?|bh|kg)?\s*[x×*@]\s*(rp\W*)?[\d.,|l]+/i.test(s)) { if (atas) { n = atas.asli || atas.s; c = atas; m = /^\W*(\d[\d.,]*)\s*(?:pcs?|bh|kg)?\s*[x×*@]\s*(?:rp\W*)?([\d.,|l]+)(.*)$/i.exec(s); var hj = /(\d{1,3}(?:[.,]\s?\d{3})+|\d{3,7})\W*$/.exec(m[3]); tk = takaran(bil(m[1]), bil(m[2]), hj ? bil(hj[1].replace(/\s/g, '')) : 0); } atas = null; }
      else if (/\([\s+:]*\d[\d.,\s]*\)?\W*$/.test(s)) { atas = null; continue; } // tambahan di dalam barang di atasnya: (+21,818.00)
      else if (H.test(s)) { m = /^\W*(\d+)\s*[x×]\s*/i.exec(s); n = m ? s.slice(m[0].length) : s; ak = m ? m[1] : ''; atas = null; }
      else { atas = r.huruf > 2 ? r : null; continue; }
      if (c.k && c.k.length) { var kc = c.k.filter(function (k) { return /[A-Za-z]{2}/.test(k.t); }); yk = kc.length ? kc.reduce(function (z, k) { return z + k.c; }, 0) / kc.length : 0; if (yk < 40) continue; }
      n = n.replace(/^\W*\|\s*|^\w?\s*[!|]\s+(?=\d{1,2}\s)/, '').replace(/(\d) ?HL\b/, '$1 ML').replace(/((?:\s+\W*(?:rp\W*)?(?:[\d.,]+|[|lI](?=\s))\W*)+)$/i, function (z) { if (!tk) { var v = z.replace(/([.,])\s(?=\d{3})/g, '$1').trim().split(/\s+/).map(bil).filter(Boolean), j = v.pop() || 0; if (!ak && v.length > 2 && Math.abs(v[v.length - 2] * v[v.length - 1] - j) < 1) { sisa = ' ' + v.slice(0, -2).join(' '); v = v.slice(-2); } tk = takaran(+ak || v[0] || 0, ak ? v[0] || 0 : v[1] || 0, j, true); if (ak && !v.length) tk.q = +ak; if (ak || v.length) tk.k = !ak && v.length === 1 ? 2 : 1; } else tk.k = 1; return sisa; }).replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9)&]+$/g, '').replace(/([A-Za-z]\W+\d{2,3})\W{0,2}[6G&]$/, '$1 G').replace(/\W+$/, '');
      if ((n.match(/[A-Za-z]/g) || []).length > 2 && /[A-Za-z]{2}/.test(n)) h.push(Object.assign({ n: n, c: yk }, tk || { q: 1, s: '', j: 0 }));
    }
    return h;
  }
  // "1 Sayap Pedas 42,000": angka di depan nama bisa jadi banyaknya, tapi bisa juga nomor urut atau bagian nama (7 Up, 3 Ayam).
  // Baru dianggap banyaknya kalau semua barang di struk itu punya, dan gak ada banyaknya di tempat lain. Ragu sedikit: dibiarin.
  function angkaDepan(h) {
    var D = /^(\d{1,2})[!|'.]?\s+(?=[A-Za-z])/, BUKAN = /^(\d+\s*(pcs?|bh|kg|gr?|gram|ml|cc|lt?r?|liter|oz|inch|cm|mm|watt|in\s*1)\b|7\s*up\b|3\s*ayam\b|2\s*tang\b|2\s*kelinci\b|3\s*roda\b|5\s*days?\b|9\s*elemen\b)/i;
    var n = h.map(function (b) { var m = (b.k ? b.k === 2 && h.length > 1 : b.q === 1) && b.j > 0 && !b.s && !BUKAN.test(b.n) && D.exec(b.n); return m ? +m[1] : 0; }), b0 = h.length;
    if (!b0 || n.some(function (v, i) { return !v || v > 50 || h[i].j % v; })) return h;
    var urut = b0 > 1 && n.every(function (v, i) { return v === i + 1; });
    if ((b0 === 1 && n[0] !== 1) || (urut && (b0 < 3 || h.some(function (b) { return b.k; })))) return h; // urut dan ada jumlahnya sendiri: itu nomor baris
    return h.map(function (b, i) { return Object.assign({}, b, { n: b.n.replace(D, ''), q: urut ? 1 : n[i] }); });
  }
  // Pajak dan biaya yang ditambahin di luar harga barang. Baru dipakai kalau jumlahnya emang nutup selisih ke total, jadi PPN yang udah
  // termasuk harga gak ikut kehitung. Selisih sampai Rp100 dianggap pembulatan.
  var PUNGUT = /\b(pb-?[1il]|ppn|pajak|tax|vat|service|svc|charge|take\s*away|bungkus|kemasan|packing|packaging|ongkir|ongkos|delivery|biaya|pembulatan|rounding)\b/i;
  function pungutan(brg, total, daftar) {
    var d = total - brg.reduce(function (z, b) { return z + (b.j || NaN); }, 0); if (!(d > 0)) return 0;
    return daftar.some(function (a) { a = a.slice(0, 6); for (var i = 1; i < 1 << a.length; i++) { var z = 0; for (var j = 0; j < a.length; j++) if (i >> j & 1) z += a[j]; if (Math.abs(z - d) <= 100) return true; } return false; }) ? d : 0;
  }
  function rapiKasir(x, daftar) {
    if (!x || !x.barang.length) return x; var lama = namaBarang(x.barang); x.barang = angkaDepan(x.barang); if (x.nama === lama) x.nama = namaBarang(x.barang);
    var p = x.pungut || pungutan(x.barang, x.jumlah, daftar); if (p) x.pungut = p; x.barang.forEach(function (b) { delete b.k; }); delete x.pg; return x;
  }
  function namaBarang(h) { var a = h.slice(0, 2).map(function (b) { return bersihNama(b.n); }).filter(Boolean); return a.join(', ') + (a.length && h.length > 2 ? ' +' + (h.length - 2) + ' lainnya' : ''); }
  // Kertas yang sama dibaca beberapa kali, terus diadu. Kata sebaris dipercaya dari mesinnya.
  function barisMesin(kata) {
    var per = {}, u = []; kata.forEach(function (k) { if (k.c > 5 || /[A-Za-z0-9]{3}/.test(k.t)) { if (!per[k.l]) u.push(per[k.l] = []); per[k.l].push(k); } });
    return u.map(function (k) { k.sort(function (a, b) { return a.x0 - b.x0; }); var s = ''; k.forEach(function (q) { s += s ? ' ' : ''; q.a = s.length; s += q.t; q.z = s.length; }); return lengkapi({ s: s, k: k, y0: Math.min.apply(0, k.map(function (q) { return q.y0; })), y1: Math.max.apply(0, k.map(function (q) { return q.y1; })) }); }).sort(function (a, b) { return a.y0 - b.y0; });
  }
  // Angka-angka yang ketulis di struknya, buat dihitung ulang: subtotal, tiap pajak atau biaya, dan total.
  function angkaStruk(brs) {
    var o = { sub: [], biaya: [], tot: [], ada: false };
    brs.forEach(function (r) {
      var s = r.s, u = ujung(r), n = u && u.n >= 100 ? u.n : 0, m;
      if (/\bsub\s*total\b/i.test(s)) { if (n) o.sub.push(n); }
      else if (/\btotal\s*(item|qty|disc\w*|diskon|hemat|poin|barang)\b|\bdpp\b/i.test(s)) return;
      else if (/\btotal\b|\btagihan\b/i.test(s)) { o.ada = true; if (n) o.tot.push(n); }
      else if ((m = PUNGUT.exec(s))) o.biaya.push({ l: m[1].toLowerCase().replace(/[^a-z]/g, ''), n: n });
      else if (n && K_NON.test(s)) o.tot.push(n);
    });
    return o;
  }
  // Barang = subtotal, dan subtotal + pajak = total. Kalau bacaannya beda-beda, dipilih angka yang bikin hitungannya pas. Angkanya harus
  // pernah kebaca di salah satu bacaan. Kecuali subtotalnya yakin dan cuma satu harga yang meleset satu angka (20.184, harusnya 20.164). Balikannya: true kalau semuanya kebukti.
  function hitungUlang(x, bukti, daftar) {
    var suara = function (ambil) { var o = {}; bukti.forEach(function (b) { var l = {}; b.forEach(function (k) { ambil(k).forEach(function (n) { l[n] = 1; }); }); for (var n in l) o[n] = (o[n] || 0) + 1; }); return o; };
    var sub = suara(function (k) { return k.sub; }), tot = suara(function (k) { return k.tot; }), S = Object.keys(sub).sort(function (a, b) { return sub[b] - sub[a]; })[0], brg = x.barang; if (!S || sub[S] < 2 || !brg.length) return false; S = +S;
    // Pajak dan biaya: tiap tulisan diadu semua angkanya sampai ketemu yang pas sama totalnya.
    var by = {}; bukti.forEach(function (b) { b.forEach(function (k) { k.biaya.forEach(function (q) { by[q.l] = by[q.l] || {}; if (q.n && q.n < S * 0.6) by[q.l][q.n] = (by[q.l][q.n] || 0) + 1; }); }); });
    var L = Object.keys(by).slice(0, 5);
    var J = [{ z: 0, b: 0, n: 0 }]; L.forEach(function (l) { var c = Object.keys(by[l]).sort(function (p, q) { return by[l][q] - by[l][p]; }).slice(0, 4), o = J.slice(); J.forEach(function (j) { c.forEach(function (n) { o.push({ z: j.z + +n, b: j.b + by[l][n], n: j.n + 1 }); }); }); J = o; });
    var T = Object.keys(tot).map(Number).filter(function (n) { return n > S && n < S * 1.6; }).sort(function (p, q) { return tot[q] - tot[p]; }), pas = 0;
    if (L.length) T.some(function (n) { if (J.some(function (j) { var d = Math.abs(S + j.z - n); return j.n && (d < 3 || (d <= 100 && n % 100 === 0)); })) pas = n; return pas; }); // selisih kecil cuma wajar kalau totalnya dibuletin
    var harga = brg.map(function (b, i) { var o = {}; daftar.forEach(function (d) { if (d[i].j > 0) o[d[i].j] = (o[d[i].j] || 0) + 1; }); return Object.keys(o).map(Number).sort(function (p, q) { return o[q] - o[p]; }).slice(0, 5).map(function (n) { return { n: n, b: o[n] }; }); });
    if (brg.reduce(function (z, b) { return z + b.j; }, 0) !== S) {
      var top = null, maks = 0, langkah = 0; (function coba(i, z, b, p) { if (++langkah > 20000 || z > S) return; if (i === harga.length) { if (z === S && b > maks) { maks = b; top = p; } return; } harga[i].forEach(function (h) { coba(i + 1, z + h.n, b + h.b, p.concat(h.n)); }); })(0, 0, 0, []);
      var bisa = 0; if (!top) harga.forEach(function (h, i) { // satu harga meleset satu angka, dan bentuk angkanya emang mirip
        var sisa = S - harga.reduce(function (z, q, m) { return m === i || !q.length ? z : z + q[0].n; }, 0), dari = h.filter(function (q) { var a = String(q.n), b = String(sisa); if (a.length !== b.length) return false; var bd = a.split('').map(function (c, m) { return c === b[m] ? '' : c < b[m] ? c + b[m] : b[m] + c; }).filter(Boolean); return bd.length === 1 && /^(68|38|56|58|08|06|17|14|39|89|35|49)$/.test(bd[0]); })[0];
        if (dari) { bisa++; top = harga.map(function (q, m) { return m === i ? sisa : q.length ? q[0].n : 0; }); }
      });
      if (!top || bisa > 1) return false; // dua barang sama-sama mungkin: gak ditebak
      brg.forEach(function (b, i) { if (b.j === top[i]) return; var su = {}, tk = null, ada = daftar.some(function (d) { return d[i].j === top[i]; }); daftar.forEach(function (d) { if (d[i].j !== top[i] && ada) return; var k = d[i].q + '|' + d[i].s; su[k] = (su[k] || 0) + 1; if (!tk || su[k] > su[tk.q + '|' + tk.s]) tk = d[i]; }); b.q = tk.q; b.s = ada ? tk.s : ''; b.j = top[i]; b.d = tk.d || 0; });
    }
    if (!L.length || (tot[S] && !T.length)) return false; // gak ada pajak, atau totalnya emang segitu karena pajaknya udah termasuk harga
    if (pas) { x.jumlah = pas; x.pungut = pas - S; return true; }
    if (T.length && tot[T[0]] > 1 && tot[T[0]] >= (tot[S] || 0)) { x.jumlah = T[0]; x.pungut = T[0] - S; return false; }
    if (T.length) x.yakin = Math.min(70, x.yakin); // cuma sekali kebaca dan hitungannya gak pas
    // Angka totalnya gak kebaca sama sekali: dihitung dari subtotal dan pajaknya, tapi tetep minta dicek.
    if (!T.length && x.jumlah === S && !tot[S] && bukti.some(function (b) { return b.some(function (k) { return k.ada; }); })) { var j = J.filter(function (q) { return q.n === L.length; }).sort(function (p, q) { return q.b - p.b; })[0]; if (j) { x.jumlah = S + j.z; x.pungut = j.z; x.yakin = Math.min(60, x.yakin); } }
    return false;
  }
  function gabungKasir(bacaan, kini) {
    kini = kini || new Date();
    var h = [], n = {}, i, bukti = [];
    bacaan.forEach(function (kata) {
      var bm = barisMesin(kata), bj = jadiBaris(tegakkan(kata)), a = kasir(bm, kini)[0], b = kasir(bj, kini)[0]; bukti.push([angkaStruk(bm), angkaStruk(bj)]); if (!a || (b && b.yakin > a.yakin)) a = b; if (a) h.push(a);
    });
    if (!h.length) return null;
    // Baris subtotal yang tulisannya gak kebaca suka disangka barang: harganya sejumlah semua barang di atasnya.
    h.forEach(function (x) { var g = x.barang, z = g.reduce(function (y, b) { return y + b.j; }, 0), a = g.length > 2 ? g[g.length - 1].j : 0; if (a && z > x.jumlah * 1.02 && Math.abs(z - 2 * a) < a * 0.01) g.pop(); });
    h.forEach(function (x) { var q = n[x.jumlah] = n[x.jumlah] || { b: 0, n: 0 }; q.b += x.yakin; q.n++; });
    var jml = Object.keys(n).sort(function (a, b) { return n[b].b - n[a].b; })[0], pas = h.filter(function (x) { return x.jumlah === +jml; }), x = Object.assign({}, pas.slice().sort(function (a, b) { return b.yakin - a.yakin; })[0]);
    if (pas.length < 2 || pas.length <= h.length / 2) x.yakin = Math.min(70, x.yakin);
    // Tanggal: 7 sering kebaca 1, gak pernah kebalik. Jadi kalau ada bacaan yang nyebut 7, itu yang dipakai. Kalau semuanya 1 padahal
    // versi 7-nya persis hari ini atau kemarin, hampir pasti itu juga salah baca, soalnya struk biasanya difoto di hari yang sama.
    var iso = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }, dekat = [iso(kini), iso(new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() - 1))], tg = {};
    var naik = function (a, b) { return a !== b && a.length === b.length && a.split('').every(function (c, i) { return c === b[i] || (i > 7 && c === '1' && b[i] === '7'); }); };
    h.forEach(function (q) { if (q.tanggal) tg[q.tanggal] = (tg[q.tanggal] || 0) + 1; });
    var calon = Object.keys(tg); calon.forEach(function (a) { var b = calon.concat(dekat).filter(function (b) { return naik(a, b); })[0]; if (b) { tg[b] = (tg[b] || 0) + tg[a]; delete tg[a]; } });
    // Bacaannya beda satu angka doang, dan ada yang nyebut hari ini atau kemarin: itu yang dipakai. Struk biasanya difoto di hari yang sama.
    var mirip = dekat.filter(function (d) { return tg[d]; })[0]; if (mirip) Object.keys(tg).forEach(function (a) { if (a !== mirip && a.split('').filter(function (c, i) { return c !== mirip[i]; }).length === 1) tg[mirip] += tg[a]; });
    calon = Object.keys(tg).sort(function (a, b) { return tg[b] - tg[a] || Math.abs(new Date(a) - kini) - Math.abs(new Date(b) - kini); }); x.tanggal = calon[0] || '';
    // Barang: dari bacaan yang paling lengkap menurut suara terbanyak, terus hurufnya diadu sama bacaan lain.
    var seia = 0, byk = {}; h.forEach(function (q) { if (q.barang.length) byk[q.barang.length] = (byk[q.barang.length] || 0) + 1; });
    var pj = +Object.keys(byk).sort(function (a, b) { return byk[b] - byk[a] || b - a; })[0] || 0, daftar = h.filter(function (q) { return q.barang.length === pj; }).map(function (q) { return q.barang; });
    x.barang = pj ? daftar[0].map(function (s, i) {
      // Beratnya ("80 G") sering ilang di sebagian bacaan, jadi dipisah dulu, diadu sendiri, terus ditempelin lagi.
      var br = {}, tb = ''; daftar.forEach(function (d) { var m = /^(.*[A-Za-z].*?)\W+(\d{2,3})( G)?$/.exec(d[i].n); if (!m) return; d[i].n = m[1]; br[m[2]] = br[m[2]] || { n: 0, g: '' }; br[m[2]].n++; br[m[2]].g = br[m[2]].g || m[3] || ''; if (!tb || br[m[2]].n > br[tb].n) tb = m[2]; });
      var sm = {}, kuat = function (g) { return Math.max.apply(0, g.map(function (t) { return t.c; })); }; daftar.forEach(function (d) { var r = rangka(d[i].n); (sm[r] = sm[r] || []).push(d[i]); });
      var kel = Object.keys(sm).sort(function (a, b) { return sm[b].length - sm[a].length || kuat(sm[b]) - kuat(sm[a]); })[0], g = sm[kel].sort(function (a, b) { return b.c - a.c; }).filter(function (t) { return t.n.length === sm[kel][0].n.length; });
      if (g.length > 1) seia++;
      var su = {}, nk = 0, tk = daftar[0][i]; daftar.forEach(function (d) { var z = [d[i].q, d[i].s, d[i].j, d[i].d || 0].join('|'); su[z] = (su[z] || 0) + 1; if (su[z] > nk) { nk = su[z]; tk = d[i]; } });
      var nm = g[0].n.split('').map(function (c, j) { return g.some(function (t) { return t.n[j] === 'M'; }) ? 'M' : c; }).join('');
      if ((nm.match(/[A-Z]/g) || []).length > (nm.match(/[a-z]/g) || []).length) nm = nm.toUpperCase();
      if (tb) nm += ' ' + tb + br[tb].g;
      return { q: tk.q, s: tk.s, j: tk.j, d: tk.d || 0, n: nm, c: g[0].c, k: daftar.some(function (d) { return d[i].k === 1; }) ? 1 : daftar.some(function (d) { return d[i].k; }) ? 2 : 0 };
    }) : [];
    var tk = {}; h.forEach(function (q) { var t = q.toko || (q.barang.length ? '' : q.nama); if (t) tk[t] = (tk[t] || 0) + (MERK.some(function (m) { return m[0] === t; }) ? 3 : 1); });
    var toko = Object.keys(tk).sort(function (a, b) { return tk[b] - tk[a]; })[0] || '';
    x.nama = namaBarang(x.barang) || toko; x.toko = x.barang.length ? toko : '';
    var kebukti = hitungUlang(x, bukti, daftar); if (kebukti) x.yakin = Math.max(90, x.yakin);
    x.mantap = h.length > 1 && (kebukti || pas.length === h.length) && x.yakin >= 85 && !!x.tanggal && calon.length === 1 && (!/1/.test(x.tanggal.slice(8)) || h.length > 2) && pj > 0 && seia >= pj * 0.6;
    return rapiKasir(x, h.map(function (q) { return q.pg || []; }));
  }
  function kasir(brs, kini) {
    var suara = {}, bayar = null, kembali = null, i, r, u, s;
    var dukung = function (n, b, r, c, asal) { if (!(n >= 100)) return; var q = suara[n] = suara[n] || { n: n, b: 0, asal: {}, c: 0, r: r }; if (!q.asal[asal]) { q.asal[asal] = 1; q.b += b; } if (c > q.c) q.c = c; if (asal === 'total') q.r = r; };
    for (i = 0; i < brs.length; i++) {
      r = brs[i]; s = r.s; u = ujung(r);
      if (!u && /^\W*(grand\s*)?total\W*(bayar|belanja|harga)?\W*(rp)?\W*$/i.test(s) && brs[i + 1] && brs[i + 1].huruf < 4) u = ujung(brs[i + 1]);
      if (!u) continue;
      if (K_KEMBALI.test(s)) { kembali = u; continue; }
      if (/\bsub\s*total\b|\bharga jual\b/i.test(s)) { dukung(u.n, 1, r, u.c, 'sub'); continue; }
      if (K_BUKAN.test(s)) { if (/\btotal\s*(item|qty|barang)\b/i.test(s)) dukung(u.n, 1, r, u.c, 'sub'); continue; }
      if (/\btotal\b|\btagihan\b|\bharus\s*di\s?bayar\b/i.test(s)) dukung(u.n, /grand|bayar|belanja|harga|tagihan/i.test(s) ? 5 : 4, r, u.c, 'total');
      else if (K_NON.test(s)) dukung(u.n, 3, r, u.c, 'non');
      else if (K_BAYAR.test(s)) { bayar = u; dukung(u.n, 1, r, u.c, 'bayar'); }
    }
    if (bayar && kembali && bayar.n > kembali.n) dukung(bayar.n - kembali.n, 4, null, Math.min(bayar.c, kembali.c), 'hitung');
    // Jumlah harga semua barang ikut nguatin, asal angkanya emang ketulis di struknya. Yang cuma cocok sama subtotal gak dihitung, soalnya mungkin masih ada pajak. Ini cuma bantu milih, gak bikin hasilnya dianggap yakin.
    var brg = barang(brs, kini), jb = brg.reduce(function (z, b) { return z + (b.j || NaN); }, 0), sj = suara[jb]; if (sj && Object.keys(sj.asal).some(function (a) { return a !== 'sub'; })) dukung(jb, 3, null, 0, 'barang');
    var h = Object.keys(suara).map(function (k) { return suara[k]; }).sort(function (a, b) { return b.b - a.b || b.c - a.c; })[0]; if (!h) return [];
    if (!h.r) h.r = brs.filter(function (q) { return /\btotal\b/i.test(q.s) && !K_BUKAN.test(q.s); })[0] || brs[brs.length - 1];
    // Cuma dianggap jelas kalau ada dua tulisan yang nyebut angka yang sama. Angka buram suka salah baca di dua tempat sekaligus,
    // jadi yang buram harus cocok juga sama hitungan bayar dikurangi kembalian.
    var yakin = Object.keys(h.asal).filter(function (a) { return a !== 'barang'; }).length > 1 && (h.asal.hitung || h.c >= 80) && h.n >= 1000 ? Math.max(85, h.c) : Math.min(70, h.c);
    if (h.asal.barang && !h.asal.total && Object.keys(suara).some(function (k) { return suara[k].asal.total; })) yakin = Math.min(70, yakin); // tulisan TOTAL-nya nyebut angka lain
    var tgl = '', lebih = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() + 1), batas = lebih.getFullYear() + '-' + p2(lebih.getMonth() + 1) + '-' + p2(lebih.getDate());
    var RT = /(?<!\d)\d{1,2}\s?[\/\-.]\s?(\d{1,2}|[A-Za-z]{3,9})\s?[\/\-.]\s?(20)?\d\d(?!\d)|(?<!\d)20\d\d-\d\d-\d\d|(?<!\d)\d{1,2}\s+[A-Za-z]{3,9}\.?\s+(20)?\d\d(?!\d)/;
    for (i = 0; i < brs.length && !tgl; i++) { var m = RT.exec(brs[i].asli || brs[i].s); if (m) { tgl = cariTanggal(m[0].replace(/\s?([\/\-.])\s?/g, '$1'), kini); if (tgl > batas) tgl = ''; } }
    // Nama toko: tulisan pertama di atas yang bukan alamat, nomor, atau garis putus-putus yang kebaca jadi huruf.
    var nama = '', cad = '', POS = /[A-Za-z]{4}.*[\s,]\d{5}\W*$/;
    for (i = 0; i < brs.length && i < 14 && !nama; i++) {
      r = brs[i]; if (r.uang.length && !/spbu/i.test(r.s)) continue;
      s = (r.k ? r.k.filter(function (k) { return k.c > 45; }).map(function (k) { return k.t; }).join(' ') : r.s).replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9.)]+$/g, '');
      if (POS.test(s)) break; // alamat dan kode pos: nama tokonya ada di atasnya, mungkin kepotong
      if (/[A-Za-z]{4}\W+(selatan|utara|barat|timur|pusat)\s*,/i.test(r.s) || (!i && /,/.test(r.s) && brs[1] && POS.test(brs[1].s))) break; // yang paling atas pun udah alamat
      if (!/[A-Za-z]{3}/.test(s) || /(.)\1{3}/i.test(s) || /[aeiou]{4}/i.test(s)) continue;
      if (/^(jl|jln|jalan|npwp|telp?|tlp|hp|wa|no|kota|kab|kec|kel|rt|ruko|blok|pasar|www|struk|receipt|nota|kasir|tanggal|tgl|waktu|jam|shift|meja|order|selamat|welcome|bukti|copy|total|item|qty)\b/i.test(s) || cariTanggal(s, kini)) { if (/^(total|item|qty|kasir)/i.test(s)) break; continue; }
      if (/^(pt|cv)\b/i.test(s)) { cad = cad || s; continue; }
      nama = s;
    }
    var atas = h.r.y0, bawah = h.r.y1; if (h.r.k) { atas = Math.min.apply(0, h.r.k.map(function (k) { return k.ya === undefined ? k.y0 : k.ya; })); bawah = Math.max.apply(0, h.r.k.map(function (k) { return k.yz === undefined ? k.y1 : k.yz; })); }
    var toko = merk(brs) || bersihNama(nama || cad);
    return [{ nama: namaBarang(brg) || toko, toko: brg.length ? toko : '', barang: brg, tanggal: tgl, jumlah: h.n, masuk: false, transfer: false, isi: false, struk: true, pg: brs.filter(function (r) { return PUNGUT.test(r.s) && !/\bdpp\b|\btotal\b/i.test(r.s); }).map(function (r) { return (ujung(r) || {}).n; }).filter(Boolean), kontan: !!(bayar && kembali && kembali.n > 0 && bayar.n - kembali.n === h.n), yakin: yakin, y0: Math.max(0, atas - 20), y1: bawah + 20 }];
  }
  function jenis(brs) {
    var s = brs.map(function (r) { return r.s; }).join('\n'), arah = 0, uang = 0;
    brs.forEach(function (r) { if (r.uang.length) { uang++; if (r.uang.some(function (u) { return u.arah; })) arah++; } });
    var bukti = (s.match(/\b(berhasil|sukses|successful|bukti|struk|receipt|merchant|acquirer|terminal|no\.? ?ref\w*|rrn|penerima|dibayar ke|metode pembayaran|sumber dana|total)\b/gi) || []).length;
    if (/\bmutasi\b|\briwayat\b/i.test(s) && uang > 1) return 'daftar';
    if (arah >= 2 && arah > bukti) return 'daftar';
    if (bukti >= 1 || uang <= 1) return 'struk';
    return uang >= 3 ? 'daftar' : 'struk';
  }
  // Bank tujuan dari tulisan "Transfer ke BANK BRI". true = bank lain, false = sesama BCA, null = gak yakin.
  // ketat: di mutasi dan struk, tulisan habis "ke" bisa nama orang (Mandiri Jaya), jadi cuma percaya kata BANK atau singkatannya.
  var SINGKAT = 'BRI BNI BSI BTN BJB BNC DBS UOB HSBC OCBC CIMB BTPN SMBC'.split(' ');
  var BANK = SINGKAT.concat('MANDIRI PERMATA DANAMON PANIN MAYBANK MEGA SEABANK JAGO JENIUS ALLO NEO SUPERBANK KROM BUKOPIN SINARMAS MUAMALAT ALADIN RAYA HIBANK'.split(' '));
  function bank(s, ketat) {
    s = s.replace(/^[^A-Za-z0-9]+/, ''); var ada = false, m;
    while ((m = /^(rekening|rek|bank)\b[\s.:]*/i.exec(s))) { if (/bank/i.test(m[1])) ada = true; s = s.slice(m[0].length); }
    if (/^\S+\s+(virtual|va)\b|^(virtual|va)\b/i.test(s)) return null;
    if (/^lain(nya)?\b/i.test(s)) return ada ? { luar: true, nama: '' } : null;
    var asli = s.split(/[\s,.\-–(\/]+/)[0] || '', w = asli.toUpperCase().replace(/[1|!]/g, 'I').replace(/0/g, 'O').replace(/8/g, 'B').replace(/5/g, 'S').replace(/[^A-Z]/g, ''), sisa = s.slice(asli.length);
    if (/^\d+$/.test(asli) || w.length < 3) return null;
    if (w === 'BCA') return /^\W*(digital|syariah)\b/i.test(sisa) ? null : { luar: false, nama: 'BCA' };
    if (ada && w === 'CENTRAL' && /^\W*asia\b/i.test(sisa)) return { luar: false, nama: 'BCA' };
    if (BANK.indexOf(w) >= 0 && (!ketat || ada || SINGKAT.indexOf(w) >= 0)) return { luar: true, nama: w.length < 6 && SINGKAT.indexOf(w) >= 0 ? w : w.charAt(0) + w.slice(1).toLowerCase() };
    // Beda satu huruf dari BCA: bisa jadi salah baca, jangan ditebak.
    if (w.length === 3 && [0, 1, 2].filter(function (i) { return w[i] !== 'BCA'[i]; }).length < 2) return null;
    // Beda satu huruf dari singkatan bank lain (RNI): pasti bukan BCA, tapi namanya gak disebut.
    if (!ketat && w.length === 3 && SINGKAT.some(function (b) { return b.length === 3 && [0, 1, 2].filter(function (i) { return w[i] !== b[i]; }).length === 1; })) return { luar: true, nama: '' };
    return ada ? { luar: true, nama: ketat ? w.charAt(0) + w.slice(1).toLowerCase() : s.replace(/[^A-Za-z ].*/, '').trim().split(/\s+/).slice(0, 3).join(' ').toLowerCase().replace(/(^|\s)[a-z]/g, function (c) { return c.toUpperCase(); }) } : null;
  }
  // Di layar Aktivitas tulisan abu-abunya kecil, "Transfer ke" kadang kebaca "T f rke".
  var RE_KE = /^\W*t(?!op|arik|ag)[a-z\s]{1,10}ke\s+((?:bank|rekening|rek|bca|bri|bni|bsi|btn|mandiri)\b.{0,60})/i;
  function bankTujuan(s, ketat) { var m = (!ketat && RE_KE.exec(s)) || /\b(?:transfer|trf|kirim)\s*ke\b\s*(.{3,60})/i.exec(s); return m ? bank(m[1], ketat) : null; }
  // Dilihat dari bankmu: true = bank lain, false = sesama, undefined = gak yakin. Hasil baca di atas patokannya BCA.
  function luar(x, bankku) {
    if (x.luar === undefined || !bankku) return undefined; if (bankku === 'BCA') return x.luar; if (x.luar === false) return true;
    var a = (x.bank || '').toUpperCase(), b = bankku.toUpperCase(), i, j, p = [];
    if (/^RAKYAT\b/.test(a)) a = 'BRI'; else if (/^NEGARA INDO/.test(a)) a = 'BNI'; else if (/^SYARIAH INDO/.test(a)) a = 'BSI'; else if (/^TABUNGAN NEG/.test(a)) a = 'BTN';
    if (!a || /^(NEGARA|SYARIAH|TABUNGAN|CENTRAL)$/.test(a)) return undefined; if (a === b) return false;
    var satu = ['BTPN', 'JENIUS', 'SMBC']; if (satu.indexOf(a) >= 0 && satu.indexOf(b) >= 0) return undefined;
    if (BANK.indexOf(a) >= 0) return true;
    // Nama yang gak dikenal dan mirip bankmu bisa jadi salah baca.
    for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var c = [i]; for (j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[b.length] <= (b.length > 5 ? 2 : 1) ? undefined : true;
  }
  function catatBank(x, b) { if (x.transfer && b) { x.luar = b.luar; x.bank = b.nama; } return x; }

  // Layar "Aktivitas" myBCA: tanggal ditumpuk di kolom kiri (25 / Des / 2026), isinya di kanan (nama, nominal, jenis, status).
  function aktivitas(kata, kini) {
    var lebar = 0, tg = [], buang = [], sisa = [];
    kata.forEach(function (q) { lebar = Math.max(lebar, q.x1); });
    var tengah = function (q) { return (q.x0 + q.x1) / 2; }, tinggi = function (q) { return q.y1 - q.y0; };
    var sekolom = function (a, b) { return Math.abs(tengah(a) - tengah(b)) < lebar * 0.04; };
    var kiri = kata.filter(function (q) { return tengah(q) < lebar * 0.25; });
    kiri.forEach(function (b) {
      var n = BLN[b.t.replace(/[^A-Za-z]/g, '').slice(0, 3).toLowerCase()]; if (!n || b.t.replace(/[^A-Za-z]/g, '').length > 4) return;
      var h = kiri.filter(function (q) { return /^\W*[\dOolI]{1,2}\W*$/.test(q.t) && sekolom(q, b) && q.y0 < b.y0 && b.y0 - q.y1 < tinggi(q) * 1.2; }).sort(function (x, y) { return y.y0 - x.y0; })[0];
      var th = kiri.filter(function (q) { return /^\W*20\d\d\W*$/.test(q.t) && sekolom(q, b) && q.y0 > b.y0 && q.y0 - b.y1 < tinggi(b) * 2; }).sort(function (x, y) { return x.y0 - y.y0; })[0];
      if (!h && !th) return; if (h && b.t.length > 5) return;
      var x = { y0: (h || b).y0, y1: (th || b).y1, t: '', b: b };
      if (h) { var hr = +h.t.replace(/[Oo]/g, '0').replace(/[lI]/g, '1').replace(/\D/g, ''), thn = th ? +th.t.replace(/\D/g, '') : tahunWajar(n, hr, kini); if (sah(hr, n, thn)) x.t = thn + '-' + p2(n) + '-' + p2(hr); }
      tg.push(x); buang.push(b); if (h) buang.push(h); if (th) buang.push(th);
    });
    if (tg.length < 2 && !tg.some(function (x) { return x.t; })) return null;
    tg.sort(function (a, b) { return a.y0 - b.y0; });
    // Baris yang kepotong di tepi layar: tinggal angka tanggalnya, atau cuma tahunnya. Bulannya ikut baris di atasnya kalau pasti, selain itu kosong.
    kiri.forEach(function (q) { if (buang.indexOf(q) < 0 && /^\W*(\d{1,2}|20\d\d)\W*$/.test(q.t) && sekolom(q, tg[0].b)) { buang.push(q); if (q.c < 40) return; // ikon menu di bawah layar kadang kebaca angka
      // Urutannya dari yang terbaru, jadi angka yang sama atau lebih kecil dari tanggal di atasnya masih bulan yang sama.
      var hr = +q.t.replace(/\D/g, ''), ak = tg.filter(function (x) { return x.t && x.y0 < q.y0; }).pop(); if (ak && hr > 0 && hr <= +ak.t.slice(8)) sisa.push({ y0: q.y0, y1: q.y1, t: ak.t.slice(0, 8) + p2(hr), b: q }); } });
    tg = tg.concat(sisa);
    var brs = jadiBaris(kata.filter(function (q) { return buang.indexOf(q) < 0; })), ada = brs.filter(function (r) { return r.uang.length; });
    if (!ada.length || !ada.every(function (r) { return r.k[0].x0 > tg[0].b.x1; })) return null;
    var KEPALA = /^\W*(aktivitas|transaksi|lainnya|transaksi\W+lainnya|jan(uari)?|feb(ruari)?|mar(et)?|apr(il)?|mei|jun[i]?|jul[i]?|agustus|september|oktober|november|desember)(\s+20\d\d)?\W*$/i;
    var STATUS = /^\W*(berhasil|sukses|gagal|ditolak|dibatalkan|batal|kedaluwarsa|kadaluarsa|pending|(dalam|sedang)\s*(di)?proses|diproses|menunggu.*)\W*$/i;
    var idx = ada.map(function (r) { return brs.indexOf(r); }), awal = idx.map(function (i) { var r = brs[i], a = brs[i - 1]; return a && !a.uang.length && !KEPALA.test(a.s) && !STATUS.test(a.s) && Math.abs(a.k[0].x0 - r.k[0].x0) < lebar * 0.05 && r.y0 - a.y1 < (r.y1 - r.y0) * 2 ? i - 1 : i; });
    // Nama panjang turun jadi dua atau tiga baris: baris di atasnya ikut, selama serapat baris sebelahnya dan bukan punya transaksi sebelumnya.
    awal = awal.map(function (a, n) {
      if (a === idx[n]) return a; var batas = n ? idx[n - 1] : -1, t = brs[a].y1 - brs[a].y0;
      for (var j = a - 1, s = 0; j > batas && s < 2; j--, s++) { var q = brs[j], w = brs[j + 1]; if (q.uang.length || KEPALA.test(q.s) || STATUS.test(q.s) || Math.abs(q.k[0].x0 - w.k[0].x0) > lebar * 0.02 || w.y0 - q.y1 > t * 1.4 || Math.abs(q.y1 - q.y0 - t) > t * 0.5) break; a = j; }
      return a;
    });
    return ada.map(function (r, n) {
      var i = idx[n], u = r.uang.filter(function (x) { return x.rp; })[0] || r.uang[0], kt = kotak(r, u), a = awal[n], b = n + 1 < awal.length ? awal[n + 1] : brs.length;
      var bawah = brs.slice(i + 1, b).filter(function (q) { return q.y0 - r.y1 < (r.y1 - r.y0) * 8; }), st = bawah.filter(function (q) { return STATUS.test(q.s); })[0], jenisnya = bawah.filter(function (q) { return q !== st; }).map(function (q) { return q.s; }).join(' ');
      var y0 = brs[a].y0, y1 = bawah.length ? bawah[bawah.length - 1].y1 : r.y1, d = tg.filter(function (x) { return x.y0 < y1 + 40 && x.y1 > y0 && Math.abs((x.y0 + x.y1) / 2 - (r.y0 + r.y1) / 2) < (r.y1 - r.y0) * 5; }).sort(function (p, q) { return Math.abs(p.y0 - r.y0) - Math.abs(q.y0 - r.y0); })[0];
      var tf = /\b(transfer|trf)\b/i.test(jenisnya) || RE_KE.test(jenisnya), masuk = u.arah === 'masuk' || hijau(kt) || /\b(dari|diterima|masuk|refund|cashback)\b/i.test(jenisnya);
      return catatBank({ nama: a === i ? '' : bersihNama(brs.slice(a, i).map(function (q) { return q.s; }).join(' ')), tanggal: d ? d.t : '', jumlah: u.n, masuk: masuk, yakin: kt ? kt.c : 90, y0: y0, y1: Math.max(y1, d ? d.y1 : 0), tunda: !!st && /pending|proses|menunggu/i.test(st.s), gagal: !!st && /gagal|tolak|batal|luwarsa|luarsa/i.test(st.s), transfer: tf, isi: /\btop\s?-?up\b|\bisi saldo\b/i.test(jenisnya) || (a !== i && /virtual\s*account/i.test(jenisnya) && /^\W*(ovo|go-?\s?pay|dana|shopee\s?pay|link\s?aja|i\.?saku|astrapay)\b/i.test(brs[a].s)) }, bankTujuan(jenisnya));
    });
  }

  // Mesin sering ngelewatin angka tanggal yang sendirian (1 sampai 9) dan tulisan status di atas pil warna. Ini letaknya, buat dibaca ulang dari dekat.
  // Angka 7 yang kakinya melengkung kebaca dua kali, jadi 17: 27 jadi "217". Tanggal gak mungkin tiga angka, jadi aman dibetulin.
  function hariTujuh(kata) {
    // Bulannya ada di bawahnya, atau di kolom yang sama buat baris yang kepotong tepi layar.
    var bln = kata.filter(function (b) { var a = b.t.replace(/[^A-Za-z]/g, ''); return (a.length === 3 || a.length === 4) && BLN[a.slice(0, 3).toLowerCase()] && kata.some(function (t) { return /^20\d\d$/.test(t.t) && t.y0 > b.y0 && t.y0 - b.y1 < (b.y1 - b.y0) * 2 && Math.abs(t.x0 + t.x1 - b.x0 - b.x1) < b.x1 - b.x0; }); });
    kata.forEach(function (q) {
      if (!/^[0-2]?17$/.test(q.t) || !bln.some(function (b) { return Math.abs(q.x0 + q.x1 - b.x0 - b.x1) < (b.x1 - b.x0) * 0.5; })) return;
      if (q.t.length === 3) q.t = q.t[0] + '7'; else if (q.x1 - q.x0 < (q.y1 - q.y0) * 0.95) q.t = '7';
    });
  }
  function bacaUlang(kata) {
    var lebar = 0, h = []; kata.forEach(function (q) { lebar = Math.max(lebar, q.x1); });
    var bln = kata.filter(function (b) { var a = b.t.replace(/[^A-Za-z]/g, ''); return a.length === 3 && BLN[a.toLowerCase()] && b.x1 < lebar * 0.3 && kata.some(function (q) { return /^20\d\d$/.test(q.t) && Math.abs(q.x0 + q.x1 - b.x0 - b.x1) < lebar * 0.06 && q.y0 > b.y0 && q.y0 - b.y1 < (b.y1 - b.y0) * 2; }); });
    if (!bln.length) return h;
    // Nominal yang rusak karena ketempelan gambar lain, misalnya tombol QRIS di bawah layar.
    kata.filter(function (q) { return /^(IDR|Rp)$/i.test(q.t) && q.x0 > lebar * 0.15; }).forEach(function (u) {
      var t = u.y1 - u.y0, n = kata.filter(function (q) { return q !== u && q.x0 >= u.x1 && q.x0 - u.x1 < t * 1.5 && q.y0 < u.y1 && q.y1 > u.y0; })[0];
      if (!n || n.c < 60 || !/^-?\d{1,3}([.,]\d{3})*([.,]\d{2})?$/.test(n.t)) h.push({ apa: 'uang', u: u, n: n, x0: u.x0 - t * 0.3, x1: u.x1 + t * 11, y0: u.y0 - t * 0.35, y1: u.y1 + t * 0.45 });
    });
    bln.forEach(function (b) {
      var t = b.y1 - b.y0, ada = kata.some(function (q) { return /\d/.test(q.t) && q.t.length < 3 && q.c > 60 && q.y0 < b.y0 && b.y0 - q.y1 < t * 1.5 && Math.abs(q.x0 + q.x1 - b.x0 - b.x1) < lebar * 0.06; }), m = (b.x0 + b.x1) / 2;
      if (!ada) h.push({ apa: 'hari', x0: m - t * 2.2, x1: m + t * 2.2, y0: b.y0 - t * 3.1, y1: b.y0 - t * 0.25 });
    });
    kata.filter(function (q) { return /^(IDR|Rp)/i.test(q.t) && q.x0 > lebar * 0.15; }).forEach(function (u) {
      var t = u.y1 - u.y0, d = kata.filter(function (q) { return Math.abs(q.x0 - u.x0) < t && q.y0 > u.y1 && q.y0 - u.y1 < t * 2; })[0]; if (!d) return;
      if (!kata.some(function (q) { return /berhasil|gagal|sukses|proses|pending/i.test(q.t) && q.y0 > d.y0 && q.y0 - d.y1 < t * 4; })) h.push({ apa: 'status', x0: u.x0 - t * 0.2, x1: u.x0 + lebar * 0.3, y0: d.y1 + t * 0.6, y1: d.y1 + t * 4.1 });
    });
    return h;
  }

  function urai(masukan, opsi) {
    opsi = opsi || {}; var kini = opsi.kini || new Date(), brs;
    if (typeof masukan === 'string') { var y = 0; brs = masukan.split(/\r?\n/).map(function (s) { s = s.trim(); if (!s) { y += 40; return null; } var r = lengkapi({ s: s, y0: y, y1: y + 20 }); y += 26; return r; }).filter(Boolean); }
    else { var ak = opsi.jenis === 'struk' || opsi.jenis === 'kasir' ? null : aktivitas(buangGanda(masukan), kini); if (ak) return { jenis: 'daftar', item: ak }; brs = jadiBaris(masukan); }
    if (opsi.jenis === 'kasir' || (!opsi.jenis && strukKasir(brs.map(function (r) { return r.s; }).join('\n')))) {
      var ks = kasir(typeof masukan === 'string' ? brs : jadiBaris(tegakkan(masukan)), kini); ks.forEach(function (x) { rapiKasir(x, [x.pg]); }); if (ks.length || opsi.jenis) return { jenis: 'kasir', item: ks };
    }
    var j = opsi.jenis || jenis(brs), h = j === 'daftar' ? daftar(brs, kini) : struk(brs, kini);
    if (!h.length && !opsi.jenis) { j = j === 'daftar' ? 'struk' : 'daftar'; h = j === 'daftar' ? daftar(brs, kini) : struk(brs, kini); }
    return { jenis: j, item: h };
  }
  // Tarik tunai: uangnya pindah ke dompet, belum tentu udah dibelanjain. Setoran dan biayanya bukan.
  function tunai(nama) { return /\b(tar[il1]k(an)?|penarikan)\s*(uang\s*)?(tuna[il1]|atm|cash)\b|\b(cash\s*)?withdrawal\b/i.test(nama || '') && !/\b(biaya|adm(in)?|fee)\b/i.test(nama); }
  function cepat(teks, kini) {
    kini = kini || new Date(); var h = [];
    teks.split(/\n|;|,(?!\d)/).forEach(function (s) {
      s = s.trim().replace(/\byesterday\b/gi, 'kemarin').replace(/\btoday\b/gi, 'hari ini'); if (!s) return;
      var tg = cariTanggal(s, kini) || cariTanggal('hari ini', kini); s = hapusTanggal(s);
      var m = /(?<![\dA-Za-z])(?:rp\.?\s*)?(\d+(?:[.,]\d+)*)\s*(ribu|rb|k|juta|jt)?(?![\dA-Za-z])/gi, q, u = null;
      while ((q = m.exec(s))) if (!u || q[2] || !u[2]) u = q;
      if (!u) return;
      var n = u[2] ? Math.round(parseFloat(u[1].replace(',', '.')) * (/^j/i.test(u[2]) ? 1e6 : 1e3)) : angka(u[1]);
      if (!n) return;
      var nm = (s.slice(0, u.index) + ' ' + s.slice(u.index + u[0].length)).replace(/\s+/g, ' ').replace(/^[\s:.\-=]+|[\s:.\-=]+$/g, '');
      h.push({ nama: nm.charAt(0).toUpperCase() + nm.slice(1), tanggal: tg, jumlah: n, masuk: false, yakin: 99 });
    });
    return h;
  }
  return { urai: urai, gabungKasir: gabungKasir, namaBarang: namaBarang, bacaUlang: bacaUlang, hariTujuh: hariTujuh, cepat: cepat, tunai: tunai, miring: miring, cariUang: cariUang, cariTanggal: cariTanggal, bersihNama: bersihNama, bankTujuan: bankTujuan, luar: luar, BANK: ['BCA'].concat(BANK.map(function (w) { return SINGKAT.indexOf(w) >= 0 ? w : w.charAt(0) + w.slice(1).toLowerCase(); })), angka: angka };
})();
if (typeof module !== 'undefined') module.exports = Urai;
