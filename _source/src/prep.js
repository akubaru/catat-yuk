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
// Cari kertas struk di foto: bagian yang terang dan gak berwarna. Boleh lebih dari satu. Hasilnya kotak miring dalam ukuran gambar yang dikasih.
function cariKertas(px, w, h) {
  var n = w * h, v = new Uint8Array(n), hs = new Uint32Array(256), i, x, y;
  for (i = 0; i < n; i++) { var ro = px[i * 4], go = px[i * 4 + 1], bo = px[i * 4 + 2]; v[i] = Math.max(0, Math.min(ro, go, bo) - Math.max(0, ro - bo) * 1.5); hs[v[i]]++; } // kulit dan kayu: merahnya jauh di atas birunya
  var tot = 0, wb = 0, sb = 0, top = -1, batas = 128; for (i = 0; i < 256; i++) tot += i * hs[i];
  for (i = 0; i < 255; i++) { wb += hs[i]; sb += i * hs[i]; if (!wb || wb === n) continue; var d = sb / wb - (tot - sb) / (n - wb), q = wb * (n - wb) * d * d; if (q > top) { top = q; batas = i; } }
  // Kertas kusut yang separuhnya kena bayangan cuma ketangkep bagian terangnya. Kalau bentuknya gak kayak kertas, batasnya diturunin,
  // dan yang dipakai cuma hasil yang lebih luas, lebih mirip segi empat, dan gak nempel ke mana-mana di pinggir foto.
  var top1 = petakKertas(px, v, w, h, batas), jumlahin = function (H) { return H.reduce(function (z, k) { return z + k.luas; }, 0); }, rapat = function (H) { return H.reduce(function (z, k) { return z + k.isi * k.luas; }, 0) / jumlahin(H); };
  if (!top1.length || rapat(top1) < 0.86) [0.86, 0.74, 0.62].forEach(function (f) {
    var H = petakKertas(px, v, w, h, batas * f, true); if (!H.length || H.some(function (k) { return k.pinggir > 0.3; })) return;
    if (!top1.length ? rapat(H) > 0.8 : jumlahin(H) > jumlahin(top1) && rapat(H) > rapat(top1) + 0.04) top1 = H;
  });
  return top1;
}
function petakKertas(px, v, w, h, batas, cembung) {
  var n = w * h, i, x, y, m = new Uint8Array(n); for (i = 0; i < n; i++) m[i] = v[i] > batas ? 1 : 0;
  // Dikikis dulu biar jari atau garis tipis yang nempel kelepas, terus ditebelin lagi.
  var geser = function (a, isi) { var b = new Uint8Array(n); for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; var s = a[i] + a[i - 1] + a[i + 1] + a[i - w] + a[i + w]; b[i] = isi ? (s > 0 ? 1 : 0) : (s === 5 ? 1 : 0); } return b; };
  m = geser(geser(m, true), false); m = geser(geser(m, false), false); m = geser(geser(m, true), true);
  var lihat = new Uint8Array(n), hasil = [];
  for (var a = 0; a < n; a++) {
    if (!m[a] || lihat[a]) continue;
    var tumpuk = [a], luas = 0, rgb = [0, 0, 0], kiri = {}, kanan = {}; lihat[a] = 1;
    while (tumpuk.length) {
      i = tumpuk.pop(); luas++; rgb[0] += px[i * 4]; rgb[1] += px[i * 4 + 1]; rgb[2] += px[i * 4 + 2]; x = i % w; y = (i - x) / w; if (!(kiri[y] <= x)) kiri[y] = x; if (!(kanan[y] >= x)) kanan[y] = x;
      [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w].forEach(function (j) { if (j >= 0 && j < n && m[j] && !lihat[j]) { lihat[j] = 1; tumpuk.push(j); } });
    }
    if (luas < n * 0.025) continue;
    var tepi = [], sentuh = 0; for (y in kiri) sentuh += (kiri[y] < 4 ? 1 : 0) + (kanan[y] > w - 5 ? 1 : 0); [2, 3, h - 4, h - 3].forEach(function (q) { if (q in kiri) sentuh += (kanan[q] - kiri[q]) / 2; });
    for (y in kiri) tepi.push([kiri[y], +y], [kanan[y], +y]);
    // Lekukan bekas bayangan ditutup: pinggirnya ditarik lurus kayak karet yang ngelilingin kertasnya.
    var karet = null, bidang = luas; if (cembung) {
      var T = tepi.slice().sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; }), separuh = function (P) { var o = []; P.forEach(function (p) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); }); o.pop(); return o; };
      karet = separuh(T).concat(separuh(T.reverse())); bidang = Math.abs(karet.reduce(function (z, p, j) { var q = karet[(j + 1) % karet.length]; return z + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2; if (luas < bidang * 0.6) continue;
      var tx = 0, ty = 0; karet.forEach(function (p) { tx += p[0] / karet.length; ty += p[1] / karet.length; }); karet = karet.map(function (p) { return [Math.max(0, Math.min(w, p[0] + (p[0] - tx) * 0.05)), Math.max(0, Math.min(h, p[1] + (p[1] - ty) * 0.05))]; }); bidang *= 1.1; tepi = karet;
    }
    var pas = null;
    for (var s = -45; s < 45; s++) {
      var c = Math.cos(s * Math.PI / 180), e = Math.sin(s * Math.PI / 180), u0 = 1e9, u1 = -1e9, t0 = 1e9, t1 = -1e9;
      tepi.forEach(function (p) { var u = p[0] * c + p[1] * e, t = p[1] * c - p[0] * e; if (u < u0) u0 = u; if (u > u1) u1 = u; if (t < t0) t0 = t; if (t > t1) t1 = t; });
      var L = (u1 - u0 + 1) * (t1 - t0 + 1); if (!pas || L < pas.L) { var cu = (u0 + u1) / 2, ct = (t0 + t1) / 2; pas = { L: L, x: cu * c - ct * e, y: cu * e + ct * c, w: u1 - u0 + 1, h: t1 - t0 + 1, sudut: s * Math.PI / 180, luas: luas, isi: bidang / L, pinggir: sentuh / (2 * (w + h)) }; }
    }
    // Garis pinggir kertasnya, biar yang di luar bisa ditutup sebelum dibaca.
    pas.garis = karet || tepi.filter(function (p, j) { return j % 2 === 0; }).concat(tepi.filter(function (p, j) { return j % 2; }).map(function (p) { return [p[0] + 1, p[1]]; }).reverse()); pas.warna = rgb.map(function (c) { return Math.round(c / luas); });
    var sisi = karet ? null : empatSisi(tepi, pas); if (sisi) { pas.garis = sisi.garis; pas.sudut = sisi.sudut; pas.x = sisi.x; pas.y = sisi.y; pas.w = sisi.w; pas.h = sisi.h; }
    if (sisi || bidang / pas.L > 0.68) hasil.push(pas);
  }
  var besar = hasil.reduce(function (z, k) { return Math.max(z, k.luas); }, 0);
  return hasil.filter(function (k) { return k.luas > besar * 0.25; }).sort(function (p, q) { return p.x - q.x; }).slice(0, 6);
}
// Pinggir kertas dicocokin ke empat garis lurus, jadi jari atau lipatan yang nongol gak ikut. Kalau gak mirip segi empat: null.
function empatSisi(tepi, k) {
  var c = Math.cos(k.sudut), e = Math.sin(k.sudut), P = tepi.map(function (p) { return [(p[0] - k.x) * c + (p[1] - k.y) * e, (p[1] - k.y) * c - (p[0] - k.x) * e]; });
  // Titik terluar di tiap lajur, terus dicari garis yang paling banyak dilewatin titik.
  var garis = function (a, tanda, panjang) {
    var t = {}, L = [], n = Math.round(panjang), b = 1 - a, i, j, top = null; P.forEach(function (p) { var l = Math.round(p[b]); if (Math.abs(l) > panjang * 0.46 || p[a] * tanda < 0) return; if (!(t[l] * tanda >= p[a] * tanda)) t[l] = p[a]; });
    for (i in t) L.push([+i, t[i]]); if (L.length < Math.max(5, n * 0.3)) return null;
    var lgk = Math.max(1, Math.floor(L.length / 45));
    for (i = 0; i < L.length; i += lgk) for (j = i + lgk; j < L.length; j += lgk) {
      if (Math.abs(L[j][0] - L[i][0]) < panjang * 0.2) continue; var m = (L[j][1] - L[i][1]) / (L[j][0] - L[i][0]); if (Math.abs(m) > 0.35) continue;
      var d = L[i][1] - m * L[i][0], s = 0; L.forEach(function (q) { var r = Math.abs(q[1] - m * q[0] - d); if (r < 2) s += 2 - r; }); if (!top || s > top.s) top = { m: m, d: d, s: s };
    }
    return top && top.s > L.length * 0.45 ? top : null;
  };
  var ki = garis(0, -1, k.h), ka = garis(0, 1, k.h), at = garis(1, -1, k.w), ba = garis(1, 1, k.w); if (!ki || !ka) return null;
  at = at || { m: 0, d: -k.h / 2 }; ba = ba || { m: 0, d: k.h / 2 };
  var temu = function (s, r) { var y = (r.m * s.d + r.d) / (1 - r.m * s.m); return [s.m * y + s.d, y]; }, q = [temu(ki, at), temu(ka, at), temu(ka, ba), temu(ki, ba)], luas = 0, i;
  for (i = 0; i < 4; i++) { var z = q[(i + 1) % 4]; luas += (q[i][0] * z[1] - z[0] * q[i][1]) / 2; }
  if (luas < k.luas * 0.75 || luas > k.luas * 1.25) return null;
  // Ditegakin menurut rata-rata pinggir kiri dan kanan, terus kotaknya dihitung ulang.
  var s = k.sudut - Math.atan((ki.m + ka.m) / 2), G = q.map(function (p) { return [k.x + p[0] * c - p[1] * e, k.y + p[0] * e + p[1] * c]; }), cs = Math.cos(s), es = Math.sin(s), U = G.map(function (p) { return p[0] * cs + p[1] * es; }), T = G.map(function (p) { return p[1] * cs - p[0] * es; });
  var u0 = Math.min.apply(0, U), u1 = Math.max.apply(0, U), t0 = Math.min.apply(0, T), t1 = Math.max.apply(0, T), u = (u0 + u1) / 2, t = (t0 + t1) / 2;
  return { garis: G, sudut: s, x: u * cs - t * es, y: u * es + t * cs, w: u1 - u0, h: t1 - t0 };
}
// Buat foto yang jelek: bintiknya dihalusin, yang buram ditajemin, terus terang-gelapnya diratain dan kontrasnya ditarik penuh.
function jernihkan(px, w, h, halus, tajam) {
  var n = w * h, L = new Float32Array(n), i;
  for (i = 0; i < n; i++) L[i] = px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11;
  var kabur = function (a, r) { // rata-rata kotak, dua arah
    var b = new Float32Array(n), c = new Float32Array(n), x, y, s, m = 2 * r + 1;
    for (y = 0; y < h; y++) { s = 0; for (x = -r; x <= r; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))]; for (x = 0; x < w; x++) { b[y * w + x] = s / m; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; } }
    for (x = 0; x < w; x++) { s = 0; for (y = -r; y <= r; y++) s += b[Math.min(h - 1, Math.max(0, y)) * w + x]; for (y = 0; y < h; y++) { c[y * w + x] = s / m; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
    return c;
  };
  if (halus) L = kabur(kabur(L, halus), halus);
  if (tajam) { var k = kabur(kabur(L, tajam), tajam), t = new Float32Array(n); for (i = 0; i < n; i++) t[i] = L[i] + (L[i] - k[i]) * 2.5; L = t; }
  // Latar: rata-rata sekitar, diulang tanpa tintanya.
  var R = Math.round(w / 22), l1 = kabur(L, R), T = new Float32Array(n); for (i = 0; i < n; i++) T[i] = Math.max(L[i], l1[i]); var l2 = kabur(T, R), hs = new Uint32Array(1024), D = T, j = 0, a = 0, H = new Uint8Array(n);
  for (i = 0; i < n; i++) { D[i] = Math.max(0, 1 - L[i] / Math.max(4, l2[i])); hs[Math.min(1023, D[i] * 1023 | 0)]++; }
  for (i = 1023; i > 0 && j < n * 0.025; i--) j += hs[i]; a = Math.max(0.04, i / 1023); // segini gelapnya tinta
  for (i = 0; i < n; i++) H[i] = 255 - Math.max(0, Math.min(1, (D[i] / a - 0.22) / 0.7)) * 255;
  return H;
}
// Kenapa fotonya susah dibaca. Cuma dipakai buat ngasih tau, bacaannya sendiri gak tergantung ini.
function mutuFoto(px, w, h, lebarAsli) {
  var n = w * h, L = new Float32Array(n), i, x, y, s = [], g = [], b = [], putih = 0, m = [];
  for (i = 0; i < n; i++) L[i] = px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11;
  for (y = 3; y < h - 3; y += 3) for (x = 4; x < w - 4; x += 3) { i = y * w + x; s.push(L[i]); if (L[i] > 251) putih++; }
  var ke = function (a, f) { return a.sort(function (p, q) { return p - q; })[Math.min(a.length - 1, Math.floor(a.length * f))] || 0; };
  var terang = ke(s, 0.6), tinta = Math.max(6, terang - ke(s, 0.02));
  // Pinggir huruf yang tajam pindah dari terang ke gelap dalam beberapa titik aja. Dibandingin mendatar sama tegak, goyang bikin salah satunya landai.
  for (y = 4; y < h - 4; y += 2) for (x = 4; x < w - 4; x += 2) { i = y * w + x; g.push(Math.abs(L[i + 1] + L[i + 2] - L[i - 1] - L[i - 2]) / 2); b.push(Math.abs(L[i + w] + L[i + 2 * w] - L[i - w] - L[i - 2 * w]) / 2); }
  var tj = Math.min(ke(g, 0.985), ke(b, 0.985)) / tinta;
  if (terang < 62) m.push('gelap'); if (lebarAsli < 330) m.push('jauh'); if (tj < 0.42) m.push('buram'); if (putih > s.length * 0.03 && terang < 225) m.push('silau');
  return { m: m, terang: terang, tajam: tj, tinta: tinta };
}
