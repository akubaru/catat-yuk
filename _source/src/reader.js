// Jembatan ke mesin: bongkar data yang nempel di halaman, nyalakan worker, potong gambar, gabung hasil.
var Pembaca = (function () {
  var siap = null, w = null, no = 0, tunggu = {}, tidur = 0, cara = '';
  async function bongkar(id) {
    var b = atob(document.getElementById(id).textContent.trim()), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    var s = new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  function suruh(p, pindah) {
    if (!w) return p.apa === 'mulai' ? Mesin.mulai(p.wasm, p.bahasa) : Promise.resolve(Mesin.baca(p.abu, p.w, p.h, p.psm));
    return new Promise(function (ok, gagal) { p.id = ++no; tunggu[p.id] = { ok: ok, gagal: gagal }; w.postMessage(p, pindah || []); });
  }
  // ---------- Pembantu: worker tambahan buat foto struk, biar bacaan yang gak saling nunggu jalan barengan ----------
  // Cuma nambah kecepatan. Gagal nyala, kehabisan memori, atau HP-nya kecil: kerjaannya balik ke mesin utama, hasilnya sama aja.
  var tim = [], kapok = false, bekalnya = null, antreUtama = 0;
  function jatahTim() {
    if (Pembaca.bantu !== null) return Pembaca.bantu; var inti = navigator.hardwareConcurrency || 1, memori = navigator.deviceMemory || 4;
    return inti >= 4 && memori >= 4 ? 1 : 0;
  }
  function pecat(b) { var i = tim.indexOf(b); if (i >= 0) tim.splice(i, 1); b.w.terminate(); var t = b.tunggu; b.tunggu = {}; for (var k in t) t[k](null); }
  async function rekrut() {
    if (kapok || !w || tim.length >= jatahTim()) return; var ini = [];
    try {
      while (tim.length < jatahTim()) { var b = { w: new Worker(alamat()), tunggu: {}, n: 0, siap: false }; tim.push(b); ini.push(b); pasangTim(b); }
      var isi = await (bekalnya || (bekalnya = bekal())); await Promise.all(ini.map(async function (b) { if (tim.indexOf(b) < 0) return; var h = await titip(b, isi); if (tim.indexOf(b) < 0) return; if (h) b.siap = true; else { kapok = true; pecat(b); } }));
    } catch (e) { kapok = true; ini.forEach(pecat); }
    bekalnya = null;
  }
  function pasangTim(b) {
    b.w.onmessage = function (e) { var t = b.tunggu[e.data.id]; if (!t) return; delete b.tunggu[e.data.id]; t(e.data.galat ? null : { hasil: e.data.hasil }); };
    b.w.onerror = function () { kapok = true; pecat(b); };
  }
  function titip(b, p) { return new Promise(function (ok) { var id = ++no; b.tunggu[id] = ok; b.n++; try { b.w.postMessage(Object.assign({}, p, { id: id })); } catch (e) { delete b.tunggu[id]; ok(null); } }).then(function (h) { b.n--; return h; }); }
  // Dikasih ke yang antreannya paling pendek. Yang gagal di pembantu diulang di mesin utama.
  async function bagi(p) {
    var b = tim.filter(function (x) { return x.siap; }).sort(function (x, y) { return x.n - y.n; })[0], era = w;
    if (b && b.n < antreUtama) { var h = await titip(b, p); if (h) return h.hasil; if (w !== era || !w) throw new Error('batal'); kapok = true; if (tim.indexOf(b) >= 0) pecat(b); }
    antreUtama++; try { return await suruh(p); } finally { antreUtama--; }
  }
  function alamat() { return URL.createObjectURL(new Blob([document.getElementById('inti').textContent, '\n', document.getElementById('mesin').textContent], { type: 'text/javascript' })); }
  function matikan() { tim.slice().forEach(pecat); if (!w) return; w.terminate(); w = null; siap = null; for (var k in tunggu) { tunggu[k].gagal(new Error('batal')); delete tunggu[k]; } }
  async function buka() {
    try {
      w = new Worker(alamat());
      w.onmessage = function (e) { var t = tunggu[e.data.id]; if (!t) return; delete tunggu[e.data.id]; e.data.galat ? t.gagal(new Error(e.data.galat)) : t.ok(e.data.hasil); };
      w.onerror = function () { for (var k in tunggu) { tunggu[k].gagal(new Error('worker')); delete tunggu[k]; } };
      await suruh(await bekal()); cara = 'worker';
    } catch (g) {
      if (g.message === 'batal') throw g;
      if (w) w.terminate(); w = null;
      await suruh(await bekal()); cara = 'langsung';
    }
  }
  async function bekal() {
    var a = await Promise.all([bongkar('d-wasm'), bongkar('d-ind')]);
    return { apa: 'mulai', wasm: a[0], bahasa: [{ kode: 'ind', isi: a[1] }] };
  }
  async function baca(g, kabar, foto, lihat) {
    if (g instanceof Blob) g = await muat(g);
    clearTimeout(tidur);
    if (!siap) { siap = buka(); siap.catch(function () { siap = null; }); }
    try { await siap; } catch (e) { throw e.message === 'batal' ? e : salah('mesin', e); }
    var bmp = await gambar(g), W = bmp.width, H = bmp.height; if (lihat) lihat({ apa: 'foto', url: g.url, w: W, h: H, kertas: [] });
    var skala = W < 900 ? Math.min(2, 1080 / W) : W > 1600 ? 1440 / W : 1;
    var lw = Math.round(W * skala), lh = Math.round(H * skala), POT = 2600, y = 0, kata = [];
    var kv = document.createElement('canvas'), cx, putar = 0;
    while (y < lh) {
      var ph = Math.min(POT, lh - y);
      kv.width = lw; kv.height = ph; cx = kv.getContext('2d', { willReadFrequently: true });
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, lw, ph); cx.imageSmoothingQuality = 'high';
      cx.drawImage(bmp.sumber || bmp, 0, y / skala, W, ph / skala, 0, 0, lw, ph);
      var px = cx.getImageData(0, 0, lw, ph).data, abu = ratakan(px, lw, ph, foto), tinta = abu.slice();
      if (y + ph < lh) { ph = cariCelah(abu, lw, ph); abu = abu.slice(0, lw * ph); }
      if (kabar) kabar(y / lh);
      if (!w) await new Promise(function (r) { setTimeout(r, 30); });
      var k = await suruh({ apa: 'baca', abu: abu, w: lw, h: ph, psm: Pembaca.psm }, [abu.buffer]);
      k.forEach(function (q) { if (/\d/.test(q.t)) q.rgb = warna(px, tinta, lw, q); q.l = y + ':' + q.l; q.y0 += y; q.y1 += y; kata.push(q); });
      y += ph;
      // Foto struk yang miring: gambarnya diputer sekali biar lurus, terus dibaca ulang. Letak aslinya tetep diinget buat potongan gambar.
      if (foto && y >= lh && !putar) {
        putar = Math.atan(Urai.miring(kata)); if (Math.abs(putar) < 0.012 || Math.abs(putar) > 0.35) { putar = 0; break; }
        var lurus = document.createElement('canvas'), lx; lurus.width = lw; lurus.height = lh; lx = lurus.getContext('2d'); lx.fillStyle = '#888'; lx.fillRect(0, 0, lw, lh);
        lx.imageSmoothingQuality = 'high'; lx.translate(lw / 2, lh / 2); lx.rotate(-putar); lx.drawImage(bmp.sumber || bmp, -lw / 2, -lh / 2, lw, lh);
        if (bmp.close) bmp.close(); bmp = lurus; W = lw; H = lh; skala = 1; y = 0; kata = [];
      }
    }
    if (putar) kata.forEach(function (q) { var d = ((q.x0 + q.x1) / 2 - lw / 2) * Math.sin(putar), a = function (v) { return lh / 2 + d + (v - lh / 2) * Math.cos(putar); }; q.ya = a(q.y0); q.yz = a(q.y1); });
    if (!foto) Urai.hariTujuh(kata);
    var ul = foto ? [] : Urai.bacaUlang(kata);
    for (var n = 0; n < ul.length; n++) { // bagian kecil yang kelewat, dibaca lagi dari dekat
      if (kabar) kabar(1);
      var q = ul[n], x0 = Math.max(0, q.x0), y0 = Math.max(0, q.y0), lb = Math.min(lw, q.x1) - x0, tg = Math.min(lh, q.y1) - y0; if (lb < 12 || tg < 12) continue;
      var bs = 110 / tg; kv.width = Math.round(lb * bs) + 40; kv.height = Math.round(tg * bs) + 40; cx = kv.getContext('2d', { willReadFrequently: true });
      cx.imageSmoothingQuality = 'high'; cx.drawImage(bmp.sumber || bmp, x0 / skala, y0 / skala, lb / skala, tg / skala, 20, 20, kv.width - 40, kv.height - 40);
      var pk = cx.getImageData(0, 0, kv.width, kv.height); if (q.apa === 'uang') sewarna(pk.data, kv.width, kv.height, (q.u.x1 - x0) * bs + 20);
      var kecil = await suruh({ apa: 'baca', abu: tajamkan(pk.data, kv.width, kv.height), w: kv.width, h: kv.height, psm: q.apa === 'hari' ? 10 : 7 });
      var tk = kecil.map(function (a) { return a.t; }).join(' ').replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ''); if (window.UJI) UJI.push([q.apa, tk]);
      if (q.apa === 'uang') {
        var mu = /(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})?)$/.exec(tk.replace(/\s+(?=[\d.,])/g, '')), yk = Math.min.apply(0, kecil.map(function (a) { return a.c; })); if (!mu) continue;
        // Sisa bacaan yang rusak di baris itu dibuang, gantinya sebaris sama IDR-nya.
        kata = kata.filter(function (a) { return a === q.u || !(a.x0 >= q.u.x1 && a.x0 < q.x1 && a.y0 < q.u.y1 && a.y1 > q.u.y0); }); var tu = q.u.y1 - q.u.y0;
        kata.push({ t: mu[1], c: yk, l: q.u.l, rgb: q.u.rgb, x0: q.u.x1 + tu * 0.4, x1: q.u.x1 + tu * (0.4 + mu[1].length * 0.68), y0: q.u.y0, y1: q.u.y1 }); continue;
      }
      if (q.apa === 'hari' ? !/^\d{1,2}$/.test(tk) : !/^(berhasil|sukses|gagal|ditolak|batal|dibatalkan|pending|diproses|(dalam|sedang) proses|menunggu.*)$/i.test(tk)) continue;
      kata.push({ t: tk, c: 85, l: 'u' + n, x0: x0 + lb * 0.3, x1: x0 + lb * 0.7, y0: y0 + tg * 0.2, y1: y0 + tg * 0.8 });
    }
    // Angka 7 di kolom tanggal hampir selalu kebaca 1 (27 jadi 21). Bentuknya dicek: 7 punya garis rata selebar angka di atas.
    if (!foto) kata.forEach(function (q) {
      if (!/^\d?1$/.test(q.t) || q.x0 + q.x1 > lw * 0.5) return;
      var t = q.y1 - q.y0, x0 = Math.max(0, q.x0 - t * 0.3), y0 = Math.max(0, q.y0 - t * 0.12), lb = Math.min(lw, q.x1 + t * 0.3) - x0, tg = Math.min(lh, q.y1 + t * 0.12) - y0, bs = 110 / tg;
      kv.width = Math.round(lb * bs) + 40; kv.height = Math.round(tg * bs) + 40; cx = kv.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingQuality = 'high';
      cx.drawImage(bmp.sumber || bmp, x0 / skala, y0 / skala, lb / skala, tg / skala, 20, 20, kv.width - 40, kv.height - 40);
      if (tujuh(tajamkan(cx.getImageData(0, 0, kv.width, kv.height).data, kv.width, kv.height), kv.width, kv.height)) q.t = q.t.slice(0, -1) + '7';
    });
    kv.width = kv.height = 0;
    tidur = setTimeout(matikan, 90000);
    if (bmp.close) bmp.close();
    return { kata: kata, w: lw, h: lh };
  }
  // Foto struk: tiap kertas dipotong dan diluruskan, dibaca beberapa kali di ukuran yang beda, terus hasilnya diadu di Urai.gabungKasir().
  // Kalau kertasnya gak ketemu atau totalnya gak kebaca, balik ke cara lama: fotonya dibaca utuh.
  // lihat: dikabarin tiap tahap (foto, lurus, kata, hasil) buat animasinya. Tiap hasil bawa foto kertasnya yang udah lurus, tanpa latar.
  async function struk(g, kabar, lihat) {
    if (g instanceof Blob) g = await muat(g);
    clearTimeout(tidur); lihat = lihat || function () {}; var url = [];
    if (!siap) { siap = buka(); siap.catch(function () { siap = null; }); }
    var bmp = await gambar(g), W = bmp.width, H = bmp.height, sb = bmp.sumber || bmp, kc = 240 / Math.max(W, H), kv = document.createElement('canvas'), cx, item = [], semua = [];
    kv.width = Math.max(1, Math.round(W * kc)); kv.height = Math.max(1, Math.round(H * kc)); cx = kv.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingQuality = 'high'; cx.drawImage(sb, 0, 0, kv.width, kv.height);
    var kertas = cariKertas(cx.getImageData(0, 0, kv.width, kv.height).data, kv.width, kv.height).map(function (k) { return { x: k.x / kc, y: k.y / kc, w: k.w / kc * 1.05, h: k.h / kc * 1.02, sudut: k.sudut, garis: k.garis.map(function (p) { return [p[0] / kc, (p[1] + 0.5) / kc]; }), warna: 'rgb(' + k.warna + ')' }; });
    lihat({ apa: 'foto', url: g.url, w: W, h: H, kertas: kertas });
    var utuhnya = function (k) { var cs = Math.abs(Math.cos(k.sudut)), sn = Math.abs(Math.sin(k.sudut)); return { x: W / 2, y: H / 2, w: W * cs + H * sn, h: H * cs + W * sn, sudut: k.sudut, garis: [[0, 0], [W, 0], [W, H], [0, H]], warna: '#888', olah: k.olah }; }, sebab = [];
    if (!kertas.length) kertas = [utuhnya({ sudut: 0 })];
    try {
    try { await siap; } catch (e) { throw e.message === 'batal' ? e : salah('mesin', e); }
    rekrut();
    var gelar = function (k, lebar, tinggi, cerah) { // gambar satu kertas di kanvas: lurus, yang di luar kertas ditutup
      var s = Math.min(3, lebar / k.w, tinggi / k.h), lw = Math.round(k.w * s), lh = Math.round(k.h * s);
      kv.width = lw; kv.height = lh; cx = kv.getContext('2d', { willReadFrequently: true }); cx.filter = 'none'; cx.fillStyle = k.warna; cx.fillRect(0, 0, lw, lh); cx.imageSmoothingQuality = 'high';
      cx.translate(lw / 2, lh / 2); cx.rotate(-k.sudut); cx.scale(s, s); cx.translate(-k.x, -k.y); cx.beginPath(); k.garis.forEach(function (p) { cx.lineTo(p[0], p[1]); }); cx.clip(); if (cerah) cx.filter = 'brightness(' + cerah + ')'; cx.drawImage(sb, 0, 0); cx.filter = 'none'; return s;
    };
    var potret = async function (k, lebar, psm) {
      var s = gelar(k, lebar, 6000), lw = kv.width, lh = kv.height, kx = k.x, ky = k.y, c = Math.cos(k.sudut), e = Math.sin(k.sudut);
      var px = cx.getImageData(0, 0, lw, lh).data; if (!k.mutu && k.warna !== '#888') { k.mutu = mutuFoto(px, lw, lh, k.w); if (window.UJI) UJI.push(k.mutu); }
      if (k.warna !== '#888' && (!k.lk || k.lk.sudut !== k.sudut)) { var rt = k.lk && Math.abs(k.lk.sudut - k.sudut) < 0.4 && k.lk.h; k.lk = { sudut: k.sudut, h: k.lk && !rt && Math.abs(k.lk.sudut - k.sudut) < 0.4 ? null : ukurLengkung(ratakan(px, lw, lh, true), lw, lh) }; }
      var lk = k.lk && k.lk.h; if (lk) px = luruskanLengkung(px, lw, lh, lk.c);
      var kata = await bagi({ apa: 'baca', abu: k.olah ? jernihkan(px, lw, lh, k.olah[0], k.olah[1]) : ratakan(px, lw, lh, true), w: lw, h: lh, psm: psm });
      kata.forEach(function (q) { var a = (q.x0 + q.x1 - lw) / 2 / s, b = (q.y0 + q.y1 - lh) / 2 / s; if (lk) b += turunLengkung(lk.c, a * s / lw, b * s / lh) * lw / s; q.asal = [kx + a * c - b * e, ky + a * e + b * c, (q.y1 - q.y0) / 2 / s]; });
      kata.ukuran = [lw, lh]; return kata;
    };
    var jelas = function (kata) { return kata.filter(function (q) { return q.c > 70 && /[A-Za-z]{3}|\d{3}/.test(q.t); }).length; };
    for (var i = 0; i < kertas.length; i++) {
      var k = kertas[i], baca = [], maju = function (n) { if (kabar) kabar((i + n / 3) / kertas.length); }; maju(0);
      var kt = await potret(k, 900, 6), mutu = k.mutu ? k.mutu.m : [];
      // Hampir gak ada yang kebaca: mungkin fotonya kebalik, rebah, atau gelap. Yang paling sering itu kebalik, jadi dicek duluan. Kalau
      // terbaliknya kebaca jelas, sisanya gak perlu dicoba. Kalau nggak, gambarnya dijernihin, terus semua arah dicoba.
      if (jelas(kt) < 12) {
        lihat({ apa: 'jernih', mutu: mutu }); var asal = k, balik = null, putar = function (p) { return Object.assign({}, asal, p < 3 ? { w: asal.h, h: asal.w, sudut: asal.sudut + (p === 1 ? 1 : -1) * Math.PI / 2 } : { sudut: asal.sudut + Math.PI }, { olah: asal.olah || [1, 0] }); };
        var jernih = function (o) { var kj = Object.assign({}, asal, { olah: [[1, 0], [1, 8]][o] }); return { k: kj, janji: potret(kj, 900, 6) }; }, aman = function (x) { x.janji.catch(function () {}); return x; }, coba = [];
        if (jelas(kt) < 6) { var kb = putar(3); balik = aman({ k: kb, janji: potret(kb, 900, 6) }); balik.kata = await balik.janji; }
        if (balik && jelas(balik.kata) >= 20) { kt = balik.kata; k = balik.k; }
        else {
          coba = [aman(jernih(0)), aman(jernih(1))];
          for (var o = 0; o < 2; o++) { var cj = coba[o], kh = await cj.janji; if (jelas(kh) > jelas(kt) + 2) { kt = kh; k = cj.k; } }
          if (jelas(kt) < 6) { // Tulisan terbalik kadang tetep "kebaca", jadi semua arah dicoba terus dipilih yang paling jelas.
            var sama = JSON.stringify(k.olah || [1, 0]) === '[1,0]'; asal = k; var rebah = [1, 2].map(function (p) { var kr = putar(p); return aman({ k: kr, janji: potret(kr, 900, 6) }); });
            for (var p = 1; p < 4 && (p < 3 || jelas(kt) < 12); p++) { var cr = p < 3 ? rebah[p - 1] : sama && balik ? balik : { k: putar(3) }, kr = cr.kata || await (cr.janji || potret(cr.k, 900, 6)); if (jelas(kr) >= 6 && jelas(kr) > jelas(kt)) { kt = kr; k = cr.k; } }
          }
        }
      }
      if (jelas(kt) < 4) { sebab = sebab.concat(mutu); continue; }
      baca.push(kt); maju(1);
      var m = Math.atan(Urai.miring(kt)); if (Math.abs(m) > 0.008 && Math.abs(m) < 0.35) k.sudut += m;
      // Kertasnya disimpen sebentar buat ditunjukin. Letak tiap kata disamain ke gambar ini.
      var gs = gelar(k, 900, 3600, k.mutu && k.mutu.terang < 110 ? Math.min(8, 190 / Math.max(8, k.mutu.terang)).toFixed(2) : 0), rapi = { w: kv.width, h: kv.height }, bl = await new Promise(function (ok) { kv.toBlob(ok, 'image/jpeg', 0.85); }); rapi.url = URL.createObjectURL(bl); url.push(rapi.url);
      var pasang = function (kata) { kata.forEach(function (q) { var y = rapi.h / 2 + ((q.asal[1] - k.y) * Math.cos(k.sudut) - (q.asal[0] - k.x) * Math.sin(k.sudut)) * gs, t = q.asal[2] * gs; q.ya = y - t; q.yz = y + t; }); return kata; };
      pasang(kt); lihat({ apa: 'lurus', no: i, foto: rapi, kertas: k, w: W, h: H });
      var ulang = [1080, 740, 1240], u;
      // Bacaan kedua dan ketiga jalan barengan, soalnya hampir selalu dua-duanya kepakai. Hasilnya tetep dipakai berurutan, jadi keputusannya sama.
      var jalan = [], mulai = function (n) { if (n < ulang.length && !jalan[n]) { jalan[n] = potret(k.olah ? Object.assign({}, k, { olah: [[1, 8], [1, 0], [0, 0]][n] }) : k, ulang[n], n === 1 ? 11 : 6); jalan[n].catch(function () {}); } };
      for (var n = 0; n < ulang.length; n++) { u = Urai.gabungKasir(baca); if (baca.length > 1 && u && u.mantap) break; mulai(n); if (!n && Pembaca.tim()) mulai(1); kt = pasang(await jalan[n]); baca.push(kt); if (!n) lihat({ apa: 'kata', w: kt.ukuran[0], h: kt.ukuran[1], kata: kt.filter(function (q) { return q.c > 40 && /[A-Za-z0-9]{2}/.test(q.t); }) }); maju(Math.min(3, n + 2)); }
      u = Urai.gabungKasir(baca);
      // Belum meyakinkan: mungkin kertasnya kepotong bayangan. Fotonya dibaca utuh juga, terus ikut diadu.
      if (kertas.length === 1 && (!u || !u.tanggal || u.yakin < 80)) {
        var utuh = utuhnya(k);
        var du = [6, 11].map(function (m) { return potret(utuh, Math.min(2200, 900 * utuh.w / k.w), m); }); du[1].catch(function () {}); baca.push(pasang(await du[0]), pasang(await du[1])); u = Urai.gabungKasir(baca);
      }
      if (window.UJI) UJI.push(baca);
      if (!u) sebab = sebab.concat(mutu); if (u) { u.foto = rapi; if (!u.tanggal || u.yakin < 80) u.mutu = mutu; await lihat({ apa: 'hasil', item: u }); item.push(u); semua = semua.concat(baca[0]); }
    }
    } catch (e) { url.forEach(function (x) { URL.revokeObjectURL(x); }); throw e; } // ditutup di tengah jalan
    url.forEach(function (x) { if (!item.some(function (u) { return u.foto.url === x; })) URL.revokeObjectURL(x); });
    kv.width = kv.height = 0; if (bmp.close) bmp.close(); tidur = setTimeout(matikan, 90000);
    if (item.length) return { kata: semua, w: W, h: H, jenis: 'kasir', item: item, sebab: sebab };
    var h = await Pembaca.baca(g, kabar, true); return { kata: h.kata, w: h.w, h: h.h, jenis: 'kasir', item: Urai.urai(h.kata, { jenis: 'kasir' }).item, sebab: sebab };
  }
  function tujuh(L, w, h) { // angka paling kanan: garis atasnya lebar dan penuh, kakinya sempit
    var gelap = function (x, y) { return L[y * w + x] < 110; }, kol = [], x, y, a, z;
    for (x = 0; x < w; x++) { kol[x] = 0; for (y = 0; y < h; y++) if (gelap(x, y)) kol[x]++; }
    for (z = w - 1; z >= 0 && kol[z] < 2; z--); for (a = z; a > 0 && kol[a - 1] >= 2; a--);
    var at = h, bw = -1; for (y = 0; y < h; y++) for (x = a; x <= z; x++) if (gelap(x, y)) { at = Math.min(at, y); bw = y; }
    var T = bw - at + 1; if (z < 0 || T < 40) return false;
    var lebar = function (d, k) { var m = 0; for (var y = Math.round(at + T * d); y < at + T * k; y++) { var n = 0; for (var x = a; x <= z; x++) if (gelap(x, y)) n++; m = Math.max(m, n); } return m / T; };
    return lebar(0.02, 0.14) > 0.42 && lebar(0.02, 0.14) < 0.9 && lebar(0.7, 1) < 0.3;
  }
  // Yang disisain cuma warna tulisannya. Contoh warnanya dari kiri (tulisan IDR), latarnya dari pojok.
  function sewarna(px, w, h, batas) {
    var p = (24 * w + 24) * 4, l = [px[p], px[p + 1], px[p + 2]], jauh = 0, t = l, i, k, x, y;
    for (y = 24; y < h - 24; y++) for (x = 24; x < batas; x++) { i = (y * w + x) * 4; var d = Math.abs(px[i] - l[0]) + Math.abs(px[i + 1] - l[1]) + Math.abs(px[i + 2] - l[2]); if (d > jauh) { jauh = d; t = [px[i], px[i + 1], px[i + 2]]; } }
    var v = [t[0] - l[0], t[1] - l[1], t[2] - l[2]], pj = v[0] * v[0] + v[1] * v[1] + v[2] * v[2] || 1;
    for (i = 0; i < px.length; i += 4) { var a = [px[i] - l[0], px[i + 1] - l[1], px[i + 2] - l[2]], f = (a[0] * v[0] + a[1] * v[1] + a[2] * v[2]) / pj, s = 0; for (k = 0; k < 3; k++) s += Math.abs(a[k] - f * v[k]); if (s > 70) { px[i] = l[0]; px[i + 1] = l[1]; px[i + 2] = l[2]; } }
  }
  function tajamkan(px, w, h) { // tulisan gelap di atas putih, latar pil warna muda ikut jadi putih
    var L = new Uint8Array(w * h), hs = new Uint32Array(256), n = 0, i, x, y;
    for (y = 20; y < h - 20; y++) for (x = 20; x < w - 20; x++) { i = y * w + x; L[i] = (px[i * 4] * 3 + px[i * 4 + 1] * 6 + px[i * 4 + 2]) / 10; hs[L[i]]++; n++; }
    var ke = function (f) { var s = 0, k = 0; while (k < 255 && (s += hs[k]) < n * f) k++; return k; }, balik = ke(.5) < 110, a = balik ? 255 - ke(.98) : ke(.02), b = balik ? 255 - ke(.35) : ke(.35);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; var v = balik ? 255 - L[i] : L[i]; L[i] = x < 20 || y < 20 || x >= w - 20 || y >= h - 20 ? 255 : Math.max(0, Math.min(255, (v - a) / Math.max(1, (b - a) * .8) * 255)); }
    return L;
  }
  function warna(px, abu, w, q) { // rata-rata warna tinta, buat bedain nominal hijau (uang masuk)
    var r = 0, g = 0, b = 0, n = 0;
    for (var y = q.y0; y < q.y1; y += 2) for (var x = q.x0; x < q.x1; x += 2) { var i = y * w + x; if (abu[i] < 60) { r += px[i * 4]; g += px[i * 4 + 1]; b += px[i * 4 + 2]; n++; } }
    return n ? [r / n | 0, g / n | 0, b / n | 0] : null;
  }
  function salah(tahap, g) { var e = new Error(tahap); e.tahap = tahap; e.kode = (g && (g.name || g.message)) || ''; return e; }
  // Salin isi berkas ke memori dulu: izin baca dari galeri Android bisa keburu dicabut.
  async function muat(file) {
    var isi;
    try { isi = await file.arrayBuffer(); }
    catch (g) {
      try { isi = await new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; r.readAsArrayBuffer(file); }); }
      catch (h) { throw salah('berkas', h); }
    }
    if (!isi.byteLength) throw salah('berkas', new Error('kosong'));
    var u = new Uint8Array(isi), j = u[0] === 137 && u[1] === 80 ? 'image/png' : u[0] === 255 && u[1] === 216 ? 'image/jpeg' : u[8] === 87 && u[9] === 69 ? 'image/webp' : file.type || 'application/octet-stream';
    var blob = new Blob([isi], { type: j }), url = URL.createObjectURL(blob);
    try { await ukur(url); return { blob: blob, url: url }; }
    catch (g) { // alamat blob ditolak? coba tempel langsung sebagai data
      URL.revokeObjectURL(url);
      try { url = await new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(blob); }); await ukur(url); return { blob: blob, url: url }; }
      catch (h) { throw salah(/heic|heif/i.test(file.type + file.name) || (u[4] === 102 && u[8] === 104) ? 'heic' : 'gambar', g); }
    }
  }
  function ukur(url) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { i.naturalWidth ? ok(i) : no(new Error('kosong')); }; i.onerror = function () { no(new Error('decode')); }; i.src = url; }); }
  async function gambar(g) {
    try { if (window.createImageBitmap) return await createImageBitmap(g.blob); } catch (e) {}
    try { var i = await ukur(g.url); return { width: i.naturalWidth, height: i.naturalHeight, sumber: i }; } catch (e) { throw salah('gambar', e); }
  }
  return { muat: muat, baca: baca, struk: struk, batal: matikan, psm: 11, bantu: null, tim: function () { return tim.filter(function (b) { return b.siap; }).length; }, cara: function () { return cara; } };
})();
