// Ratakan latar: tulisan jadi gelap di atas putih, di mode terang, mode gelap, maupun header berwarna.
function ratakan(px, w, h, foto) {
  var U = 48, tw = Math.ceil(w / U), th = Math.ceil(h / U), lat = [new Uint8Array(tw * th), new Uint8Array(tw * th), new Uint8Array(tw * th)];
  for (var ch = 0; ch < 3; ch++) for (var ty = 0; ty < th; ty++) for (var tx = 0; tx < tw; tx++) {
    var hist = new Uint32Array(64), y1 = Math.min(h, (ty + 1) * U), x1 = Math.min(w, (tx + 1) * U);
    for (var y = ty * U; y < y1; y += 2) for (var x = tx * U; x < x1; x += 2) hist[px[(y * w + x) * 4 + ch] >> 2]++;
    var b = 0; for (var i = 1; i < 64; i++) if (hist[i] > hist[b]) b = i;
    lat[ch][ty * tw + tx] = b * 4 + 2;
  }
  var abu = new Uint8ClampedArray(w * h);
  for (var yy = 0; yy < h; yy++) { var r = (yy / U | 0) * tw;
    for (var xx = 0; xx < w; xx++) { var k = r + (xx / U | 0), p = (yy * w + xx) * 4;
      var d = Math.max(Math.abs(px[p] - lat[0][k]), Math.abs(px[p + 1] - lat[1][k]), Math.abs(px[p + 2] - lat[2][k]));
      abu[yy * w + xx] = 255 - Math.max(0, d - (foto ? 14 : 8)) * (foto ? 2.4 : 1.6);
    } }
  hapusIkon(px, abu, w, h, lat, tw, th, U);
  return new Uint8Array(abu.buffer);
}
// Ikon/logo kecil berwarna: petak yang warna latarnya beda sendiri di barisnya. Hapus beserta tepinya.
function hapusIkon(px, abu, w, h, lat, tw, th, U) {
  var beda = function (r, g, b, c) { return Math.max(Math.abs(r - c[0]), Math.abs(g - c[1]), Math.abs(b - c[2])); };
  for (var ty = 0; ty < th; ty++) {
    var suara = {}, C = null, mak = 0, tx, k;
    for (tx = 0; tx < tw; tx++) { k = ty * tw + tx; var kunci = (lat[0][k] >> 3) + ',' + (lat[1][k] >> 3) + ',' + (lat[2][k] >> 3); suara[kunci] = (suara[kunci] || 0) + 1; if (suara[kunci] > mak) { mak = suara[kunci]; C = [lat[0][k], lat[1][k], lat[2][k]]; } }
    if (mak < tw * 0.55) continue;
    for (tx = 0; tx < tw; tx++) {
      k = ty * tw + tx; if (beda(lat[0][k], lat[1][k], lat[2][k], C) < 40) continue;
      var a = tx; while (tx + 1 < tw && beda(lat[0][k + 1], lat[1][k + 1], lat[2][k + 1], C) >= 40) { tx++; k++; }
      if (tx - a + 1 > 4) continue;
      var xa = Math.max(0, (a - 2) * U), xb = Math.min(w, (tx + 3) * U), ya = Math.max(0, (ty - 2) * U), yb = Math.min(h, (ty + 3) * U), lw = xb - xa;
      var lihat = new Uint8Array(lw * (yb - ya)), tumpuk = [], x, y, p;
      for (y = ty * U; y < Math.min(h, (ty + 1) * U); y += 4) for (x = a * U; x < Math.min(w, (tx + 1) * U); x += 4) tumpuk.push(x, y);
      while (tumpuk.length) {
        y = tumpuk.pop(); x = tumpuk.pop(); if (x < xa || x >= xb || y < ya || y >= yb) continue;
        p = (y - ya) * lw + x - xa; if (lihat[p]) continue; lihat[p] = 1;
        var i = (y * w + x) * 4; if (beda(px[i], px[i + 1], px[i + 2], C) < 14) { abu[y * w + x] = 255; continue; }
        abu[y * w + x] = 255; tumpuk.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
      }
      for (y = ty * U; y < Math.min(h, (ty + 1) * U); y++) for (x = a * U; x < Math.min(w, (tx + 1) * U); x++) abu[y * w + x] = 255;
    }
  }
}
// Baris kosong terdekat sebelum batas, buat motong screenshot panjang tanpa membelah tulisan.
function cariCelah(abu, w, h) {
  var terbaik = -1, lari = 0;
  for (var y = h - 1; y > h * 0.6; y--) {
    var tinta = 0, o = y * w; for (var x = 0; x < w; x += 2) if (abu[o + x] < 170) tinta++;
    if (tinta < 2) { if (++lari >= 14) { terbaik = y + 7; break; } } else lari = 0;
  }
  return terbaik > 0 ? terbaik : h;
}
