// Cadangan terkunci: isinya dienkripsi pakai AES-GCM, kuncinya diturunin dari passphrase lewat PBKDF2. Semuanya bawaan browser dan jalan tanpa internet.
// Passphrase-nya gak pernah disimpan. Kalau lupa, berkasnya gak bisa dibuka siapa pun.
var Sandi = (function () {
  var PUTARAN = 600000, JENIS = 'PBKDF2-SHA256/AES-256-GCM', MIN = 12;
  function keB64(a) { var s = ''; for (var i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); }
  function dariB64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  // Keyboard HP suka nambah spasi di ujung, dan huruf yang sama bisa ditulis dua cara.
  function rapi(p) { return String(p).normalize('NFKC').trim(); }
  // Pengaturan enkripsinya ikut dijaga, jadi gak bisa diubah diam-diam di berkasnya.
  function kepala(o) { return new TextEncoder().encode([o.aplikasi, o.terkunci, o.jenis, o.putaran, o.garam].join('|')); }
  async function kunci(p, garam, putaran, buat) {
    var k = await crypto.subtle.importKey('raw', new TextEncoder().encode(rapi(p)), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: garam, iterations: putaran }, k, { name: 'AES-GCM', length: 256 }, false, [buat]);
  }
  function terkunci(o) { return !!o && typeof o === 'object' && o.aplikasi === 'catatan-pengeluaran' && o.terkunci !== undefined; }
  function salah(kode) { var e = new Error(kode); e.kode = kode; return e; }
  async function tutup(isi, p) {
    var garam = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), o = { aplikasi: 'catatan-pengeluaran', terkunci: 1, jenis: JENIS, putaran: PUTARAN, garam: keB64(garam), iv: keB64(iv) };
    o.isi = keB64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv, additionalData: kepala(o) }, await kunci(p, garam, PUTARAN, 'encrypt'), new TextEncoder().encode(isi))));
    return JSON.stringify(o);
  }
  // Gagalnya dua macam: 'asing' berarti berkasnya bukan buatan versi ini, 'sandi' berarti passphrase salah atau isinya berubah.
  async function buka(o, p) {
    var garam, iv, isi;
    try { if (o.terkunci !== 1 || o.jenis !== JENIS || !(o.putaran >= 100000 && o.putaran <= 5000000)) throw 0; garam = dariB64(o.garam); iv = dariB64(o.iv); isi = dariB64(o.isi); if (garam.length !== 16 || iv.length !== 12) throw 0; } catch (e) { throw salah('asing'); }
    var k = await kunci(p, garam, o.putaran, 'decrypt');
    try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv, additionalData: kepala(o) }, k, isi)); } catch (e) { throw salah('sandi'); }
  }
  return { tutup: tutup, buka: buka, terkunci: terkunci, MIN: MIN, panjang: function (p) { return Array.from(rapi(p)).length; }, sama: function (a, b) { return rapi(a) === rapi(b); }, bisa: function () { return !!(window.crypto && crypto.subtle); } };
})();
