// Folder cadangan di HP: dipilih sendiri lewat browser, dan yang disentuh cuma berkas bernama catat-yuk-* di dalamnya. Gak ada yang ke internet.
// Pegangan foldernya disimpan di IndexedDB sendiri, terpisah dari catatan. Boleh enggaknya dibaca lagi tiap app dibuka itu urusan browser.
// Di APK, HP itu jembatan ke Android. Yang butuh waktu dijawab lewat jawabHP().
var tungguHP = {}, nomorHP = 0;
function mintaHP(aksi, a, b) { return new Promise(function (ok, no) { var id = String(++nomorHP); tungguHP[id] = [ok, no]; HP.minta(id, aksi, a || '', b || ''); }); }
function jawabHP(id, galat, isi) { var t = tungguHP[id]; if (!t) return; delete tungguHP[id]; if (!galat) return t[0](isi); var e = new Error(isi || galat); e.name = galat === 'batal' ? 'AbortError' : 'HPError'; t[1](e); }
var Folder = (function () {
  var NAMA = 'catat-yuk-cadangan.json', SEBELUM = 'catat-yuk-cadangan-sebelumnya.json', DB = 'catatan-pengeluaran-v1-folder', r = null;
  // Beta punya berkas sendiri, jadi catatan percobaan gak kecampur walau foldernya sama kayak aplikasi resmi.
  if (window.HP && HP.beta()) { NAMA = 'catat-yuk-cadangan-beta.json'; SEBELUM = 'catat-yuk-cadangan-beta-sebelumnya.json'; }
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
  // Di APK foldernya dipegang Android, dan izinnya tetep berlaku habis app ditutup. Lihat android/.
  if (window.HP) {
    var simpanR = async function () { if (r) { if (!HP.taruh('folder', JSON.stringify(r))) throw new Error('penuh'); } else HP.buang('folder'); }, baca2 = function (nama) { return mintaHP('baca', nama || NAMA); };
    return {
      NAMA: NAMA, SEBELUM: SEBELUM, bisa: function () { return true; }, sidik: sidik, catat: simpanR, baca: baca2,
      tulis: async function (isi, nama) { await mintaHP('tulis', nama || NAMA, isi); if (await baca2(nama) !== isi) throw new Error('isinya beda'); },
      ada: function () { return r; },
      muat: async function () { try { r = JSON.parse(HP.ambil('folder')); } catch (e) { r = null; } return r; },
      pilih: async function () { var n = await mintaHP('pilih'); r = { h: { name: n }, sidik: '', hari: '', waktu: 0 }; await simpanR(); return r; },
      lepas: async function () { r = null; await simpanR(); return mintaHP('lepas'); },
      izin: async function (minta) { if (await mintaHP('izin')) return true; if (!minta) return false; await this.pilih(); return true; }
    };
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
