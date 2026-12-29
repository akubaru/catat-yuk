// Simpan halaman di HP biar kebuka tanpa internet. Berkas baru diambil cuma kalau versinya ganti.
var VER = '9f3b6a5645ec', NAMA = 'catatan-' + VER, ISI = ['manifest.webmanifest', 'ikon-192.png', 'ikon-512.png', 'ikon-maskable.png'];
self.addEventListener('install', function (e) {
  // Halaman yang diambil harus serilis sama berkas ini. Kalau hosting masih ngasih yang lama, batal dulu dan dicoba lagi nanti.
  e.waitUntil(fetch('./?v=' + VER, { cache: 'no-store' }).then(function (r) {
    if (!r.ok) throw new Error('gagal');
    return r.clone().text().then(function (t) { if (t.indexOf('name="rilis" content="' + VER + '"') < 0) throw new Error('masih lama'); return caches.open(NAMA); })
      .then(function (c) { return Promise.all([c.put('./', r), c.addAll(ISI.map(function (u) { return new Request(u, { cache: 'reload' }); }))]); });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf('catatan-') === 0 && n !== NAMA; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
// Screenshot dari menu Bagikan di HP. Dititipin sebentar di HP ini, terus diambil dan dihapus sama ambilBagikan() di app.js. Gak ada yang ke internet.
// Nama titipannya jangan diawali "catatan-", nanti ikut kehapus waktu ganti versi.
// Situs lain juga bisa ngirim ke sini dan gak bisa dibedain dari menu Bagikan, jadi jumlah, ukuran, dan jenisnya dibatasi.
var MAKS = 10, BERAT = 15 * 1048576;
function gambar(x) { return x.size <= BERAT && (!x.type || (/^image\//.test(x.type) && !/svg/.test(x.type))); }
async function titip(r) {
  var ke = './';
  try {
    var f = (await r.formData()).getAll('gambar').filter(function (x) { return typeof x !== 'string' && x.size; }), semua = f.length; f = f.filter(gambar).slice(0, MAKS);
    await caches.delete('bagikan'); var c = await caches.open('bagikan');
    for (var i = 0; i < f.length; i++) await c.put('./bagikan/' + i, new Response(f[i], { headers: { 'content-type': f[i].type || 'image/png' } }));
    if (semua) ke = './?bagikan=' + f.length + (semua > f.length ? '&lewat=' + (semua - f.length) : '');
  } catch (e) { ke = './?bagikan=gagal'; }
  return Response.redirect(new URL(ke, self.registration.scope).href, 303);
}
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.href === new URL('./bagikan', self.registration.scope).href) return e.respondWith(titip(e.request));
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  var kunci = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(NAMA).then(function (c) { return c.match(kunci); }).then(function (h) { return h || fetch(e.request); }));
});
