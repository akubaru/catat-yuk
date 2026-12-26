// Mesin baca tulisan. Jalan di worker, atau di halaman langsung kalau worker gak bisa.
var Mesin = (function () {
  var M = null, api = null;
  async function mulai(wasm, bahasa) {
    M = await TesseractCore({ wasmBinary: wasm, print: function () {}, printErr: function () {} });
    var nama = [];
    for (var i = 0; i < bahasa.length; i++) {
      M.FS.writeFile('./' + bahasa[i].kode + '.traineddata', bahasa[i].isi);
      nama.push(bahasa[i].kode);
    }
    api = new M.TessBaseAPI();
    if (api.Init(null, nama.join('+'), 1) === -1) throw new Error('mesin baca gagal dimuat');
    api.SetVariable('debug_file', '/dev/null');
    api.SetVariable('tessedit_pageseg_mode', '6');
    api.SetVariable('preserve_interword_spaces', '1');
    api.SetVariable('user_defined_dpi', '300');
  }
  function baca(abu, w, h, psm) {
    var kepala = new TextEncoder().encode('P5\n' + w + ' ' + h + '\n255\n');
    var isi = new Uint8Array(kepala.length + abu.length);
    isi.set(kepala); isi.set(abu, kepala.length);
    M.FS.writeFile('/input', isi);
    if (psm) api.SetVariable('tessedit_pageseg_mode', String(psm));
    if (api.SetImageFile(1, 0) === 1) throw new Error('gambar gak kebaca');
    api.Recognize(null);
    var tsv = api.GetTSVText(0), kata = [];
    tsv.split('\n').forEach(function (b) {
      var k = b.split('\t');
      if (k[0] !== '5' || !k[11] || !k[11].trim()) return;
      kata.push({ t: k[11].trim(), x0: +k[6], y0: +k[7], x1: +k[6] + +k[8], y1: +k[7] + +k[9], c: +k[10], l: k[2] + '.' + k[3] + '.' + k[4] });
    });
    return kata;
  }
  return { mulai: mulai, baca: baca };
})();
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = async function (e) {
    var d = e.data;
    try {
      var hasil = d.apa === 'mulai' ? await Mesin.mulai(d.wasm, d.bahasa) : Mesin.baca(d.abu, d.w, d.h, d.psm);
      self.postMessage({ id: d.id, hasil: hasil });
    } catch (g) { self.postMessage({ id: d.id, galat: String(g && g.message || g) }); }
  };
}
