// Folder cadangan di HP: dipilih sendiri lewat browser, dan yang disentuh cuma berkas bernama catat-yuk-* di dalamnya. Gak ada yang ke internet.
// Pegangan foldernya disimpan di IndexedDB sendiri, terpisah dari catatan. Boleh enggaknya dibaca lagi tiap app dibuka itu urusan browser.
var Folder = (function () {
  var NAMA = 'catat-yuk-cadangan.json', SEBELUM = 'catat-yuk-cadangan-sebelumnya.json', DB = 'catatan-pengeluaran-v1-folder', r = null;
  function bisa() { try { return 'showDirectoryPicker' in window && !!window.indexedDB && !!(window.crypto && crypto.subtle); } catch (e) { return false; } }
  function simpanan(cara, kerja) {
    return new Promise(function (ok, no) {
      var b = indexedDB.open(DB, 1); b.onupgradeneeded = function () { b.result.createObjectStore('k'); }; b.onerror = b.onblocked = no;
      b.onsuccess = function () { var db = b.result, t = db.transaction('k', cara), q = kerja(t.objectStore('k')); t.oncomplete = function () { db.close(); ok(q.result); }; t.onerror = t.onabort = function (e) { db.close(); no(e); }; };
    });
  }
  var catat = function () { var isi = r; return simpanan('readwrite', function (s) { return isi ? s.put(isi, 'r') : s.delete('r'); }); };
  async function sidik(s) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  async function baca(nama) { try { return await (await (await r.h.getFileHandle(nama || NAMA)).getFile()).text(); } catch (e) { if (e.name === 'NotFoundError') return null; throw e; } }
  // Habis ditulis dibaca lagi, biar gak ngaku udah aman padahal kepotong.
  async function tulis(isi, nama) {
    var w = await (await r.h.getFileHandle(nama || NAMA, { create: true })).createWritable();
    try { await w.write(isi); await w.close(); } catch (e) { try { await w.abort(); } catch (g) {} throw e; }
    if (await baca(nama) !== isi) throw new Error('isinya beda');
  }
  return {
    NAMA: NAMA, SEBELUM: SEBELUM, bisa: bisa, sidik: sidik, baca: baca, tulis: tulis, catat: catat,
    ada: function () { return r; },
    muat: async function () { if (bisa()) r = await simpanan('readonly', function (s) { return s.get('r'); }) || null; return r; },
    pilih: async function () { var h = await showDirectoryPicker({ id: 'catat-yuk', mode: 'readwrite', startIn: 'documents' }); r = { h: h, sidik: '', hari: '', waktu: 0 }; await catat(); return r; },
    lepas: function () { r = null; return catat(); },
    izin: async function (minta) { if (!r.h.queryPermission) return true; var o = { mode: 'readwrite' }; return (await (minta ? r.h.requestPermission(o) : r.h.queryPermission(o))) === 'granted'; }
  };
})();
