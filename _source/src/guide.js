// Gambar bergerak buat panduan. Isinya tetap dan digambar di sini, jadi gak ada berkas video yang diunduh.
// Tanpa animasi (HP disetel kurangi gerakan, atau halamannya lagi gak dilihat) yang kelihatan gambar jadinya.
var Panduan = (function () {
  function kotak(x, y, w, h, r, k) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" class="' + k + '"/>'; }
  function hasil(x, y, i, rona, k) { return '<g class="g-hasil g-' + i + ' ' + (k || '') + '">' + kotak(x, y, 128, 42, 12, 'g-kertas') + kotak(x + 9, y + 9, 24, 24, 8, 'g-r' + rona) + kotak(x + 42, y + 11, 44 - i * 5, 7, 3.5, 'g-tinta') + kotak(x + 42, y + 24, 28, 6, 3, 'g-redup') + kotak(x + 96, y + 17, 23, 8, 4, 'g-tinta') + '</g>'; }
  var tiga = hasil(176, 24, 0, 1) + hasil(176, 79, 1, 2) + hasil(176, 134, 2, 3), panah = '<path d="M150 100h12M157 94l6 6-6 6" class="g-panah"/>';
  function layar() {
    var s = kotak(28, 8, 108, 184, 18, 'g-hp') + kotak(36, 18, 92, 164, 10, 'g-kertas') + kotak(46, 28, 44, 7, 3.5, 'g-redup');
    for (var i = 0; i < 4; i++) s += kotak(46, 48 + i * 33, 40 - i % 2 * 9, 7, 3.5, 'g-tinta') + kotak(46, 60 + i * 33, 26, 5, 2.5, 'g-redup') + kotak(98, 50 + i * 33, 22, 8, 4, i === 3 ? 'g-redup' : 'g-tinta');
    return s + '<g class="g-sapu">' + kotak(36, 18, 92, 26, 4, 'g-cahaya') + kotak(36, 43, 92, 2.500, 1, 'g-sorot') + '</g>' + panah + tiga;
  }
  function struk() {
    var s = kotak(16, 14, 130, 172, 18, 'g-meja') + '<g class="g-struk"><path d="M46 34h70v132l-7-6-7 6-7-6-7 6-7-6-7 6-7-6-7 6-7-6-7 6z" class="g-kertas"/>' + kotak(62, 44, 38, 7, 3.5, 'g-tinta');
    for (var i = 0; i < 4; i++) s += kotak(54, 64 + i * 15, 30 - i % 2 * 7, 5, 2.5, 'g-redup') + kotak(94, 64 + i * 15, 14, 5, 2.5, 'g-tinta');
    s += kotak(54, 130, 22, 8, 4, 'g-tinta') + kotak(86, 130, 22, 8, 4, 'g-tinta') + '</g>';
    return s + '<path d="M34 46V32h14M114 32h14v14M128 154v14h-14M48 168H34v-14" class="g-bidik"/><g class="g-sapu g-sapu-s">' + kotak(34, 30, 94, 26, 4, 'g-cahaya') + kotak(34, 55, 94, 2.500, 1, 'g-sorot') + '</g>' + kotak(16, 14, 130, 172, 18, 'g-kilat') + panah + tiga;
  }
  function ketik(t) {
    return '<g class="g-hasil g-1">' + kotak(60, 36, 200, 62, 18, 'g-kertas') + kotak(74, 49, 36, 36, 12, 'g-r2') + kotak(124, 54, 60, 9, 4.500, 'g-tinta') + kotak(124, 71, 40, 7, 3.500, 'g-redup') + kotak(210, 60, 36, 11, 5.500, 'g-tinta') + '</g>' +
      kotak(24, 122, 272, 52, 26, 'g-kertas') + '<clipPath id="g-batas"><rect x="46" y="126" width="180" height="44" class="g-tulis"/></clipPath><text x="48" y="154" class="g-teks" clip-path="url(#g-batas)">' + t + '</text><g class="g-pencet"><circle cx="268" cy="148" r="19" class="g-utama"/><path d="M268 156v-16M261 147l7-7 7 7" class="g-putih"/></g>';
  }
  function cek() {
    var s = '';
    for (var i = 0; i < 3; i++) { var y = 14 + i * 46; s += kotak(44, y, 232, 40, 12, 'g-kertas') + (i === 1 ? kotak(44, y, 232, 40, 12, 'g-ragu') : '') + kotak(98, y + 10, 70 - i * 9, 7, 3.500, 'g-tinta') + kotak(98, y + 23, 40, 6, 3, 'g-redup') + kotak(226, y + 16, 38, 8, 4, 'g-tinta') + '<g class="g-centang g-' + i + '"><circle cx="70" cy="' + (y + 20) + '" r="12" class="g-utama"/><path d="M64.500 ' + (y + 20) + 'l4 4 7-8" class="g-putih"/></g>'; }
    return s + '<g class="g-pencet">' + kotak(44, 156, 232, 34, 17, 'g-utama') + kotak(130, 169, 60, 8, 4, 'g-putih-i') + '</g>';
  }
  return {
    // n: layar, struk, ketik, atau cek
    gambar: function (n) {
      var isi = n === 'layar' ? layar() : n === 'struk' ? struk() : n === 'ketik' ? ketik(tr('bakso 30rb').replace(/[<&]/g, '')) : cek();
      var s = document.importNode(new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" class="adegan" aria-hidden="true">' + isi + '</svg>', 'image/svg+xml').documentElement, true);
      return s;
    }
  };
})();
