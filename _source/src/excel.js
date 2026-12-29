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
  // Gaya sel: 1 judul, 2 tanggal, 3 rupiah.
  function sel(k, no, x, judul) {
    var r = ' r="' + String.fromCharCode(65 + k) + no + '"';
    if (x === '' || x === null || x === undefined) return '';
    if (typeof x === 'number') return '<c' + r + '><v>' + x + '</v></c>';
    if (x.rp !== undefined) return '<c' + r + ' s="3"><v>' + x.rp + '</v></c>';
    if (x.tgl) { var t = x.tgl.split('-').map(Number); return '<c' + r + ' s="2"><v>' + (Date.UTC(t[0], t[1] - 1, t[2]) / 864e5 + 25569) + '</v></c>'; }
    return '<c' + r + (judul ? ' s="1"' : '') + ' t="inlineStr"><is><t xml:space="preserve">' + teks(x) + '</t></is></c>';
  }
  function lembaran(l) {
    var semua = [l.judul].concat(l.baris), ujung = 'A1:' + String.fromCharCode(64 + l.judul.length) + semua.length;
    return XML + '<worksheet xmlns="' + NS + 'spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' +
      l.lebar.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' +
      semua.map(function (b, i) { return '<row r="' + (i + 1) + '">' + b.map(function (x, k) { return sel(k, i + 1, x, !i); }).join('') + '</row>'; }).join('') + '</sheetData><autoFilter ref="' + ujung + '"/></worksheet>';
  }
  // tab: [{ nama, judul: [..], lebar: [..], baris: [[..]] }]. Isi sel: teks, angka, { rp: angka }, atau { tgl: '2027-01-31' }.
  function buat(tab) {
    var no = function (f) { return tab.map(function (t, i) { return f(i + 1, t); }).join(''); }, OD = NS + 'officeDocument/2006/relationships', CT = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
    return zip([
      ['[Content_Types].xml', XML + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="' + CT + 'sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="' + CT + 'styles+xml"/>' + no(function (i) { return '<Override PartName="/xl/worksheets/sheet' + i + '.xml" ContentType="' + CT + 'worksheet+xml"/>'; }) + '</Types>'],
      ['_rels/.rels', XML + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + OD + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', XML + '<workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + OD + '"><sheets>' + no(function (i, t) { return '<sheet name="' + teks(t.nama) + '" sheetId="' + i + '" r:id="rId' + i + '"/>'; }) + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', XML + '<Relationships xmlns="' + NS + 'package/2006/relationships">' + no(function (i) { return '<Relationship Id="rId' + i + '" Type="' + OD + '/worksheet" Target="worksheets/sheet' + i + '.xml"/>'; }) + '<Relationship Id="rId' + (tab.length + 1) + '" Type="' + OD + '/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', XML + '<styleSheet xmlns="' + NS + 'spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="d\\ mmm\\ yyyy"/><numFmt numFmtId="165" formatCode="&quot;Rp&quot;#,##0;\\-&quot;Rp&quot;#,##0"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFCDE6DA"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']
    ].concat(tab.map(function (t, i) { return ['xl/worksheets/sheet' + (i + 1) + '.xml', lembaran(t)]; })));
  }
  function b64(a) { var s = ''; for (var i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); }
  return { buat: buat, b64: b64, JENIS: JENIS };
})();
