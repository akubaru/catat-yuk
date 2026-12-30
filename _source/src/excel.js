// Berkas Excel (.xlsx) dibikin langsung di HP: isinya beberapa XML di dalam ZIP tanpa kompresi, jadi gak perlu pustaka.
var Excel = (function () {
  var JENIS = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', NS = 'http://schemas.openxmlformats.org/', XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', tabel = null;
  // Huruf kendali gak boleh ada di XML, satu aja bikin Excel nolak seluruh berkasnya.
  function teks(s) { return String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function crc(b) {
    if (!tabel) { tabel = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; tabel[n] = c; } }
    var h = -1; for (var i = 0; i < b.length; i++) h = tabel[(h ^ b[i]) & 255] ^ (h >>> 8); return (h ^ -1) >>> 0;
  }
  function zip(berkas) {
    var enc = new TextEncoder(), a = berkas.map(function (f) { var d = enc.encode(f[1]); return { n: enc.encode(f[0]), d: d, c: crc(d) }; });
    var isi = a.reduce(function (s, f) { return s + 30 + f.n.length + f.d.length; }, 0), daftar = a.reduce(function (s, f) { return s + 46 + f.n.length; }, 0), h = new Uint8Array(isi + daftar + 22), v = new DataView(h.buffer), p = 0;
    var tulis = function (o) { o.forEach(function (x) { if (x[0] === 2) v.setUint16(p, x[1], true); else v.setUint32(p, x[1], true); p += x[0]; }); };
    // Tanggal berkasnya diisi 1 Jan 1980 (33), yang paling awal di ZIP.
    var info = function (f) { return [[2, 20], [2, 0x800], [2, 0], [2, 0], [2, 33], [4, f.c], [4, f.d.length], [4, f.d.length], [2, f.n.length], [2, 0]]; };
    a.forEach(function (f) { f.p = p; tulis([[4, 0x04034b50]].concat(info(f))); h.set(f.n, p); p += f.n.length; h.set(f.d, p); p += f.d.length; });
    a.forEach(function (f) { tulis([[4, 0x02014b50], [2, 20]].concat(info(f), [[2, 0], [2, 0], [2, 0], [4, 0], [4, f.p]])); h.set(f.n, p); p += f.n.length; });
    tulis([[4, 0x06054b50], [2, 0], [2, 0], [2, a.length], [2, a.length], [4, daftar], [4, isi], [2, 0]]); return h;
  }
  // Gaya sel, format angkanya sama kayak yang dibikin buatSheet di Code.gs.
  var GAYA = { kepala: 1, tgl: 2, rp: 3, judul: 4, tebal: 5, ang: 6, angTebal: 7 };
  function sel(k, no, x) {
    if (x === '' || x === null || x === undefined) return '';
    if (typeof x !== 'object') x = { v: x };
    var r = '<c r="' + String.fromCharCode(65 + k) + no + '"' + (x.g ? ' s="' + GAYA[x.g] + '"' : ''), v = x.v;
    if (x.tgl) { var t = x.tgl.split('-').map(Number); v = Date.UTC(t[0], t[1] - 1, t[2]) / 864e5 + 25569; }
    return typeof v === 'number' ? r + '>' + (x.rumus ? '<f>' + teks(x.rumus) + '</f>' : '') + '<v>' + v + '</v></c>' : r + ' t="inlineStr"><is><t xml:space="preserve">' + teks(v) + '</t></is></c>';
  }
  function lembaran(l) {
    return XML + '<worksheet xmlns="' + NS + 'spreadsheetml/2006/main"><cols>' +
      l.lebar.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '"' + (l.kolom && l.kolom[i] ? ' style="' + GAYA[l.kolom[i]] + '"' : '') + ' customWidth="1"/>'; }).join('') + '</cols><sheetData>' +
      l.baris.map(function (b, i) { return b.length ? '<row r="' + (i + 1) + '">' + b.map(function (x, k) { return sel(k, i + 1, x); }).join('') + '</row>' : ''; }).join('') + '</sheetData></worksheet>';
  }
  // tab: [{ nama, lebar: [..], kolom: [gaya bawaan], baris: [[..]], sembunyi }]. Isi sel: teks, angka, atau { v, g: gaya, rumus } dan { tgl, g }.
  function buat(tab) {
    var no = function (f) { return tab.map(function (t, i) { return f(i + 1, t); }).join(''); }, OD = NS + 'officeDocument/2006/relationships', CT = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
    return zip([
      ['[Content_Types].xml', XML + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="' + CT + 'sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="' + CT + 'styles+xml"/>' + no(function (i) { return '<Override PartName="/xl/worksheets/sheet' + i + '.xml" ContentType="' + CT + 'worksheet+xml"/>'; }) + '</Types>'],
      ['_rels/.rels', XML + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + OD + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', XML + '<workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + OD + '"><sheets>' + no(function (i, t) { return '<sheet name="' + teks(t.nama) + '" sheetId="' + i + (t.sembunyi ? '" state="hidden' : '') + '" r:id="rId' + i + '"/>'; }) + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', XML + '<Relationships xmlns="' + NS + 'package/2006/relationships">' + no(function (i) { return '<Relationship Id="rId' + i + '" Type="' + OD + '/worksheet" Target="worksheets/sheet' + i + '.xml"/>'; }) + '<Relationship Id="rId' + (tab.length + 1) + '" Type="' + OD + '/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', XML + '<styleSheet xmlns="' + NS + 'spreadsheetml/2006/main"><numFmts count="3"><numFmt numFmtId="164" formatCode="d\\ mmm\\ yyyy"/><numFmt numFmtId="165" formatCode="&quot;Rp&quot;#,##0;\\-&quot;Rp&quot;#,##0;&quot;-&quot;"/><numFmt numFmtId="166" formatCode="&quot;Rp&quot;#,##0;[Red]\\-&quot;Rp&quot;#,##0;&quot;-&quot;"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFCDE6DA"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="166" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="166" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']
    ].concat(tab.map(function (t, i) { return ['xl/worksheets/sheet' + (i + 1) + '.xml', lembaran(t)]; })));
  }
  // ---------- Baca ----------
  // Berkas yang udah disimpan ulang Excel atau Google Sheets isinya dikompres dan teksnya dikumpulin di tempat lain.
  var BATAS = 80e6;
  function salah() { return new Error('excel'); }
  async function bongkar(d) {
    var baca = new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).body.getReader(), a = [], n = 0;
    for (;;) { var x = await baca.read(); if (x.done) break; n += x.value.length; if (n > BATAS) { baca.cancel(); throw salah(); } a.push(x.value); }
    return new Uint8Array(await new Blob(a).arrayBuffer());
  }
  function daftarZip(b) {
    var v = new DataView(b.buffer, b.byteOffset, b.length), e = b.length - 22, r = {}; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw salah();
    var p = v.getUint32(e + 16, true), dec = new TextDecoder();
    for (var i = v.getUint16(e + 10, true); i--;) {
      if (v.getUint32(p, true) !== 0x02014b50) throw salah();
      var l = v.getUint16(p + 28, true), o = v.getUint32(p + 42, true), m = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true);
      r[dec.decode(b.subarray(p + 46, p + 46 + l))] = { cara: v.getUint16(p + 10, true), d: b.subarray(m, m + v.getUint32(p + 20, true)) }; p += 46 + l + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return r;
  }
  function semua(x, n) { return Array.from(x.getElementsByTagNameNS('*', n)); }
  // Cara baca huruf (rPh) di teks Jepang bukan bagian isinya.
  function gabung(x) { return semua(x, 't').filter(function (t) { return t.parentNode.localName !== 'rPh'; }).map(function (t) { return t.textContent; }).join(''); }
  // Balikannya [{ nama, baris: [{ no, sel: { A: teks atau angka } }] }]. Tanggal tetep angka hari ala Excel.
  async function baca(b) {
    var z = daftarZip(b), total = 0, xml = async function (n) {
      var f = z[n]; if (!f) return null; if (f.cara !== 0 && f.cara !== 8) throw salah(); var d = f.cara ? await bongkar(f.d) : f.d; total += d.length; if (total > BATAS) throw salah();
      var x = new DOMParser().parseFromString(new TextDecoder().decode(d), 'application/xml'); if (x.getElementsByTagName('parsererror').length) throw salah(); return x;
    };
    var buku = await xml('xl/workbook.xml'), hub = await xml('xl/_rels/workbook.xml.rels'), bersama = await xml('xl/sharedStrings.xml'), alamat = {}, h = []; if (!buku || !hub) throw salah();
    var ts = bersama ? semua(bersama, 'si').map(gabung) : [], pr = semua(buku, 'workbookPr')[0], geser = pr && /^(1|true)$/.test(pr.getAttribute('date1904') || '') ? 1462 : 0;
    semua(hub, 'Relationship').forEach(function (r) { var t = r.getAttribute('Target') || ''; alamat[r.getAttribute('Id')] = t[0] === '/' ? t.slice(1) : 'xl/' + t; });
    for (var s of semua(buku, 'sheet')) {
      var id = s.getAttributeNS(NS + 'officeDocument/2006/relationships', 'id') || s.getAttribute('r:id'), x = await xml(alamat[id]); if (!x) continue; var no = 0;
      h.push({ nama: s.getAttribute('name') || '', geser: geser, baris: semua(x, 'row').map(function (r) {
        no = +r.getAttribute('r') || no + 1; var sel = {}, k = 0;
        Array.from(r.children).forEach(function (c) {
          if (c.localName !== 'c') return; var a = (c.getAttribute('r') || '').replace(/[^A-Z]/g, ''); if (a.length > 1) return; if (a) k = a.charCodeAt(0) - 65; a = String.fromCharCode(65 + k++);
          var t = c.getAttribute('t') || 'n', v = semua(c, 'v')[0], i = t === 'inlineStr' ? gabung(c) : !v ? '' : t === 's' ? ts[+v.textContent] || '' : t === 'n' ? (v.textContent === '' ? '' : +v.textContent) : t === 'e' ? '' : v.textContent; if (i !== '') sel[a] = i;
        });
        return { no: no, sel: sel };
      }) });
    }
    return h;
  }
  var bersih = function (s) { return String(s).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, ''); };
  // Tanggal: angka hari, 2027-01-31, 31/1/2027, atau 31 Jan 2027. Yang gak kebaca balikannya ''.
  function tanggal(x, geser) {
    var y, m, d, a; if (typeof x === 'number') { x = Math.floor(x + (geser || 0)); return x > 30000 && x < 80000 ? new Date((x - 25569) * 864e5).toISOString().slice(0, 10) : ''; }
    x = String(x || '').trim(); if ((a = /^(\d{4})[-\/](\d\d?)[-\/](\d\d?)(?:[T ].*)?$/.exec(x))) { y = +a[1]; m = +a[2]; d = +a[3]; }
    else if ((a = /^(\d\d?)[-\/. ](\d\d?)[-\/. ](\d{4})$/.exec(x))) { d = +a[1]; m = +a[2]; y = +a[3]; }
    else if ((a = /^(\d\d?)[- ]([a-z]{3})[a-z]*\.?[- ](\d{4})$/i.exec(x))) { d = +a[1]; y = +a[3]; m = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, agt: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 }[a[2].toLowerCase()]; }
    if (!m) return ''; var t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : '';
  }
  // Jumlah: angka, atau teks kayak Rp70.500 dan 70,500.00. Yang gak kebaca balikannya NaN.
  function jumlah(x) { if (typeof x === 'number') return Math.round(x); x = String(x || '').trim(); if (!/^-?\s*(rp\.?)?\s*\d[\d.,]*$/i.test(x)) return NaN; return +x.replace(/[.,]\d\d?$/, '').replace(/\D/g, '') * (x[0] === '-' ? -1 : 1); }
  function b64(a) { var s = ''; for (var i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); }
  return { sidik: function (s) { return crc(new TextEncoder().encode(s)); }, buat: buat, baca: baca, tanggal: tanggal, jumlah: jumlah, bersih: bersih, b64: b64, JENIS: JENIS };
})();
