// Simpan halaman di HP biar kebuka tanpa internet. Berkas baru diambil cuma kalau versinya ganti.
var VER = '7dc6e865b0b6', NAMA = 'catatan-' + VER, ISI = ['manifest.webmanifest', 'ikon-192.png', 'ikon-512.png', 'ikon-maskable.png'];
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
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  var kunci = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(NAMA).then(function (c) { return c.match(kunci); }).then(function (h) { return h || fetch(e.request); }));
});
