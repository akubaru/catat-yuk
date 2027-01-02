(function () {
  'use strict';
  var POS = ['Sewa', 'Uang istri', 'Orang tua', 'Cicilan utang', 'BPJS', 'Internet', 'Listrik', 'Air', 'YouTube Premium', 'Dapur & makan', 'Kebutuhan bayi', 'Transportasi', 'Kebutuhan rumah', 'Laundry', 'Jasa bersih-bersih', 'Hiburan & pribadi'];
  var TABUNGAN = ['Dana darurat', 'Tabungan anak', 'Dana tahunan'];
  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var CLOUD = window.HP && HP.internet() ? ' Cloud' : ''; // APK yang boleh internet
  var VERSI = '%VERSI%', NOMOR = VERSI.replace(/ \(.*/, '');
  var KUNCI = 'catatan-pengeluaran-v1', TANPA = 'Belum ada pos', WARNA = { Hijau: 165, Biru: 255, Ungu: 300, Merah: 20, Kuning: 85, Laut: 210 };
  var $ = function (id) { return document.getElementById(id); };
  var berkas = $('berkas'), berkas2 = $('berkas2'), kamera = $('kamera');
  var data = baru(), tab = 'catat', geser = 0, belumDisimpan = false;

  function baru() { return { v: 1, trx: [], anggaran: {}, tambahan: [], mulai: 1, ingat: {}, cadangan: 0, dicoba: false, warna: 165, abaikan: {}, target: {}, tujuan: {}, bahasa: 'id', hapusan: [], nama: {}, sembunyi: [], urut: [], tetap: {}, bank: 'BCA', admin: 2500, umum: false, rutin: [], dibuang: [], getar: true, tunai: [], dompet: 0, biar: {} }; }
  // Pengaturan pos dan bank. Di baru() isinya sama kayak sebelum bisa diatur, jadi data dan cadangan lama gak berubah.
  var ATUR = ['nama', 'sembunyi', 'urut', 'tetap', 'bank', 'admin', 'umum'];
  // HP yang belum pernah dipakai: nama posnya umum dan banknya belum ditebak.
  var UMUM = { 'Uang istri': 'Keluarga', 'YouTube Premium': 'Langganan', 'Kebutuhan bayi': 'Kebutuhan anak' };
  function perdana() { return Object.assign(baru(), { nama: Object.assign({}, UMUM), bank: '', umum: true, ikutHP: ronaHP() !== null }); }
  function el(tag, p) {
    var e = document.createElement(tag), i;
    for (var k in p || {}) { var v = p[k]; if (v === undefined || v === null || v === false) continue; if (k === 'on') for (var n in v) e.addEventListener(n, v[n]); else if (k === 'teks') e.textContent = v; else if (k === 'kelas') e.className = v; else if (k in e && k !== 'list' && k !== 'spellcheck') e[k] = v; else e.setAttribute(k, v); }
    for (i = 2; i < arguments.length; i++) { var c = arguments[i]; if (Array.isArray(c)) c.forEach(function (x) { if (x) e.append(x); }); else if (c || c === 0) e.append(c); }
    return e;
  }
  var IKON = {
    ya: 'M5 12.500l4.500 4.500L19 7.500', urung: 'M9 14L4 9l5-5M4 9h10a5.500 5.500 0 0 1 0 11h-3',
    tunai: 'M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7a2.500 2.500 0 0 1 2.500-2.500H16V7M16 13.500h.01',
    catat: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5', ringkas: 'M5 20v-6M12 20V4M19 20v-9', setelan: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',
    kamera: 'M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 16.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600z', gambar: 'M4 5h16v14H4zM4 16l4.500-4.500 4 4L15 13l5 4M15.500 9h.01', pena: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', kilat: 'M4 7h16v11H4zM8 11h.01M12 11h.01M16 11h.01M8.500 14.700h7', kiri: 'M14.500 6l-6 6 6 6', kanan: 'M9.500 6l6 6-6 6', tutup: 'M6 6l12 12M18 6L6 18', tambah: 'M12 5v14M5 12h14', kurang: 'M5 12h14', atas: 'M6 14.500l6-6 6 6', bawah: 'M6 9.500l6 6 6-6', cek: 'M5 12.500l4.500 4.500L19 7.500', saring: 'M4 7h16M7 12h10M10 17h4',
    kirim: 'M12 19V5M6 11l6-6 6 6', petir: 'M13 3L5 14h6l-1 7 8-11h-6z', rumah: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', hati: 'M12 20C5 15 4 11.500 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 2.500-1 6-8 11z', orang: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 2.500-6 6-6s6 2 6 6M16 4.500a3.500 3.500 0 0 1 0 6M18 14.500c2 .8 3 2.700 3 5.500', kartu: 'M3 6h18v12H3zM3 10h18M7 14.500h3',
    perisai: 'M12 3l8 3v6c0 4.500-3 7.500-8 9-5-1.500-8-4.500-8-9V6zM12 8.500v6M9 11.500h6', sinyal: 'M3 9.500a13 13 0 0 1 18 0M6.500 13a8 8 0 0 1 11 0M9.800 16.500a3.500 3.500 0 0 1 4.400 0M12 20h.01', putar: 'M3 6h18v12H3zM10 9.500v5l4.500-2.500z', makan: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.500 1.500-3.500 4.500-3.500 10H17', botol: 'M8 10h8v9a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2zM9 10V7.500h6V10M11 7.500V4h2v3.500M8 15h3',
    mobil: 'M5 11l2-5h10l2 5M4 11h16v6H4zM7 17v2M17 17v2M7.500 14h.01M16.500 14h.01', keranjang: 'M3 10h18l-2 10H5zM8 10l3-6M16 10l-3-6', baju: 'M8 4L3 8l2.500 3L7 10v10h10V10l1.500 1L21 8l-5-4c-1 2-7 2-8 0z', kilap: 'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z', senyum: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM8.500 14.500c2 2.300 5 2.300 7 0M9 9.500h.01M15 9.500h.01', payung: 'M12 3v2M4 13a8 8 0 0 1 16 0zM12 13v5a2 2 0 0 0 4 0', koin: 'M5 7c0-1.700 3-3 7-3s7 1.300 7 3-3 3-7 3-7-1.300-7-3zM5 7v10c0 1.700 3 3 7 3s7-1.300 7-3V7M5 12c0 1.700 3 3 7 3s7-1.300 7-3', panduan: 'M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 18h.01', tanya: 'M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 18h.01',
    sheet: 'M5 4h14v16H5zM5 9.500h14M5 14.500h14M10.500 9.500V20', excel: 'M4 5h16v14H4zM4 10h16M10 10v9M4 14.500h16', salin: 'M9 8h11v12H9zM15 8V4H4v12h5', cadangan: 'M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14', pos: 'M4 4h8l8 8-8 8-8-8zM8.500 8.500h.01', tema: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z', rutin: 'M5 6h14v14H5zM5 11h14M9 3.500V7M15 3.500V7', bank: 'M4 9.500L12 4l8 5.500zM6 13v4M12 13v4M18 13v4M4 20h16', bahasa: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16M12 4c-5 5-5 11 0 16M12 4c5 5 5 11 0 16', warna: 'M12 4c4 4.500 6 7 6 10a6 6 0 0 1-12 0c0-3 2-5.500 6-10z', getar: 'M8.500 4h7v16h-7zM5 9v6M19 9v6', versi: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 11.500V16M12 8.200h.01', hapus: 'M5 7h14M9.500 7V4h5v3M7 7l1 13h8l1-13'
  };
  function ikon(n) { var N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ikon'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', IKON[n]); s.append(p); return s; }
  // Pegas ala Material 3 Expressive. Angkanya dihitung waktu halaman dibikin dan ditaruh di CSS.
  var tenang = matchMedia('(prefers-reduced-motion: reduce)');
  var PEGAS = {};
  function pegas(n) { if (PEGAS[n]) return PEGAS[n]; var c = getComputedStyle(document.documentElement); return PEGAS[n] = { easing: c.getPropertyValue('--pegas-' + n).trim() || 'ease-out', duration: parseFloat(c.getPropertyValue('--lama-' + n)) || 300 }; }
  function gerak(e, langkah, n, p) {
    if (tenang.matches || !e || !e.animate) return Promise.resolve();
    var o = Object.assign(pegas(n || 'biasa'), { fill: 'backwards' }, p || {});
    try { return e.animate(langkah, o).finished.catch(function () {}); } catch (g) { o.easing = 'ease-out'; return e.animate(langkah, o).finished.catch(function () {}); }
  }
  var tb = function (t, k, f, p, ik) { var b = el('button', Object.assign({ type: 'button', kelas: 'tb ' + (k || ''), on: { click: f } }, p || {}), ik ? ikon(ik) : '', t ? el('span', { teks: t }) : ''); return b; };
  var rb = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }, rp = function (n) { return (n < 0 ? '-' : '') + 'Rp' + rb(Math.abs(n)); };
  var p2 = function (n) { return String(n).padStart(2, '0'); };
  var iso = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  var dariIso = function (s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); };
  var tglPendek = function (d) { return d.getDate() + ' ' + tr(BULAN[d.getMonth()]); };
  var acak = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
  // Tabungan itu uang yang disimpen, bukan dibelanjain: totalnya selalu dipisah dari pengeluaran.
  var nabung = function (p) { return TABUNGAN.indexOf(p) >= 0 || (data.tambahan.indexOf(p) >= 0 && /\b(tabungan|savings?)\b/i.test(p)); };
  var punya = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  var tersembunyi = function (p) { return data.sembunyi.indexOf(p) >= 0; }, tetap = function (p) { return punya(data.tetap, p) ? data.tetap[p] : TETAP.indexOf(p) >= 0; };
  var jatahPos = function (p) { return tersembunyi(p) ? 0 : data.anggaran[p] || 0; };
  var tiapPos = function () { return POS.concat(TABUNGAN, data.tambahan); };
  var tertata = function (a) { var u = data.urut, n = function (p) { var i = u.indexOf(p); return i < 0 ? 1e3 : i; }; return a.filter(function (p) { return !tersembunyi(p); }).sort(function (x, y) { return n(x) - n(y); }); };
  var posBelanja = function () { return tertata(tiapPos().filter(function (p) { return !nabung(p); })); }, posTabungan = function () { return tertata(tiapPos().filter(nabung)); };
  // Yang disimpen selalu nama asli pos, nama barunya cuma buat ditampilin. Di sheet bisa kepakai dua-duanya, jadi diikutin mana yang ada di sana.
  var diSheet = function (n) { return !!A && A.pos.some(function (x) { return x.pos === n; }); };
  function keSheet(p) { return !punya(data.nama, p) || (S.url && (!A || diSheet(p))) ? p : data.nama[p]; }
  function dariSheet(n) { return tiapPos().filter(function (p) { return p !== n && punya(data.nama, p) && data.nama[p] === n && !diSheet(p); })[0] || n; }
  // Pos lain yang udah pakai nama ini, asli maupun tampilannya.
  function pemakai(s, kecuali) { s = s.toLowerCase(); return tiapPos().concat(TANPA).filter(function (p) { return p !== kecuali && [p, namaPos(p), punya(Bahasa.pos, p) ? Bahasa.pos[p] : p].some(function (n) { return n.toLowerCase() === s; }); })[0]; }
  var semuaPos = function () { return posBelanja().concat(posTabungan()); };
  var belanja = function (a) { return a.filter(function (t) { return !nabung(t.pos); }); }, simpanan = function (a) { return a.filter(function (t) { return nabung(t.pos); }); };
  var dua = function (a) { var n = jumlah(simpanan(a)); return rp(jumlah(belanja(a))) + (n ? tr(', nabung {0}', rp(n)) : ''); };
  var kunciNama = function (s) { return s.toLowerCase().replace(/[^a-z0-9]/g, ''); };
  var jumlah = function (a) { return a.reduce(function (s, t) { return s + t.jml; }, 0); };
  function namaHari(s) { var k = iso(new Date()), m = new Date(); m.setDate(m.getDate() - 1); var d = dariIso(s); return s === k ? tr('Hari ini') : s === iso(m) ? tr('Kemarin') : tr(HARI[d.getDay()]) + ', ' + tglPendek(d) + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''); }

  // ---------- Simpanan: localStorage, lalu IndexedDB, kalau dua-duanya ditolak browser cuma di memori ----------
  var Simpanan = {
    cara: '', db: null, penuh: false,
    siap: async function () {
      if (window.HP) { this.cara = 'hp'; return; }
      try { localStorage.setItem(KUNCI + '-tes', '1'); if (localStorage.getItem(KUNCI + '-tes') !== '1') throw 0; localStorage.removeItem(KUNCI + '-tes'); this.cara = 'local'; }
      catch (e) {
        // Gagal nulis belum tentu simpanannya ditolak, bisa jadi cuma penuh. Selama catatannya masih ada di sini, jangan pindah.
        var ada = null; try { ada = localStorage.getItem(KUNCI); } catch (g) {}
        if (ada !== null) { this.cara = 'local'; this.penuh = true; }
        else try { this.db = await this.idb(); this.cara = 'idb'; } catch (g) { this.cara = ''; }
      }
      try { if (this.cara && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}
    },
    idb: function () { return new Promise(function (ok, no) { var r = indexedDB.open(KUNCI, 1); r.onupgradeneeded = function () { r.result.createObjectStore('k'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = r.onblocked = no; }); },
    // Catatan yang dulu masuk IndexedDB gara-gara localStorage-nya penuh. Tanpa ini, begitu lega catatannya gak kelihatan lagi.
    titipan: async function (buang) {
      if (this.cara !== 'local' || !window.indexedDB || !indexedDB.databases) return null;
      if (!(await indexedDB.databases()).some(function (d) { return d.name === KUNCI; })) return null;
      var db = await this.idb();
      try { return await new Promise(function (ok, no) { var t = db.transaction('k', buang ? 'readwrite' : 'readonly'), r = buang ? t.objectStore('k').delete('d') : t.objectStore('k').get('d'); t.oncomplete = function () { ok(r.result || null); }; t.onerror = t.onabort = no; }); } finally { db.close(); }
    },
    buang: async function (nama) {
      if (this.cara === 'hp') return HP.buang(nama);
      if (this.cara === 'local') localStorage.removeItem(nama);
      else if (this.cara === 'idb') { var db = this.db; await new Promise(function (ok, no) { var t = db.transaction('k', 'readwrite'); t.objectStore('k').delete(nama); t.oncomplete = ok; t.onerror = t.onabort = no; }); }
    },
    ambil: async function (nama) {
      if (this.cara === 'hp') return HP.ambil(nama || KUNCI);
      if (this.cara === 'local') return localStorage.getItem(nama || KUNCI);
      if (this.cara === 'idb') { var db = this.db; return new Promise(function (ok, no) { var r = db.transaction('k').objectStore('k').get(nama || 'd'); r.onsuccess = function () { ok(r.result); }; r.onerror = no; }); }
      return null;
    },
    taruh: async function (s, nama) {
      if (this.cara === 'hp') { this.penuh = !HP.taruh(nama || KUNCI, s); if (this.penuh) throw new Error('penuh'); return; }
      if (this.cara === 'local') { try { localStorage.setItem(nama || KUNCI, s); this.penuh = false; } catch (e) { this.penuh = true; throw e; } return; }
      if (this.cara === 'idb') { var db = this.db; return new Promise(function (ok, no) { var t = db.transaction('k', 'readwrite'); t.objectStore('k').put(s, nama || 'd'); t.oncomplete = ok; t.onerror = t.onabort = no; }); }
    }
  };
  // ---------- Data lama yang rusak atau gagal dibaca ----------
  // mentah: isi aslinya (null kalau dibacanya aja gagal). kunci: tempat salinannya, kosong kalau gak muat.
  var rusak = null, salinan = [], titipan = null, SEMENTARA = KUNCI + '-sementara', tempatSalinan = [1, 2, 3, 4, 5].map(function (n) { return KUNCI + '-rusak' + n; });
  async function bacaSalinan() { salinan = []; for (var i = 0; i < tempatSalinan.length; i++) try { var m = await Simpanan.ambil(tempatSalinan[i]); if (m) salinan.push({ kunci: tempatSalinan[i], mentah: m }); } catch (e) {} }
  async function salinRusak() {
    if (!rusak || !rusak.mentah) return; await bacaSalinan();
    var ada = salinan.filter(function (x) { return x.mentah === rusak.mentah; })[0]; if (ada) { rusak.kunci = ada.kunci; return; }
    var k = tempatSalinan.filter(function (k) { return !salinan.some(function (x) { return x.kunci === k; }); })[0]; if (!k) return;
    try { await Simpanan.taruh(rusak.mentah, k); rusak.kunci = k; salinan.push({ kunci: k, mentah: rusak.mentah }); } catch (e) {}
  }
  var unduhMentah = function (m) { unduh('data-lama-' + iso(new Date()) + '.json', m, 'application/json'); };
  // Dipanggil cuma habis dipilih. Isi lamanya disalin dulu, kalau gak muat diunduh, baru kunci utamanya boleh ditimpa.
  async function lepasRusak() {
    if (!rusak) return true;
    if (rusak.mentah === null) { try { rusak.mentah = await Simpanan.ambil() || null; } catch (e) {} if (rusak.mentah === null && !confirm(tr('Data lamanya masih gak kebaca, jadi gak bisa disalin. Tetep lanjut dan timpa?'))) return false; }
    if (!rusak.kunci) await salinRusak();
    if (rusak.mentah && !rusak.kunci) { unduhMentah(rusak.mentah); if (!confirm(tr('Salinannya gak muat di HP, jadi diunduh. Pastiin berkas data-lama udah ada di folder Download. Lanjut dan timpa?'))) return false; }
    rusak = null; try { await Simpanan.buang(SEMENTARA); } catch (e) {} return true;
  }
  async function mulaiKosong() {
    if (!confirm(tr('Mulai dari catatan kosong? Yang baru kamu catat tetep ada, data lamanya gak dipakai lagi.'))) return;
    if (await lepasRusak()) { await simpan(); gambar(); roti(tr('Udah, mulai dari kosong.')); }
  }
  async function simpan() {
    jadwalFolder();
    if (!Simpanan.cara) { belumDisimpan = true; return true; }
    // Data lama gagal dibaca: jangan ditimpa sebelum dipilih. Yang baru dititip dulu di kunci lain.
    try { await Simpanan.taruh(JSON.stringify(data), rusak ? SEMENTARA : ''); belumDisimpan = false; return true; }
    catch (e) { belumDisimpan = true; roti(tr('Gagal nyimpen di HP. Simpan cadangan sekarang.'), tr('Setelan'), function () { buka('data'); }); return false; }
  }
  // Saring isi cadangan supaya berkas rusak atau aneh gak ikut masuk.
  function saring(o) {
    if (!o || typeof o !== 'object' || !Array.isArray(o.trx)) return null;
    var h = baru(), teks = function (s, n) { return typeof s === 'string' ? s.slice(0, n) : ''; };
    var kotor = function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; };
    o.trx.forEach(function (t) {
      if (!t || typeof t !== 'object' || !/^\d{4}-\d\d-\d\d$/.test(t.tgl) || isNaN(dariIso(t.tgl)) || !(+t.jml > 0) || +t.jml > 1e12) return;
      h.trx.push({ id: teks(t.id, 40) || acak(), nama: teks(t.nama, 200), tgl: t.tgl, pos: teks(t.pos, 60), jml: Math.round(+t.jml), cat: teks(t.cat, 500), ubah: +t.ubah || 0, salin: !!t.salin, kirim: !!t.kirim, kw: +t.kw || 0 }); if (typeof t.utk === 'string') h.trx[h.trx.length - 1].utk = t.utk.slice(0, 220); if (typeof t.struk === 'string') h.trx[h.trx.length - 1].struk = t.struk.slice(0, 200); if (t.dompet === true) h.trx[h.trx.length - 1].dompet = true; if (t.bank === true) h.trx[h.trx.length - 1].bank = true; if (Array.isArray(t.brg)) { var br = rapiBrg(t.brg); if (br.length) { h.trx[h.trx.length - 1].brg = br; if (+t.pot > 0 && +t.pot < 1e12) h.trx[h.trx.length - 1].pot = Math.round(+t.pot); if (+t.pjk > 0 && +t.pjk < 1e12) h.trx[h.trx.length - 1].pjk = Math.round(+t.pjk); } } if (typeof t.kid === 'string' && t.kid) h.trx[h.trx.length - 1].kid = t.kid.slice(0, 40); if (typeof t.ks === 'string') { h.trx[h.trx.length - 1].ks = t.ks.slice(0, 200); h.trx[h.trx.length - 1].cs = teks(t.cs, 500); }
    });
    for (var k in o.anggaran || {}) if (!kotor(k) && +o.anggaran[k] > 0) h.anggaran[k.slice(0, 60)] = Math.round(+o.anggaran[k]);
    if (o.angSheet && typeof o.angSheet === 'object' && /^\d{4}-\d\d-\d\d$/.test(o.angSheet.a)) { h.angSheet = { a: o.angSheet.a, pos: {} }; for (k in o.angSheet.pos || {}) if (!kotor(k) && +o.angSheet.pos[k] > 0) h.angSheet.pos[k.slice(0, 60)] = Math.round(+o.angSheet.pos[k]); }
    for (k in o.target || {}) if (!kotor(k) && +o.target[k] > 0) h.target[k.slice(0, 60)] = Math.round(+o.target[k]);
    for (k in o.tujuan || {}) if (!kotor(k) && o.tujuan[k]) h.tujuan[k.slice(0, 60)] = { akhir: Math.max(0, Math.round(+o.tujuan[k].akhir) || 0), saldo: Math.max(0, Math.round(+o.tujuan[k].saldo) || 0), kapan: +o.tujuan[k].kapan || 0 };
    for (k in o.ingat || {}) if (!kotor(k) && typeof o.ingat[k] === 'string') h.ingat[k.slice(0, 200)] = o.ingat[k].slice(0, 60);
    for (k in o.abaikan || {}) if (!kotor(k)) h.abaikan[k.slice(0, 200)] = '1';
    (Array.isArray(o.tambahan) ? o.tambahan : []).forEach(function (p) { p = teks(p, 60).trim(); if (p && !kotor(p) && POS.indexOf(p) < 0 && TABUNGAN.indexOf(p) < 0 && h.tambahan.indexOf(p) < 0) h.tambahan.push(p); });
    h.dibuang = (Array.isArray(o.dibuang) ? o.dibuang : []).filter(function (i) { return typeof i === 'string' && i && i.length <= 40; }).slice(-2000);
    (Array.isArray(o.hapusan) ? o.hapusan : []).slice(-200).forEach(function (t) { if (t && typeof t === 'object' && /^\d{4}-\d\d-\d\d$/.test(t.tgl) && +t.jml > 0 && +t.jml <= 1e12) h.hapusan.push({ id: teks(t.id, 40), nama: teks(t.nama, 200), tgl: t.tgl, pos: teks(t.pos, 60), jml: Math.round(+t.jml), kw: +t.kw || 0, asal: teks(t.asal, 40), beres: +t.beres || 0, macet: teks(t.macet, 20) }); });
    var daftar = function (a) { var r = []; (Array.isArray(a) ? a : []).slice(0, 300).forEach(function (p) { p = teks(p, 60); if (p && !kotor(p) && r.indexOf(p) < 0) r.push(p); }); return r; };
    for (k in o.nama || {}) { var nm = teks(o.nama[k], 40).trim(); if (!kotor(k) && nm && !kotor(nm)) h.nama[k.slice(0, 60)] = nm; }
    for (k in o.tetap || {}) if (!kotor(k)) h.tetap[k.slice(0, 60)] = !!o.tetap[k];
    (Array.isArray(o.rutin) ? o.rutin : []).slice(0, 100).forEach(function (r) {
      if (!r || typeof r !== 'object' || !(+r.jml > 0) || +r.jml > 1e12 || !(r.tgl >= 1 && r.tgl <= 31) || !teks(r.nama, 200).trim()) return;
      h.rutin.push({ id: teks(r.id, 40) || acak(), nama: teks(r.nama, 200).trim(), pos: teks(r.pos, 60), jml: Math.round(+r.jml), tgl: Math.round(+r.tgl), sampai: /^\d{4}-(0[1-9]|1[0-2])$/.test(r.sampai) ? r.sampai : '' });
    });
    h.sembunyi = daftar(o.sembunyi); h.urut = daftar(o.urut); h.umum = o.umum === true;
    if (o.bank === '' || Urai.BANK.indexOf(o.bank) >= 0) h.bank = o.bank; if (typeof o.admin === 'number' && o.admin >= 0 && o.admin <= 1e6) h.admin = Math.round(o.admin);
    if (o.mulai >= 1 && o.mulai <= 28) h.mulai = Math.round(o.mulai);
    h.tunai = (Array.isArray(o.tunai) ? o.tunai : []).filter(function (x) { return x && typeof x === 'object' && /^\d{4}-\d\d-\d\d$/.test(x.tgl) && +x.jml > 0 && +x.jml <= 1e12 && punya(CARA_TUNAI, x.cara); }).slice(-300).map(function (x) { var r = { tgl: x.tgl, jml: Math.round(+x.jml), cara: x.cara }; if (+x.m > 0 && +x.m <= r.jml) r.m = Math.round(+x.m); return r; });
    for (k in o.biar || {}) if (!kotor(k) && +o.biar[k] > 0) h.biar[k.slice(0, 300)] = Math.min(99, Math.round(+o.biar[k]));
    h.dompet = Math.abs(+o.dompet) <= 1e12 ? Math.round(+o.dompet) : 0;
    h.getar = o.getar !== false; h.cadangan = +o.cadangan || 0; h.dicoba = !!o.dicoba; if (o.warna >= 0 && o.warna <= 360) h.warna = Math.round(o.warna); if (o.bahasa === 'en') h.bahasa = 'en'; if (o.tema === 'terang' || o.tema === 'gelap') h.tema = o.tema; h.ikutHP = o.ikutHP === true; if (/^\d{4}-\d\d-\d\d$/.test(o.beres)) h.beres = o.beres; if (o.tips === true) h.tips = true;
    return h;
  }

  // ---------- Pesan singkat ----------
  var jam = 0, rotiPos = false;
  // ---------- Getaran. Tiap jenis punya rasa sendiri: pencet pendek, berhasil dua kali, salah tiga kali ----------
  var GETAR = { pencet: 10, siap: 18, hapus: 35, jadi: [12, 70, 22], salah: [30, 50, 30, 50, 30] }, tahanGetar = 0;
  // ---------- Lipatan: tingginya ikut pegas waktu dibuka maupun ditutup, dan bisa dibalik di tengah jalan ----------
  function lipat(e, buka, habis) {
    var jalan = e.getAnimations(), dari = jalan.length ? e.getBoundingClientRect().height : buka ? 0 : e.offsetHeight, pudar = jalan.length ? +getComputedStyle(e).opacity : buka ? 0 : 1, ke = e.lipatKe = (e.lipatKe || 0) + 1;
    jalan.forEach(function (a) { a.cancel(); }); e.inert = !buka; e.classList.add('gerak'); var penuh = e.offsetHeight;
    return gerak(e, [{ height: dari + 'px', opacity: pudar }, { height: (buka ? penuh : 0) + 'px', opacity: buka ? 1 : 0 }], 'biasa', { fill: 'both' }).then(function () {
      if (ke !== e.lipatKe) return; if (!buka && habis) habis(); e.getAnimations().forEach(function (a) { a.cancel(); }); e.classList.remove('gerak');
    });
  }
  // Satu baris yang bisa dibuka: t tombolnya, isi dipanggil waktu mau digambar.
  function lipatBaris(t, buka, isi) {
    var b = t.closest('[data-lipat]'), l = Array.from(b.children).filter(function (x) { return x.classList.contains('lipat'); })[0]; t.setAttribute('aria-expanded', String(buka));
    if (!l) { if (!buka) return Promise.resolve(); l = el('div', { kelas: 'lipat' }, isi()); b.append(l); }
    return lipat(l, buka, function () { l.remove(); });
  }
  // Selama barisnya kebuka, halamannya ikut geser biar isinya gak sembunyi di balik kolom ketik atau menu.
  function ikutin(b, janji) {
    var jalan = true, pas = function () { var a = b.getBoundingClientRect(), z = ($('ketik').hidden ? document.querySelector('nav') : $('ketik')).getBoundingClientRect().top - 12, d = a.top < 16 ? a.top - 16 : a.bottom > z ? Math.min(a.bottom - z, a.top - 16) : 0; if (Math.abs(d) >= 1) scrollBy(0, d); };
    janji.then(function () { if (jalan) pas(); jalan = false; }); ['touchstart', 'wheel'].forEach(function (x) { addEventListener(x, function () { jalan = false; }, { once: true, passive: true }); });
    requestAnimationFrame(function t() { if (jalan && b.isConnected) { pas(); requestAnimationFrame(t); } });
  }
  function getar(j) {
    if (!data.getar || !navigator.vibrate) return; var k = Date.now();
    // Pencetan pendek ngalah: label nembak klik dua kali, dan habis digeser kadang masih ada klik nyusul.
    if (j === 'pencet' && k < tahanGetar) return; tahanGetar = k + (j === 'pencet' ? 60 : 400);
    try { navigator.vibrate(GETAR[j]); } catch (e) {}
  }
  document.addEventListener('click', function (e) { if (e.isTrusted && e.target.closest && e.target.closest('button, a, label, summary, select, .trx')) getar('pencet'); }, true);
  function roti(t, aksi, f, soalPos) { // soalPos: isinya peringatan anggaran, jangan ditimpa kabar kiriman
    rotiPos = !!soalPos;
    var r = $('roti'), udah = false; clearTimeout(jam); r.classList.remove('kaya'); r.replaceChildren(el('span', { teks: t }), aksi ? tb(aksi, '', function () { if (udah) return; udah = true; tutupRoti(); f(); }) : ''); rotiKe++; r.getAnimations().forEach(function (a) { a.cancel(); }); r.inert = false; r.hidden = false; gerak(r, [{ transform: 'translateY(120%) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'cepat');
    jam = setTimeout(tutupRoti, aksi ? 8000 : 4000);
  }
  // Kabar yang lebih lengkap: judul, keterangan, tanda di kiri (ya, urung, awas) atau hitung mundur sampai kabarnya ilang.
  function kabari(o) {
    roti('', o.aksi, o.f || function () {}); var r = $('roti'), kiri;
    if (o.aksi && o.mundur) {
      var n = 8, ang = el('b', { teks: n }); kiri = el('i', { kelas: 'mundur', 'aria-hidden': 'true' }); kiri.innerHTML = '<svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="18"/><circle cx="21" cy="21" r="18" pathLength="1"/></svg>'; kiri.append(ang);
      var ke = rotiKe, detak = setInterval(function () { if (ke !== rotiKe || --n < 1) return clearInterval(detak); ang.textContent = n; }, 1000);
    } else kiri = el('i', { kelas: 'tanda-r ' + o.tanda, 'aria-hidden': 'true' }, o.tanda === 'awas' ? '!' : ikon(o.tanda));
    r.classList.add('kaya'); r.firstChild.replaceChildren(el('b', { teks: o.judul }), o.ket ? el('small', { teks: o.ket }) : ''); r.prepend(kiri);
  }
  // Selama hilangnya masih jalan, tombolnya udah gak bisa dipencet, jadi Urungkan gak kejadian dua kali.
  var rotiKe = 0;
  function tutupRoti() {
    var r = $('roti'), ke = ++rotiKe; clearTimeout(jam); rotiPos = false; r.inert = true;
    gerak(r, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(40%)', opacity: 0 }], 'efek', { fill: 'forwards' }).then(function () { if (ke === rotiKe) r.hidden = true; });
  }

  // ---------- Tab ----------
  var URUT = ['catat', 'ringkas', 'data'];
  // Tiap tab punya panel sendiri yang tetep hidup. Pindah tab cuma ganti panel yang kelihatan,
  // isinya udah digambar duluan waktu halaman lagi nganggur. Ini yang bikin pindah tab gak sendat.
  var panel = {}, basi = {}, nganggur = false, LAYAR = { catat: function () { return layarCatat(); }, ringkas: function () { return layarRingkas(); }, data: function () { return layarData(); } };
  URUT.forEach(function (t) { panel[t] = el('section', { kelas: 'tab' }); $('isi').append(panel[t]); });
  function isiPanel(t) {
    // Layar bisa digambar ulang waktu kamu lagi ngetik di kolom cari, misalnya habis baca sheet. Kursornya dibalikin.
    var k = $('cari'), ketik = k && t === 'catat' && document.activeElement === k ? [k.selectionStart, k.selectionEnd] : null;
    basi[t] = false; panel[t].replaceChildren.apply(panel[t], LAYAR[t]().filter(Boolean));
    if (ketik && (k = $('cari'))) { k.focus({ preventScroll: true }); k.setSelectionRange(ketik[0], ketik[1]); }
  }
  // Angka utamanya udah kegulir ke atas: versi kecilnya nongol di pinggir atas. Isinya [label, angka, merah], kiri dan kanan.
  // Angka besarnya sendiri yang mengecil ke pinggir atas, ikut gulirannya. Salinannya di #atasan nempel persis di atas aslinya, terus menggantikannya.
  var atasan = {}, jalur = [], sampaiDi = Infinity, dariDi = 0, garisGulir = null; try { garisGulir = window.ScrollTimeline ? new ScrollTimeline({ source: document.documentElement }) : null; } catch (g) {}
  function jalankan(e, langkah) {
    var a = e.animate(langkah, garisGulir ? { timeline: garisGulir, rangeStart: dariDi + 'px', rangeEnd: sampaiDi + 'px', fill: 'both' } : { duration: 1000, fill: 'both' }); if (!garisGulir) a.pause(); jalur.push(a);
  }
  function ikutiGulir() {
    $('atasan').classList.toggle('ada', scrollY >= sampaiDi - 1); if (!garisGulir) jalur.forEach(function (a) { a.currentTime = Math.max(0, Math.min(1, (scrollY - dariDi) / (sampaiDi - dariDi))) * 1000; });
  }
  function kotakTeks(e) { var r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }
  function pantau() {
    jalur.forEach(function (a) { a.cancel(); }); jalur = []; sampaiDi = Infinity; var w = $('atasan'), g = panel[tab].querySelector('.gede'), a = atasan[tab]; w.replaceChildren(); w.classList.remove('ada'); if (!g || !a || !g.animate) return;
    w.append(el('i'), el('div', {}, a.filter(Boolean).map(function (x) { return el('p', {}, el('span', { teks: x[0] }), el('b', { kelas: 'angka' + (x[2] ? ' lebih-t' : ''), teks: x[1] })); })));
    var y = scrollY, b = w.querySelector('b'), s = w.querySelector('span'), l = g.previousElementSibling, kb = kotakTeks(b), kg = kotakTeks(g), jauh = kg.top + kg.height / 2 + y - kb.top - kb.height / 2, H = Math.max(1, Math.min(72, jauh));
    if (!(jauh > 0)) return; dariDi = jauh - H; sampaiDi = jauh; var muncul = tenang.matches ? 0.99 : 0.001;
    // Tempat aslinya waktu itu dicampur pelan-pelan sama tempat barunya, jadi berangkatnya pas dan mendaratnya lembut.
    function pindah(asli, salin, ka, ks) {
      var besar = parseFloat(getComputedStyle(asli).fontSize) / parseFloat(getComputedStyle(salin).fontSize), tengah = salin.getBoundingClientRect(), n = 12, langkah = [];
      for (var i = 0; i <= n; i++) { var t = i / n, k = besar + (1 - besar) * t, ya = ka.top + ka.height / 2 + y - dariDi - H * t, ys = ks.top + ks.height / 2; langkah.push({ transform: 'translate(' + (ka.left - ks.left) * (1 - t) + 'px,' + (ya * (1 - t) + ys * t - tengah.height / 2 * k - tengah.top) + 'px) scale(' + k + ')' }); }
      if (!tenang.matches) jalankan(salin, langkah);
      jalankan(salin, [{ opacity: 0 }, { opacity: 1, offset: muncul }, { opacity: 1 }]); jalankan(asli, [{ opacity: 1 }, { opacity: 0, offset: muncul }, { opacity: 0 }]);
    }
    var nyusul = function (e, dari) { jalankan(e, tenang.matches ? [{ opacity: 0 }, { opacity: 0, offset: 0.99 }, { opacity: 1 }] : [{ opacity: 0, transform: dari }, { opacity: 0, transform: dari, offset: 0.5 }, { opacity: 1, transform: 'none' }]); };
    var kl = l && l.matches('.label') && l.textContent === s.textContent && kotakTeks(l), ks = kl && kotakTeks(s), p2 = w.querySelectorAll('p')[1];
    pindah(g, b, kg, kb); if (kl) pindah(l, s, kl, ks); else nyusul(s, 'none'); if (p2) nyusul(p2, 'translateY(14px)'); nyusul(w.firstChild, 'none'); ikutiGulir();
  }
  addEventListener('scroll', ikutiGulir, { passive: true });
  function tampil() {
    URUT.forEach(function (t) { panel[t].classList.toggle('aktif', t === tab); });
    document.querySelectorAll('nav button').forEach(function (b) { b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
    document.querySelector('nav').dataset.di = URUT.indexOf(tab); var k = $('ketik'), dulu = k.hidden; k.hidden = tab !== 'catat'; document.documentElement.classList.toggle('tanpa-ketik', k.hidden); if (dulu && !k.hidden) gerak(k, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], 'cepat'); pantau();
  }
  function cicil() {
    if (nganggur) return; nganggur = true;
    (window.requestIdleCallback || function (f) { return setTimeout(f, 200); })(function () { nganggur = false; var t = URUT.filter(function (x) { return basi[x]; })[0]; if (t) { isiPanel(t); cicil(); } });
  }
  // ikut: layarnya udah digeser bareng jari, jadi gak perlu animasi masuk lagi.
  function buka(t, ikut) {
    if (t === tab) return scrollTo({ top: 0, behavior: tenang.matches ? 'auto' : 'smooth' });
    var arah = URUT.indexOf(t) - URUT.indexOf(tab); if (basi[t]) isiPanel(t); tab = t; tampil(); ciut(false); scrollTo(0, 0); if (ikut) return;
    gerak(panel[t], [{ opacity: 0 }, { opacity: 1 }], 'efek'); gerak(panel[t], [{ transform: 'translateX(' + (arah > 0 ? 32 : -32) + 'px)' }, { transform: 'none' }], 'biasa');
  }
  function gambar(hanya) { if (hanya) basi[hanya] = true; else URUT.forEach(function (t) { basi[t] = true; }); isiPanel(tab); tampil(); cicil(); }
  // Gambar ulang tanpa loncat: baris yang tempatnya pindah digeser halus dari tempat lamanya.
  var selipKe = 0;
  function gambarHalus() {
    var p = panel[tab], dulu = {}, kini = selipKe + 1; if (tenang.matches || lapis.length || tab !== 'catat') return gambar();
    var tiap = function (f) { p.querySelectorAll('.trx, .hari-j, .cari').forEach(function (e) { var a = e.getBoundingClientRect(); if (a.bottom > -200 && a.top < innerHeight + 200) f(e, e.dataset.id || e.firstChild.textContent || e.className, a.top); }); };
    selipKe = kini; tiap(function (e, k, y) { dulu[k] = y; }); p.classList.add('selip'); gambar();
    var pindah = []; tiap(function (e, k, y) { var d = dulu[k] === undefined ? null : Math.round(dulu[k] - y); if (d !== 0) pindah.push([e, d]); });
    Promise.all(pindah.map(function (x) { return gerak(x[0], x[1] === null ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'translateY(' + x[1] + 'px)' }, { transform: 'none' }], x[1] === null ? 'efek' : 'biasa'); })).then(function () { if (kini === selipKe) p.classList.remove('selip'); });
  }
  // Label kecil di atas, biar di screenshot ketauan ini web atau Beta. APK resmi sengaja polos.
  function labeli() {
    var beta = !!(window.HP && HP.beta && HP.beta()), e = $('asal'); if (window.HP && !beta) return;
    e.textContent = (!beta ? 'Web ' : /beta/.test(NOMOR) ? '' : 'Beta ') + NOMOR + CLOUD; e.classList.toggle('beta', beta); e.hidden = false; document.documentElement.classList.add('berlabel');
  }
  // Bagian yang ditulis langsung di page.html. Sisanya ikut ganti waktu digambar ulang.
  function bahasai() {
    labeli();
    Bahasa.kini = data.bahasa === 'en' ? 'en' : 'id'; Bahasa.sebut = function (p) { return punya(data.nama, p) ? data.nama[p] : ''; }; document.documentElement.lang = Bahasa.kini;
    var n = document.querySelector('nav'), t = { catat: 'Catat', ringkas: 'Ringkasan', data: 'Setelan' }; n.setAttribute('aria-label', tr('Menu utama')); $('atasan').replaceChildren(); isiDok();
    n.querySelectorAll('button').forEach(function (b) { b.querySelector('span').textContent = tr(t[b.dataset.tab]); });
    $('lembar').setAttribute('aria-label', tr('Isi catatan')); $('lihat').setAttribute('aria-label', tr('Lihat gambar'));
  }
  // Warna: ikut wallpaper (Android 12 ke atas, cuma di aplikasi) atau pilihan sendiri. Yang diambil cuma ronanya, jadi kontrasnya tetep terjaga.
  function ronaHP() { var w = window.HP && HP.aksen ? HP.aksen() : ''; return /^#[0-9a-f]{6}$/i.test(w) ? Math.round(okl(parseInt(w.slice(1, 3), 16), parseInt(w.slice(3, 5), 16), parseInt(w.slice(5), 16)).rona) : null; }
  function gelapkah() { return data.tema === 'gelap' || (data.tema !== 'terang' && matchMedia('(prefers-color-scheme: dark)').matches); }
  function warnai() { var h = data.ikutHP ? ronaHP() : null, akar = document.documentElement; akar.style.setProperty('--h', h === null ? data.warna : h); if (data.tema) akar.dataset.tema = data.tema; else delete akar.dataset.tema;
    try { data.tema ? localStorage.setItem('catat-tema', data.tema) : localStorage.removeItem('catat-tema'); } catch (e) {} // buat skrip kecil di kepala halaman, biar gak kedip waktu dibuka
    var m = document.querySelector('meta[name=theme-color]'); m.content = getComputedStyle(document.body).backgroundColor; if (window.HP) warnaHP(m.content); }
  // Android minta warnanya angka, sedangkan CSS bisa ngasih oklch.
  function warnaHP(w) { var k = document.createElement('canvas').getContext('2d'); k.fillStyle = w; k.fillRect(0, 0, 1, 1); var d = k.getImageData(0, 0, 1, 1).data; HP.warna('#' + [0, 1, 2].map(function (i) { return ('0' + d[i].toString(16)).slice(-2); }).join(''), gelapkah()); }
  // Dibuka di penampil bawaan aplikasi lain (WebView atau bingkai): pemilih gambar dan simpanan sering dimatiin di situ.
  // APK yang gak punya izin internet: sambungan ke sheet gak ditawarin.
  var NET = !window.HP || HP.internet();
  var DIDALAM = !window.HP && /; wv\)/.test(navigator.userAgent) || window.top !== window.self;
  function peringatan() {
    if (DIDALAM) return el('div', { kelas: 'info', teks: tr('Halaman ini kebuka di dalam aplikasi lain, jadi milih gambar dan nyimpen catatan bisa gak jalan. Buka filenya lewat Chrome: dari folder Download, tekan lama, terus pilih buka dengan Chrome.') });
    if (!Simpanan.cara) return el('div', { kelas: 'info' }, tr('Chrome gak ngasih halaman ini nyimpen data. Catatanmu ilang kalau halaman ditutup, jadi simpan cadangan tiap selesai nyatet dan buka lagi cadangannya pas mulai. '), tb(tr('Buka cadangan'), 'teks', function () { $('pulih').click(); }));
    if (rusak) return el('div', { kelas: 'info', id: 'gagal-baca', role: 'alert' }, el('span', { teks: rusak.mentah === null ? tr('Catatan lamamu gagal dibaca dari HP ini. Belum ada yang ditimpa. Coba muat ulang dulu.') : rusak.kunci ? tr('Catatan lamamu rusak, jadi gak kebaca. Isinya udah disalin dan belum ada yang ditimpa.') : tr('Catatan lamamu rusak, jadi gak kebaca. Belum ada yang ditimpa, tapi salinannya gak muat di HP. Unduh dulu.') }),
      el('div', { kelas: 'baris-tb' }, rusak.mentah === null ? tb(tr('Muat ulang'), 'teks', function () { location.reload(); }) : tb(tr('Unduh data lama'), 'teks', function () { unduhMentah(rusak.mentah); }), tb(tr('Buka cadangan'), 'teks', function () { $('pulih').click(); }), tb(tr('Mulai dari kosong'), 'teks merah', mulaiKosong)));
    if (Simpanan.penuh) return el('div', { kelas: 'info', id: 'penuh', role: 'alert' }, tr('Simpanan di HP penuh, jadi catatan baru belum bisa disimpan. Simpan cadangan dulu, terus kosongin memori HP. '), tb(tr('Simpan cadangan'), 'teks', simpanCadangan));
    if (titipan) return el('div', { kelas: 'info', id: 'titipan' }, tr('Ada {0} catatan dari waktu simpanan HP-mu penuh. ', titipan.n), tb(tr('Gabungin'), 'teks', async function () { var m = titipan.mentah; if (!await pulihkan(m)) return; titipan = null; try { await Simpanan.titipan(true); } catch (e) {} gambar(); }));
    if (versiBaru) return el('div', { kelas: 'info baru' }, el('span', { teks: tr('Versi baru udah siap.') }), tb(tr('Muat ulang'), 'teks', function () { location.reload(); }));
    // Chrome minta izin folder lagi tiap app dibuka. Itu biasa, jadi baru diingetin di depan kalau cadangannya udah ketinggalan.
    var mf = masalahFolder(); if (mf && (folder.keadaan !== 'izin' || folderTelat())) return mf; if (folder.keadaan) return;
    var umur = data.trx.filter(function (t) { return t.ubah > data.cadangan; }).length;
    if (umur >= 15 && Date.now() - data.cadangan > 7 * 864e5) return el('div', { kelas: 'info' }, tr('Ada {0} catatan yang belum masuk cadangan. ', umur), tb(tr('Simpan cadangan'), 'teks', simpanCadangan));
  }
  // ---------- Kolom bawah: ketik cepat, dan pensil buat isi manual ----------
  var tambah = $('tambah'), cepat = $('cepat');
  function isiDok() {
    tambah.setAttribute('aria-label', tr('Isi manual')); tambah.replaceChildren(ikon('pena')); $('ketik').setAttribute('aria-label', tr('Ketik cepat')); cepat.setAttribute('aria-label', tr('Daftar pengeluaran')); cepat.placeholder = tr('Misal bakso 30rb'); $('bisik').textContent = tr('Pisahin pakai koma. Teks mutasi juga bisa ditempel di sini.'); $('kirim').setAttribute('aria-label', tr('Lanjut cek')); $('kirim').replaceChildren(ikon('kirim'));
  }
  tambah.addEventListener('click', function () { if (lapis.length) return; tutupRoti(); tinjau([{ item: [kosongan()] }]); });
  // ---------- Kolom ketik dan menu di bawah: digulir ke bawah menunya nyusut jadi ikon, ke atas balik lagi ----------
  // Cuma ikut geseran jari (atau roda tetikus). Halaman yang geser sendiri, misalnya waktu baris setelan dibuka, gak ngubah apa-apa.
  var gulir = { y: 0, jauh: 0, sendiri: true, ke: -1e4 };
  function ciut(v) { if (v !== document.documentElement.classList.contains('ciut')) gulir.ke = performance.now(); gulir.jauh = 0; document.documentElement.classList.toggle('ciut', v); }
  addEventListener('scroll', function () {
    var y = Math.max(0, scrollY), d = y - gulir.y; gulir.y = y; if (lapis.length || gulir.sendiri) return; if (y < 40) return ciut(false);
    gulir.jauh = d * gulir.jauh < 0 ? d : gulir.jauh + d; if (gulir.jauh > 24) ciut(true); else if (gulir.jauh < -24) ciut(false);
  }, { passive: true });
  [['pointerdown', true], ['touchmove', false], ['wheel', false]].forEach(function (x) { addEventListener(x[0], function () { gulir.sendiri = x[1]; if (x[1]) gulir.jauh = 0; }, { capture: true, passive: true }); });
  // Tab dipilih dari letak jarinya di menu yang udah kebuka penuh, bukan dari tombol yang masih gerak. Diambil waktu jari diangkat,
  // soalnya selama halaman masih meluncur Chrome bisa nelen kliknya.
  (function () {
    var n = document.querySelector('nav'), pil = n.querySelector('.pil'), badan = n.querySelector('.badan'), tombol = Array.from(n.querySelectorAll('button')), awal = null, sudah = -1e4;
    // Letak jari dalam satuan tab: 0 pas di tengah tab pertama, 2 di tengah tab terakhir.
    function letak(x) { return (x - n.getBoundingClientRect().left - 6) / ((Math.min(440, document.documentElement.clientWidth - 32) - 12) / 3) - 0.5; }
    function dekat(q) { return Math.max(0, Math.min(2, Math.round(q))); }
    function pilih(x) {
      var ciutan = document.documentElement.classList.contains('ciut'), t = URUT[dekat(letak(x))];
      if (ciutan && (performance.now() - gulir.ke > 180 || t === tab)) return ciut(false); buka(t);
    }
    // Digeser: pilnya ngejar jari pakai pegas, melar dikit ikut lajunya, dan mentok lembut di ujung.
    var tarik = null;
    function kena(i) { tombol.forEach(function (b, k) { b.classList.toggle('kena', k === i); }); }
    // Layarnya jejeran dan ikut kegeser. Yang bukan tab sekarang ditaruh di posisi gulirnya sendiri, biar gak loncat waktu tabnya ganti.
    function bareng(s) {
      if (tenang.matches) return; var lebar = $('isi').clientWidth, y = scrollY;
      URUT.forEach(function (t, k) {
        var p = panel[t], d = k - s.x; if (!p.classList.contains('ikut')) { if (t !== tab && Math.abs(d) >= 1) return; if (basi[t]) isiPanel(t); p.getAnimations().forEach(function (a) { a.cancel(); }); p.classList.add('ikut'); }
        p.style.transform = 'translate(' + d * lebar + 'px,' + (t === tab ? 0 : y + (s.y[k] || 0)) + 'px)';
      });
      $('atasan').style.opacity = Math.max(0, 1 - Math.abs(s.x - URUT.indexOf(tab)) * 3);
    }
    function rapiin() { URUT.forEach(function (t) { panel[t].classList.remove('ikut'); panel[t].style.transform = ''; }); $('atasan').style.opacity = ''; pantau(); }
    function langkah(w) {
      var s = tarik; if (!s) return; var sisa = Math.min(0.05, Math.max(0.001, (w - s.w) / 1000 || 0.016)); s.w = w;
      if (tenang.matches) { s.x = s.ke; s.v = 0; } else for (; sisa > 0; sisa -= 0.004) { var d = Math.min(0.004, sisa); s.v += ((s.ke - s.x) * 620 - s.v * 36) * d; s.x += s.v * d; }
      if (s.lepas && Math.abs(s.ke - s.x) < 0.003 && Math.abs(s.v) < 0.05) { tarik = null; badan.classList.remove('tarik'); kena(-1); pil.style.transform = ''; rapiin(); return; }
      var m = tenang.matches ? 0 : Math.min(0.16, Math.abs(s.v) * 0.014); pil.style.transform = 'translateX(' + s.x * 100 + '%) scale(' + (1 + m) + ',' + (1 - m * 0.6) + ')'; bareng(s); requestAnimationFrame(langkah);
    }
    function lepas(i) { if (!tarik) return; tarik.lepas = true; tarik.ke = i; badan.classList.remove('pegang'); kena(i); awal = null; sudah = performance.now(); if (URUT[i] !== tab) { tarik.y[URUT.indexOf(tab)] = -scrollY; buka(URUT[i], !tenang.matches); if (!tenang.matches) bareng(tarik); } }
    n.addEventListener('pointerdown', function (e) { awal = e.isPrimary && !e.button ? [e.clientX, e.clientY] : null; });
    n.addEventListener('pointermove', function (e) {
      if (!awal || !e.isPrimary) return; var q = letak(e.clientX), i = dekat(q);
      if (!tarik || tarik.lepas) {
        if (Math.abs(e.clientX - awal[0]) < 10) return; var jalan = !!tarik; try { n.setPointerCapture(e.pointerId); } catch (g) {}
        ciut(false); tarik = jalan ? tarik : { x: URUT.indexOf(tab), v: 0, w: performance.now(), y: {} }; tarik.lepas = false; tarik.i = URUT.indexOf(tab); badan.classList.add('tarik', 'pegang'); kena(tarik.i); if (!jalan) requestAnimationFrame(langkah);
      }
      tarik.ke = q < 0 ? q * 0.04 : q > 2 ? 2 + (q - 2) * 0.04 : q; if (i !== tarik.i) { tarik.i = i; kena(i); getar('pencet'); }
    });
    n.addEventListener('pointercancel', function () { awal = null; lepas(URUT.indexOf(tab)); });
    n.addEventListener('pointerup', function (e) {
      if (tarik && !tarik.lepas) return lepas(dekat(letak(e.clientX)));
      if (!awal || Math.hypot(e.clientX - awal[0], e.clientY - awal[1]) > 12) return; awal = null; sudah = performance.now(); getar('pencet'); pilih(e.clientX);
    });
    n.addEventListener('click', function (e) { if (performance.now() - sudah < 600) return; var b = e.target.closest('button'); if (e.detail) pilih(e.clientX); else if (b) document.documentElement.classList.contains('ciut') ? ciut(false) : buka(b.dataset.tab); });
  })();
  function segarCepat() { cepat.style.height = ''; cepat.style.height = Math.min(132, cepat.scrollHeight) + 'px'; $('ketik').classList.toggle('isi', !!cepat.value.trim()); cepat.classList.remove('galat'); }
  function kirimCepat() {
    var s = cepat.value.trim(); if (!s) return cepat.focus();
    var bank = /\b(DB|CR|IDR|TRSF|QRC?\d*|mutasi|berhasil|merchant)\b|Rp\s?\d/i.test(s), h = bank ? Urai.urai(s).item : []; if (!h.length) h = Urai.cepat(s);
    if (!h.length) { cepat.classList.add('galat'); getar('salah'); gerak($('ketik'), [{ transform: 'translateX(-10px)' }, { transform: 'none' }], 'cepat'); return roti(tr('Belum ada angka yang kebaca. Contoh: bakso 30rb')); }
    // Yang diketik baru dikosongin habis kesimpan, jadi kalau lembarnya ditutup teksnya masih ada.
    tutupRoti(); cepat.blur(); tinjau([{ item: h, ketik: !bank }], function () { if (cepat.value.trim() === s) { cepat.value = ''; segarCepat(); } });
  }
  (function () {
    var geser = false; cepat.addEventListener('input', segarCepat); $('kirim').addEventListener('click', kirimCepat);
    $('kirim').addEventListener('mousedown', function (e) { e.preventDefault(); }); // keyboard-nya jangan nutup duluan
    cepat.addEventListener('keydown', function (e) { geser = e.shiftKey; });
    cepat.addEventListener('beforeinput', function (e) { if (e.inputType === 'insertLineBreak' && !geser) { e.preventDefault(); kirimCepat(); } });
    document.querySelector('nav').addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) ciut(false); });
  })();
  function layarCatat() {
    var kini = iso(new Date()), hari = data.trx.filter(function (t) { return t.tgl === kini; }), per = periode(0), bln = data.trx.filter(per.ada), hA = hitungAnggaran();
    atasan.catat = [[tr('Hari ini'), rp(jumlah(belanja(hari)))], hA && hA.hAng ? [hA.masih < 0 ? tr('Lewat jatah harian') : tr('Sisa jatah harian'), rp(Math.abs(hA.masih)), hA.masih < 0] : [tr('Periode ini'), rp(jumlah(belanja(bln)))]];
    var isi = [peringatan(),
      el('header', { kelas: 'atas' }, el('p', { kelas: 'label', teks: tr('Hari ini') }), el('p', { kelas: 'gede angka', id: 'gede', teks: rp(jumlah(belanja(hari))) }), el('p', { kelas: 'kecil', teks: tr('Periode ini {0}', dua(bln)) }), hA && hA.hAng ? el('p', { kelas: 'kecil' + (hA.masih < 0 ? ' lebih-t' : ''), id: 'jatah', teks: hA.masih >= 0 ? tr('Jatah harian masih {0} dari {1}', rp(hA.masih), rp(hA.jatah)) : tr('Jatah harian kelewat {0} dari {1}', rp(-hA.masih), rp(hA.jatah)) }) : ''),
      el('div', { kelas: 'mulai' }, el('label', { kelas: 'tb utama besar pilih-g' }, ikon('gambar'), el('span', { teks: tr('Pilih gambar') }), berkas),
        tb('', 'wadah besar', function () { if (data.tips) return kamera.click(); bukaScan(); }, { id: 'scan', 'aria-label': tr('Foto struk') }, 'kamera')),
      el('div', { kelas: 'info petunjuk', id: 'petunjuk', hidden: true }), kartuSelesai()];
    if (S.url) {
      var bk = belumKirim().length + antrean();
      isi.push(el('div', { kelas: 'sambung sheet' }, tb(bk ? tr('Kirim {0} ke sheet', bk) : tr('Udah kekirim semua'), bk ? 'wadah' : 'nada', bukaKirim, { disabled: !bk }), tb(tr('Lihat sheet'), 'nada', bukaSheet)));
      if (S.pesan) isi.push(el('div', { kelas: 'info baru' }, el('span', { teks: tr.apply(null, S.pesan) }), tb(tr('Cek'), 'teks', bukaKirim)));
    }
    var st = saldoTunai(); if (st) isi.push(el('div', { kelas: 'daftar', id: 'dompet' }, el('button', { type: 'button', kelas: 'setel', on: { click: bukaDompet } }, ikon('tunai'), el('span', {}, el('b', { teks: tr('Uang tunai') }), el('i', { teks: tr('Belum dibelanjain') })), el('span', { kelas: 'angka' + (st < 0 ? ' lebih-t' : ''), teks: rp(st) }), ikon('kanan'))));
    isi.push(kartuRutin());
    var tanpaPos = data.trx.filter(function (t) { return !t.pos; });
    if (tanpaPos.length > 1 && tanpaPos.some(function (t) { return tebakan(t).pos; })) isi.push(el('div', { kelas: 'info baru' }, el('span', { teks: tr('{0} catatan belum ada pos.', tanpaPos.length) }), tb(tr('Isi otomatis'), 'teks', function () {
      var kena = []; tanpaPos.forEach(function (t) { var g = tebakan(t); if (g.pos) { t.pos = g.pos; kena.push(t); } }); simpan(); gambar();
      roti(tr('{0} keisi, {1} belum ketebak.', kena.length, tanpaPos.length - kena.length), tr('Urungkan'), function () { kena.forEach(function (t) { t.pos = ''; }); simpan(); gambar(); });
    })));
    if (!data.trx.length) { bersihin(); return isi.concat(kartuKenalan()); }
    var riwayat = el('div', { id: 'riwayat' }, isiRiwayat()); return isi.concat(blokCari(riwayat), riwayat);
  }
  // ---------- Panduan: kartu waktu masih kosong, laci scan struk, dan cara pakai ----------
  function adegan(n) { var s = Panduan.gambar(n); s.classList.add('jalan'); return s; }
  function kartuKenalan() {
    return el('section', { kelas: 'kenalan', id: 'kenalan' }, adegan('layar'), el('h2', { teks: tr('Nyatat gak perlu ngetik') }), el('p', { teks: tr('Tanggal, nama, dan jumlahnya dibaca langsung di HP ini.') }), tb(tr('Lihat caranya'), 'nada', function () { bukaPanduan(); }));
  }
  // Tipsnya sekali aja, waktu pertama kali. Habis itu tombol kameranya langsung motret.
  function bukaScan() {
    lembar(tr('Foto struk'), [adegan('struk'), el('ul', { kelas: 'tips' }, el('li', { teks: tr('Seluruh struknya kelihatan, dari nama toko sampai total.') }), el('li', { teks: tr('Cari tempat terang, tahan HP-nya sampai fokus.') }), el('li', { teks: tr('Miring sedikit gak apa-apa, nanti dilurusin.') }))],
      tb(tr('Foto sekarang'), 'utama besar', function () { data.tips = true; simpan(); kamera.click(); }, null, 'kamera'), null, gambarJudul('kamera'));
  }
  function bukaPanduan() {
    var isi = [
      ['layar', tr('Dari screenshot'), tr('Screenshot riwayat transaksi di aplikasi bank atau bukti QRIS, terus pencet Pilih gambar. Beberapa gambar sekaligus juga bisa.')],
      ['struk', tr('Dari struk belanja'), tr('Pencet tombol kamera, terus foto struknya. Yang udah ada di galeri bisa lewat Pilih gambar juga, nanti dikenali sendiri.')],
      ['ketik', tr('Ketik cepat'), tr('Buat jajan tunai, ketik nama dan harganya di kolom bawah. Pisahin pakai koma kalau lebih dari satu.')],
      ['cek', tr('Cek, baru simpan'), tr('Gak ada yang langsung kesimpan. Yang perlu dilihat lagi dikasih tanda. Gambarnya sendiri gak disimpan di aplikasi ini.')]];
    var hal = isi.map(function (x, i) { return el('section', { 'aria-label': tr('{0} dari {1}', i + 1, isi.length) }, Panduan.gambar(x[0]), el('h2', { teks: x[1] }), el('p', { teks: x[2] })); }), kini = -1;
    var rel = el('div', { kelas: 'panduan', id: 'halaman-panduan', tabindex: '0', role: 'group', 'aria-label': tr('Cara pakai') }, hal), titik = el('div', { kelas: 'titik', 'aria-hidden': 'true' }, hal.map(function () { return el('i'); }));
    var lanjut = tb('', 'utama besar', function () { if (kini >= hal.length - 1) return tutup(); rel.scrollTo({ left: rel.clientWidth * (kini + 1), behavior: tenang.matches ? 'auto' : 'smooth' }); });
    function ke() {
      var n = Math.max(0, Math.min(hal.length - 1, Math.round(rel.scrollLeft / (rel.clientWidth || 1)))); if (n === kini) return; kini = n;
      hal.forEach(function (h, i) { h.firstChild.classList.toggle('jalan', i === n); titik.children[i].className = i === n ? 'kini' : ''; }); lanjut.firstElementChild.textContent = n === hal.length - 1 ? tr('Mulai nyatat') : tr('Lanjut');
    }
    lanjut.append(el('span')); rel.addEventListener('scroll', ke, { passive: true });
    lembar(tr('Cara pakai'), [rel, titik], lanjut, null, gambarJudul('tanya')); ke();
  }
  // ---------- Cari dan saring: cuma ngatur daftar yang kelihatan, gak disimpan dan gak ngubah angka di atas ----------
  var saringan = { kata: '', pos: '', dari: '', sampai: '', buka: false };
  function bersihin() { saringan = { kata: '', pos: '', dari: '', sampai: '', buka: false }; layarCatat.batas = 0; }
  var polos = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var disaring = function () { return !!(saringan.pos || saringan.dari || saringan.sampai); }, dicari = function () { return disaring() || !!saringan.kata.trim(); };
  // Tiap kata harus ada di keterangan, catatan, atau nama pos yang tampil. Tanggal yang kebalik dituker sendiri.
  function cocok() {
    var q = polos(saringan.kata).split(/\s+/).filter(Boolean), a = saringan.dari, z = saringan.sampai; if (a && z && a > z) { a = saringan.sampai; z = saringan.dari; }
    return data.trx.filter(function (t) {
      if ((saringan.pos && (t.pos || TANPA) !== saringan.pos) || (a && t.tgl < a) || (z && t.tgl > z)) return false;
      if (!q.length) return true; var s = polos([t.nama, t.cat || '', namaPos(t.pos || TANPA)].join('\n')); return q.every(function (k) { return s.indexOf(k) >= 0; });
    });
  }
  function isiRiwayat() {
    var ada = dicari(), hasil = ada ? cocok() : data.trx.slice(), isi = [];
    if (ada) isi.push(el('div', { kelas: 'hasil' }, el('span', { role: 'status', teks: hasil.length ? tr('{0} catatan ketemu, {1}', hasil.length, dua(hasil)) : tr('Gak ada catatan yang cocok.') }), tb(tr('Bersihin'), 'teks', function () { bersihin(); gambar('catat'); })));
    var urut = hasil.sort(function (a, b) { return a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : b.ubah - a.ubah; }), grup = {}, tampil = 0;
    urut.forEach(function (t) { (grup[t.tgl] = grup[t.tgl] || []).push(t); });
    var kunci = Object.keys(grup).sort().reverse(), batas = layarCatat.batas || 40;
    kunci.some(function (k) { isi.push(kelompok(k, grup[k])); tampil += grup[k].length; return tampil >= batas; });
    if (tampil < urut.length) isi.push(el('div', { kelas: 'baris-tb' }, tb(tr('Tampilin yang lebih lama'), 'nada', function () { layarCatat.batas = batas + 100; gambar('catat'); })));
    return isi;
  }
  function blokCari(riwayat) {
    // Yang digambar ulang cuma daftarnya, biar kolom yang lagi diisi gak keganti.
    var ganti = function (k, v) { saringan[k] = v; layarCatat.batas = 0; riwayat.replaceChildren.apply(riwayat, isiRiwayat()); tanda(); };
    // Kolomnya digulir ke atas pas mulai ngetik, biar hasilnya gak ketutup keyboard. Berhentinya di bawah ringkasan kecil.
    var naik = function () { var y = k.getBoundingClientRect().top; if (saringan.kata.trim() && (y > 150 || y < 68)) scrollBy({ top: y - 76, behavior: tenang.matches ? 'auto' : 'smooth' }); };
    var k = el('input', { type: 'search', id: 'cari', kelas: 'kotak', value: saringan.kata, placeholder: tr('Cari catatan'), 'aria-label': tr('Cari catatan'), autocomplete: 'off', spellcheck: 'false', enterKeyHint: 'search', maxLength: 100, on: { input: function () { ganti('kata', k.value); naik(); }, keydown: function (e) { if (e.key === 'Enter' && !e.isComposing) k.blur(); } } });
    var alat = el('div', { kelas: 'isian', id: 'saringan' }), laci = el('div', { kelas: 'lipat' }, alat), tombol = tb('', 'bulat', function () { saringan.buka = !saringan.buka; tanda(); if (saringan.buka) isiAlat(); lipat(laci, saringan.buka, isiAlat); }, { 'aria-label': tr('Saring'), 'aria-controls': 'saringan' }, 'saring');
    function tanda() { tombol.setAttribute('aria-expanded', String(saringan.buka)); tombol.classList.toggle('utama', disaring()); tombol.classList.toggle('nada', !disaring()); riwayat.classList.toggle('nyari', dicari()); }
    function isiAlat() {
      alat.hidden = !saringan.buka; alat.replaceChildren(); if (!saringan.buka) return;
      // Pos yang ditawarin cuma yang ada catatannya, termasuk yang udah disembunyiin.
      var ada = {}; data.trx.forEach(function (t) { ada[t.pos || TANPA] = 1; }); if (saringan.pos) ada[saringan.pos] = 1;
      var pilihan = [TANPA].concat(semuaPos()).filter(function (p) { return punya(ada, p); }); Object.keys(ada).forEach(function (p) { if (pilihan.indexOf(p) < 0) pilihan.push(p); });
      var pos = el('select', { on: { change: function () { ganti('pos', pos.value); } } }, el('option', { value: '', teks: tr('Semua pos') }), pilihan.map(function (p) { return el('option', { value: p, teks: namaPos(p) }); })); pos.value = saringan.pos;
      var tgl = function (n) { return el('input', { type: 'date', value: saringan[n], on: { change: function () { ganti(n, this.value); } } }); };
      alat.append(el('label', { kelas: 'penuh' }, tr('Pos'), pos), el('label', {}, tr('Dari tanggal'), tgl('dari')), el('label', {}, tr('Sampai tanggal'), tgl('sampai')));
    }
    isiAlat(); tanda(); return [el('div', { kelas: 'cari', role: 'search' }, k, tombol), laci];
  }
  // Lambang pos: gambar dan rona warnanya ikut nama asli, jadi tetep sama walau posnya diganti nama.
  var LAMBANG = { 'Sewa': ['rumah', 40], 'Uang istri': ['hati', 5], 'Orang tua': ['orang', 310], 'Cicilan utang': ['kartu', 265], 'BPJS': ['perisai', 160], 'Internet': ['sinyal', 250], 'Listrik': ['petir', 95], 'Air': ['warna', 225], 'YouTube Premium': ['putar', 25], 'Dapur & makan': ['makan', 60], 'Kebutuhan bayi': ['botol', 345], 'Transportasi': ['mobil', 240], 'Kebutuhan rumah': ['keranjang', 140], 'Laundry': ['baju', 200], 'Jasa bersih-bersih': ['kilap', 180], 'Hiburan & pribadi': ['senyum', 295], 'Dana darurat': ['payung', 150], 'Tabungan anak': ['koin', 85], 'Dana tahunan': ['rutin', 280] };
  function lambang(p) {
    var a = p && punya(LAMBANG, p) ? LAMBANG[p] : [!p ? 'tanya' : nabung(p) ? 'koin' : 'pos', Array.from(p || '').reduce(function (n, c) { return (n * 31 + c.codePointAt(0)) % 360; }, 7)];
    var e = el('span', { kelas: 'lambang' + (p ? '' : ' polos'), 'aria-hidden': 'true' }, ikon(a[0])); e.style.setProperty('--rona', a[1]); return e;
  }
  // Gambar di sebelah judul laci: ikon posnya, ikut ganti waktu posnya diganti atau ketebak.
  function gambarPosnya(pos, nama) { var e = el('span', { kelas: 'lambang-k' }), segar = function () { e.replaceChildren(lambang(pos.value)); }; pos.addEventListener('change', segar); if (nama) nama.addEventListener('input', segar); segar(); return e; }
  // ---------- Uang tunai ----------
  // Isinya: yang masuk dari tarikan (m), dikurangi catatan yang dibayar dari sini, ditambah koreksi yang diisi sendiri (data.dompet).
  function saldoTunai() { return data.dompet + data.tunai.reduce(function (s, x) { return s + (x.m || 0); }, 0) - data.trx.reduce(function (s, t) { return s + (t.dompet ? t.jml : 0); }, 0); }
  function catatTunai(jml, nama) { var x = kosongan(); x.nama = nama || ''; x.jumlah = jml || 0; x.dompet = true; tinjau([{ item: [x] }]); }
  function bukaDompet() {
    var s = saldoTunai(), i = kolomAngka({ kelas: 'kotak jml', value: s > 0 ? rb(s) : '', 'aria-label': tr('Uang tunai sekarang (Rp)') });
    lembar(tr('Uang tunai'), [el('p', { kelas: 'gede angka' + (s < 0 ? ' lebih-t' : ''), teks: rp(s) }), el('p', { kelas: 'kecil', teks: s < 0 ? tr('Belanja tunainya lebih banyak dari uang yang masuk. Isi jumlah yang bener di bawah.') : tr('Uang tarikan yang belum dibelanjain. Belum kehitung pengeluaran.') }),
      el('div', { kelas: 'baris-tb dompet-tb' }, tb(tr('Catat belanja tunai'), 'nada', function () { catatTunai(); }, null, 'tambah'), s > 0 ? tb(tr('Anggap habis'), 'nada', function () { catatTunai(s, tr('Belanja tunai')); }) : ''),
      el('label', { kelas: 'label' }, tr('Uang tunai sekarang (Rp)'), i), el('p', { kelas: 'kecil', teks: tr('Hitung isi dompetmu, terus samain di sini. Selisihnya gak dicatat jadi pengeluaran.') })],
    tb(tr('Simpan'), 'utama besar', function () { data.dompet += nilai(i) - saldoTunai(); simpan(); tutup(true); gambar(); getar('jadi'); roti(tr('Uang tunai jadi {0}.', rp(saldoTunai()))); }), null, gambarJudul('tunai'));
  }
  // Namanya persis nama posnya (Laundry di pos Laundry): cukup ditulis sekali.
  function samaPos(t) { return !!t.pos && !nabung(t.pos) && (t.nama || '').trim().toLowerCase() === namaPos(t.pos).toLowerCase(); }
  function gambarJudul(n) { return el('span', { kelas: 'lambang netral', 'aria-hidden': 'true' }, ikon(n)); }
  function kelompok(k, arr) {
    return el('section', { kelas: 'hari' }, el('div', { kelas: 'hari-j' }, el('span', { teks: namaHari(k) }), el('span', { kelas: 'angka', teks: dua(arr) })),
      el('div', { kelas: 'daftar' }, arr.map(function (t) { return el('button', { type: 'button', kelas: 'trx', 'data-id': t.id, on: { click: function () { sunting(t); } } }, lambang(t.pos), el('span', {}, el('b', { teks: t.nama || tr('Tanpa keterangan') }), el('i', { kelas: !t.pos ? 'belum' : nabung(t.pos) ? 'nabung' : '', teks: !t.pos ? namaPos(TANPA) : nabung(t.pos) ? tr('Nabung ke {0}', namaPos(t.pos)) : [samaPos(t) ? '' : namaPos(t.pos), t.dompet ? tr('tunai') : ''].filter(Boolean).join(', ') })), el('span', { kelas: 'angka', teks: rp(t.jml) })); })));
  }

  // ---------- Pengeluaran rutin: diusulin tiap bulan, baru kecatat kalau kamu pencet ----------
  // sampai: bulan terakhir (YYYY-MM) yang udah dicatat atau dilewati. Tanggal 29 sampai 31 mundur ke hari terakhir kalau bulannya lebih pendek.
  function jatuhTempo(r, bln) { var a = bln.split('-'); return bln + '-' + p2(Math.min(r.tgl, new Date(+a[0], +a[1], 0).getDate())); }
  function bulanKe(n) { var d = new Date(); return iso(new Date(d.getFullYear(), d.getMonth() + n, 1)).slice(0, 7); }
  // Catatan di sekitar tanggalnya: 10 hari sebelum sampai 17 hari sesudah, jadi gak pernah kena tagihan bulan sebelah.
  function sekitar(tempo) { return data.trx.filter(function (t) { var n = bedaHari(tempo, t.tgl); return n >= -10 && n <= 17; }); }
  var namaSama = function (a, b) { return !!kunciNama(a) && !!kunciNama(b) && mirip(a, b); };
  // Tanggal tagihan paling lama yang masih nunggu, paling jauh dua bulan ke belakang. Kosong kalau gak ada.
  function nunggu(r) {
    var kini = iso(new Date());
    for (var i = -2; i <= 0; i++) { var b = bulanKe(i), d = jatuhTempo(r, b); if (b > r.sampai && d <= kini && !sekitar(d).some(function (t) { return t.jml === r.jml && namaSama(t.nama, r.nama); })) return d; }
    return '';
  }
  // Habis satu tagihan beres, yang di bawahnya naik ke posisi yang sama. Pencetan kedua yang kecepetan jangan sampai kena yang itu.
  var pencetRutin = -1e4, sekali = function (f) { return function (e) { if (e.timeStamp - pencetRutin < 600) return; pencetRutin = e.timeStamp; f(); }; };
  function kartuRutin() {
    var a = data.rutin.map(function (r) { return { r: r, d: nunggu(r) }; }).filter(function (x) { return x.d; }).sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : 0; }); if (!a.length) return '';
    return el('div', { kelas: 'blok', id: 'rutin' }, el('h2', { teks: tr('Waktunya dicatat') }), a.slice(0, 3).map(function (x) {
      var r = x.r, m = sekitar(x.d).filter(function (t) { return namaSama(t.nama, r.nama) || (t.jml === r.jml && t.pos && t.pos === r.pos); })[0];
      return el('div', { kelas: 'beda', 'data-rutin': r.id }, el('div', { kelas: 'pos-b' }, el('b', { teks: r.nama }), el('span', { kelas: 'angka', teks: rp(r.jml) })), el('p', { kelas: 'kecil', teks: namaHari(x.d) + ', ' + namaPos(r.pos || TANPA) }),
        m ? el('p', { kelas: 'tanda', teks: tr('Mirip catatan "{0}", {1}, {2}. Kalau itu tagihan yang sama, pencet Lewati.', m.nama || tr('Tanpa keterangan'), rp(m.jml), tglPendek(dariIso(m.tgl))) }) : '',
        el('div', { kelas: 'baris-tb' }, tb(tr('Catat'), 'utama', sekali(function () { catatRutin(r.id, x.d, { nama: r.nama, tgl: x.d, pos: r.pos, jml: r.jml, cat: '' }); })), tb(tr('Ubah'), 'nada', function () { ubahRutin(r, x.d); }), tb(tr('Lewati'), 'nada', sekali(function () { lewatiRutin(r.id, x.d); }))));
    }), a.length > 3 ? el('p', { kelas: 'kecil', teks: tr('{0} lagi sesudah ini.', a.length - 3) }) : '');
  }
  var cariRutin = function (id) { return data.rutin.filter(function (r) { return r.id === id; })[0]; };
  // Tandain bulan itu beres. Balikannya buat ngurungin.
  function beresin(id, d) { var r = cariRutin(id), dulu = r ? r.sampai : ''; if (r) r.sampai = d.slice(0, 7); return function () { var q = cariRutin(id); if (q) q.sampai = dulu; }; }
  function lewatiRutin(id, d) { var balik = beresin(id, d), r = cariRutin(id); simpan(); gambarHalus(); roti(tr('{0} dilewati.', r ? r.nama : ''), tr('Urungkan'), function () { balik(); simpan(); gambarHalus(); }); }
  function catatRutin(id, d, isi) {
    var lama = peta(hitungAnggaran()), t = Object.assign({ id: acak(), ubah: Date.now(), salin: false }, isi), balik = beresin(id, d); data.trx.push(t); bersihin(); simpan();
    if (lapis.length) tutup(true); else gambarHalus();
    rayakan([t.id]); if (S.otomatis) kirimOtomatis();
    var kabar = kabarPos(lama); if (S.otomatis) return roti(tr('{0} catatan disimpan.', 1) + kabar, '', null, !!kabar);
    roti(tr('{0} catatan disimpan.', 1) + kabar, tr('Urungkan'), function () { data.trx = data.trx.filter(function (x) { return x.id !== t.id; }); balik(); simpan(); gambar(); });
  }
  function ubahRutin(r, d) {
    var f = isian({ nama: r.nama, tgl: d, pos: r.pos, jml: r.jml, cat: '', kunciPos: true }), asal = JSON.stringify(f.ambil()), gbr = gambarPosnya(f.pos);
    lembar(tr('Catat tagihan'), [el('p', { kelas: 'kecil petunjuk', teks: tr('Cuma buat bulan ini. Tagihan rutinnya gak berubah.') }), el('div', { kelas: 'kartu' }, f.kotak)], tb(tr('Simpan'), 'utama besar', function () { if (f.sah()) catatRutin(r.id, d, f.ambil()); }),
      function () { return JSON.stringify(f.ambil()) === asal || confirm(tr('Perubahannya belum disimpan. Tutup aja?')); }, gbr);
  }
  function aturRutin() {
    var kini = iso(new Date()), a = data.rutin.slice().sort(function (x, y) { return x.tgl - y.tgl; });
    var kapan = function (r) { if (nunggu(r)) return tr('Nunggu dicatat'); for (var i = 0; i < 3; i++) { var d = jatuhTempo(r, bulanKe(i)); if (d > kini && d.slice(0, 7) > r.sampai) return tr('Berikutnya {0}', tglPendek(dariIso(d))); } return ''; };
    lembar(tr('Pengeluaran rutin'), [el('p', { kelas: 'kecil petunjuk', teks: tr('Muncul di tab Catat waktu tanggalnya sampai. Gak ada yang kecatat sebelum kamu pencet.') }),
      a.length ? el('div', { kelas: 'daftar' }, a.map(function (r) { return el('button', { type: 'button', kelas: 'trx', on: { click: function () { isiRutin(r); } } }, lambang(r.pos), el('span', {}, el('b', { teks: r.nama }), el('i', { teks: [samaPos(r) ? '' : namaPos(r.pos || TANPA), kapan(r)].filter(Boolean).join(', ') })), el('span', { kelas: 'angka', teks: rp(r.jml) })); })) : el('p', { kelas: 'kosong', teks: tr('Belum ada. Misalnya sewa, internet, atau langganan.') })],
      tb(tr('Tambah tagihan'), 'utama besar', function () { isiRutin(null); }, null, 'tambah'), null, gambarJudul('rutin'));
  }
  // r kosong: tagihan baru. dari: catatan yang mau diulang tiap bulan.
  function isiRutin(r, dari) {
    var v = r || (dari ? { nama: dari.nama, jml: dari.jml, pos: dari.pos, tgl: +dari.tgl.slice(8) } : { nama: '', jml: 0, pos: '', tgl: new Date().getDate() });
    var nama = el('input', { type: 'text', value: v.nama, autocomplete: 'off', spellcheck: 'false', autocapitalize: 'sentences', maxLength: 200 }), jml = kolomAngka({ kelas: 'jml', value: v.jml ? rb(v.jml) : '' }), tgl = el('select'), pos = pilihPos(v.pos), sentuh = !!v.pos;
    for (var i = 1; i <= 31; i++) tgl.append(el('option', { value: i, teks: tr('Tanggal {0}', i) })); tgl.value = v.tgl;
    pos.addEventListener('change', function () { sentuh = true; }); nama.addEventListener('input', function () { if (!sentuh) pos.value = tebakPos(nama.value); });
    var ambil = function () { return { nama: nama.value.trim(), jml: nilai(jml), tgl: +tgl.value, pos: pos.value }; }, asal = JSON.stringify(ambil()), balik = function () { if (dari) tutup(true); else aturRutin(); }, gbr = gambarPosnya(pos, nama);
    lembar(r ? tr('Ubah tagihan') : tr('Tagihan baru'), [el('div', { kelas: 'kartu' }, el('div', { kelas: 'isian' }, el('label', { kelas: 'penuh' }, tr('Keterangan'), nama), el('label', {}, tr('Jumlah (Rp)'), jml), el('label', {}, tr('Tiap bulan'), tgl), el('label', { kelas: 'penuh' }, tr('Pos'), pos)), el('p', { kelas: 'kecil jelas', teks: tr('Kalau bulannya lebih pendek, dipakai hari terakhirnya.') })),
      r ? tb(tr('Hapus tagihan ini'), 'teks merah', function () { data.rutin = data.rutin.filter(function (x) { return x.id !== r.id; }); simpan(); aturRutin(); roti(tr('Tagihan dihapus. Catatan yang udah ada tetep.'), tr('Urungkan'), function () { data.rutin.push(r); simpan(); if (lapis.length) aturRutin(); else gambar(); }); }) : ''],
      tb(tr('Simpan'), 'utama besar', function () {
        var b = ambil(); nama.classList.toggle('galat', !b.nama); jml.classList.toggle('galat', !b.jml); if (!b.nama || !b.jml) return getar('salah'); getar('jadi');
        var q = r && cariRutin(r.id);
        // Yang tanggalnya udah lewat bulan ini dianggap udah dibayar, jadi mulai ditagih bulan depan.
        if (q) Object.assign(q, b); else { q = Object.assign({ id: acak() }, b); q.sampai = jatuhTempo(q, bulanKe(0)) < iso(new Date()) ? bulanKe(0) : bulanKe(-1); if (dari && dari.tgl.slice(0, 7) > q.sampai) q.sampai = dari.tgl.slice(0, 7); data.rutin.push(q); }
        simpan(); balik(); roti(r ? tr('Perubahan disimpan.') : tr('{0} bakal diingetin tiap tanggal {1}.', b.nama, b.tgl));
      }), function () { return JSON.stringify(ambil()) === asal || confirm(tr('Perubahannya belum disimpan. Tutup aja?')); }, gbr);
    if (!v.nama) nama.focus({ preventScroll: true });
  }

  // ---------- Anggaran: diambil dari sheet kalau nyambung, kalau nggak dari isian di Ringkasan ----------
  var TETAP = ['Sewa', 'Uang istri', 'Orang tua', 'Cicilan utang', 'BPJS', 'Internet', 'Listrik', 'Air', 'YouTube Premium'];
  var A = null, SIMPAN_A = KUNCI + '-anggaran', lagiAmbil = false, ambilLagi = false;
  function saringBaris(a) {
    return Array.isArray(a) ? a.filter(function (x) { return x && typeof x === 'object'; }).slice(0, 3000).map(function (x) { return { no: +x.no || 0, ket: String(x.ket || '').slice(0, 200), tgl: String(x.tgl || '').slice(0, 10), pos: String(x.pos || '').slice(0, 60), jumlah: +x.jumlah || 0, cat: String(x.cat || '').slice(0, 500) }; }) : undefined;
  }
  function saringA(o) {
    if (!o || !/^\d{4}-\d\d-\d\d$/.test(o.a) || !/^\d{4}-\d\d-\d\d$/.test(o.z) || !Array.isArray(o.pos)) return null;
    return { a: o.a, z: o.z, waktu: +o.waktu || 0, pos: o.pos.filter(function (x) { return x && typeof x.pos === 'string' && x.pos !== '__proto__'; }).slice(0, 60).map(function (x) { return { pos: x.pos.slice(0, 60), anggaran: +x.anggaran || 0, terpakai: +x.terpakai || 0 }; }), baris: saringBaris(o.baris) };
  }
  function pakaiA(h) { if (h.lewat) return; var o = saringA(Object.assign({ waktu: Date.now() }, h)); if (!o || !o.pos.length) return; A = o;
    // Nama umum bawaan ngalah sama nama yang dipakai di sheet.
    if (data.umum) { for (var p in UMUM) if (data.nama[p] === UMUM[p] && diSheet(p)) delete data.nama[p]; data.umum = false; simpan(); }
    Simpanan.taruh(JSON.stringify(A), SIMPAN_A).catch(function () {}); }
  async function bacaSheet() {
    var url = S.url, mulai = Date.now(), h = await Sheet.minta(S, { aksi: 'lihat', hari: iso(new Date()), mulai: data.mulai, bikin: true });
    try { await cekHapusan(); } catch (e) {}
    if (S.url === url) {
      pakaiA(h); if (A) A.waktu = Math.min(A.waktu, mulai); catatSkrip(h);
      // Angka yang baru dibaca udah tanpa baris yang dihapus sebelumnya, jadi gak perlu diinget lagi.
      var n = data.hapusan.length; data.hapusan = data.hapusan.filter(function (x) { return !(x.beres && x.beres <= mulai); }); if (data.hapusan.length !== n) simpan();
    }
    return h;
  }
  // Catatan yang dihapus di HP padahal udah kekirim: skrip gak bisa ngapus baris di sheet, jadi di sini diinget dan dikurangin sendiri.
  // Tanya ke skrip pakai id baru: "mirip" artinya barisnya masih ada, selain itu udah gak ada dan gak perlu dikurangin lagi.
  async function cekHapusan() {
    var url = S.url, per = {}, d = data.hapusan.filter(function (x) { return !x.beres; }).slice(0, 50); if (!d.length) return;
    var h = await Sheet.minta(S, { aksi: 'cek', baris: d.map(function (x) { var i = acak(); per[i] = x.id; return { id: i, tgl: x.tgl, pos: keSheet(x.pos), jumlah: x.jml, ket: '', cat: '' }; }) });
    if (S.url === url) lupakan((h.hasil || []).filter(function (r) { return r.status !== 'mirip' && r.status !== 'ganda'; }).map(function (r) { return per[r.id]; }));
  }
  function lupakan(id) { var n = data.hapusan.length; data.hapusan = data.hapusan.filter(function (x) { return id.indexOf(x.id) < 0; }); if (data.hapusan.length !== n) simpan(); }
  function kartuHapusan(r) {
    var semua = data.hapusan.filter(function (x) { return !x.beres && x.tgl >= r.a && x.tgl <= r.z; }), bisa = S.skrip >= 2, antre = semua.filter(function (x) { return bisa && !x.macet; }), d = semua.filter(function (x) { return !bisa || x.macet; }); if (!semua.length) return '';
    var daftar = function (a) { return el('ul', {}, a.map(function (x) { return el('li', { teks: (x.nama || tr('Tanpa keterangan')) + ', ' + tglPendek(dariIso(x.tgl)) + ', ' + rp(x.jml) + (bisa && MACET[x.macet] ? '. ' + tr(MACET[x.macet]) : '') }); })); };
    var nunggu_ = antre.length ? [el('p', { teks: tr('{0} baris nunggu dihapus dari sheet:', antre.length) }), daftar(antre), tb(tr('Hapus di sheet'), 'teks', async function () { this.disabled = true; await sinkron(true); })] : [];
    if (!d.length) return el('div', { kelas: 'info', id: 'hapusan' }, nunggu_);
    return el('div', { kelas: 'info', id: 'hapusan' }, nunggu_, bisa ? el('p', { teks: tr('{0} baris lama sengaja gak kuhapus dari sheet karena aku gak yakin. Di sini udah gak dihitung. Cek dan hapus sendiri:', d.length) }) : el('p', { teks: tr('{0} baris lama masih ada di sheet, padahal catatannya udah kamu hapus atau ubah. Di sini udah gak dihitung, tinggal hapus barisnya di sheet:', d.length) }),
      daftar(d), S.skrip === 1 ? tb(tr('Biar kehapus sendiri'), 'teks', bukaPasang) : '',
      tb(tr('Lihat sheet'), 'teks', bukaSheet), tb(tr('Udah kuhapus'), 'teks', async function () {
        this.disabled = true; try { await bacaSheet(); lupakan(d.map(function (x) { return x.id; })); } catch (e) { roti(e.message); } gambar();
      }));
  }
  async function ambilAnggaran(paksa) {
    if (lagiAmbil) { if (paksa) ambilLagi = true; return; }
    if (!S.url || navigator.onLine === false || (!paksa && A && Date.now() - A.waktu < 6e5 && !data.hapusan.length)) return;
    lagiAmbil = true;
    try { await bacaSheet(); if (!lapis.length) gambar(); } catch (e) {}
    lagiAmbil = false;
    if (ambilLagi) { ambilLagi = false; return ambilAnggaran(true); }
    if (antrean()) kirimOtomatis();
  }
  var bedaHari = function (a, b) { return Math.round((dariIso(b) - dariIso(a)) / 864e5); };
  // Yang kepakai = angka di sheet, ditambah catatan di HP yang belum masuk ke angka itu.
  function hitungAnggaran() {
    var kini = iso(new Date()), sh = S.url && A && A.a <= kini && kini <= A.z ? A : null, per = periode(0), a = sh ? sh.a : iso(per.a), z = sh ? sh.z : iso(per.z), h = {}, urut = [];
    var tambah = function (p) { if (!h[p]) { h[p] = { pos: p, anggaran: 0, terpakai: 0, tetap: tetap(p) }; urut.push(h[p]); } return h[p]; };
    if (sh) sh.pos.forEach(function (x) { var q = tambah(dariSheet(x.pos)); q.anggaran = x.anggaran; q.terpakai = x.terpakai; });
    else posBelanja().forEach(function (p) { if (data.anggaran[p]) tambah(p).anggaran = data.anggaran[p]; });
    if (!urut.length) return null;
    if (sh) data.hapusan.forEach(function (x) { if (x.tgl >= a && x.tgl <= z && x.kw <= sh.waktu && !(x.beres && x.beres <= sh.waktu) && h[x.pos]) h[x.pos].terpakai = Math.max(0, h[x.pos].terpakai - x.jml); });
    var hariIni = 0, kini0 = belanja(data.trx).filter(function (t) { return t.tgl >= a && t.tgl <= z; });
    kini0.forEach(function (t) { var p = t.pos || TANPA; if (t.tgl === kini && !tetap(p)) hariIni += t.jml; if (!sh || !t.kirim || t.kw > sh.waktu) tambah(p).terpakai += t.jml; });
    var ke = bedaHari(a, kini) + 1, total = bedaHari(a, z) + 1, r = { a: a, z: z, ke: ke, total: total, sisaHari: total - ke + 1, sheet: !!sh, waktu: sh ? sh.waktu : 0, pos: urut, hariIni: hariIni, anggaran: 0, terpakai: 0, hAng: 0, hPakai: 0 };
    urut.forEach(function (q) {
      r.anggaran += q.anggaran; r.terpakai += q.terpakai; if (!q.tetap) { r.hAng += q.anggaran; r.hPakai += q.terpakai; }
      q.sisa = q.anggaran - q.terpakai; q.persen = q.anggaran ? q.terpakai / q.anggaran : 0; q.status = '';
      // Aturan di sheet: merah kalau sisanya di bawah 20%, kuning kalau lebih cepat dari hari ke-n dibagi jumlah hari. Pos tetap dibayar sekali, jadi cuma ditandai kalau lewat.
      if (q.anggaran && q.tetap) q.status = q.sisa < 0 ? 'lewat' : '';
      else if (q.anggaran) q.status = q.sisa < 0 ? 'lewat' : q.sisa === 0 ? 'habis' : q.sisa < q.anggaran * .2 ? 'dikit' : q.persen > ke / total ? 'cepat' : '';
    });
    r.hSisa = r.hAng - r.hPakai; r.jatah = Math.max(0, Math.floor((r.hSisa + hariIni) / r.sisaHari)); r.masih = r.jatah - hariIni;
    r.besok = r.sisaHari > 1 ? Math.max(0, Math.floor(r.hSisa / (r.sisaHari - 1))) : 0;
    return r;
  }
  var TANDA = { cepat: 'Kecepetan', dikit: 'Tinggal dikit', habis: 'Habis', lewat: 'Lewat' }, BERAT = { '': 0, cepat: 1, dikit: 2, habis: 3, lewat: 4 };
  var pct = function (n) { return Math.round(n * 100) + '%'; };
  function ketStatus(q, r) {
    if (q.status === 'lewat') return tr('Lewat {0} dari {1}', rp(-q.sisa), rp(q.anggaran));
    if (!q.tetap && q.status === 'cepat') return tr('Kepakai {0}, patokannya baru {1}. Sisa {2} dari {3}', pct(q.persen), pct(r.ke / r.total), rp(q.sisa), rp(q.anggaran));
    return q.sisa === 0 ? tr('Pas, {0} kepakai semua', rp(q.anggaran)) : tr('Sisa {0} dari {1}', rp(q.sisa), rp(q.anggaran));
  }
  var peta = function (r) { var h = {}; if (r) r.pos.forEach(function (q) { h[q.pos] = q.status; }); return h; };
  // Pos yang baru aja naik peringatannya gara-gara catatan barusan.
  function kabarPos(lama) {
    var r = hitungAnggaran(); if (!r) return '';
    var n = r.pos.filter(function (q) { return BERAT[q.status] > BERAT[lama[q.pos] || '']; }).sort(function (x, y) { return BERAT[y.status] - BERAT[x.status]; });
    if (!n.length) return ''; var q = n[0], np = namaPos(q.pos), t = { cepat: tr('{0} kecepetan, udah kepakai {1}.', np, pct(q.persen)), dikit: tr('{0} tinggal {1}.', np, rp(q.sisa)), habis: tr('Jatah {0} habis.', np), lewat: tr('{0} lewat {1}.', np, rp(-q.sisa)) }[q.status];
    return ' ' + t + (n.length > 1 ? tr(' {0} pos lain juga, cek Ringkasan.', n.length - 1) : '');
  }
  function barisPos(q, r) {
    var bt = el('div'); bt.style.width = Math.max(0, Math.min(100, q.anggaran ? q.persen * 100 : 0)) + '%'; var merah = q.status === 'lewat' || q.status === 'habis';
    return el('div', { kelas: 'pos' }, el('div', { kelas: 'pos-b' }, el('b', { teks: namaPos(q.pos) }), q.status ? el('span', { kelas: 'cap ' + (merah ? 'cap-m' : 'cap-k'), teks: tr(TANDA[q.status]) }) : '', el('span', { kelas: 'angka kanan-x', teks: rp(q.terpakai) })),
      q.anggaran ? el('div', { kelas: 'batang' + (merah ? ' lebih' : q.status ? ' cepat' : '') }, bt) : '', q.anggaran ? el('p', { kelas: 'kecil' + (q.status === 'lewat' ? ' lebih-t' : ''), teks: ketStatus(q, r) }) : '');
  }
  function ringkasAnggaran(r) {
    var harian = r.pos.filter(function (q) { return !q.tetap && (q.anggaran || q.terpakai); }).sort(function (x, y) { return BERAT[y.status] - BERAT[x.status] || y.persen - x.persen; }), tetap = r.pos.filter(function (q) { return q.tetap && (q.anggaran || q.terpakai); });
    var kartu = !r.hAng ? '' : el('div', { kelas: 'blok', id: 'harian' }, el('p', { kelas: 'label', teks: r.masih >= 0 ? tr('Hari ini masih bisa') : tr('Hari ini kelewat') }), el('p', { kelas: 'angka jatah' + (r.masih < 0 ? ' lebih-t' : ''), teks: rp(Math.abs(r.masih)) }),
      el('p', { kelas: 'kecil', teks: tr('Jatah hari ini {0}, kepakai {1}.', rp(r.jatah), rp(r.hariIni)) + (r.masih < 0 && r.sisaHari > 1 ? tr(' Mulai besok jatahnya jadi {0} per hari.', rp(r.besok)) : '') }),
      el('p', { kelas: 'kecil', teks: r.hSisa >= 0 ? tr('Sisa harian {0} buat {1} hari, termasuk hari ini.', rp(r.hSisa), r.sisaHari) : tr('Anggaran harian udah lewat {0}.', rp(-r.hSisa)) }));
    var blok = function (j, a) { return a.length ? el('section', { kelas: 'hari' }, el('div', { kelas: 'hari-j' }, el('span', { teks: j }), el('span', { kelas: 'angka', teks: tr('{0} dari {1}', rp(jml(a, 'terpakai')), rp(jml(a, 'anggaran'))) })), el('div', { kelas: 'daftar' }, a.map(function (q) { return barisPos(q, r); }))) : ''; };
    var jml = function (a, k) { return a.reduce(function (s, q) { return s + q[k]; }, 0); }, w = new Date(r.waktu);
    return [r.sheet ? kartuHapusan(r) : '', r.sheet ? kartuBeda() : '', kartu, blok(tr('Harian'), harian), blok(tr('Tetap'), tetap), r.sheet ? el('p', { kelas: 'kecil jelas', teks: tr('Anggaran dari sheet, dibaca {0}. Buat ngubahnya, ganti di sheet.', tglPendek(w) + ' ' + p2(w.getHours()) + '.' + p2(w.getMinutes())) }) : ''];
  }

  // ---------- Samain dengan sheet: baris di sheet dicocokin sama catatan di HP. Di sini cuma nyari bedanya, gak ngubah apa-apa ----------
  var SKRIP_BARIS = 5, namaBaris = function (s) { return kunciNama(s || 'Tanpa keterangan'); };
  function bedaSheet() {
    if (!S.url || !A || !A.baris) return null;
    var laci = {}, w = A.waktu, biar = Object.assign({}, data.biar), r = { sheet: [], belum: [], hilang: [], hapus: [], dobel: [], cacat: 0 }, ke = {};
    var buka = function (tgl, pos, jml) { var k = tgl + '|' + pos + '|' + jml; return punya(laci, k) ? laci[k] : laci[k] = { k: k, b: [], t: [], x: [], u: [] }; };
    A.baris.forEach(function (b) {
      if (!/^\d{4}-\d\d-\d\d$/.test(b.tgl) || isNaN(dariIso(b.tgl)) || !(b.jumlah > 0) || b.jumlah > 1e12 || Math.round(b.jumlah) !== b.jumlah) { r.cacat++; return; }
      var p = dariSheet(b.pos); if (nabung(p) || p === '__proto__') return; buka(b.tgl, p, b.jumlah).b.push({ no: b.no, nama: b.ket === 'Tanpa keterangan' ? '' : b.ket, tgl: b.tgl, pos: p, jml: b.jumlah, cat: b.cat });
    });
    belanja(data.trx).forEach(function (t) { buka(t.tgl, t.pos, t.jml)[t.kirim ? 't' : 'u'].push(t); });
    data.hapusan.forEach(function (x) { if (!x.beres || x.beres > w) buka(x.tgl, x.pos, x.jml).x.push(x); });
    var masuk = function (j, kunci, o) { var i = j + '|' + kunci; ke[i] = (ke[i] || 0) + 1; o.jenis = j; o.kunci = kunci; o.i = i + '#' + ke[i]; r[j].push(o); };
    Object.keys(laci).forEach(function (k) {
      var l = laci[k], sisa = l.b.slice(), ketemu = [], ambil = function (n) { for (var i = 0; i < sisa.length; i++) if (n === null || namaBaris(sisa[i].nama) === n) { ketemu.push(namaBaris(sisa[i].nama)); return sisa.splice(i, 1)[0]; } };
      // Yang namanya sama dipasangin duluan, baru yang tanggal, pos, dan jumlahnya aja yang sama.
      var t = l.t.filter(function (t) { return !ambil(namaBaris(t.ks !== undefined ? t.ks : t.nama)); });
      l.x.forEach(function (x) { var b = ambil(namaBaris(x.nama)); if (b && !x.beres && (x.macet || !S.otomatis)) masuk('hapus', x.id, { x: x, nama: x.nama, tgl: x.tgl, pos: x.pos, jml: x.jml, cat: b.cat }); });
      var u = l.u.filter(function (t) { return !ambil(namaBaris(t.nama)); });
      t = t.filter(function () { return !ambil(null); }); u.forEach(function (t) { if (!ambil(null) && t.tgl >= A.a && t.tgl <= A.z) masuk('belum', t.id, { t: t, nama: t.nama, tgl: t.tgl, pos: t.pos, jml: t.jml }); });
      t.forEach(function (t) { if (A.baris.length < 3000 && t.kw <= w && t.tgl >= A.a && t.tgl <= A.z) masuk('hilang', t.id, { t: t, nama: t.nama, tgl: t.tgl, pos: t.pos, jml: t.jml }); });
      sisa.forEach(function (b) { var n = namaBaris(b.nama), q = k + '|' + n; if (biar[q] > 0) { biar[q]--; return; } masuk(ketemu.indexOf(n) >= 0 ? 'dobel' : 'sheet', q, b); });
    });
    Object.keys(SAMAIN).forEach(function (j) { r[j].sort(function (a, b) { return a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : b.jml - a.jml; }); });
    r.semua = Object.keys(SAMAIN).reduce(function (a, j) { return a.concat(r[j]); }, []); return r;
  }
  function kartuBeda() {
    var r = bedaSheet(), n = r ? r.semua.length - r.hapus.length - r.belum.length : 0; if (!n) return ''; // yang belum dikirim udah punya tombol Kirim sendiri
    var isi = [r.sheet.length ? tr('{0} belum ada di HP', r.sheet.length) : '', r.hilang.length ? tr('{0} udah gak ada di sheet', r.hilang.length) : '', r.dobel.length ? tr('{0} mungkin dobel di sheet', r.dobel.length) : ''].filter(Boolean).join(', ');
    return el('div', { kelas: 'info', id: 'beda' }, el('b', { teks: tr('{0} hal beda antara HP dan sheet', n) }), el('p', { teks: isi + '. ' + tr('Belum ada yang diubah.') }), tb(tr('Cek sekarang'), 'utama', bukaSamain));
  }
  // Judul, penjelasan, lalu ada tidaknya di HP dan di sheet, lalu pilihannya.
  var SAMAIN = {
    sheet: ['Belum ada di HP', 'Kecatat di sheet, tapi di HP belum.', 0, 1, [['masuk', 'Masukin ke HP'], ['biar', 'Biarin']]],
    belum: ['Belum ada di sheet', 'Kecatat di HP, tapi belum dikirim ke sheet.', 1, 0, [['kirim', 'Kirim ke sheet']]],
    hilang: ['Udah gak ada di sheet', 'Dulu udah kekirim, tapi sekarang barisnya gak ketemu di sheet.', 1, 0, [['kirim', 'Kirim lagi'], ['buang', 'Hapus dari HP']]],
    hapus: ['Udah gak ada di HP', 'Kamu hapus atau ubah di HP, tapi barisnya masih ada di sheet.', 0, 1, [['hapus', 'Hapus di sheet'], ['balik', 'Balikin ke HP']]],
    dobel: ['Mungkin dobel di sheet', 'Di sheet lebih banyak satu daripada di HP.', 1, 2, [['sendiri', 'Dobel, kuhapus di sheet'], ['masuk', 'Memang dua']]]
  };
  async function bukaSamain() {
    var batal = false; lembar(tr('Samain dengan sheet'), [memuat(tr('Buka sheet'))], null, function () { batal = true; }); lapis[lapis.length - 1].penting = false;
    try { await bacaSheet(); if (!batal) gambarSamain({}); } catch (e) { if (!batal) lembar(tr('Samain dengan sheet'), [el('p', { kelas: 'info', teks: e.message })], tb(tr('Coba lagi'), 'utama besar', bukaSamain)); }
  }
  function gambarSamain(jawab) {
    var r = bedaSheet(), judul = tr('Samain dengan sheet');
    if (!r) return lembar(judul, [el('p', { kelas: 'info', teks: tr('Skrip di sheet belum bisa ngasih daftar barisnya. Perbarui dulu skripnya.') })], tb(tr('Perbarui'), 'utama besar', bukaPasang));
    var cacat = r.cacat ? el('p', { kelas: 'info', teks: tr('{0} baris di sheet tanggal atau jumlahnya gak kebaca, jadi gak ikut dicocokin.', r.cacat) }) : '';
    if (!r.semua.length) return lembar(judul, [cacat, el('p', { kelas: 'kosong', teks: tr('Udah sama. Semua baris di sheet ada pasangannya di HP.') })], tb(tr('Selesai'), 'utama besar', function () { tutup(); }));
    var lanjut = tb('-', 'utama besar', function () { yakinSamain(r, jawab, pulang($('lembar').scrollTop)); }), pulang = function (y) { return function () { gambarSamain(jawab); $('lembar').scrollTop = y; }; }, segar = function () { var n = Object.keys(jawab).length; lanjut.disabled = !n; lanjut.lastChild.textContent = n ? tr('Lanjut, {0} dipilih', n) : tr('Pilih dulu yang di atas'); };
    var kartu = function (o) {
      var pilihan = SAMAIN[o.jenis][4].filter(function (q) { return !(q[0] === 'hapus' && o.x.macet) && !(o.jenis === 'belum' && !o.pos); }), tombol = pilihan.map(function (q) { return tb(tr(q[1]), '', function () { if (jawab[o.i] === q[0]) delete jawab[o.i]; else jawab[o.i] = q[0]; tandai(); segar(); }); });
      var tandai = o.tandai = function () { tombol.forEach(function (b, i) { b.setAttribute('aria-pressed', String(jawab[o.i] === pilihan[i][0])); }); }; tandai();
      var ket = o.jenis === 'hapus' && o.x.macet ? '. ' + tr(MACET[o.x.macet] || MACET.gagal) + '. ' + tr('Hapus sendiri di sheet.') : o.jenis === 'belum' && !o.pos ? '. ' + tr('Pilih posnya dulu di catatannya.') : '';
      var ada = function (nm, n) { return el('span', { kelas: n ? 'ada' : 'gak' }, ikon(n ? 'ya' : 'tutup'), el('span', { teks: n > 1 ? tr('Lebih satu di {0}', nm) : n ? tr('Ada di {0}', nm) : tr('Gak ada di {0}', nm) })); };
      return el('div', { kelas: 'kartu beda-k' }, el('div', { kelas: 'pos-b' }, el('b', { teks: o.nama || tr('Tanpa keterangan') }), el('span', { kelas: 'angka', teks: rp(o.jml) })), el('p', { kelas: 'kecil', teks: tglPendek(dariIso(o.tgl)) + ', ' + (o.pos ? namaPos(o.pos) : tr(TANPA)) + ket }), el('p', { kelas: 'letak' }, ada(tr('HP'), SAMAIN[o.jenis][2]), ada('sheet', SAMAIN[o.jenis][3])), tombol.length ? el('div', { kelas: 'cip', role: 'group', 'aria-label': o.nama || tr('Tanpa keterangan') }, tombol) : '');
    };
    var blok = Object.keys(SAMAIN).map(function (j) {
      if (!r[j].length) return ''; var semua = (j === 'sheet' || j === 'belum') && r[j].length > 2 ? tb(j === 'sheet' ? tr('Masukin semua') : tr('Kirim semua'), 'teks', function () { r[j].forEach(function (o) { if (o.pos || j === 'sheet') jawab[o.i] = SAMAIN[j][4][0][0]; o.tandai(); }); segar(); }) : '';
      return el('section', { kelas: 'hari', 'data-beda': j }, el('div', { kelas: 'hari-j' }, el('span', { teks: tr(SAMAIN[j][0]) }), el('span', { teks: r[j].length })), el('p', { kelas: 'kecil beda-ket', teks: tr(SAMAIN[j][1]) }), r[j].map(kartu), semua);
    });
    var jml = function (n, t) { return el('div', { kelas: n ? 'ada-b' : '' }, el('b', { kelas: 'angka', teks: n }), el('span', { teks: t })); };
    segar(); lembar(judul, [el('div', { kelas: 'beda-jml' }, jml(r.sheet.length + r.hapus.length, tr('gak ada di HP')), jml(r.belum.length + r.hilang.length, tr('gak ada di sheet'))), el('p', { kelas: 'kecil', teks: tr('Pilih satu-satu. Gak ada yang berubah sebelum kamu setujui di akhir. Yang gak kamu pilih dibiarin dulu.') }), cacat].concat(blok, tb(tr('Lihat sheet'), 'teks', function () { lihatSheet(pulang($('lembar').scrollTop)); })), lanjut);
  }
  function yakinSamain(r, jawab, balik) {
    var batal = false; masukSub(function () { batal = true; balik(); });
    var pilih = r.semua.filter(function (o) { return jawab[o.i]; }), sisa = r.semua.length - pilih.length;
    var KATA = [['masuk', '{0} catatan masuk ke HP'], ['balik', '{0} catatan balik ke HP'], ['kirim', '{0} catatan dikirim ke sheet'], ['hapus', '{0} baris dihapus di sheet', 1], ['buang', '{0} catatan dihapus dari HP', 1], ['sendiri', '{0} baris kamu hapus sendiri di sheet'], ['biar', '{0} baris dibiarin, gak ditanya lagi']];
    var daftar = KATA.map(function (q) { var a = pilih.filter(function (o) { return jawab[o.i] === q[0]; }); return a.length ? el('li', {}, el('b', { kelas: q[2] ? 'lebih-t' : '', teks: tr(q[1], a.length) }), a.slice(0, 5).map(function (o) { return el('p', { kelas: 'kecil', teks: potongNama(o.nama) + ', ' + rp(o.jml) }); }), a.length > 5 ? el('p', { kelas: 'kecil', teks: tr('dan {0} lagi', a.length - 5) }) : '') : ''; });
    lembar(tr('Terapkan pilihanmu?'), [el('ul', { kelas: 'yakin' }, daftar), sisa ? el('p', { kelas: 'kecil', teks: tr('{0} lagi belum kamu pilih, jadi dibiarin dulu.', sisa) }) : '', tb(tr('Balik ke daftar'), 'teks', function () { tutup(); })],
      tb(tr('Ya, terapkan'), 'utama besar', async function () { this.disabled = true; this.lastChild.textContent = tr('Baca sheet lagi…'); var b = this; try { await terapkanSamain(pilih, jawab, function () { return !batal; }); } catch (e) { if (batal) return; roti(e.message); b.disabled = false; b.lastChild.textContent = tr('Ya, terapkan'); } }), null, gambarJudul('sheet'), true);
  }
  // Sheet dibaca ulang dulu. Yang keadaannya udah beda dari waktu ditanya dilewat, gak dipaksain.
  async function terapkanSamain(pilih, jawab, masih) {
    await bacaSheet(); if (!masih()) return;
    var r = bedaSheet(), per = {}, lewat = 0, dibuang = [], n = 0, hapus = [], kirim = [], sendiri = 0; if (!r) throw new Error(tr('Sheet-nya gak kebaca. Coba lagi.')); r.semua.forEach(function (o) { per[o.i] = o; });
    pilih.forEach(function (q) {
      var o = per[q.i], a = jawab[q.i]; if (!o) { lewat++; return; } n++;
      if (a === 'masuk') { if (o.pos && tiapPos().indexOf(o.pos) < 0) data.tambahan.push(o.pos); data.trx.push({ id: acak(), nama: o.nama, tgl: o.tgl, pos: o.pos, jml: o.jml, cat: o.cat || '', ubah: Date.now(), salin: true, kirim: true, kw: A.waktu }); }
      else if (a === 'biar') { data.biar[o.kunci] = (data.biar[o.kunci] || 0) + 1; }
      else if (a === 'hapus') hapus.push(o.x.id);
      else if (a === 'balik') { data.hapusan = data.hapusan.filter(function (x) { return x.id !== o.x.id; }); var ada = data.trx.some(function (t) { return t.id === o.x.id; }); data.trx.push({ id: ada ? acak() : o.x.id, kid: o.x.id, nama: o.nama, tgl: o.tgl, pos: o.pos, jml: o.jml, cat: o.cat || '', ubah: Date.now(), salin: true, kirim: true, kw: A.waktu }); }
      else if (a === 'buang') { data.trx = data.trx.filter(function (t) { return t !== o.t; }); dibuang.push(o.t); }
      else if (a === 'kirim') { if (o.jenis === 'hilang') kirimUlang(o.t); kirim.push(o.t.id); }
      else if (a === 'sendiri') sendiri++;
    });
    await simpan(); tutup(true); gambar();
    var ket = [lewat ? tr('{0} dilewat, isinya keburu berubah.', lewat) : '', sendiri ? tr('Yang dobel hapus sendiri di sheet.') : ''].filter(Boolean).join(' ');
    var lanjut = function () { if (hapus.length || kirim.length) sinkron(true, S.otomatis ? undefined : { hapus: hapus, kirim: kirim }); };
    if (dibuang.length) { kabari({ judul: tr('{0} pilihan diterapkan', n), ket: ket || tr('{0} catatan dihapus dari HP', dibuang.length), mundur: true, aksi: tr('Urungkan'), f: function () { data.trx = data.trx.concat(dibuang); simpan(); gambar(); kabari({ tanda: 'urung', judul: tr('{0} catatan balik lagi', dibuang.length) }); } }); setTimeout(lanjut, 8500); }
    else { kabari({ tanda: n ? 'ya' : 'awas', judul: tr('{0} pilihan diterapkan', n), ket: ket, aksi: sendiri ? tr('Lihat sheet') : '', f: bukaSheet }); if (n) lanjut(); }
  }

  // ---------- Ringkasan ----------
  function periode(g) {
    var k = new Date(), m = data.mulai, a = new Date(k.getFullYear(), k.getMonth() + g - (k.getDate() < m ? 1 : 0), m), z = new Date(a.getFullYear(), a.getMonth() + 1, m - 1), ia = iso(a), iz = iso(z);
    return { a: a, z: z, nama: m === 1 ? tr(BULAN[a.getMonth()]) + ' ' + a.getFullYear() : tr('{0} sampai {1}', tglPendek(a), tglPendek(z) + ' ' + z.getFullYear()), ada: function (t) { return t.tgl >= ia && t.tgl <= iz; } };
  }
  function kolomAngka(p) {
    var i = el('input', Object.assign({ type: 'text', inputMode: 'numeric', autocomplete: 'off', spellcheck: 'false', placeholder: '0' }, p));
    i.addEventListener('input', function () { var n = i.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12); i.value = n ? rb(+n) : ''; });
    return i;
  }
  var nilai = function (i) { return +i.value.replace(/\D/g, '') || 0; };
  // Bandingin satu periode sama periode sebelumnya, dari catatan di HP. Sheet cuma ngasih total periode ini, jadi gak dipakai di sini.
  // Periode yang masih jalan dibandingin sampai hari yang sama aja, biar awal bulan gak selalu kelihatan hemat.
  function banding(a, z) {
    var kini = iso(new Date()), d = dariIso(a), jalan = a <= kini && kini < z, ke = bedaHari(a, kini) + 1;
    var la = iso(new Date(d.getFullYear(), d.getMonth() - 1, Math.min(d.getDate(), new Date(d.getFullYear(), d.getMonth(), 0).getDate()))), lz = iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
    if (jalan) { var s = dariIso(la); s.setDate(s.getDate() + ke - 1); if (iso(s) <= lz) lz = iso(s); else ke = 0; z = kini; } // ke 0: bulan lalu lebih pendek, jadi dihitung penuh
    var h = {}, r = { la: la, lz: lz, ke: jalan ? ke : 0, baru: 0, lama: 0, awal: '', pos: [] };
    belanja(data.trx).forEach(function (t) {
      if (!r.awal || t.tgl < r.awal) r.awal = t.tgl;
      var k = t.tgl >= a && t.tgl <= z ? 'baru' : t.tgl >= la && t.tgl <= lz ? 'lama' : ''; if (!k) return;
      var p = t.pos || TANPA; if (!punya(h, p)) r.pos.push(h[p] = { pos: p, baru: 0, lama: 0 }); h[p][k] += t.jml; r[k] += t.jml;
    });
    r.pos = r.pos.filter(function (q) { return q.baru !== q.lama; }).sort(function (x, y) { return Math.abs(y.baru - y.lama) - Math.abs(x.baru - x.lama); });
    return r;
  }
  function blokBanding(a, z) {
    var r = banding(a, z), n = r.baru - r.lama; if (!r.baru && !r.lama) return '';
    var rentang = r.la === r.lz ? tglPendek(dariIso(r.la)) : tr('{0} sampai {1}', tglPendek(dariIso(r.la)), tglPendek(dariIso(r.lz))), judul = el('h2', { teks: tr('Dibanding periode lalu') });
    if (!r.lama) return el('div', { kelas: 'blok', id: 'banding' }, judul, el('p', { kelas: 'kecil', teks: tr('Belum ada catatan pengeluaran di {0} buat dibandingin.', rentang) }));
    var arah = function (q) { return q > 0 ? tr('Naik {0}', rp(q)) : tr('Turun {0}', rp(-q)); }, warna = function (q) { return q > 0 ? ' lebih-t' : q < 0 ? ' turun-t' : ''; };
    var persen = function (q) { var p = Math.round(Math.abs(q.baru - q.lama) / q.lama * 100); return p && p < 1000 ? ' (' + p + '%)' : ''; };
    var baris = function (q) { return el('div', { kelas: 'beda' }, el('div', { kelas: 'pos-b' }, el('b', { teks: namaPos(q.pos) }), el('span', { kelas: 'angka' + (q.baru < q.lama ? ' turun-t' : ''), teks: arah(q.baru - q.lama) })), el('p', { kelas: 'kecil', teks: !q.lama ? tr('Sebelumnya gak ada') : !q.baru ? tr('Sebelumnya {0}, sekarang gak ada', rp(q.lama)) : tr('Dari {0} jadi {1}', rp(q.lama), rp(q.baru)) + persen(q) })); };
    var sisa = r.pos.slice(5);
    return el('div', { kelas: 'blok', id: 'banding' }, judul, el('p', { kelas: 'kecil', teks: rentang + (r.ke ? '. ' + tr('Dua-duanya dihitung sampai hari ke-{0}.', r.ke) : '') }),
      el('div', { kelas: 'angka jatah' + warna(n), teks: n ? arah(n) : tr('Sama persis') }), el('p', { kelas: 'kecil', teks: tr('Dari {0} jadi {1}', rp(r.lama), rp(r.baru)) + (n ? persen(r) : '') }),
      r.awal > r.la ? el('p', { kelas: 'kecil', teks: tr('Catatan paling lamamu mulai {0}, jadi periode lalu mungkin belum lengkap.', tglPendek(dariIso(r.awal))) }) : '',
      S.url ? el('p', { kelas: 'kecil', teks: tr('Cuma dari catatan di HP ini. Yang diketik langsung di sheet gak ikut.') }) : '',
      r.pos.slice(0, 5).map(baris), sisa.length ? el('details', {}, el('summary', { teks: tr('{0} pos lain', sisa.length) }), sisa.map(baris)) : '');
  }
  // Ngisi anggaran dibuka di lembar sendiri, biar tombol selesainya selalu ada di bawah.
  function bukaAnggaran() {
    var w = el('div', { kelas: 'atur' }), isi = function () { w.replaceChildren.apply(w, layarRingkas(isi).filter(Boolean)); }; isi();
    lembar(S.url && A ? tr('Atur target tabungan') : tr('Atur anggaran dan target'), [w], tb(tr('Selesai'), 'utama besar', function () { tutup(); }), function () { if (w.contains(document.activeElement)) document.activeElement.blur(); }); lapis[lapis.length - 1].penting = false;
  }
  // atur: diisi kalau lagi ngisi anggaran, dipanggil buat gambar ulang lembarnya.
  function layarRingkas(atur) {
    var per = periode(geser), sem = data.trx.filter(per.ada), arr = belanja(sem), tab_ = simpanan(sem), tot = jumlah(arr), pk = {}, ang = 0;
    arr.forEach(function (t) { var p = t.pos || TANPA; pk[p] = (pk[p] || 0) + t.jml; });
    var daftarPos = posBelanja(); Object.keys(pk).concat(Object.keys(data.anggaran).filter(jatahPos)).forEach(function (p) { if (p !== TANPA && !nabung(p) && daftarPos.indexOf(p) < 0) daftarPos.push(p); });
    daftarPos.forEach(function (p) { ang += jatahPos(p); });
    var hA = geser === 0 && !atur ? hitungAnggaran() : null, dariSheet = !!(S.url && A);
    var hK = hA || (geser === 0 && dariSheet ? hitungAnggaran() : null); if (hK) { tot = hK.terpakai; ang = hK.anggaran; }
    var tampil = atur ? daftarPos : daftarPos.filter(function (p) { return pk[p] || jatahPos(p); }).sort(function (a, b) { return (pk[b] || 0) - (pk[a] || 0); });
    if (!atur && pk[TANPA]) tampil.unshift(TANPA);
    var mak = Math.max.apply(0, [1].concat(Object.keys(pk).map(function (p) { return pk[p]; })));
    var pilih = el('select', { kelas: 'kotak', on: { change: function () { data.mulai = +pilih.value; geser = 0; simpan(); gambar(); } } });
    for (var i = 1; i <= 28; i++) pilih.append(el('option', { value: i, teks: tr('Tanggal {0}', i), selected: i === data.mulai }));
    // Blok tabungan: target itu buat dikejar, jadi lewat target bukan masalah.
    var tk = {}; tab_.forEach(function (t) { tk[t.pos] = (tk[t.pos] || 0) + t.jml; });
    // Target akhir: saldo yang diisi + setoran yang dicatat sesudahnya. Perkiraannya pakai target setoran per periode.
    var barisTujuan = function (p) {
      var u = data.tujuan[p]; if (!u || !u.akhir) return [];
      var ada = u.saldo + jumlah(data.trx.filter(function (t) { return t.pos === p && t.ubah > u.kapan; })), kurang = u.akhir - ada, per_ = data.target[p] || 0, b = el('div'); b.style.width = Math.min(100, ada / u.akhir * 100) + '%';
      var bln = per_ ? Math.ceil(kurang / per_) : 0, d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + bln);
      return [el('p', { kelas: 'kecil akhir', teks: tr('Terkumpul {0} dari {1}', rp(ada), rp(u.akhir)) }), el('div', { kelas: 'batang' }, b), el('p', { kelas: 'kecil', teks: kurang <= 0 ? tr('Target akhirnya kecapai.') : per_ ? tr('Kurang {0}. Sekitar {1} lagi, {2}.', rp(kurang), lama_(bln), tr(BULAN[d.getMonth()]) + ' ' + d.getFullYear()) : tr('Kurang {0}. Isi target per periode biar ketauan kapan sampainya.', rp(kurang)) })];
    };
    var lama_ = function (n) { var t = Math.floor(n / 12), s = n % 12; return (t ? tr('{0} tahun', t) : '') + (t && s ? ' ' : '') + (s || !t ? tr('{0} bulan', s) : ''); };
    var isiTujuan = function (p, k, label) {
      var u = data.tujuan[p] || {}, i = kolomAngka({ value: u[k] ? rb(u[k]) : '', 'aria-label': label + ' ' + namaPos(p), on: { change: function () { var v = Object.assign({ akhir: 0, saldo: 0, kapan: 0 }, data.tujuan[p]); v[k] = nilai(i); if (k === 'saldo') v.kapan = Date.now(); data.tujuan[p] = v; if (!v.akhir && !v.saldo) delete data.tujuan[p]; simpan(); } } });
      return el('label', { kelas: 'pos-b sub-isi' }, el('span', { kelas: 'kecil', teks: label }), i);
    };
    var daftarTab = posTabungan(); Object.keys(tk).forEach(function (p) { if (daftarTab.indexOf(p) < 0) daftarTab.push(p); });
    var blokTabungan = !daftarTab.length ? '' : el('section', { id: 'tabungan' }, el('div', { kelas: 'hari hari-j besar-j' }, el('span', { teks: tr('Tabungan') }), el('span', { kelas: 'angka', teks: rp(jumlah(tab_)) })), el('div', { kelas: 'daftar' }, daftarTab.map(function (p) {
      var n = tk[p] || 0, a = data.target[p] || 0;
      if (atur) { var k = kolomAngka({ value: a ? rb(a) : '', placeholder: tr('Target'), 'aria-label': tr('Target {0}', namaPos(p)), on: { change: function () { var v = nilai(k); if (v) data.target[p] = v; else delete data.target[p]; simpan(); } } }); return el('div', { kelas: 'pos' }, el('b', { teks: namaPos(p) }), el('label', { kelas: 'pos-b sub-isi' }, el('span', { kelas: 'kecil', teks: tr('Per periode') }), k), isiTujuan(p, 'akhir', tr('Target akhir')), isiTujuan(p, 'saldo', tr('Saldo sekarang'))); }
      var bt = el('div'); bt.style.width = (a ? Math.min(100, n / a * 100) : 0) + '%';
      return el('div', { kelas: 'pos' }, el('div', { kelas: 'pos-b' }, el('b', { teks: namaPos(p) }), el('span', { kelas: 'angka', teks: rp(n) })), a ? el('div', { kelas: 'batang' }, bt) : '', a ? el('p', { kelas: 'kecil', teks: n >= a ? tr('Target {0} kecapai', rp(a)) : tr('Kurang {0} dari target {1}', rp(a - n), rp(a)) }) : '', barisTujuan(p));
    })), el('p', { kelas: 'kecil jelas', teks: tr('Gak dihitung sebagai pengeluaran.') }));
    if (!atur) atasan.ringkas = [[geser ? per.nama : tr('Periode ini'), rp(tot)], ang ? [tot > ang ? tr('Lewat anggaran') : tr('Sisa anggaran'), rp(Math.abs(ang - tot)), tot > ang] : null];
    var kepala = atur ? [] : [
      el('div', { kelas: 'geser' }, tb('', 'bulat nada', function () { geser--; gambar('ringkas'); }, { 'aria-label': tr('Periode sebelumnya') }, 'kiri'), el('h2', { teks: hA && hA.sheet ? tr('{0} sampai {1}', tglPendek(dariIso(hA.a)), tglPendek(dariIso(hA.z)) + ' ' + hA.z.slice(0, 4)) : per.nama }), tb('', 'bulat nada', function () { geser++; gambar('ringkas'); }, { 'aria-label': tr('Periode berikutnya'), disabled: geser >= 0 }, 'kanan')),
      el('p', { kelas: 'gede tengah angka', teks: rp(tot) }),
      el('p', { kelas: 'kecil tengah', teks: ang ? (tot > ang ? tr('Lewat {0} dari anggaran {1}', rp(tot - ang), rp(ang)) : tr('Sisa {0} dari anggaran {1}', rp(ang - tot), rp(ang))) : tr('{0} pengeluaran, anggaran belum diisi', arr.length) }),
      el('div', { kelas: 'baris-tb' }, tb(dariSheet ? tr('Atur target tabungan') : tr('Atur anggaran dan target'), 'nada', bukaAnggaran))];
    return kepala.concat([
      hA ? el('div', {}, ringkasAnggaran(hA)) : atur && dariSheet ? el('p', { kelas: 'kecil jelas', teks: tr('Anggaran pengeluaran diambil dari sheet, jadi di sini tinggal isi target tabungan.') }) : tampil.length ? el('div', { kelas: 'daftar hari' }, tampil.map(function (p) {
        var n = pk[p] || 0, a = atur ? data.anggaran[p] || 0 : jatahPos(p);
        if (atur) { var k = kolomAngka({ value: a ? rb(a) : '', 'aria-label': tr('Anggaran {0}', namaPos(p)), on: { change: function () { var v = nilai(k); if (v) data.anggaran[p] = v; else delete data.anggaran[p]; simpan(); } } }); return el('div', { kelas: 'pos pos-b' }, el('b', { teks: namaPos(p) }), k); }
        var bt = el('div'), w = a ? Math.min(100, n / a * 100) : n / mak * 100; bt.style.width = w + '%';
        return el('div', { kelas: 'pos' }, el('div', { kelas: 'pos-b' }, el('b', { teks: namaPos(p) }), el('span', { kelas: 'angka', teks: rp(n) })), a || !ang ? el('div', { kelas: 'batang' + (a && n > a ? ' lebih' : '') }, bt) : '', a ? el('p', { kelas: 'kecil' + (n > a ? ' lebih-t' : ''), teks: n > a ? tr('Lewat {0} dari {1}', rp(n - a), rp(a)) : tr('Sisa {0} dari {1}', rp(a - n), rp(a)) }) : '');
      })) : el('p', { kelas: 'kosong', teks: tr('Belum ada pengeluaran di periode ini.') }),
      atur ? '' : hA && hA.sheet ? blokBanding(hA.a, hA.z) : blokBanding(iso(per.a), iso(per.z)),
      blokTabungan,
      atur ? el('div', { kelas: 'blok' }, el('h2', { teks: tr('Tambah pos') }), isianPos(atur), tb(tr('Atur pos'), 'teks', function () { aturPos(bukaAnggaran); })) : '',
      atur ? '' : el('div', { kelas: 'blok' }, el('label', {}, el('h2', { teks: tr('Awal periode') }), el('p', { kelas: 'kecil', teks: tr('Isi tanggal gajian kalau hitunganmu dari gajian ke gajian.') }), pilih))
    ]);
  }

  // ---------- Atur pos ----------
  function isianPos(habis) {
    var k = el('input', { kelas: 'kotak', type: 'text', autocomplete: 'off', spellcheck: 'false', maxLength: 40, 'aria-label': tr('Nama pos baru'), placeholder: tr('Nama pos baru') });
    return [k, el('div', { kelas: 'baris-tb' }, tb(tr('Tambah pos'), 'nada', function () {
      var s = k.value.trim(), p = s && pemakai(s); if (!s || s === '__proto__' || s === 'constructor' || s === 'prototype') return k.focus();
      if (p && !tersembunyi(p)) return roti(tr('Nama itu udah dipakai pos {0}.', namaPos(p)));
      if (p) data.sembunyi = data.sembunyi.filter(function (x) { return x !== p; }); else data.tambahan.push(s);
      k.value = ''; simpan(); habis();
    }))];
  }
  function aturPos(balik) { // balik: lembar yang dibuka lagi habis ini, kalau ada
    if (typeof balik !== 'function') balik = null;
    var wadah = el('div'), terbuka = '';
    var geserPos = function (p, n) {
      var a = nabung(p) ? posTabungan() : posBelanja(), lain = nabung(p) ? posBelanja() : posTabungan(), i = a.indexOf(p); if (!a[i + n]) return;
      a[i] = a[i + n]; a[i + n] = p; data.urut = a.concat(lain, data.sembunyi); simpan(); gambarPos();
      var e = wadah.querySelectorAll('[data-pos]'); e = Array.from(e).filter(function (x) { return x.dataset.pos === p; })[0]; var b = e.querySelectorAll('.bulat')[n < 0 ? 0 : 1]; (b.disabled ? e.querySelector('.nama-pos') : b).focus({ preventScroll: true }); gerak(e, [{ transform: 'translateY(' + n * -40 + 'px)' }, { transform: 'none' }], 'cepat');
    };
    var centang = function (t, v, f) { return el('label', { kelas: 'pilih' }, el('input', { type: 'checkbox', checked: v, on: { change: function () { f(this.checked); data.umum = false; simpan(); gambarPos(); } } }), el('span', { teks: t })); };
    var ubahan = function (p) {
      var i = el('input', { type: 'text', value: namaPos(p), autocomplete: 'off', spellcheck: 'false', maxLength: 40, on: { change: function () {
        var s = i.value.trim(), q = s && pemakai(s, p); if (s === namaPos(p)) return i.classList.remove('galat');
        if (!s || q || s === '__proto__' || s === 'constructor' || s === 'prototype') { i.classList.add('galat'); getar('salah'); return roti(q ? tr('Nama itu udah dipakai pos {0}.', namaPos(q)) : tr('Namanya jangan kosong.')); }
        if (s === p || (punya(Bahasa.pos, p) && s === Bahasa.pos[p])) delete data.nama[p]; else data.nama[p] = s;
        data.umum = false; simpan(); setTimeout(gambarPos);
      } } });
      return el('div', { kelas: 'isian' }, el('label', { kelas: 'penuh' }, tr('Nama pos'), i), el('div', { kelas: 'penuh' }, nabung(p) ? '' : centang(tr('Tagihan tetap, gak masuk jatah harian'), tetap(p), function (v) { data.tetap[p] = v; }),
        centang(tr('Tampilin di pilihan'), !tersembunyi(p), function (v) { data.sembunyi = data.sembunyi.filter(function (x) { return x !== p; }); if (!v) data.sembunyi.push(p); })));
    };
    var baris = function (p, i, a) {
      var sm = tersembunyi(p), buka = terbuka === p;
      return el('div', { kelas: 'pos', 'data-pos': p, 'data-lipat': '' }, el('div', { kelas: 'pos-b' }, el('button', { type: 'button', kelas: 'nama-pos', 'aria-expanded': String(buka), on: { click: function () { var lama = wadah.querySelector('.nama-pos[aria-expanded=true]'); if (lama && lama !== this) lipatBaris(lama, false); terbuka = terbuka === p ? '' : p; lipatBaris(this, !!terbuka, function () { return ubahan(p); }); } } }, el('b', { teks: namaPos(p) }), el('span', { kelas: 'kecil', teks: nabung(p) ? tr('Tabungan') : tetap(p) ? tr('Tetap') : tr('Harian') })),
        sm ? '' : tb('', 'bulat nada', function () { geserPos(p, -1); }, { 'aria-label': tr('Naikin {0}', namaPos(p)), disabled: !i }, 'atas'), sm ? '' : tb('', 'bulat nada', function () { geserPos(p, 1); }, { 'aria-label': tr('Turunin {0}', namaPos(p)), disabled: i === a.length - 1 }, 'bawah')), buka ? el('div', { kelas: 'lipat' }, ubahan(p)) : '');
    };
    function gambarPos() {
      var bagian = function (j, a) { return a.length ? el('section', { kelas: 'hari' }, el('div', { kelas: 'hari-j' }, el('span', { teks: j })), el('div', { kelas: 'daftar' }, a.map(baris))) : ''; };
      wadah.replaceChildren(bagian(tr('Pengeluaran'), posBelanja()), bagian(tr('Tabungan'), posTabungan()), bagian(tr('Disembunyiin'), tiapPos().filter(tersembunyi)), el('div', { kelas: 'blok' }, el('h2', { teks: tr('Tambah pos') }), isianPos(gambarPos)));
    }
    gambarPos(); lembar(tr('Atur pos'), [el('p', { kelas: 'kecil', teks: tr('Pencet namanya buat ganti nama, jenis, atau nyembunyiin. Catatan yang udah ada tetep aman.') }), S.url ? el('p', { kelas: 'kecil', teks: tr('Nama di sheet gak ikut keganti. Kalau mau sama, ganti juga di sana.') }) : '', wadah], tb(tr('Selesai'), 'utama besar', function () { tutup(); }),
      function () { if (wadah.contains(document.activeElement)) document.activeElement.blur(); if (balik) { balik(); return false; } }); lapis[lapis.length - 1].penting = false;
  }
  function blokBank() {
    var b = el('select', { kelas: 'kotak', 'aria-label': tr('Bank kamu'), on: { change: function () { data.bank = b.value; simpan(); segarSetel('bank'); } } }, el('option', { value: '', teks: tr('Belum dipilih') }), Urai.BANK.map(function (n) { return el('option', { value: n, teks: n }); })); b.value = data.bank;
    var a = kolomAngka({ kelas: 'kotak', value: data.admin ? rb(data.admin) : '', 'aria-label': tr('Biaya transfer ke bank lain (Rp)'), on: { change: function () { data.admin = Math.min(1e6, nilai(a)); a.value = data.admin ? rb(data.admin) : ''; simpan(); segarSetel('bank'); } } });
    return [el('p', { kelas: 'kecil', teks: tr('Transfer ke bank lain otomatis dapet baris biaya sendiri. Sesama bank nggak.') }), el('label', {}, tr('Bank kamu'), b), el('label', { kelas: 'jarak' }, tr('Biaya transfer ke bank lain (Rp)'), a), el('p', { kelas: 'kecil', teks: tr('Kosongin kalau gratis.') })];
  }

  // ---------- Cadangan & salin ----------
  // ---------- Setelan: daftar ringkas, satu baris kebuka dalam satu waktu ----------
  var setelBuka = '';
  function ketSetel(k) {
    if (k === 'sheet') return !S.url ? tr('Belum nyambung') : skripLama() ? tr('Nyambung, skripnya versi lama') : S.otomatis ? tr('Nyambung, otomatis') : tr('Nyambung, kirim manual');
    if (k === 'salin') { var n = belanja(data.trx).filter(function (t) { return !t.salin; }).length; return n ? tr('{0} belum disalin', n) : tr('Udah disalin semua'); }
    if (k === 'excel') return tr('Simpan ke HP, ubah, terus buka lagi');
    if (k === 'cadangan' && folder.keadaan) return folder.keadaan === 'jalan' ? tr('Otomatis ke folder {0}', Folder.ada().h.name) : folder.keadaan === 'izin' ? tr('Nunggu diizinin buat folder {0}', Folder.ada().h.name) : tr('Folder cadangan perlu dicek');
    if (k === 'cadangan') return data.cadangan ? tr('Terakhir disimpan {0}.', tglPendek(new Date(data.cadangan))).replace(/\.$/, '') : tr('Belum pernah disimpan.').replace(/\.$/, '');
    if (k === 'pos') return tr('{0} pengeluaran, {1} tabungan', posBelanja().length, posTabungan().length);
    if (k === 'rutin') return data.rutin.length ? tr('{0} tagihan diingetin tiap bulan.', data.rutin.length).replace(/\.$/, '') : tr('Belum ada tagihan');
    if (k === 'bank') return (data.bank || tr('Bank belum dipilih')) + ', ' + (data.admin ? rp(data.admin) : tr('gratis'));
    if (k === 'tunai') return rp(saldoTunai());
    if (k === 'bahasa') return data.bahasa === 'en' ? 'English' : 'Indonesia';
    if (k === 'tema') return data.tema === 'terang' ? tr('Terang') : data.tema === 'gelap' ? tr('Gelap') : tr('Ikut HP');
    if (k === 'warna') { if (data.ikutHP && ronaHP() !== null) return tr('Ikut wallpaper'); var w = Object.keys(WARNA).filter(function (n) { return WARNA[n] === data.warna; })[0]; return w ? tr(w) : tr('Dari gambar'); }
    if (k === 'panduan') return tr('Screenshot, scan struk, dan ketik cepat');
    if (k === 'versi') return tr('Cek versi baru');
    return tr('Catatan, anggaran, dan tagihan di HP ini');
  }
  function segarSetel(k) { var e = panel.data.querySelector('[data-setel=' + k + '] i'); if (e) e.textContent = ketSetel(k); }
  var isiSetel = {};
  function lipatSetel(k) {
    var cari = function (x) { return panel.data.querySelector('[data-setel=' + x + ']'); }, b = cari(k); if (setelBuka && setelBuka !== k) lipatBaris(cari(setelBuka), false);
    setelBuka = setelBuka === k ? '' : k; var janji = lipatBaris(b, !!setelBuka, function () { return el('div', { kelas: 'setel-isi' }, isiSetel[k]()); }); if (setelBuka) ikutin(b.parentNode, janji);
  }
  function layarData() {
    var bl = belanja(data.trx), sm = simpanan(data.trx), baruB = bl.filter(function (t) { return !t.salin; }).length, baruT = sm.filter(function (t) { return !t.salin; }).length, per = periode(0), n = bl.filter(per.ada).length;
    var pilih = el('select', { kelas: 'kotak', 'aria-label': tr('Catatan yang diambil') }, el('option', { value: 'belum', teks: tr('Pengeluaran yang belum disalin ({0})', baruB) }), el('option', { value: 'ini', teks: tr('Pengeluaran periode ini ({0})', n) }), el('option', { value: 'semua', teks: tr('Semua pengeluaran ({0})', bl.length) }), el('option', { value: 'tab', teks: tr('Tabungan yang belum disalin ({0})', baruT) }), el('option', { value: 'tabs', teks: tr('Semua tabungan ({0})', sm.length) }));
    var ambil = function () { return (pilih.value.slice(0, 3) === 'tab' ? sm : bl).filter(function (t) { return pilih.value === 'semua' || pilih.value === 'tabs' || (pilih.value === 'ini' ? per.ada(t) : !t.salin); }).sort(function (a, b) { return a.tgl < b.tgl ? -1 : a.tgl > b.tgl ? 1 : a.ubah - b.ubah; }); };
    var teks = el('textarea', { kelas: 'kotak', autocomplete: 'off', spellcheck: 'false', 'aria-label': tr('Isi cadangan') });
    // Tiap baris nunjukin isinya sekarang, rinciannya baru kebuka kalau dipencet.
    var ISI = {
      sheet: blokSambungan,
      excel: blokExcel,
      salin: function () { return [el('p', { kelas: 'kecil', teks: tr('Urutan kolomnya Keterangan, Tanggal, Pos, Jumlah, Catatan. Salin, terus tempel di sel Keterangan yang kosong. Tabungan gak ikut kesalin, ambilnya lewat pilihan sendiri.') }), pilih,
        el('div', { kelas: 'baris-tb' }, tb(tr('Salin baris'), 'utama', async function () {
          var a = ambil(); if (!a.length) return roti(tr('Gak ada catatan buat disalin.'));
          if (!await salinTeks(a.map(function (t) { return kolom(t).map(function (s) { return String(s).replace(/[\t\r\n]+/g, ' '); }).join('\t'); }).join('\n'))) return roti(tr('Gagal nyalin. Pakai unduh CSV aja.'));
          var tadi = a.filter(function (t) { return !t.salin; }); tadi.forEach(function (t) { t.salin = true; }); simpan(); gambar();
          roti(tr('{0} catatan disalin.', a.length), tadi.length ? tr('Belum ketempel') : '', function () { tadi.forEach(function (t) { t.salin = false; }); simpan(); gambar(); });
        }), tb(tr('Unduh CSV'), 'nada', function () {
          var a = ambil(); if (!a.length) return roti(tr('Gak ada catatan buat diunduh.'));
          unduh('pengeluaran-' + iso(new Date()) + '.csv', '\ufeff' + [['Keterangan', 'Tanggal', 'Pos', 'Jumlah', 'Catatan']].concat(a.map(kolom)).map(function (b) { return b.map(function (s) { s = String(s); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(','); }).join('\r\n'), 'text/csv');
        }))]; },
      cadangan: function () { return [el('p', { kelas: 'kecil', teks: window.HP && Folder.ada() ? tr('Catatanmu ada di dalam aplikasi ini, dan salinannya di folder pilihanmu.') : window.HP ? tr('Catatan ini cuma ada di dalam aplikasi ini. Kalau aplikasinya dicopot atau HP ganti, balikinnya dari berkas cadangan. ') : tr('Catatan ini cuma ada di Chrome HP ini. Kalau data Chrome dihapus atau HP ganti, balikinnya dari berkas cadangan. ') }),
        el('label', { kelas: 'pilih', id: 'kunci-cadangan' }, el('input', { type: 'checkbox', checked: pakaiKunci, on: { change: function () { pakaiKunci = this.checked; } } }), el('span', { teks: tr('Kunci pakai passphrase') })),
        el('div', { kelas: 'baris-tb' }, tb(tr('Simpan cadangan'), 'utama', function () { (pakaiKunci ? cadanganTerkunci : simpanCadangan)(); }), tb(tr('Buka cadangan'), 'nada', function () { $('pulih').click(); })), window.HP ? tb(tr('Simpan ke…'), 'teks', function () { (pakaiKunci ? cadanganTerkunci : cadanganKe)(); }) : '', blokFolder(),
        salinan.length ? el('div', { kelas: 'info', id: 'salinan-rusak' }, el('span', { teks: tr('Ada salinan data lama yang rusak. Hapus kalau udah gak perlu.') }), el('div', { kelas: 'baris-tb' }, tb(tr('Unduh salinannya'), 'teks', function () { salinan.forEach(function (x) { unduhMentah(x.mentah); }); }), rusak ? '' : tb(tr('Hapus salinannya'), 'teks merah', async function () { if (!confirm(tr('Hapus salinan data lama dari HP ini?'))) return; for (var i = 0; i < salinan.length; i++) try { await Simpanan.buang(salinan[i].kunci); } catch (e) {} await bacaSalinan(); gambar(); }))) : '',
        el('details', {}, el('summary', { teks: tr('Tombolnya gak jalan?') }), el('p', { kelas: 'kecil', teks: tr('Salin isi cadangan lalu simpan di catatan HP. Buat balikin, tempel di kotak ini.') }), tb(tr('Salin isi cadangan'), 'nada', async function () { teks.value = isiCadangan(); roti(await salinTeks(teks.value) ? tr('Isi cadangan disalin.') : tr('Isi cadangan ada di kotak, salin manual ya.')); }), teks, el('div', { kelas: 'baris-tb' }, tb(tr('Balikin dari teks ini'), 'nada', function () { pulihkan(teks.value); })))]; },
      bank: blokBank,
      bahasa: function () { return [el('p', { kelas: 'kecil', teks: tr('Pilih bahasa tampilan. Catatan, sheet, dan cadanganmu gak berubah.') }),
        el('div', { kelas: 'baris-tb', role: 'radiogroup', 'aria-label': 'Bahasa / Language' }, [['id', 'Indonesia'], ['en', 'English']].map(function (b) { var ini = data.bahasa === b[0]; return tb(b[1], ini ? 'utama' : 'nada', function () { gantiBahasa(b[0]); }, { role: 'radio', 'aria-checked': String(ini), lang: b[0] }, ini ? 'cek' : ''); }))]; },
      tema: function () { return [el('div', { kelas: 'baris-tb', role: 'radiogroup', 'aria-label': tr('Tema') }, [['', tr('Ikut HP')], ['terang', tr('Terang')], ['gelap', tr('Gelap')]].map(function (b) { var ini = (data.tema || '') === b[0]; return tb(b[1], ini ? 'utama' : 'nada', function () { if (b[0]) data.tema = b[0]; else delete data.tema; simpan(); warnai(); gambar(); var t = document.querySelector('#tema [aria-checked=true]'); if (t) t.focus({ preventScroll: true }); }, { role: 'radio', 'aria-checked': String(ini) }, ini ? 'cek' : ''); }))]; },
      warna: function () { var bisa = ronaHP() !== null, ikut = bisa && data.ikutHP; return [el('p', { kelas: 'kecil', teks: bisa ? tr('Ikut warna wallpaper HP-mu, atau pilih sendiri.') : tr('Halaman ini gak bisa ngintip wallpaper HP. Pilih warna sendiri, atau ambil dari gambar wallpaper-mu.') }),
        bisa ? tb(tr('Ikut wallpaper'), (ikut ? 'utama' : 'nada') + ' ikut-hp', function () { gantiWarna('hp'); }, { 'aria-pressed': String(ikut) }, ikut ? 'cek' : 'warna') : '',
        el('div', { kelas: 'warna', role: 'radiogroup', 'aria-label': tr('Warna') }, Object.keys(WARNA).map(function (n) { var b = el('button', { type: 'button', role: 'radio', 'aria-checked': String(!ikut && data.warna === WARNA[n]), 'aria-label': tr(n), on: { click: function () { gantiWarna(WARNA[n]); } } }, !ikut && data.warna === WARNA[n] ? ikon('cek') : ''); b.style.setProperty('--h', WARNA[n]); return b; })),
        el('label', { kelas: 'tb nada pilih-g' }, ikon('gambar'), el('span', { teks: tr('Ambil dari gambar') }), el('input', { type: 'file', accept: 'image/*', kelas: 'berkas', id: 'wallpaper', on: { change: async function () { var f = this.files[0]; this.value = ''; if (!f) return; try { var m = await Pembaca.muat(f), h = await ronaGambar(m.url); if (m.url.slice(0, 5) === 'blob:') URL.revokeObjectURL(m.url); if (h === null) return roti(tr('Gambarnya hampir hitam putih, pilih yang lebih berwarna.')); gantiWarna(h); } catch (e) { roti(pesanGalat(e)); } } } }))]; },
      hapus: function () { return [el('p', { kelas: 'kecil', teks: tr('Semua catatan, anggaran, dan tagihan rutin di HP ini dihapus, pengaturan posnya tetep. Simpan cadangan dulu kalau masih perlu.') }), tb(tr('Hapus semua catatan'), 'nada merah', function () { if (!confirm(tr('Hapus {0} catatan, semua anggaran, target, dan tagihan rutin dari HP ini?', data.trx.length))) return; var d0 = data; data = Object.assign(baru(), { warna: d0.warna, ikutHP: d0.ikutHP, bahasa: d0.bahasa, tambahan: d0.tambahan, dibuang: d0.dibuang, getar: d0.getar }); if (d0.tema) data.tema = d0.tema; ATUR.forEach(function (k) { data[k] = d0[k]; }); simpan(); gambar(); roti(tr('Semua catatan dihapus.')); })]; }
    };
    isiSetel = ISI;
    var baris = function (k, judul, f) {
      var buka = setelBuka === k, lipat = !!ISI[k];
      return el('div', { id: k === 'rutin' ? null : k, 'data-lipat': '' }, el('button', { type: 'button', kelas: 'setel' + (k === 'hapus' ? ' merah' : ''), 'data-setel': k, 'aria-expanded': lipat ? String(buka) : null, on: { click: f || function () { lipatSetel(k); } } }, ikon(k), el('span', {}, el('b', { teks: judul }), el('i', { teks: ketSetel(k) })), k === 'versi' ? '' : ikon(lipat ? 'bawah' : 'kanan')), buka ? el('div', { kelas: 'lipat' }, el('div', { kelas: 'setel-isi' }, ISI[k]())) : '');
    };
    var bagian = function (j, a) { return el('section', { kelas: 'kelompok' }, el('h2', { kelas: 'hari-j', teks: j }), el('div', { kelas: 'daftar' }, a)); };
    return [el('h1', { kelas: 'judul', teks: tr('Setelan') }),
      NET ? bagian('Google Sheets', [baris('sheet', tr('Sambungan')), baris('salin', tr('Salin manual'))]) : '',
      bagian(tr('Pencatatan'), [baris('pos', tr('Pos'), aturPos), baris('rutin', tr('Pengeluaran rutin'), aturRutin), baris('tunai', tr('Uang tunai'), bukaDompet), baris('bank', tr('Bank dan biaya transfer'))]),
      // Judulnya dua bahasa, biar tetep ketemu kalau bahasa yang kepasang gak dimengerti.
      bagian(tr('Tampilan'), [baris('bahasa', 'Bahasa / Language'), baris('tema', tr('Tema')), baris('warna', tr('Warna')),
        navigator.vibrate ? el('div', { id: 'getaran' }, el('label', { kelas: 'setel pilih' }, ikon('getar'), el('span', {}, el('b', { teks: tr('Getaran') }), el('i', { teks: tr('Waktu dipencet, disimpan, atau ada yang salah') })), el('input', { type: 'checkbox', checked: data.getar, on: { change: function () { data.getar = this.checked; simpan(); getar('jadi'); } } }))) : '']),
      bagian(tr('Data dan aplikasi'), [baris('cadangan', tr('Cadangan')), baris('excel', 'Excel'), NET ? '' : baris('salin', tr('Salin ke tabel')), baris('panduan', tr('Cara pakai'), bukaPanduan), baris('versi', tr('Versi {0}', NOMOR + CLOUD + VERSI.slice(NOMOR.length).replace(/[A-Z][a-z]+/, function (b) { return tr(b); })), window.HP ? function () { HP.rilis(); } : /^https?:$/.test(location.protocol) ? cekVersi : function () {}), baris('hapus', tr('Hapus semua'))]),
      el('p', { kelas: 'kecil kosong', teks: !NET ? tr('Aplikasi ini gak punya izin internet, jadi gak bisa ngirim apa pun. Kalau kamu pencet Cari di Google atau Cek versi baru, yang kebuka browser HP-mu.') : tr('Halaman ini jalan tanpa internet. Screenshot dibaca di HP dan gak disimpan. Yang keluar cuma dua: nama toko kalau kamu pencet Cari di Google, dan baris pengeluaran ke sheet kamu sendiri kalau udah kamu sambungin.') + ' ' + tr('Kalau nyalin teksnya pakai Google Lens, gambarnya bisa kekirim ke Google.') })];
  }
  function gantiBahasa(b) { data.bahasa = b; simpan(); bahasai(); $('roti').hidden = true; gambar(); var t = document.querySelector('#bahasa [aria-checked=true]'); if (t) t.focus({ preventScroll: true }); }
  function gantiWarna(h) { if (h === 'hp') data.ikutHP = true; else { data.warna = h; data.ikutHP = false; } simpan(); warnai(); gambar(); }
  function okl(r, g, b) {
    var l = function (v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; r = l(r); g = l(g); b = l(b);
    var L = Math.cbrt(.4122 * r + .5363 * g + .0515 * b), M = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), S = Math.cbrt(.0883 * r + .2817 * g + .6300 * b), A = 1.978 * L - 2.4286 * M + .4506 * S, B = .0259 * L + .7828 * M - .8087 * S;
    return { rona: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360, pekat: Math.hypot(A, B) };
  }
  // Rona paling dominan dari sebuah gambar, dihitung di HP.
  async function ronaGambar(url) {
    var i = new Image(); i.src = url; await i.decode();
    var k = document.createElement('canvas'), n = 64; k.width = k.height = n; var c = k.getContext('2d'); c.drawImage(i, 0, 0, n, n);
    var d = c.getImageData(0, 0, n, n).data, bak = new Float64Array(36), x;
    for (x = 0; x < d.length; x += 4) {
      var o = okl(d[x], d[x + 1], d[x + 2]); if (o.pekat > .035) bak[Math.floor(o.rona / 10) % 36] += o.pekat;
    }
    var m = 0; for (x = 0; x < 36; x++) if (bak[x] + (bak[(x + 1) % 36] + bak[(x + 35) % 36]) / 2 > bak[m] + (bak[(m + 1) % 36] + bak[(m + 35) % 36]) / 2) m = x;
    return bak[m] > 2 ? m * 10 + 5 : null;
  }
  // Teks yang diawali tanda rumus dikasih kutip supaya spreadsheet gak ngejalanin.
  function kolom(t) { var aman = function (s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }; return [aman(t.nama), t.tgl, aman(keSheet(t.pos)), t.jml, aman(t.cat)]; }
  async function salinTeks(s) {
    try { await navigator.clipboard.writeText(s); return true; } catch (e) {}
    var a = el('textarea', { value: s, readOnly: true }); a.style.position = 'fixed'; a.style.top = '0'; a.style.opacity = '0'; document.body.append(a); a.select(); a.setSelectionRange(0, s.length);
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok;
  }
  function unduh(nama, isi, jenis) {
    if (window.HP) { var ok = HP.unduh(nama, isi, jenis); roti(ok ? tr('Udah disimpan di folder Download.') : tr('Gagal disimpan ke folder Download. Cek memorinya masih cukup.')); return ok; }
    var u = URL.createObjectURL(new Blob([isi], { type: jenis })), a = el('a', { href: u, download: nama }); document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); return true;
  }
  // Kalau nyambung ke sheet, anggarannya ada di sana. Ditulis ke tempat anggaran biasa, jadi app yang gak nyambung dan versi lama juga ngerti.
  function bekalSheet() {
    if (!S.url || !A) return null;
    var r = { anggaran: Object.assign({}, data.anggaran), tambahan: data.tambahan.slice(), angSheet: { a: A.a, pos: {} } }, m = +A.a.slice(8), ada = tiapPos();
    A.pos.forEach(function (x) { var p = dariSheet(x.pos); if (!p || nabung(p)) return; if (!(x.anggaran > 0)) { delete r.anggaran[p]; return; } r.anggaran[p] = r.angSheet.pos[p] = Math.round(x.anggaran); if (ada.indexOf(p) < 0 && r.tambahan.indexOf(p) < 0) r.tambahan.push(p); });
    if (m <= 28) r.mulai = m; return r;
  }
  function isiCadangan() { return JSON.stringify(Object.assign({ aplikasi: 'catatan-pengeluaran' }, data, bekalSheet())); }
  // Yang diisi sendiri di HP ini menang. Yang dulu datang dari sheet dan belum diubah ikut angka yang lebih baru. Balikannya: berapa yang berubah.
  function pakaiAnggaran(o) {
    var lama = data.angSheet, baru_ = o.angSheet, segar = baru_ && (!lama || baru_.a >= lama.a), n = 0, asli = function (p) { return lama && lama.pos[p] === data.anggaran[p]; };
    Object.keys(o.anggaran).forEach(function (p) { if (data.anggaran[p] === o.anggaran[p] || (data.anggaran[p] && !(segar && asli(p)))) return; data.anggaran[p] = o.anggaran[p]; n++; });
    if (segar) { if (lama) Object.keys(lama.pos).forEach(function (p) { if (asli(p) && !baru_.pos[p] && !o.anggaran[p]) { delete data.anggaran[p]; n++; } }); data.angSheet = baru_; }
    return n;
  }
  function simpanCadangan() { if (!unduh('cadangan-pengeluaran-' + iso(new Date()) + '.json', isiCadangan(), 'application/json')) return; data.cadangan = Date.now(); simpan(); if (!Simpanan.cara) belumDisimpan = false; gambar(); roti(tr('Cadangan diunduh. Cek di folder Download.')); }
  // Cuma di APK: tempatnya dipilih lewat layar Android, termasuk Drive kalau aplikasinya ada di HP.
  async function simpanKe(nama, isi) { try { await mintaHP('simpan', nama, isi); return true; } catch (e) { if (e.name !== 'AbortError') roti(tr('Gagal disimpan ke situ. Coba tempat lain.')); return false; } }
  async function cadanganKe() { if (!await simpanKe('cadangan-pengeluaran-' + iso(new Date()) + '.json', isiCadangan())) return; data.cadangan = Date.now(); await simpan(); gambar(); roti(tr('Cadangannya udah disimpan.')); }
  // ---------- Excel ----------
  // Susunan, nama berkas, dan rumusnya sengaja sama persis kayak file yang dibikin buatSheet di Code.gs: satu berkas satu periode.
  // Jadi habis diunggah dan dijadiin Google Sheets, skripnya langsung ngenalin. Kalau salah satunya diubah, ubah dua-duanya.
  var NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], KEPALA_S = ['Keterangan', 'Tanggal', 'Pos', 'Jumlah', 'Catatan'], RINCI_S = ['Pajak & biaya', 'Diskon struk'];
  function periodeSheet(hari, m) {
    var t = hari.split('-').map(Number), b = t[1] - 1 - (t[2] < m ? 1 : 0), a = new Date(Date.UTC(t[0], b, m)), z = new Date(Date.UTC(t[0], b + 1, m - 1)), g = function (x) { return x.getUTCDate() + ' ' + NAMA_BULAN[x.getUTCMonth()].slice(0, 3); }, i = function (x) { return x.toISOString().slice(0, 10); };
    return { a: i(a), z: i(z), tab: g(a) + ' - ' + g(z), nama: 'Keuangan ' + NAMA_BULAN[z.getUTCMonth()] + ' ' + z.getUTCFullYear() + ' (' + g(a) + ' - ' + g(z) + ')' };
  }
  // Teksnya dirapiin kayak waktu dikirim ke sheet: awalan rumus dibuang, ganti baris jadi spasi.
  function teksSheet(s, n) { return Excel.bersih(s || '').replace(/[\u0000-\u001f]+/g, ' ').replace(/^[\s=+\-@']+/, '').trim().slice(0, n); }
  function ketSheet(s) { return teksSheet(s, 200) || 'Tanpa keterangan'; }
  // Kalau nyambung ke sheet, anggaran pengeluarannya ikut angka di sana.
  function anggaranKini() { return (bekalSheet() || data).anggaran; }
  function sidikRinci(t) { return t.brg && t.brg.length ? Excel.sidik(JSON.stringify([rapiBrg(t.brg).map(function (y) { return Object.assign({}, y, { n: teksSheet(y.n, 80) }); }), t.pjk || 0, t.pot || 0])) : 0; }
  function periodeExcel() {
    var m = (bekalSheet() || {}).mulai || data.mulai, h = {}, kini = periodeSheet(iso(new Date()), m); h[kini.a] = Object.assign(kini, { trx: [] });
    data.trx.forEach(function (t) { var p = periodeSheet(t.tgl, m); (h[p.a] = h[p.a] || Object.assign(p, { trx: [] })).trx.push(t); });
    return Object.keys(h).sort().reverse().map(function (k) { return h[k]; });
  }
  function isiExcel(per) {
    var g = function (v, gaya, rumus) { return { v: v, g: gaya, rumus: rumus }; }, kep = function (a) { return a.map(function (x) { return g(x, 'kepala'); }); }, ang = anggaranKini(), kode = [], pakai = {}, pos = [];
    var a = per.trx.slice().sort(function (x, y) { return x.tgl < y.tgl ? -1 : x.tgl > y.tgl ? 1 : x.ubah - y.ubah; }), bl = belanja(a), sm = simpanan(a);
    bl.forEach(function (t) { pakai[t.pos] = (pakai[t.pos] || 0) + t.jml; });
    (S.url && A ? A.pos.map(function (x) { return dariSheet(x.pos); }) : []).concat(posBelanja(), Object.keys(ang).filter(function (p) { return ang[p] && !tersembunyi(p); }), Object.keys(pakai)).forEach(function (p) { if (p && !nabung(p) && pos.indexOf(p) < 0) pos.push(p); });
    var catat = function (b, tab, t) { var x = [ketSheet(t.nama), t.tgl, keSheet(t.pos), t.jml, teksSheet(t.cat, 500)]; b.push([x[0], { tgl: x[1], g: 'tgl' }, x[2], g(x[3], 'rp'), x[4]]); kode.push([t.id, b.length, JSON.stringify([tab].concat(x, sidikRinci(t)))]); };
    var awal = 5, total = awal + pos.length, kp = total + 3, ujung = Math.max(5000, kp + bl.length + 2000), jA = 0, jP = 0;
    var b = [[g(per.nama, 'judul')], ['Anggaran diisi sendiri. Terpakai dan Sisa kehitung dari Catatan transaksi di bawah.'], [], kep(['Pos', 'Anggaran', 'Terpakai', 'Sisa'])];
    pos.forEach(function (p, i) { var r = awal + i, n = tersembunyi(p) ? 0 : ang[p] || 0, q = pakai[p] || 0; jA += n; jP += q; b.push([keSheet(p), g(n, 'ang'), g(q, 'ang', 'SUMIF(C$' + kp + ':C$' + ujung + ',A' + r + ',D$' + kp + ':D$' + ujung + ')'), g(n - q, 'ang', 'B' + r + '-C' + r)]); });
    b.push([g('Total', 'tebal')].concat([['B', jA], ['C', jP], ['D', jA - jP]].map(function (x) { return g(x[1], 'angTebal', 'SUM(' + x[0] + awal + ':' + x[0] + (total - 1) + ')'); })), [], [g('Catatan transaksi', 'tebal')], kep(KEPALA_S));
    bl.forEach(function (t) { catat(b, 0, t); });
    var L = [31, 17, 23, 17, 31], tab = [{ nama: per.tab, lebar: L, kolom: ['', 'tgl', '', 'rp', ''], baris: b }];
    // Tiga tab ini gak ada di sheet. Judul kolomnya sengaja beda, soalnya skrip nolak kalau tabel transaksinya lebih dari satu.
    var pt = posTabungan().filter(function (p) { return data.target[p] || sm.some(function (t) { return t.pos === p; }); });
    if (pt.length) {
      var s = [[g('Tabungan', 'judul')], [], kep(['Pos', 'Target per bulan', 'Disimpan'])]; pt.forEach(function (p) { s.push([keSheet(p), g(data.target[p] || 0, 'ang'), g(jumlah(sm.filter(function (t) { return t.pos === p; })), 'ang', 'SUMIF(C$' + (pt.length + 6) + ':C$5000,A' + (s.length + 1) + ',D$' + (pt.length + 6) + ':D$5000)')]); });
      s.push([], [g('Catatan tabungan', 'tebal')], kep(['Disimpan buat', 'Tanggal', 'Pos', 'Jumlah', 'Catatan'])); sm.forEach(function (t) { catat(s, 1, t); }); tab.push({ nama: 'Tabungan', lebar: L, kolom: ['', 'tgl', '', 'rp', ''], baris: s });
    }
    var brg = [kep(['Barang', 'Tanggal', 'Dari catatan', 'Banyaknya', 'Satuan', 'Harga', 'Diskon', 'Dibayar', 'Kode'])];
    bl.forEach(function (t) {
      if (!t.brg || !t.brg.length) return;
      var isi = function (n, q, s, h, d) { var r = brg.length + 1; brg.push([n, { tgl: t.tgl, g: 'tgl' }, ketSheet(t.nama), q, s, g(h, 'rp'), d ? g(d, 'rp') : '', g(h - d, 'rp', 'F' + r + '-G' + r), t.id]); };
      t.brg.forEach(function (y) { isi(teksSheet(y.n, 80), y.q, y.s, y.j + (y.d || 0), y.d || 0); }); if (t.pjk) isi(RINCI_S[0], '', '', t.pjk, 0); if (t.pot) isi(RINCI_S[1], '', '', 0, t.pot);
    });
    if (brg.length > 1) tab.push({ nama: 'Rincian barang', lebar: [34, 14, 30, 12, 10, 16, 14, 16, 18], baris: brg });
    // Isi aslinya disimpan di tab tersembunyi, jadi waktu dibuka lagi ketauan mana yang diubah di Excel.
    tab.push({ nama: 'Data aplikasi', sembunyi: true, lebar: [18, 8, 60], baris: [kep(['Kode', 'Baris', 'Isi'])].concat(kode) }); return Excel.buat(tab);
  }
  // Tempatnya dipilih sendiri tiap kali nyimpen. Satu berkas: layar simpan dari sistem. Lebih dari satu: pilih foldernya sekali.
  // Browser yang gak punya layar itu: masuk folder Download kayak biasa. Balikannya false kalau batal atau gagal.
  async function simpanExcel(a) {
    var nama = function (x) { return x.nama + '.xlsx'; }, kabar = a.length > 1 ? tr('{0} berkas Excel disimpan.', a.length) : tr('Excel-nya disimpan.');
    try {
      if (window.HP) {
        if (a.length > 1) await mintaHP('simpanBanyak', JSON.stringify(a.map(function (x) { return { nama: nama(x), isi: Excel.b64(isiExcel(x)) }; }))); else await mintaHP('simpanExcel', nama(a[0]), Excel.b64(isiExcel(a[0])));
      } else if (a.length > 1 && window.showDirectoryPicker) {
        var d = await showDirectoryPicker({ id: 'catat-yuk-excel', mode: 'readwrite', startIn: 'documents' });
        for (var i = 0; i < a.length; i++) { // yang udah ada gak ditimpa, siapa tau udah diubah di Excel
          var n = nama(a[i]); for (var k = 1; await d.getFileHandle(n).then(function () { return true; }, function (e) { if (e.name === 'NotFoundError') return false; throw e; }); k++) n = a[i].nama + ' (' + k + ').xlsx';
          await tulisKe(await d.getFileHandle(n, { create: true }), isiExcel(a[i]));
        }
      } else if (a.length === 1 && window.showSaveFilePicker) {
        var jenis = {}; jenis[Excel.JENIS] = ['.xlsx'];
        await tulisKe(await showSaveFilePicker({ id: 'catat-yuk-excel', suggestedName: nama(a[0]), startIn: 'documents', types: [{ description: 'Excel', accept: jenis }] }), isiExcel(a[0]));
      } else {
        for (var j = 0; j < a.length; j++) { if (j) await new Promise(function (ok) { setTimeout(ok, 500); }); if (!unduh(nama(a[j]), isiExcel(a[j]), Excel.JENIS)) return false; }
        kabar += ' ' + tr('Cek di folder Download.');
      }
    } catch (e) { if (e.name !== 'AbortError') roti(tr('Gagal disimpan ke situ. Coba tempat lain.')); return false; }
    var s = selesai(); if (s && a.some(function (x) { return x.a === s.per.a; })) await tandaiSelesai(s);
    roti(kabar); return true;
  }
  async function tulisKe(h, isi) { var w = await h.createWritable(); try { await w.write(isi); await w.close(); } catch (e) { try { await w.abort(); } catch (x) {} throw e; } }
  // Seminggu pertama di periode baru: diajak nyimpen Excel periode yang baru selesai. data.beres itu awal periode baru yang kartunya udah diurus.
  function selesai() {
    if (S.url) return null; // udah ada di sheet
    var hari = iso(new Date()), kini = periodeSheet(hari, data.mulai), lama = periodeSheet(iso(new Date(new Date(kini.a + 'T12:00').getTime() - 864e5)), data.mulai);
    if (data.beres === kini.a || (new Date(hari) - new Date(kini.a)) / 864e5 >= 7) return null;
    lama.trx = data.trx.filter(function (t) { return t.tgl >= lama.a && t.tgl <= lama.z; }); return lama.trx.length ? { per: lama, kini: kini.a } : null;
  }
  async function tandaiSelesai(s) { data.beres = s.kini; await simpan(); var e = $('selesai'); if (e) e.remove(); }
  function kartuSelesai() {
    var s = selesai(); if (!s) return '';
    var tg = function (i) { var t = i.split('-'); return +t[2] + ' ' + tr(BULAN[t[1] - 1]); };
    return el('section', { id: 'selesai', kelas: 'selesai' }, tb('', 'bulat nada', function () { tandaiSelesai(s); }, { 'aria-label': tr('Tutup') }, 'tutup'),
      el('h2', { teks: tr('Periode {0} udah selesai', tr(NAMA_BULAN[s.per.z.slice(5, 7) - 1])) }), el('p', { kelas: 'kecil', teks: tr('{0} sampai {1}', tg(s.per.a), tg(s.per.z)) + ', ' + tr('{0} catatan', s.per.trx.length) + ', ' + rp(jumlah(belanja(s.per.trx))) }),
      el('div', { kelas: 'baris-tb' }, tb(tr('Simpan Excel'), 'utama', async function () { var b = this; b.disabled = true; await simpanExcel([s.per]); b.disabled = false; }), tb(tr('Lihat ringkasan'), 'nada', function () { geser = -1; basi.ringkas = true; buka('ringkas'); })));
  }
  function blokExcel() {
    var per = periodeExcel(), pilih = el('select', { kelas: 'kotak', 'aria-label': tr('Periode yang diambil') }, per.map(function (p, i) { return el('option', { value: i, teks: p.nama.replace(/^Keuangan /, '') }); }), per.length > 1 ? el('option', { value: 'semua', teks: tr('Semua periode ({0} berkas)', per.length) }) : '');
    return [el('p', { kelas: 'kecil', teks: tr('Satu berkas buat satu periode, isi dan namanya sama kayak file di Google Sheets. Tempat nyimpennya kamu yang pilih, boleh diubah di Excel terus dibuka lagi di sini. Tagihan rutin, target akhir tabungan, dan pengaturan gak ikut, jadi tetep simpan cadangan juga.') }), pilih,
      el('div', { kelas: 'baris-tb' }, tb(tr('Simpan Excel'), 'utama', async function () {
        if (!data.trx.length && !Object.keys(anggaranKini()).length && !Object.keys(data.target).length) return roti(tr('Gak ada catatan buat diunduh.'));
        var a = pilih.value === 'semua' ? per : [per[+pilih.value]], b = this; b.disabled = true;
        await simpanExcel(a); b.disabled = false;
      }), tb(tr('Buka Excel'), 'nada', function () { $('pulih').click(); }))];
  }
  // Tabelnya dicari dari judul kolomnya, bukan dari nomor baris, jadi boleh digeser. Balikannya null kalau gak ada satu pun yang kenal.
  function uraiExcel(tab) {
    var KOL = { ket: 'Keterangan', sb: 'Disimpan buat', tgl: 'Tanggal', pos: 'Pos', jml: 'Jumlah', cat: 'Catatan', ang: 'Anggaran', pk: 'Terpakai', tgt: 'Target per bulan', kode: 'Kode', no: 'Baris', isi: 'Isi', brg: 'Barang', dari: 'Dari catatan', q: 'Banyaknya', s: 'Satuan', h: 'Harga', d: 'Diskon', j: 'Dibayar' };
    var nama = {}, r = { trx: [], brg: [], ang: [], kode: [], lewat: [] }, kenal = false, peta = {}, kini = iso(new Date()), TAB = /\b(tabungan|savings?)\b/i; Object.keys(KOL).forEach(function (k) { nama[KOL[k].toLowerCase()] = k; });
    tiapPos().forEach(function (p) { [keSheet(p), namaPos(p)].forEach(function (n) { n = n.toLowerCase(); if (!punya(peta, n)) peta[n] = p; }); }); tiapPos().forEach(function (p) { if (keSheet(p) === p || !punya(peta, p.toLowerCase())) peta[p.toLowerCase()] = p; });
    // Anggaran cuma diambil dari berkas yang paling baru, dan cuma kalau periodenya belum lewat. Yang lama gak boleh nimpa yang sekarang.
    var akhir = {}, paling = ''; tab.forEach(function (t) { if (t.f in akhir) return; var a1 = t.baris[0] && t.baris[0].sel.A, p = akhirSheet(typeof a1 === 'string' ? a1 : '') || akhirSheet(t.berkas); akhir[t.f] = p || kini; if (akhir[t.f] > paling) paling = akhir[t.f]; });
    var kosong = !Object.keys(data.anggaran).length && !Object.keys(data.target).length;
    tab.forEach(function (t) {
      var k = null, jenis = '', isi = function (b, n) { var x = k[n] ? b.sel[k[n]] : ''; return x === undefined ? '' : x; }, tk = function (b, n) { return Excel.bersih(isi(b, n)).trim(); }, lewat = function (b, s) { r.lewat.push(tr('Tab {0}, baris {1}: {2}', t.nama, b.no, s)); };
      t.baris.forEach(function (b) {
        var c = {}, n = 0; Object.keys(b.sel).forEach(function (a) { var x = b.sel[a], q = typeof x === 'string' && x.length < 20 ? nama[x.trim().toLowerCase()] : ''; if (q && !c[q]) { c[q] = a; n++; } });
        var j = n < 2 ? '' : c.kode && c.no && c.isi ? 'kode' : c.brg && c.dari ? 'brg' : (c.ket || c.sb) && c.tgl && c.jml ? 'trx' : c.pos && c.ang && c.pk ? 'ang' : c.pos && c.tgt ? 'tgt' : '';
        if (j) { k = c; jenis = j; kenal = true; return; } if (!jenis) return;
        if (jenis === 'kode') { try { var o = JSON.parse(isi(b, 'isi')); if (Array.isArray(o) && o.length === 7) r.kode.push({ f: t.f, kode: tk(b, 'kode'), no: +isi(b, 'no'), isi: o }); } catch (e) {} return; }
        if (jenis === 'brg') { if (tk(b, 'brg')) r.brg.push({ f: t.f, kode: tk(b, 'kode'), n: tk(b, 'brg'), tgl: Excel.tanggal(isi(b, 'tgl'), t.geser), dari: tk(b, 'dari'), q: isi(b, 'q'), s: tk(b, 's').toLowerCase(), h: Excel.jumlah(isi(b, 'h')) || 0, d: Excel.jumlah(isi(b, 'd')) || 0, j: isi(b, 'j') === '' ? NaN : Excel.jumlah(isi(b, 'j')) }); return; }
        var np = tk(b, 'pos').slice(0, 60), p = punya(peta, np.toLowerCase()) ? peta[np.toLowerCase()] : np, haram = /^(__proto__|constructor|prototype)$/.test(p), asing = tiapPos().indexOf(p) < 0 && !TAB.test(p);
        if (jenis !== 'trx') {
          if (!np || /^total$/i.test(np)) { jenis = ''; return; } var tgt = jenis === 'tgt', a = isi(b, tgt ? 'tgt' : 'ang'), m = Excel.jumlah(a); if (a === '' || akhir[t.f] !== paling || (paling < kini && !kosong)) return;
          if (haram) lewat(b, tr('posnya gak bisa dipakai')); else if (!(m >= 0 && m <= 1e12)) lewat(b, tr('jumlahnya kosong atau gak kebaca')); else if (tgt && asing) lewat(b, tr('pos tabungannya gak dikenal')); else if (tgt || !(nabung(p) || TAB.test(p))) r.ang.push({ pos: p, n: m, tab: tgt }); return;
        }
        if (isi(b, 'tgl') === '' && isi(b, 'jml') === '') return;
        var tgl = Excel.tanggal(isi(b, 'tgl'), t.geser), jml = Excel.jumlah(isi(b, 'jml')), sb = c.sb || k.sb, ket = tk(b, sb ? 'sb' : 'ket').slice(0, 200);
        var kenapa = !tgl ? tr('tanggalnya gak kebaca') : !(jml > 0 && jml <= 1e12) ? tr('jumlahnya kosong atau gak kebaca') : haram ? tr('posnya gak bisa dipakai') : sb && asing ? tr('pos tabungannya gak dikenal') : ''; if (kenapa) return lewat(b, kenapa);
        r.trx.push({ f: t.f, no: b.no, tab: sb ? 1 : 0, kode: tk(b, 'kode').slice(0, 40), nama: ket === 'Tanpa keterangan' ? '' : ket, tgl: tgl, pos: p, jml: jml, cat: tk(b, 'cat').slice(0, 500), mentah: [ket, tgl, np, jml, tk(b, 'cat').slice(0, 500)] });
      });
    });
    return kenal ? r : null;
  }
  function akhirSheet(s) { var m = /Keuangan\s+[A-Za-z]+\s+(\d{4})\s*\(\s*\d{1,2}\s+[A-Za-z]{3}[a-z]*\s*[-–—]\s*(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s*\)/.exec(s || ''); return m ? Excel.tanggal(m[2] + ' ' + m[3] + ' ' + m[1]) : ''; }
  // Tiap baris dicariin asalnya di tab tersembunyi. Yang isinya persis duluan, sisanya yang paling mirip: tiga dari empat kolom sama, atau dua kalau barisnya juga gak pindah.
  function asalExcel(r) {
    var laci = {}, sisa = []; r.kode.forEach(function (q) { var k = JSON.stringify([q.f].concat(q.isi.slice(0, 6))); (laci[k] = laci[k] || []).push(q); });
    r.trx.forEach(function (x) { if (x.kode) return; var a = laci[JSON.stringify([x.f, x.tab].concat(x.mentah))], q = a && a.filter(function (q) { return !q.pakai; }), y = q && (q.filter(function (q) { return q.no === x.no; })[0] || q[0]); if (y) { y.pakai = true; x.kode = y.kode; x.asal = y.isi; } else sisa.push(x); });
    var bebas = r.kode.filter(function (q) { return !q.pakai; }), calon = []; if (sisa.length * bebas.length > 4e6) return;
    sisa.forEach(function (x, i) { bebas.forEach(function (q) { if (q.f !== x.f || q.isi[0] !== x.tab) return; var n = 0; for (var c = 0; c < 4; c++) if (q.isi[c + 1] === x.mentah[c]) n++; if (n >= 3 || (n === 2 && q.no === x.no)) calon.push([n + (q.no === x.no ? .5 : 0) + (x.mentah[4] && x.mentah[4] === q.isi[5] ? .3 : 0), i, x, q]); }); });
    calon.sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).forEach(function (c) { if (c[2].asal || c[3].pakai) return; c[3].pakai = true; c[2].kode = c[3].kode; c[2].asal = c[3].isi; });
  }
  function bandingExcel(r) {
    asalExcel(r); var kunci = function (tgl, pos, jml, nm) { return JSON.stringify([tgl, pos, jml, ketSheet(nm)]); }, kode = {}, isi = {}, pakai = {}, h = { baru: [], beda: [], ang: [], ikutSheet: 0, sama: 0, lewat: r.lewat }, induk = {}, nama = {};
    data.trx.forEach(function (t) { kode[t.id] = t; var k = kunci(t.tgl, t.pos, t.jml, t.nama); (isi[k] = isi[k] || []).push(t); });
    r.trx.forEach(function (x) { if (x.kode && punya(kode, x.kode) && !pakai[x.kode]) { x.t = kode[x.kode]; pakai[x.kode] = true; } });
    r.trx.forEach(function (x) { if (x.t) return; var a = (isi[kunci(x.tgl, x.pos, x.jml, x.nama)] || []).filter(function (t) { return !pakai[t.id]; })[0]; if (a) { x.t = a; pakai[a.id] = true; } });
    r.trx.forEach(function (x) { if (x.kode && !punya(induk, x.kode)) induk[x.kode] = x; var n = x.f + '|' + x.tgl + '|' + x.mentah[0]; nama[n] = punya(nama, n) ? null : x; });
    r.brg.forEach(function (b) { var x = b.kode ? punya(induk, b.kode) && induk[b.kode] : nama[b.f + '|' + b.tgl + '|' + b.dari]; if (x) (x.brg = x.brg || []).push(b); });
    r.trx.forEach(function (x) {
      // Kolom yang gak disentuh di Excel dibiarin, siapa tau di HP udah diubah sesudah berkasnya disimpan.
      var t = x.t, q = x.asal, b = {}, k = [], sentuh = function (c) { return !t || !q || q[c + 1] !== x.mentah[c]; }, ada = function (n, l, w) { k.push([n, l || tr('kosong'), w || tr('kosong')]); };
      if (sentuh(0) && (!t || ketSheet(t.nama) !== ketSheet(x.nama))) { b.nama = x.nama; if (t) ada(tr('Keterangan'), t.nama, b.nama); }
      if (sentuh(1) && (!t || t.tgl !== x.tgl)) { b.tgl = x.tgl; if (t) ada(tr('Tanggal'), tglPendek(dariIso(t.tgl)) + ' ' + t.tgl.slice(0, 4), tglPendek(dariIso(b.tgl)) + ' ' + b.tgl.slice(0, 4)); }
      if (sentuh(2) && (!t || t.pos !== x.pos)) { b.pos = x.pos; if (t) ada(tr('Pos'), t.pos && namaPos(t.pos), b.pos && namaPos(b.pos)); }
      if (sentuh(3) && (!t || t.jml !== x.jml)) { b.jml = x.jml; if (t) ada(tr('Jumlah'), rp(t.jml), rp(b.jml)); }
      if (sentuh(4) && (!t || teksSheet(t.cat, 500) !== x.cat)) { b.cat = x.cat; if (t) ada(tr('Catatan'), t.cat, b.cat); }
      if (x.brg && !nabung(x.pos)) {
        var o = { pjk: 0, pot: 0 }, daftar = []; x.brg.forEach(function (y) { var j = isNaN(y.j) ? y.h - y.d : y.j; if (y.q === '' && y.n === RINCI_S[0]) o.pjk += j; else if (y.q === '' && y.n === RINCI_S[1]) o.pot -= j; else daftar.push({ n: y.n, q: typeof y.q === 'number' ? y.q : String(y.q).replace(',', '.'), s: y.s, j: j, d: y.d }); });
        o.brg = rapiBrg(daftar); o.pjk = Math.max(0, o.pjk); o.pot = Math.max(0, o.pot); var w = sidikRinci(o);
        if (w && (!t || (w !== sidikRinci(t) && (!q || w !== q[6])))) { b.brg = o.brg; b.pjk = o.pjk || undefined; b.pot = o.pot || undefined; if (t) ada(tr('Rincian barang'), tr('{0} barang', (t.brg || []).length), tr('{0} barang, diubah', b.brg.length)); }
      }
      if (!t) h.baru.push({ x: x, b: b }); else if (k.length) h.beda.push({ t: t, b: b, k: k }); else h.sama++;
    });
    var ang = anggaranKini(), tau = {}; r.ang.forEach(function (x) {
      if (punya(tau, x.pos)) return; tau[x.pos] = 1; var dulu = (x.tab ? data.target : ang)[x.pos] || 0; if (dulu === x.n) return;
      if (!x.tab && S.url && A) h.ikutSheet++; else h.ang.push({ pos: x.pos, tab: x.tab, dulu: dulu, n: x.n });
    });
    return h;
  }
  async function bukaExcel(fs) {
    var batal = false, judul = tr('Buka Excel'); lembar(judul, [memuat(tr('Baca Excel'))], null, function () { batal = true; }); lapis[lapis.length - 1].penting = false;
    var r = null; try { var tab = []; for (var i = 0; i < fs.length; i++) { if (fs[i].size > 30e6) throw new Error('besar'); (await Excel.baca(new Uint8Array(await fs[i].arrayBuffer()))).forEach(function (t) { t.f = i; t.berkas = fs[i].name; tab.push(t); }); } r = uraiExcel(tab); } catch (e) {} if (batal) return;
    if (!r) return lembar(judul, [el('p', { kelas: 'info', teks: !window.DecompressionStream ? tr('Chrome di HP ini terlalu lama buat buka Excel. Perbarui dulu Chrome dan Android System WebView di Play Store.') : tr('Itu bukan Excel dari aplikasi ini, atau berkasnya rusak. Harus ada tabel yang judul kolomnya Keterangan, Tanggal, Pos, Jumlah, Catatan.') })], tb(tr('Tutup'), 'utama besar', function () { tutup(); }));
    var h = bandingExcel(r), mau = { baru: h.baru.length > 0, beda: h.beda.length > 0, ang: h.ang.length > 0 }, tbl = tb('-', 'utama besar', function () { this.disabled = true; terapkanExcel(mau.baru ? h.baru : [], mau.beda ? h.beda : [], mau.ang ? h.ang : []); });
    var segar = function () { var n = (mau.baru ? h.baru.length : 0) + (mau.beda ? h.beda.length : 0) + (mau.ang ? h.ang.length : 0); tbl.disabled = !n; tbl.lastChild.textContent = n ? tr('Terapkan {0} perubahan', n) : tr('Pilih dulu yang di atas'); };
    var lewat = h.lewat.length ? el('div', { kelas: 'info', id: 'excel-lewat' }, el('b', { teks: tr('{0} baris dilewat', h.lewat.length) }), h.lewat.slice(0, 5).map(function (s) { return el('p', { kelas: 'kecil', teks: s }); }), h.lewat.length > 5 ? el('p', { kelas: 'kecil', teks: tr('dan {0} lagi', h.lewat.length - 5) }) : '') : '';
    if (h.ikutSheet) lewat = el('div', {}, lewat, el('p', { kelas: 'info', teks: tr('{0} anggaran pengeluaran beda, tapi gak diubah karena anggarannya ikut sheet. Ubah di sheet-nya.', h.ikutSheet) }));
    if (!h.baru.length && !h.beda.length && !h.ang.length) return lembar(judul, [lewat, el('p', { kelas: 'kosong', teks: tr('Udah sama. Gak ada yang perlu diubah di HP.') })], tb(tr('Selesai'), 'utama besar', function () { tutup(); }));
    var blok = function (j, teks, a, kartu, n) { return a.length ? el('section', { kelas: 'hari', 'data-excel': j }, el('label', { kelas: 'pilih' }, el('input', { type: 'checkbox', checked: true, on: { change: function () { mau[j] = this.checked; segar(); } } }), el('span', { teks: tr(teks, a.length) })), a.slice(0, n).map(kartu), a.length > n ? el('p', { kelas: 'kecil', teks: tr('dan {0} lagi', a.length - n) }) : '') : ''; };
    segar(); lembar(judul, [el('p', { kelas: 'kecil', teks: (h.sama ? tr('{0} catatan udah sama.', h.sama) + ' ' : '') + tr('Yang gak ada di Excel dibiarin, gak ada yang dihapus dari HP.') + (S.url && h.baru.length ? ' ' + tr('Pengeluaran yang baru dihitung belum dikirim ke sheet.') : '') }), lewat,
      blok('beda', '{0} catatan diubah', h.beda, function (o) { return el('div', { kelas: 'kartu beda-k' }, el('b', { teks: o.t.nama || tr('Tanpa keterangan') }), o.k.map(function (q) { return el('p', { kelas: 'kecil', teks: q[0] + ': ' + potongNama(q[1]) + ' → ' + potongNama(q[2]) }); })); }, 50),
      blok('ang', '{0} anggaran diubah', h.ang, function (o) { return el('div', { kelas: 'kartu beda-k' }, el('b', { teks: namaPos(o.pos) }), el('p', { kelas: 'kecil', teks: (o.tab ? tr('Target per bulan') : tr('Anggaran per bulan')) + ': ' + (o.dulu ? rp(o.dulu) : tr('kosong')) + ' → ' + (o.n ? rp(o.n) : tr('kosong')) })); }, 50),
      blok('baru', '{0} catatan baru', h.baru, function (o) { var b = o.b; return el('div', { kelas: 'kartu beda-k' }, el('div', { kelas: 'pos-b' }, el('b', { teks: b.nama || tr('Tanpa keterangan') }), el('span', { kelas: 'angka', teks: rp(b.jml) })), el('p', { kelas: 'kecil', teks: tglPendek(dariIso(b.tgl)) + ' ' + b.tgl.slice(0, 4) + ', ' + (b.pos ? namaPos(b.pos) : tr(TANPA)) + (b.brg ? ', ' + tr('{0} barang', b.brg.length) : '') })); }, 20)], tbl);
  }
  async function terapkanExcel(baru, beda, ang) {
    if (!await lepasRusak()) return; var dulu = JSON.stringify([data.trx, data.tambahan, data.hapusan, data.anggaran, data.target]), w = Date.now(), pakai = {}, n = baru.length + beda.length + ang.length;
    data.trx.forEach(function (t) { pakai[t.id] = true; }); data.hapusan.forEach(function (x) { pakai[x.id] = pakai[x.asal] = true; }); data.dibuang.forEach(function (i) { pakai[i] = true; });
    baru.concat(beda).forEach(function (o) { var p = o.b.pos; if (p && tiapPos().indexOf(p) < 0) data.tambahan.push(p); });
    beda.forEach(function (o) { ubahTrx(o.t, o.b); });
    ang.forEach(function (o) { var d = o.tab ? data.target : data.anggaran; if (tiapPos().indexOf(o.pos) < 0) data.tambahan.push(o.pos); if (o.n) d[o.pos] = o.n; else delete d[o.pos]; });
    baru.forEach(function (o, i) { var id = o.x.kode && !pakai[o.x.kode] ? o.x.kode : acak() + i; pakai[id] = true; data.trx.push(Object.assign({ id: id, ubah: w + i, salin: false }, o.b)); });
    var jadi = await simpan(); tutup(true); gambar(); if (!jadi) return;
    if (S.otomatis) kirimOtomatis();
    kabari({ tanda: 'ya', judul: tr('{0} perubahan dari Excel diterapkan', n), aksi: S.url ? '' : tr('Urungkan'), f: function () { var d = JSON.parse(dulu); data.trx = d[0]; data.tambahan = d[1]; data.hapusan = d[2]; data.anggaran = d[3]; data.target = d[4]; simpan(); gambar(); kabari({ tanda: 'urung', judul: tr('Perubahan dari Excel dibatalin') }); } });
  }
  // ---------- Cadangan terkunci ----------
  function kolomSandi(label, baru) { var i = el('input', { type: 'password', autocomplete: baru ? 'new-password' : 'current-password', autocapitalize: 'none', spellcheck: 'false', maxLength: 200 }); i.addEventListener('input', function () { i.classList.remove('galat'); }); return { i: i, el: el('label', { kelas: 'penuh' }, label, i) }; }
  function lihatSandi(a) { return el('label', { kelas: 'pilih' }, el('input', { type: 'checkbox', on: { change: function () { var c = this.checked; a.forEach(function (k) { k.i.type = c ? 'text' : 'password'; }); } } }), el('span', { teks: tr('Lihat passphrase') })); }
  var pakaiKunci = false;
  function cadanganTerkunci() {
    var a = kolomSandi(tr('Passphrase, minimal {0} karakter', Sandi.MIN), true), b = kolomSandi(tr('Ketik sekali lagi'), true), paham = el('input', { type: 'checkbox' });
    var salah = function (k, t) { if (k) { k.i.classList.add('galat'); k.i.focus(); } getar('salah'); roti(t); };
    lembar(tr('Cadangan terkunci'), [el('div', { kelas: 'info', teks: tr('Kalau passphrase-nya lupa, cadangan ini gak bisa dibuka siapa pun, dan gak ada cara resetnya. Catat di tempat yang aman, jangan cuma di HP ini.') }),
      el('div', { kelas: 'kartu' }, el('div', { kelas: 'isian' }, a.el, b.el), lihatSandi([a, b])), el('label', { kelas: 'pilih' }, paham, el('span', { teks: tr('Aku paham, lupa passphrase berarti cadangannya hilang') })), el('p', { kelas: 'kecil', teks: tr('Yang dikunci cuma berkasnya, catatan di HP ini tetep kayak biasa. Paling aman pakai beberapa kata acak.') })],
      tb(tr('Kunci dan simpan'), 'utama besar', async function () {
        var tbl = this, p = a.i.value, L = $('lembar');
        if (!Sandi.bisa()) return salah(null, tr('Browser ini gak bisa ngunci cadangan.'));
        if (Sandi.panjang(p) < Sandi.MIN) return salah(a, tr('Passphrase-nya kependekan, minimal {0} karakter.', Sandi.MIN)); if (!Sandi.sama(p, b.i.value)) return salah(b, tr('Dua-duanya belum sama.')); if (!paham.checked) return salah(null, tr('Centang dulu kalau udah paham risikonya.'));
        tbl.disabled = true; tbl.lastChild.textContent = tr('Lagi dikunci…');
        try {
          var isi = JSON.stringify(Object.assign(JSON.parse(isiCadangan()), { cadangan: Date.now() })), t = await Sandi.tutup(isi, p);
          // Dibuka lagi dulu, biar gak ada cadangan yang ternyata gak bisa dibuka.
          if (await Sandi.buka(JSON.parse(t), p) !== isi) throw 0; if (!tbl.isConnected || L.hidden) return;
          if (!window.HP) unduh('cadangan-terkunci-' + iso(new Date()) + '.json', t, 'application/json'); else if (!await simpanKe('cadangan-terkunci-' + iso(new Date()) + '.json', t)) { tbl.disabled = false; tbl.lastChild.textContent = tr('Kunci dan simpan'); return; } data.cadangan = Date.now(); a.i.value = b.i.value = ''; await simpan(); if (!Simpanan.cara) belumDisimpan = false; tutup(true); gambar(); roti(window.HP ? tr('Cadangannya udah disimpan.') : tr('Cadangan terkunci diunduh. Cek di folder Download.'));
        } catch (e) { tbl.disabled = false; tbl.lastChild.textContent = tr('Kunci dan simpan'); salah(null, tr('Gagal ngunci cadangannya. Belum ada yang diunduh.')); }
      }), null, gambarJudul('cadangan'), true);
  }
  function bukaTerkunci(o) {
    var a = kolomSandi(tr('Passphrase'), false), maju = async function () {
      if (!a.i.value || tbl.disabled) return a.i.focus(); tbl.disabled = true; tbl.lastChild.textContent = tr('Lagi dibuka…'); var isi = null;
      try { isi = await Sandi.buka(o, a.i.value); } catch (e) { if (!tbl.isConnected) return; tbl.disabled = false; tbl.lastChild.textContent = tr('Buka'); getar('salah'); a.i.classList.add('galat'); roti(e.kode === 'sandi' ? tr('Passphrase-nya salah, atau berkasnya rusak.') : tr('Berkas ini gak bisa dibuka di versi ini.')); return; }
      if (!tbl.isConnected || $('lembar').hidden) return; a.i.value = ''; tutup(true); pulihkan(isi);
    }, tbl = tb(tr('Buka'), 'utama besar', maju);
    a.i.addEventListener('keydown', function (e) { if (e.key === 'Enter') maju(); });
    lembar(tr('Buka cadangan terkunci'), [el('p', { kelas: 'kecil', teks: tr('Masukin passphrase yang kamu pakai waktu ngunci cadangan ini.') }), el('div', { kelas: 'kartu' }, el('div', { kelas: 'isian' }, a.el), lihatSandi([a]))], tbl, null, gambarJudul('cadangan')); a.i.focus({ preventScroll: true });
  }
  // ---------- Folder cadangan ----------
  // keadaan: '' belum dipilih, jalan, izin (nunggu diizinin lagi), beda (berkasnya diubah dari luar), gagal.
  var folder = { keadaan: '', luar: '' }, giliranFolder = Promise.resolve(), jamFolder = 0;
  function jadwalFolder(cepat) { if (!Folder.ada()) return; clearTimeout(jamFolder); jamFolder = setTimeout(function () { keFolder(); }, cepat ? 0 : 1200); }
  function keadaanFolder(k) { var ganti = folder.keadaan !== k; folder.keadaan = k; var e = $('folder-cadangan'); if (e) e.replaceWith(blokFolder()); segarSetel('cadangan'); if (ganti && !lapis.length) gambar(); }
  var isiBerkas = function (s) { try { return saring(JSON.parse(s)); } catch (e) { return null; } };
  // Ada catatan di berkas itu yang gak ada di sini, atau yang lebih baru?
  var lebihDari = function (o) { var ada = {}; data.trx.forEach(function (t) { ada[t.id] = t.ubah; }); return o.trx.filter(function (t) { return !punya(ada, t.id) || t.ubah > ada[t.id]; }).length; };
  function keFolder(timpa) { return giliranFolder = giliranFolder.then(function () { return tulisFolder(timpa); }).catch(function () { keadaanFolder('gagal'); }); }
  async function tulisFolder(timpa) {
    var r = Folder.ada(); if (!r || rusak) return;
    if (!await Folder.izin()) return keadaanFolder('izin');
    var isi = isiCadangan(), s = await Folder.sidik(isi), lama = await Folder.baca(), sl = lama ? await Folder.sidik(lama) : '';
    if (sl === s) { r.sidik = s; r.waktu = r.waktu || Date.now(); return keadaanFolder('jalan'); }
    if (lama) {
      var o = isiBerkas(lama);
      if (sl !== r.sidik && !timpa) {
        if (o && lebihDari(o)) { folder.luar = lama; return keadaanFolder('beda'); }
        if (!o) await sisihkan(lama);
      }
      // Sekali sehari yang kemarin disisihin. Yang isinya jauh lebih sedikit gak gantiin, siapa tau catatannya kehapus gak sengaja.
      var hari = iso(new Date()), n = data.trx.length;
      if (o && (r.hari !== hari || n * 2 < o.trx.length)) { var dulu = isiBerkas(await Folder.baca(Folder.SEBELUM) || ''); if (!dulu || o.trx.length * 2 >= dulu.trx.length) await Folder.tulis(lama, Folder.SEBELUM); }
      r.hari = hari;
    }
    await Folder.tulis(isi); if (Folder.ada() !== r) return; r.sidik = s; r.waktu = Date.now(); await Folder.catat(); keadaanFolder('jalan');
  }
  var sisihkan = function (isi) { return Folder.tulis(isi, 'catat-yuk-lama-' + iso(new Date()) + '-' + Date.now().toString(36) + '.json'); };
  async function pilihFolder() {
    try { await Folder.pilih(); } catch (e) { if (e.name !== 'AbortError') roti(tr('Foldernya gak bisa dipakai. Coba bikin folder baru di dalam Documents.')); return; }
    try {
      if (!await Folder.izin() && !await Folder.izin(true)) return keadaanFolder('izin');
      // Folder yang udah ada isinya bisa jadi satu-satunya salinan. Jangan pernah ditimpa sebelum digabungin atau disisihin.
      var lama = await Folder.baca(), o = lama && isiBerkas(lama), n = o ? lebihDari(o) : 0;
      if (n) { if (!await gabungin(lama)) { folder.luar = lama; return keadaanFolder('beda'); } } else if (lama && !o) await sisihkan(lama);
    } catch (e) { return keadaanFolder('gagal'); }
    await keFolder(true); if (folder.keadaan === 'jalan') roti(tr('Beres. Cadangannya ditulis ke folder {0}.', Folder.ada().h.name));
  }
  async function izinFolder() { try { if (await Folder.izin(true)) return keFolder(); } catch (e) {} roti(tr('Belum diizinin, jadi cadangannya belum ditulis.')); }
  async function gabungFolder() { if (folder.luar && await gabungin(folder.luar)) { folder.luar = ''; await keFolder(true); } }
  // Isi cadangannya ditunjukin dulu, dan tiap catatan bisa gak diikutin. Balikannya true kalau berkasnya udah boleh ditimpa: yang dicentang
  // udah masuk HP, dan kalau ada yang gak dicentang, berkas lamanya disisihin dulu. Ditutup aja: gak ada yang berubah.
  function gabungin(s) {
    return new Promise(function (ok) {
      var o = isiBerkas(s), ada = {}, buang = {}, beres = false, judul = tr('Gabungin cadangan'), selesai = function (v) { if (!beres) { beres = true; ok(v); } };
      data.trx.forEach(function (t) { ada[t.id] = t; }); var urut = function (a, b) { return a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : b.ubah - a.ubah; };
      var baru_ = o.trx.filter(function (t) { return !punya(ada, t.id); }).sort(urut), beda = o.trx.filter(function (t) { return punya(ada, t.id) && t.ubah > ada[t.id].ubah; }).sort(urut), semua = baru_.length + beda.length;
      var tgl = function (t) { return tglPendek(dariIso(t.tgl)) + ' ' + t.tgl.slice(0, 4); }, pos = function (t) { return t.pos ? namaPos(t.pos) : tr(TANPA); };
      var ganti = function (t) {
        var l = ada[t.id], k = [[tr('Keterangan'), potongNama(l.nama), potongNama(t.nama)], [tr('Tanggal'), tgl(l), tgl(t)], [tr('Pos'), pos(l), pos(t)], [tr('Jumlah'), rp(l.jml), rp(t.jml)], [tr('Catatan'), l.cat ? potongNama(l.cat) : tr('kosong'), t.cat ? potongNama(t.cat) : tr('kosong')]].filter(function (q) { return q[1] !== q[2]; });
        return k.length ? k.map(function (q) { return el('i', { teks: q[0] + ': ' + q[1] + ' → ' + q[2] }); }) : el('i', { teks: tr('Rincian lainnya lebih baru') });
      };
      var jalan = tb('-', 'utama besar', async function () {
        jalan.disabled = true; var lewat = Object.keys(buang).length, n = semua - lewat, hasil = false;
        try {
          // Aplikasi lain bisa aja nulis ke berkas yang sama waktu ini masih kebuka.
          var kini = await Folder.baca(); if (kini && kini !== s) { var oo = isiBerkas(kini); if (oo && lebihDari(oo)) { beres = true; roti(tr('Berkasnya barusan berubah, jadi dicek lagi.')); return ok(await gabungin(kini)); } }
          if (lewat) await sisihkan(s);
          hasil = !n || await pulihkan(JSON.stringify(Object.assign(JSON.parse(s), { trx: o.trx.filter(function (t) { return !punya(buang, t.id); }) })));
        } catch (e) { roti(tr('Cadangan lamanya gagal disalin, jadi belum ada yang digabungin.')); }
        if (!hasil) { jalan.disabled = false; return; }
        beres = true; tutup(true); roti(n ? tr('{0} catatan digabungin.', n) : tr('Catatan di HP yang dipakai. Cadangan lamanya disimpan terpisah.')); ok(true);
      });
      var ket = el('p', { kelas: 'kecil', id: 'gabung-sisa' }), segar = function () {
        var n = semua - Object.keys(buang).length; jalan.lastChild.textContent = n ? tr('Gabungin {0} catatan', n) : tr('Pakai yang di HP aja');
        ket.hidden = n === semua; ket.textContent = tr('{0} catatan gak diikutin. Cadangan lamanya disimpan terpisah di folder itu, jadi gak hilang.', semua - n);
      };
      var blok = function (kode, teks, a, isi) {
        if (!a.length) return ''; var w = el('div', { kelas: 'gabung' }), N = 30, kepala = el('input', { type: 'checkbox', checked: true, on: { change: function () { var c = this.checked; a.forEach(function (t) { if (c) delete buang[t.id]; else buang[t.id] = 1; }); w.querySelectorAll('input').forEach(function (i) { i.checked = c; }); segar(); } } });
        var baris = function (t) { return el('label', { kelas: 'pilih kartu' }, el('input', { type: 'checkbox', checked: !punya(buang, t.id), on: { change: function () { if (this.checked) delete buang[t.id]; else buang[t.id] = 1; kepala.checked = a.some(function (x) { return !punya(buang, x.id); }); segar(); } } }), el('span', {}, el('b', { teks: t.nama || tr('Tanpa keterangan') }), isi(t)), el('span', { kelas: 'angka', teks: rp(t.jml) })); };
        w.append.apply(w, a.slice(0, N).map(baris)); var lagi = a.length > N ? tb(tr('Lihat {0} lagi', a.length - N), 'nada', function () { lagi.remove(); w.append.apply(w, a.slice(N).map(baris)); }) : '';
        return el('section', { 'data-gabung': kode }, el('label', { kelas: 'pilih' }, kepala, el('span', { teks: tr(teks, a.length) })), w, lagi);
      };
      segar(); lembar(judul, [el('p', { kelas: 'kecil', teks: tr('Ini yang ada di berkas cadangan tapi belum ada di sini. Hilangin centangnya kalau ada yang gak mau diikutin.') + ' ' + tr('Catatan yang udah ada di HP gak ada yang dihapus.') }),
        blok('beda', '{0} catatan diganti yang lebih baru', beda, ganti), blok('baru', '{0} catatan ditambahin', baru_, function (t) { return el('i', { teks: tgl(t) + ', ' + pos(t) + (t.brg && t.brg.length ? ', ' + tr('{0} barang', t.brg.length) : '') }); }),
        el('p', { kelas: 'kecil', teks: tr('Pos, anggaran, dan tagihan rutin yang belum ada di sini ikut ditambahin.') })], [ket, jalan], function () { selesai(false); });
      lapis[lapis.length - 1].penting = false;
    });
  }
  function folderTelat() { var w = Folder.ada().waktu || 0; return Date.now() - w >= 3 * 864e5 && data.trx.some(function (t) { return t.ubah > w; }); }
  function masalahFolder() {
    var k = folder.keadaan, a = { izin: window.HP ? [tr('Izin ke folder ini udah dicabut. Catatanmu aman di aplikasi. Pilih foldernya lagi biar ditulis lagi.'), tr('Pilih folder'), pilihFolder] : [tr('Chrome minta izin lagi tiap aplikasinya dibuka. Catatanmu aman di HP, cuma cadangannya yang nunggu diizinin.'), tr('Izinin'), izinFolder], beda: [tr('Berkas di folder cadangan punya catatan yang gak ada di sini. Belum ada yang ditimpa.'), tr('Lihat'), gabungFolder], gagal: [tr('Cadangan ke folder gagal ditulis. Foldernya mungkin udah dipindah atau dihapus.'), tr('Coba lagi'), function () { keFolder(); }] }[k];
    return a && el('div', { kelas: 'info', 'data-folder': k }, el('span', { teks: a[0] }), tb(a[1], 'teks', a[2]));
  }
  function blokFolder() {
    var r = Folder.ada(), e = el('div', { id: 'folder-cadangan' }); if (!Folder.bisa()) return e;
    e.append(el('h2', { teks: tr('Folder cadangan') }), el('p', { kelas: 'kecil', teks: r ? tr('Ditulis sendiri ke folder {0} tiap habis nyatet.', r.h.name) + (r.waktu ? ' ' + tr('Terakhir {0}, jam {1}.', tglPendek(new Date(r.waktu)), p2(new Date(r.waktu).getHours()) + '.' + p2(new Date(r.waktu).getMinutes())) : '') : window.HP ? tr('Pilih satu folder di HP, nanti catatanmu ikut ditulis ke situ tiap habis nyatet, dan tetep ada walau aplikasinya dicopot.') : tr('Pilih satu folder di HP, nanti cadangannya ditulis sendiri ke situ tiap habis nyatet. Gak lewat internet.') }));
    e.append(r && masalahFolder() || '', el('p', { kelas: 'kecil', teks: tr('Isinya gak dikunci, dan kalau HP-nya hilang foldernya ikut hilang. Sesekali salin juga ke luar HP.') }),
      el('div', { kelas: 'baris-tb' }, tb(r ? tr('Ganti folder') : tr('Pilih folder'), 'nada', pilihFolder), r ? tb(tr('Berhenti'), 'nada merah', async function () { if (!confirm(tr('Berhenti nulis ke folder ini? Berkas yang udah ada gak dihapus.'))) return; clearTimeout(jamFolder); try { await Folder.lepas(); } catch (x) {} keadaanFolder(''); }) : ''));
    return e;
  }
  async function pulihkan(s) {
    var kunci = null; try { kunci = JSON.parse(s); } catch (e) {} if (Sandi.terkunci(kunci)) { bukaTerkunci(kunci); return false; }
    var o; try { o = saring(JSON.parse(s)); } catch (e) {} if (!o) { roti(tr('Itu bukan berkas cadangan dari halaman ini.')); return false; }
    if (!await lepasRusak()) return false;
    var pertama = !data.trx.length, ada = {}, masuk = 0; data.trx.forEach(function (t) { ada[t.id] = t; });
    o.trx.forEach(function (t) { var l = ada[t.id]; if (!l) { data.trx.push(t); ada[t.id] = t; masuk++; } else if (t.ubah > l.ubah) Object.assign(l, t); });
    var kosong = !Object.keys(data.anggaran).length;
    var isian = pakaiAnggaran(o); data.target = Object.assign({}, o.target, data.target); data.tujuan = Object.assign({}, o.tujuan, data.tujuan); data.ingat = Object.assign({}, o.ingat, data.ingat); data.abaikan = Object.assign({}, o.abaikan, data.abaikan); if (kosong && data.mulai === 1) data.mulai = o.mulai;
    o.tambahan.forEach(function (p) { if (data.tambahan.indexOf(p) >= 0) return; var n = o.nama[p]; if (!pertama && n && !pemakai(n, p)) data.nama[p] = n; if (!pertama && punya(o.tetap, p)) data.tetap[p] = o.tetap[p]; data.tambahan.push(p); });
    o.tunai.forEach(function (x) { if (!cariTunai(x.tgl, x.jml)) data.tunai.push(x); });
    o.rutin.forEach(function (r) { var l = cariRutin(r.id); if (l) { if (r.sampai > l.sampai) l.sampai = r.sampai; } else if (!data.rutin.some(function (x) { return x.jml === r.jml && x.tgl === r.tgl && kunciNama(x.nama) === kunciNama(r.nama); })) data.rutin.push(r); });
    // HP yang masih kosong ikut pengaturan di cadangan, selain itu yang di HP yang dipakai.
    if (pertama) { ATUR.forEach(function (k) { data[k] = o[k]; }); data.dompet = o.dompet; }
    // Barisnya udah dihapus app dari sheet: catatan yang balik dari cadangan harus dikirim lagi.
    data.dibuang = data.dibuang.concat(o.dibuang.filter(function (i) { return data.dibuang.indexOf(i) < 0; })).slice(-2000);
    data.trx.forEach(function (t) { if (t.kirim && data.dibuang.indexOf(idKirim(t)) >= 0) kirimUlang(t); });
    // Yang balik dari cadangan bukan hapusan lagi.
    var tau = {}; data.hapusan = data.hapusan.concat(o.hapusan).filter(function (x) {
      if (tau[x.id]) return false; var t = data.trx.filter(function (y) { return y.kirim && idKirim(y) === x.id; })[0];
      if (t && !x.beres) return false; if (t) kirimUlang(t); return tau[x.id] = true;
    });
    data.cadangan = Math.max(data.cadangan, o.cadangan);
    var jadi = await simpan(); gambar(); if (jadi) roti(masuk ? tr('{0} catatan balik dari cadangan.', masuk) : isian && !S.url ? tr('Anggarannya diperbarui dari cadangan.') : tr('Semua isi cadangan udah ada di sini.')); return jadi;
  }

  // ---------- Sambungan ke sheet ----------
  // Alamat dan kunci disimpan terpisah dari catatan, jadi gak pernah ikut ke berkas cadangan.
  var S = { url: '', kunci: '', otomatis: false, pesan: '', skrip: 0, pasti: false }, lagiKirim = false, kirimLagi = false, SIMPAN_S = KUNCI + '-sambungan';
  async function simpanS() { try { await Simpanan.taruh(JSON.stringify({ url: S.url, kunci: S.kunci, otomatis: S.otomatis, skrip: S.skrip, pasti: S.pasti }), SIMPAN_S); } catch (e) { roti(tr('Sambungannya gagal disimpan di HP.')); } }
  var belumKirim = function () { return belanja(data.trx).filter(function (t) { return !t.kirim; }).sort(function (a, b) { return a.tgl < b.tgl ? -1 : a.tgl > b.tgl ? 1 : a.ubah - b.ubah; }); };
  // Baris yang udah kekirim terus diubah dikirim lagi sebagai baris baru, jadi id kirimannya (kid) beda dari id catatannya.
  var idKirim = function (t) { return t.kid || t.id; };
  var barisKirim = function (t, paksa) { var o = { id: idKirim(t), tgl: t.tgl, pos: keSheet(t.pos), jumlah: t.jml, ket: t.nama, cat: t.cat }; if (paksa) o.paksa = true; return o; };
  function blokSambungan() {
    if (S.url) return [el('p', { kelas: 'kecil', teks: tr('Pengeluaran masuk ke file periode yang cocok sama tanggalnya. Tabungan gak dikirim.') }),
      el('label', { kelas: 'pilih' }, el('input', { type: 'checkbox', checked: S.otomatis, on: { change: function () { S.otomatis = this.checked; simpanS(); segarSetel('sheet'); if (S.otomatis) kirimOtomatis(); } } }), el('span', { teks: tr('Kirim otomatis tiap habis nyimpen') })),
      skripLama() ? el('div', { kelas: 'info baru', id: 'skrip-lama' }, el('span', { teks: S.skrip === 1 ? tr('Skrip di sheet masih versi lama, jadi hapus dan ubah belum nyampe ke sana.') : tr('Skrip di sheet masih versi {0}. Hapus dan ubah tetep jalan, tapi yang baru lebih aman: HP cuma bisa nyambung pakai kode darimu.', S.skrip) }), tb(tr('Perbarui'), 'teks', bukaPasang)) : '',
      S.pasti && S.skrip >= SKRIP_AMAN && S.skrip < SKRIP_BARIS ? el('div', { kelas: 'info baru', id: 'skrip-baris' }, el('span', { teks: tr('Biar catatan di HP bisa disamain dengan sheet, perbarui skripnya ke versi {0}.', SKRIP_BARIS) }), tb(tr('Perbarui'), 'teks', bukaPasang)) : '',
      el('div', { kelas: 'baris-tb bungkus' }, S.skrip >= SKRIP_BARIS ? tb(tr('Samain dengan sheet'), 'nada', bukaSamain) : '', tb(tr('Lihat sheet'), 'nada', bukaSheet), tb(tr('Sambungin ulang'), 'nada', bukaPasang), tb(tr('Putusin'), 'nada merah', function () { if (!confirm(tr('Putusin sambungan dari HP ini? Isi sheet gak berubah.'))) return; S = { url: '', kunci: '', otomatis: false, pesan: '', skrip: 0, pasti: false }; A = null; Simpanan.taruh('null', SIMPAN_A).catch(function () {}); simpanS(); gambar(); roti(tr('Udah diputus. Buat nyambungin lagi, jalankan kodeSambung di skripnya.')); }))];
    return [el('p', { kelas: 'kecil', teks: tr('Habis disambungin, pengeluaran bisa langsung masuk ke sheet keuanganmu. Sebelum itu, halaman ini gak ngirim apa-apa.') }),
      el('div', { kelas: 'baris-tb' }, tb(tr('Sambungin'), 'utama', bukaPasang), tb(tr('Lihat contoh'), 'nada', function () { lembar(tr('Bentuknya di sheet'), [el('p', { kelas: 'kecil', teks: tr('Kayak gini barisnya nanti di Catatan transaksi. Belum ada yang dikirim.') }), tabelSheet(belumKirim().slice(-12).map(function (t) { return { ket: t.nama, tgl: t.tgl, pos: keSheet(t.pos) || TANPA, jumlah: t.jml, cat: t.cat, baru: true }; }))], null, null, gambarJudul('sheet')); }))];
  }
  // Versi skrip ketauan dari jawaban sheet: yang lama gak nyebut versi.
  // pasti: dulu versi 3 kecatat 2 juga, jadi angka dari app lama gak dipercaya buat ngajak memperbarui sampai sheet-nya jawab lagi.
  var SKRIP_AMAN = 3, versiSkrip = function (h) { return Math.max(1, Math.floor(+h.versi) || 1); }, skripLama = function () { return S.skrip === 1 || (S.pasti && S.skrip > 0 && S.skrip < SKRIP_AMAN); };
  function catatSkrip(h) { var v = versiSkrip(h); if (v !== S.skrip || !S.pasti) { S.skrip = v; S.pasti = true; simpanS(); segarSetel('sheet'); } }
  // ---------- Hapus dan ubah di sheet: butuh skrip versi 2. Skripnya cuma mau nyentuh baris kiriman sendiri yang isinya masih persis ----------
  var MACET = { beda: 'Isinya udah diganti di sheet', kembar: 'Ada baris yang persis sama', ada_lain: 'Ada isi lain di baris itu', asing: 'Bukan kiriman dari app', pos_asing: 'Posnya gak ada di sheet', tanpa_sheet: 'Belum ada file buat tanggal ini', ganda: 'Ada dua file buat periode yang sama', gagal: 'Google nolak ngapus baris ini', salah: 'Datanya gak lengkap' };
  var antreHapus = function () { return S.url && S.skrip >= 2 ? data.hapusan.filter(function (x) { return !x.beres && !x.macet; }) : []; };
  var antreGanti = function () { return S.url && S.skrip >= 2 ? data.trx.filter(function (t) { return t.kirim && t.ks !== undefined && t.pos && !nabung(t.pos); }) : []; };
  var antrean = function () { return antreHapus().length + antreGanti().length; };
  // Barisnya udah gak ada di sheet, jadi catatan ini harus dikirim lagi sebagai baris baru.
  function kirimUlang(t) { t.kirim = t.salin = false; t.kw = 0; t.kid = acak(); t.ks = t.cs = undefined; }
  // Catatan yang batal dihapus: barisnya dipakai lagi kalau masih ada di sheet.
  function balikin(t) {
    if (!t.kirim || !t.pos || nabung(t.pos)) return; var x = data.hapusan.filter(function (q) { return q.id === idKirim(t); })[0];
    if (x && !x.beres) data.hapusan = data.hapusan.filter(function (q) { return q !== x; }); else kirimUlang(t);
  }
  // hanya: id yang boleh dihapus. Kalau diisi, antrean lain dan ganti keterangan gak ikut jalan.
  async function rapikan(hanya) {
    var url = S.url, r = { hapus: 0, ganti: 0, macet: 0 }, h = antreHapus().filter(function (x) { return !hanya || hanya.indexOf(x.id) >= 0; }), g = (hanya ? [] : antreGanti()).map(function (t) { return { id: idKirim(t), tgl: t.tgl, pos: keSheet(t.pos), jumlah: t.jml, ket: t.ks, cat: t.cs || '', ketBaru: t.nama, catBaru: t.cat || '' }; });
    try {
      for (var i = 0; i < h.length; i += 50) {
        var bagian = h.slice(i, i + 50), j = await Sheet.minta(S, { aksi: 'hapus', baris: bagian.map(function (x) { return { id: x.id, tgl: x.tgl, pos: keSheet(x.pos), jumlah: x.jml, ket: x.nama }; }) }); if (S.url !== url) return r;
        var st = {}; (j.hasil || []).forEach(function (x) { st[x.id] = x.status; });
        bagian.forEach(function (x) {
          var s = st[x.id], q = data.hapusan.filter(function (y) { return y.id === x.id; })[0]; if (!s) return;
          if (s !== 'dihapus' && s !== 'hilang') { if (q) { q.macet = s; r.macet++; r.gagal = q; } return; }
          if (s === 'dihapus') { r.hapus++; r.yang = x; }
          // Diinget sampai angka sheet dibaca ulang, soalnya angka yang sekarang masih termasuk baris ini.
          if (!q) data.hapusan.push(q = Object.assign({}, x)); q.beres = Date.now(); data.dibuang = data.dibuang.filter(function (i) { return i !== x.id; }).concat([x.id]).slice(-2000);
          data.trx.forEach(function (t) { if (t.kirim && idKirim(t) === x.id) kirimUlang(t); });
        }); simpan();
      }
      for (i = 0; i < g.length; i += 50) {
        var b = g.slice(i, i + 50); j = await Sheet.minta(S, { aksi: 'ubah', baris: b }); if (S.url !== url) return r;
        (j.hasil || []).forEach(function (x) {
          var a = b.filter(function (y) { return y.id === x.id; })[0], t = data.trx.filter(function (y) { return idKirim(y) === x.id && y.ks !== undefined; })[0]; if (!a) return;
          if (x.status === 'diubah') r.ganti++; else r.macet++;
          if (!t) { data.hapusan.forEach(function (y) { if (y.id === x.id && x.status === 'diubah') y.nama = a.ketBaru; }); return; }
          if (x.status !== 'diubah' || (t.nama === a.ketBaru && (t.cat || '') === a.catBaru)) t.ks = t.cs = undefined; else { t.ks = a.ketBaru; t.cs = a.catBaru; }
        }); simpan();
      }
    } catch (e) { if (e.kode !== 'aksi') throw e; S.skrip = 1; S.pasti = true; simpanS(); }
    return r;
  }
  var kabarRapi = function (r) { return [r.hapus ? tr('{0} baris dihapus dari sheet.', r.hapus) : '', r.ganti ? tr('{0} keterangan diganti di sheet.', r.ganti) : '', r.macet ? tr('{0} baris gak kusentuh, cek sendiri di sheet.', r.macet) : ''].filter(Boolean).join(' '); };
  // Skrip yang disalin udah bawa tanggal mulai, pos, dan anggaran di HP ini, biar sheet bikinan buatSheet langsung cocok.
  function skripKu() {
    var ada = {}, pos = posBelanja().concat(belanja(data.trx).map(function (t) { return t.pos; }).filter(Boolean)).map(function (p) { return [punya(data.nama, p) ? data.nama[p] : p, jatahPos(p)]; }).filter(function (x) { return !ada['_' + x[0]] && (ada['_' + x[0]] = true); });
    return $('d-skrip').textContent.trim().replace(/^var CONTOH = .*$/m, function () { return 'var CONTOH = ' + JSON.stringify({ mulai: data.mulai, pos: pos }) + ';'; });
  }
  function bukaPasang() {
    var i = el('input', { kelas: 'kotak', type: 'url', autocomplete: 'off', spellcheck: 'false', 'aria-label': tr('Alamat skrip'), placeholder: S.url ? tr('Kosongin kalau alamatnya tetep') : 'https://script.google.com/…/exec' }), rahasia = Sheet.kunciBaru();
    var kd = el('input', { kelas: 'kotak', type: 'text', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'characters', maxLength: 20, 'aria-label': tr('Kode sambung'), placeholder: tr('Kode sambung, contoh: ABCD-2345-EFGH') });
    kd.addEventListener('input', function () { kd.classList.remove('galat'); });
    var salin = function (isi, nm) { return async function () { roti(await salinTeks(isi()) ? tr('{0} disalin.', nm) : tr('Gagal nyalin. Pakai file skripnya aja.')); }; };
    lembar(tr('Sambungin sheet'), [el('div', { kelas: 'blok' }, el('h2', { teks: S.url ? tr('1. Siapin skripnya') : tr('1. Pasang skripnya sekali') }), el('p', { kelas: 'kecil', teks: tr('Dari browser laptop, pakai akun Google yang punya sheet-nya. Nama tombolnya bisa beda dikit.') }),
      el('ol', { kelas: 'langkah' }, (S.url ? [tr('Buka proyek skrip yang lama, jangan bikin proyek baru. Di situ kecatat baris mana aja yang udah kekirim, jadi gak ada yang dobel.'), tr('Ganti semua isi Code.gs dengan skrip yang baru, lalu simpan. Berkas izinnya gak perlu diganti. Kalau dulu kamu ngisi LINK_SHEET, isi lagi.'), tr('Pindah alamat? Pencet Deploy, Deployment baru, terus salin alamatnya yang diakhiri /exec. Yang lama diarsipin belakangan, kalau yang baru udah jalan.'), tr('Alamatnya tetep? Pencet Deploy, Kelola deployment, ikon pensil. Di Versi pilih Versi baru, terus Deploy.'), tr('Pilih fungsi kodeSambung, pencet Jalankan. Kodenya muncul di bawah editor, berlaku 10 menit.')] : [tr('Buka script.google.com, bikin proyek baru, ganti isi Code.gs dengan skrip.'), tr('Di Setelan proyek, centang tampilkan appsscript.json. Balik ke editor, ganti isi berkas itu dengan izin, lalu simpan.'), tr('Pilih fungsi cekSheet, pencet Jalankan, dan baca izin yang diminta Google sebelum kamu setujuin.'), tr('Belum punya sheet-nya? Pilih fungsi buatSheet, pencet Jalankan. Filenya jadi di Google Drive-mu, pos dan anggarannya ikut yang di HP ini.'), tr('Pencet Deploy, Deployment baru, jenisnya Aplikasi web. Jalankan sebagai: Saya. Yang punya akses: Siapa saja.'), tr('Salin alamat yang diakhiri /exec, kirim ke HP ini.'), tr('Pilih fungsi kodeSambung, pencet Jalankan. Kodenya muncul di bawah editor, berlaku 10 menit.')]).map(function (x) { return el('li', { teks: x }); })), el('div', { kelas: 'baris-tb' }, tb(tr('Salin skrip'), 'nada', salin(skripKu, tr('Skrip'))), tb(tr('Salin izin'), 'nada', salin(function () { return $('d-izin').textContent.trim(); }, tr('Izin'))))),
      el('div', { kelas: 'blok' }, el('h2', { teks: tr('2. Tempel alamat dan kodenya di sini') }), el('p', { kelas: 'kecil', teks: tr('Kunci acaknya dibikin di HP ini dan langsung dipasang ke skrip. Gak perlu diketik dan gak ikut ke cadangan.') }), i, kd)],
      tb(tr('Sambungin'), 'utama besar', async function () {
        var b = this, u = i.value.trim() || S.url; if (!Sheet.ALAMAT.test(u)) { i.classList.add('galat'); getar('salah'); return roti(tr('Alamatnya diawali https://script.google.com dan diakhiri /exec.')); }
        // Tiap nyambung pakai kode, kuncinya ikut ganti. Tanpa kode, kunci yang lama dicoba lagi: skrip versi lama belum kenal kode.
        var kode = kd.value.trim(), c = { url: u, kunci: kode ? rahasia : S.kunci || rahasia }; if (!S.url) S.kunci = c.kunci; b.disabled = true; b.lastChild.textContent = tr('Nyambungin…');
        var pertama = !S.url;
        try { var h = await Sheet.minta(c, { aksi: 'pasang', hari: iso(new Date()), kode: kode, mulai: data.mulai, bikin: true }); S = { url: u, kunci: c.kunci, otomatis: S.otomatis, pesan: '', skrip: versiSkrip(h), pasti: true }; pakaiA(h); await simpanS(); gambar(); h.baru = pertama; tampilSheet(h); roti(tr('Udah nyambung.')); kirimOtomatis(); }
        catch (e) { if (e.kode === 'sambung') { kd.classList.add('galat'); getar('salah'); } roti(e.message); b.disabled = false; b.lastChild.textContent = tr('Sambungin'); }
      }));
  }
  function memuat(t) { return el('div', { kelas: 'muat' }, el('div', { kelas: 'bentuk' }), el('p', { kelas: 'label', role: 'status', teks: t })); }
  var tglSheet = function (s) { return /^\d{4}-\d\d-\d\d$/.test(s) ? tglPendek(dariIso(s)) + ' ' + s.slice(0, 4) : s; };
  // Tabel bergaya sheet: nomor baris di kiri, huruf kolom di atas.
  function tabelSheet(b) {
    if (!b.length) return el('p', { kelas: 'kosong', teks: tr('Belum ada baris.') });
    var sel = function (t, k) { return el('td', { kelas: k || '', teks: t }); };
    return el('div', { kelas: 'lembar-tabel', tabIndex: 0, role: 'region', 'aria-label': tr('Tabel sheet') }, el('table', {}, el('thead', {}, el('tr', {}, el('th', { teks: '' }), ['Keterangan', 'Tanggal', 'Pos', 'Jumlah', 'Catatan'].map(function (h) { return el('th', { teks: h }); }))),
      el('tbody', {}, b.map(function (r) { return el('tr', { kelas: r.baru ? 'baru' : '' }, sel(r.no ? String(r.no) : '', 'no'), sel(r.ket, 'ket'), sel(/^\d{4}-/.test(r.tgl) ? tglPendek(dariIso(r.tgl)) : r.tgl), sel(r.pos), sel(rb(r.jumlah), 'angka kanan'), sel(r.cat || '')); }))));
  }
  function tampilSheet(h) {
    var link = /^https:\/\/docs\.google\.com\/spreadsheets\//.test(h.link) ? el('a', { kelas: 'tb utama besar', href: h.link, target: '_blank', rel: 'noopener noreferrer', teks: tr('Buka di Google Sheets') }) : null;
    var tot = { a: 0, t: 0, s: 0 }; (h.pos || []).forEach(function (p) { tot.a += p.anggaran; tot.t += p.terpakai; tot.s += p.sisa; });
    var n = belumKirim().length, usul = h.usul && usulSah(h.usul);
    lembar(tr('Sheet kamu'), [h.nama ? el('h2', { teks: h.nama }) : '', h.baru ? tanyaAnggaran(h) : '', usul ? kartuBikin([Object.assign(usul, { trx: belumKirim().filter(function (t) { return t.tgl >= usul.a && t.tgl <= usul.z; }) })], bukaSheet) : h.lewat ? el('p', { kelas: 'info', teks: tr('File ini gak nyakup hari ini. Bikin file periode baru dengan pola nama yang sama, atau jalankan buatSheet di skripnya. Nanti ketemu sendiri.') }) : '',
      h.baru && n ? el('div', { kelas: 'info baru', id: 'susulan' }, el('span', { teks: tr('{0} catatan di HP belum ada di sheet.', n) }), tb(tr('Kirim'), 'teks', function () { tutup(true); setTimeout(bukaKirim, 60); })) : '',
      !h.nama ? '' : el('div', { kelas: 'lembar-tabel', tabIndex: 0, role: 'region', 'aria-label': tr('Ringkasan sheet') }, el('table', {}, el('thead', {}, el('tr', {}, ['Pos', 'Anggaran', 'Terpakai', 'Sisa'].map(function (x) { return el('th', { teks: x }); }))),
        el('tbody', {}, (h.pos || []).map(function (p) { return el('tr', {}, el('td', { teks: p.pos }), el('td', { kelas: 'angka kanan', teks: rb(p.anggaran) }), el('td', { kelas: 'angka kanan', teks: rb(p.terpakai) }), el('td', { kelas: 'angka kanan' + (p.sisa < 0 ? ' lebih-t' : ''), teks: rb(p.sisa) })); })),
        el('tfoot', {}, el('tr', {}, el('td', { teks: 'Total' }), [tot.a, tot.t, tot.s].map(function (n) { return el('td', { kelas: 'angka kanan', teks: rb(n) }); }))))), !h.nama ? '' : el('p', { kelas: 'kecil jelas', teks: tr('Angkanya dalam rupiah, dibaca barusan dari sheet.') }),
      h.nama ? el('h2', { kelas: 'sub', teks: tr('Transaksi terakhir') }) : '', h.nama ? tabelSheet(h.terakhir || []) : ''], link);
  }
  // ---------- Bulan yang belum ada filenya, dan anggaran yang beda: butuh skrip versi 6 ----------
  var SKRIP_BIKIN = 6, usulSah = function (u) { return u && typeof u.nama === 'string' && /^\d{4}-\d\d-\d\d$/.test(u.a) && /^\d{4}-\d\d-\d\d$/.test(u.z) ? { nama: u.nama.slice(0, 80), a: u.a, z: u.z } : null; };
  // Semua pos yang mungkin dipakai, biar catatan yang nyusul gak ditolak gara-gara posnya gak ada di file baru.
  function posBuatSheet() {
    var ang = anggaranKini(), ada = {}, isi = [], pakai = belumKirim().map(function (t) { return t.pos; });
    (A ? A.pos.map(function (x) { return dariSheet(x.pos); }) : []).concat(posBelanja(), Object.keys(ang).filter(function (p) { return ang[p] && !tersembunyi(p); }), pakai).forEach(function (p) { if (!p || nabung(p) || ada['_' + p]) return; ada['_' + p] = 1; isi.push([keSheet(p), tersembunyi(p) ? 0 : ang[p] || 0]); });
    return isi;
  }
  function kartuBikin(per, habis) {
    var b = tb(per.length > 1 ? tr('Bikin {0} file', per.length) : tr('Bikin filenya'), 'utama', async function () {
      var pos = posBuatSheet(), awal = b.lastChild.textContent, url = S.url; b.disabled = true;
      try { for (var i = 0; i < per.length; i++) { b.lastChild.textContent = tr('Bikin file {0} dari {1}…', i + 1, per.length); await Sheet.minta(S, { aksi: 'bikin', hari: per[i].a, mulai: data.mulai, pos: pos }); if (S.url !== url) return; } if (b.isConnected) habis(); }
      catch (e) { roti(e.message); b.disabled = false; b.lastChild.textContent = awal; }
    });
    return el('div', { kelas: 'blok', id: 'bikin' }, el('h2', { teks: tr('Belum ada file buat {0} periode', per.length) }), el('ul', { kelas: 'yakin' }, per.map(function (p) { return el('li', {}, el('b', { teks: p.nama }), el('p', { kelas: 'kecil', teks: tr('{0} catatan nunggu dikirim', p.trx.length) })); })),
      el('p', { kelas: 'kecil', teks: tr('Dibikin kosong di Google Drive-mu. Pos dan anggarannya ikut yang dipakai aplikasi sekarang. File lain gak disentuh.') }), b);
  }
  // Sekali aja, waktu baru nyambung: habis ini anggaran pengeluaran ikut angka di sheet.
  function tanyaAnggaran(h) {
    if (h.lewat || versiSkrip(h) < SKRIP_BIKIN) return ''; var beda = (h.pos || []).map(function (x) { var p = dariSheet(x.pos); return { p: p, asli: x.pos, hp: nabung(p) ? 0 : data.anggaran[p] || 0, sh: Math.round(+x.anggaran || 0) }; }).filter(function (x) { return x.hp && x.hp !== x.sh; }); if (!beda.length) return '';
    var samain = function (a) { a.forEach(function (x) { if (x.sh) data.anggaran[x.p] = x.sh; else delete data.anggaran[x.p]; }); simpan(); }, w;
    return w = el('div', { kelas: 'blok', id: 'beda-anggaran' }, el('h2', { teks: tr('{0} anggaran beda. Pakai yang mana?', beda.length) }), el('ul', { kelas: 'yakin' }, beda.map(function (x) { return el('li', {}, el('b', { teks: namaPos(x.p) }), el('p', { kelas: 'kecil', teks: tr('Di HP {0}, di sheet {1}', rp(x.hp), x.sh ? rp(x.sh) : tr('kosong')) })); })),
      el('p', { kelas: 'kecil', teks: tr('Selama nyambung, anggaran pengeluaran ikut angka di sheet.') }), el('div', { kelas: 'baris-tb' }, tb(tr('Yang di HP'), 'utama', async function () {
        var b = this; b.disabled = true;
        try {
          var j = await Sheet.minta(S, { aksi: 'anggaran', hari: h.a, pos: beda.map(function (x) { return [x.asli, x.hp]; }) }), st = {}; (j.hasil || []).forEach(function (x) { st['_' + x.pos] = x.status; });
          var gagal = beda.filter(function (x) { return st['_' + x.asli.trim()] !== 'diubah'; }); samain(gagal); var k = await bacaSheet(); if (w.isConnected) { k.baru = true; tampilSheet(k); } gambar();
          roti(tr('{0} anggaran di sheet diganti.', beda.length - gagal.length) + (gagal.length ? ' ' + tr('{0} dibiarin karena angkanya dari rumus.', gagal.length) : ''));
        } catch (e) { roti(e.message); b.disabled = false; }
      }), tb(tr('Yang di sheet'), 'nada', function () { samain(beda); w.remove(); roti(tr('Ikut angka di sheet.')); })));
  }
  function bukaSheet() { return lihatSheet(); }
  async function lihatSheet(balik) {
    var batal = false; if (balik) masukSub(function () { batal = true; balik(); }); lembar(tr('Sheet kamu'), [memuat(tr('Buka sheet'))], null, balik ? null : function () { batal = true; }); lapis[lapis.length - 1].penting = false;
    try { var h = await bacaSheet(); if (!batal) tampilSheet(h); } catch (e) { if (!batal) lembar(tr('Sheet kamu'), [el('p', { kelas: 'info', teks: e.message })], tb(tr('Coba lagi'), 'utama besar', balik ? function () { tutup(); } : bukaSheet)); if (!batal && balik) $('lembar').querySelector('.kaki .tb').lastChild.textContent = tr('Balik ke daftar'); }
  }
  // Kirim per 50 baris. Tiap baris bawa id, jadi kiriman yang keulang dikenalin skrip dan gak ditulis dua kali.
  async function kirimBaris(aksi, baris) {
    var semua = [], sheet = {}; for (var i = 0; i < baris.length; i += 50) { var h = await Sheet.minta(S, { aksi: aksi, mulai: data.mulai, baris: baris.slice(i, i + 50) }); (h.hasil || []).forEach(function (r) { var t = data.trx.filter(function (x) { return idKirim(x) === r.id; })[0]; if (t) r.id = t.id; }); semua = semua.concat(h.hasil || []); Object.assign(sheet, h.sheet); terapkan(h.hasil || []); }
    return { hasil: semua, sheet: sheet };
  }
  function terapkan(h) {
    var ada = {}, n = 0; h.forEach(function (r) { if (r.status === 'terkirim' || r.status === 'sudah') ada[r.id] = 1; });
    data.trx.forEach(function (t) { if (ada[t.id] && !t.kirim) { t.kirim = true; t.salin = true; t.kw = Date.now(); n++; } }); if (n) simpan(); return n;
  }
  var KENAPA = { tanpa_sheet: 'Belum ada file buat tanggal ini', ganda: 'Ada dua file buat periode yang sama', pos_asing: 'Posnya gak ada di sheet', salah: 'Datanya gak lengkap', tanpa_pos: 'Pilih posnya dulu' };
  async function bukaKirim() {
    var batal = false; lembar(tr('Kirim ke sheet'), [memuat(tr('Nyocokin sama sheet'))], null, function () { batal = true; }, gambarJudul('sheet')); lapis[lapis.length - 1].penting = false;
    var semua = belumKirim(), siap = semua.filter(function (t) { return t.pos; }), h;
    try { h = siap.length ? await kirimBaris('cek', siap.map(function (t) { return barisKirim(t); })) : { hasil: [], sheet: {} }; } catch (e) { if (!batal) lembar(tr('Kirim ke sheet'), [el('p', { kelas: 'info', teks: e.message })], tb(tr('Coba lagi'), 'utama besar', bukaKirim), null, gambarJudul('sheet')); return; }
    if (batal) return;
    var per = {}; h.hasil.forEach(function (r) { per[r.id] = r; }); semua.forEach(function (t) { if (!t.pos) per[t.id] = { id: t.id, status: 'tanpa_pos' }; });
    var ambil = function (st) { return semua.filter(function (t) { return per[t.id] && per[t.id].status === st; }); }, baru = ambil('baru'), mirip = ambil('mirip'), cek = [], isi = [];
    var grup = {}; baru.forEach(function (t) { var f = per[t.id].file; (grup[f] = grup[f] || []).push(t); });
    Object.keys(grup).forEach(function (f) { isi.push(el('h2', { kelas: 'sub', teks: h.sheet[f].nama }), el('p', { kelas: 'kecil', teks: tr('Ditambah di bawah baris terakhir, isi yang lama gak disentuh.') }), tabelSheet(grup[f].map(function (t) { return { no: per[t.id].no, ket: t.nama, tgl: t.tgl, pos: keSheet(t.pos), jumlah: t.jml, cat: t.cat, baru: true }; }))); });
    if (mirip.length) isi.push(el('h2', { kelas: 'sub', teks: tr('Mungkin udah ada di sheet') }), el('p', { kelas: 'kecil', teks: tr('Tanggal, pos, dan jumlahnya sama. Centang kalau emang belanja yang beda.') }), el('div', { kelas: 'daftar' }, mirip.map(function (t) {
      var m = per[t.id].mirip, c = el('input', { type: 'checkbox', on: { change: segar } }), k = { t: t, c: c }; cek.push(k);
      k.el = el('div', { kelas: 'pos' }, el('label', { kelas: 'pilih' }, c, el('span', { teks: t.nama || tr('Tanpa keterangan') }), el('span', { kelas: 'angka', teks: rp(t.jml) })), el('p', { kelas: 'kecil', teks: tr('{0}, {1}. Di sheet baris {2}: {3}', tglSheet(t.tgl), namaPos(t.pos), m.no, m.ket || tr('tanpa keterangan')) }),
        tb(tr('Udah ada, jangan tanya lagi'), 'teks', function () { t.kirim = true; t.salin = true; var u = data.hapusan.filter(function (x) { return !x.beres && x.tgl === t.tgl && x.pos === t.pos && x.jml === t.jml; })[0]; if (u) lupakan([u.id]); simpan(); k.hapus = true; k.el.remove(); segar(); }));
      return k.el;
    })));
    // Yang bulannya belum ada filenya dikumpulin, biar bisa dibikinin sekali pencet.
    var bikin = {}; semua.forEach(function (t) { var u = per[t.id] && per[t.id].status === 'tanpa_sheet' && usulSah(per[t.id].usul); if (u) { per[t.id].bikin = true; (bikin[u.a] = bikin[u.a] || Object.assign(u, { trx: [] })).trx.push(t); } });
    var usul = Object.keys(bikin).sort().map(function (k) { return bikin[k]; });
    if (S.skrip < SKRIP_BIKIN && semua.some(function (t) { return per[t.id] && per[t.id].status === 'tanpa_sheet'; })) isi.push(el('div', { kelas: 'info baru', id: 'skrip-bikin' }, el('span', { teks: tr('Biar file bulan yang belum ada bisa dibikin dari sini, perbarui skripnya ke versi {0}.', SKRIP_BIKIN) }), tb(tr('Perbarui'), 'teks', function () { tutup(true); setTimeout(bukaPasang, 60); })));
    var sisa = semua.filter(function (t) { return per[t.id] && !per[t.id].bikin && KENAPA[per[t.id].status]; });
    if (sisa.length) isi.push(el('h2', { kelas: 'sub', teks: tr('Belum bisa dikirim') }), el('div', { kelas: 'daftar' }, sisa.map(function (t) { return el('div', { kelas: 'pos' }, el('div', { kelas: 'pos-b' }, el('b', { teks: t.nama || tr('Tanpa keterangan') }), el('span', { kelas: 'angka', teks: rp(t.jml) })), el('p', { kelas: 'kecil', teks: tglSheet(t.tgl) + '. ' + tr(KENAPA[per[t.id].status]) })); })));
    if (!isi.length) isi.push(el('p', { kelas: 'kosong', teks: tr('Semua udah ada di sheet.') }));
    var hp = antreHapus(), gt = antreGanti(), lain = hp.length + gt.length;
    if (hp.length) isi.unshift(el('h2', { kelas: 'sub', teks: tr('Dihapus dari sheet') }), el('p', { kelas: 'kecil', teks: tr('Cuma baris kiriman app yang isinya masih persis. Kalau ragu, barisnya dibiarin.') }), el('div', { kelas: 'daftar', id: 'bakal-hapus' }, hp.map(function (x) { return el('div', { kelas: 'pos' }, el('div', { kelas: 'pos-b' }, el('b', { teks: x.nama || tr('Tanpa keterangan') }), el('span', { kelas: 'angka', teks: rp(x.jml) })), el('p', { kelas: 'kecil', teks: tglSheet(x.tgl) + ', ' + namaPos(x.pos) })); })));
    if (gt.length) isi.unshift(el('h2', { kelas: 'sub', teks: tr('Ganti keterangan di sheet') }), el('div', { kelas: 'daftar', id: 'bakal-ganti' }, gt.map(function (t) { return el('div', { kelas: 'pos' }, el('b', { teks: t.nama || tr('Tanpa keterangan') }), el('p', { kelas: 'kecil', teks: tr('Sebelumnya: {0}', t.ks || tr('Tanpa keterangan')) })); })));
    if (lain || usul.length) isi = isi.filter(function (e) { return !e.classList.contains('kosong'); });
    if (usul.length) isi.unshift(kartuBikin(usul, bukaKirim));
    var kirimTb = tb(tr('Kirim'), 'utama besar', async function () {
      // Dua belanja yang sama persis di HP: yang kedua jangan dikira dobel gara-gara yang pertama barusan masuk.
      var kembar = {}, pilih = baru.map(function (t) { var k = t.tgl + '|' + t.pos + '|' + t.jml, d = kembar[k]; kembar[k] = 1; return barisKirim(t, d); }).concat(cek.filter(function (k) { return !k.hapus && k.c.checked; }).map(function (k) { return barisKirim(k.t, true); })); if ((!pilih.length && !lain) || lagiKirim) return;
      lagiKirim = true; kirimTb.disabled = true; kirimTb.lastChild.textContent = tr('Ngirim…');
      try { var kata = antrean() ? kabarRapi(await rapikan()) : ''; if (!pilih.length) { S.pesan = ''; tutup(true); gambar(); roti(kata || tr('Semua udah ada di sheet.')); lagiKirim = false; return ambilAnggaran(true); }
        var r = await kirimBaris('kirim', pilih), n = r.hasil.filter(function (x) { return x.status === 'terkirim' || x.status === 'sudah'; }).length; S.pesan = ''; tutup(true); gambar(); if (kata) ambilAnggaran(true); roti((kata ? kata + ' ' : '') + tr('{0} baris masuk ke sheet.', n) + (n < pilih.length ? tr(' {0} perlu dicek lagi.', pilih.length - n) : ''), tr('Lihat'), bukaSheet); }
      catch (e) { gambar(); kirimTb.disabled = false; segar(); roti(e.message + tr(' Aman dikirim ulang, gak bakal dobel.')); }
      lagiKirim = false;
    });
    function segar() { var n = baru.length + cek.filter(function (k) { return !k.hapus && k.c.checked; }).length; kirimTb.lastChild.textContent = lain ? tr('Kirim {0} perubahan', n + lain) : n ? tr('Kirim {0} baris', n) : tr('Gak ada yang dikirim'); kirimTb.disabled = !n && !lain; }
    segar(); lembar(tr('Kirim ke sheet'), isi, kirimTb, null, gambarJudul('sheet'));
  }
  // Mode otomatis: yang jelas baru langsung dikirim, yang mirip sama isi sheet nunggu keputusanmu.
  async function kirimOtomatis() {
    if (S.otomatis) return sinkron(false);
  }
  // paksa: cuma ngerapiin yang nunggu dihapus atau diubah, walau kirim otomatisnya mati.
  async function sinkron(paksa, hanya) {
    if (!S.url) return; if (lagiKirim) { if (hanya) setTimeout(function () { sinkron(paksa, hanya); }, 1500); else kirimLagi = true; return; }
    var perlu = function () { return hanya ? belumKirim().filter(function (t) { return t.pos && hanya.kirim.indexOf(t.id) >= 0; }) : S.otomatis ? belumKirim().filter(function (t) { return t.pos; }) : []; }; if (!perlu().length && !antrean()) return;
    lagiKirim = true;
    try { await sinkronkan(perlu, hanya); }
    catch (e) { S.pesan = [ tr('Belum kekirim ke sheet.')]; if (paksa) roti(e.message); }
    lagiKirim = false; if (!lapis.length) gambar();
    if (kirimLagi) { kirimLagi = false; kirimOtomatis(); }
  }
  function kabarHapus(k, kata) {
    if (k.hapus + k.ganti + k.macet !== 1 || !(k.yang || k.gagal)) return roti(kata); var x = k.yang || k.gagal;
    if (k.yang) return kabari({ tanda: 'ya', judul: tr('Udah dihapus di HP dan sheet'), ket: potongNama(x.nama) + ', ' + rp(x.jml) });
    kabari({ tanda: 'awas', judul: tr('Di sheet belum kehapus'), ket: potongNama(x.nama) + '. ' + tr(MACET[x.macet] || MACET.gagal), aksi: tr('Cek'), f: function () { if (S.skrip >= SKRIP_BARIS) bukaSamain(); else bukaSheet(); } });
  }
  async function sinkronkan(perlu, hanya) {
    var k = antrean() ? await rapikan(hanya && hanya.hapus) : null, kata = k ? kabarRapi(k) : '', b = perlu(); S.pesan = '';
    if (!b.length) { if (kata) { if (!rotiPos || $('roti').hidden) kabarHapus(k, kata); ambilAnggaran(true); } return; }
    var r = await kirimBaris('kirim', b.map(function (t) { return barisKirim(t); })), n = 0, m = 0; r.hasil.forEach(function (x) { if (x.status === 'terkirim') n++; else if (x.status !== 'sudah') m++; }); S.pesan = m ? ['{0} baris perlu dicek dulu.', m] : ''; if (n || kata) { if (!rotiPos || $('roti').hidden) roti([kata, n ? tr('{0} baris masuk ke sheet.', n) : ''].filter(Boolean).join(' ')); ambilAnggaran(true); }
  }
  addEventListener('online', kirimOtomatis);

  // ---------- Lapisan: lembar isian dan penampil gambar. Tombol balik HP nutup yang paling atas ----------
  var lapis = [], abaikan = 0, dariBalik = false;
  function tumpuk(e, jaga, lepas) {
    var l = { e: e, jaga: jaga, lepas: lepas, riwayat: false };
    lapis.push(l); e.hidden = false; e.inert = false; document.body.style.overflow = 'hidden'; $('isi').inert = true; $('dok').inert = true;
    try { history.pushState({ lapis: lapis.length }, ''); l.riwayat = true; } catch (g) {}
    return l;
  }
  // Halaman di dalam lembar: balik atau X pulang ke halaman sebelumnya dulu, bukan langsung nutup semuanya.
  function masukSub(balik) { var l = lapis[lapis.length - 1]; if (!l || l.sub) return; try { history.pushState({ lapis: lapis.length, sub: 1 }, ''); l.sub = balik; } catch (e) {} }
  function tutup(paksa) {
    var l = lapis[lapis.length - 1]; if (!l) return true;
    if (!paksa && l.sub) { var s = l.sub; l.sub = null; abaikan++; history.back(); s(); return false; }
    if (!paksa && l.jaga && l.jaga() === false) return false;
    lapis.pop(); if (!dariBalik && l.riwayat) { abaikan++; history.go(l.sub ? -2 : -1); }
    if (!lapis.length) { document.body.style.overflow = ''; $('isi').inert = false; $('dok').inert = false; }
    l.lepas(); return true;
  }
  addEventListener('popstate', function () { if (abaikan) { abaikan--; return; } var l = lapis[lapis.length - 1]; if (!l) return; if (l.sub) { var s = l.sub; l.sub = null; s(); return; } dariBalik = true; if (!tutup()) try { history.pushState({ lapis: lapis.length }, ''); } catch (e) {} dariBalik = false; });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && lapis.length) tutup(); });
  addEventListener('beforeunload', function (e) { if (lapis.some(function (l) { return l.penting; }) || ((!Simpanan.cara || Simpanan.penuh) && belumDisimpan)) { e.preventDefault(); e.returnValue = ''; } });
  var giliran = 0;
  // gambarnya diisi: lembarnya cuma setinggi isinya, naik dari bawah, dan bisa ditarik turun buat nutup.
  // kukuh: kepencet di luar gak nutup, dipakai kalau nutup berarti ngebatalin yang lagi jalan.
  function lembar(judul, isi, kaki, saatTutup, gambarnya, kukuh) {
    var L = $('lembar'), l = lapis.filter(function (x) { return x.e === L; })[0]; $('roti').hidden = true; giliran++;
    var tadinya = L.classList.contains('sebagian'), dulu = l && tadinya ? L.lastChild.offsetHeight : 0, x = tb('', 'bulat nada', function () { tutup(); }, { 'aria-label': tr('Tutup') }, 'tutup'), j = el('h1', { teks: judul });
    L.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); }); L.classList.toggle('sebagian', !!gambarnya);
    var bagian = [el('div', { kelas: 'lembar-k' }, gambarnya ? [gambarnya, j, x] : [x, j]), el('div', { kelas: 'lembar-isi' }, isi), kaki ? el('div', { kelas: 'kaki' }, el('div', {}, kaki)) : ''];
    if (gambarnya) L.replaceChildren(el('i', { kelas: 'tirai', on: { click: function () { if (!kukuh) tutup(); } } }), el('div', { kelas: 'laci' }, bagian)); else L.replaceChildren.apply(L, bagian);
    if (dulu && gambarnya) { var beda = Math.max(-60, L.lastChild.offsetHeight - dulu); if (beda) gerak(L.lastChild, [{ transform: 'translateY(' + beda + 'px)' }, { transform: 'none' }], 'biasa'); }
    if (l && tadinya && !gambarnya) gerak(L, [{ transform: 'translateY(18%) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'biasa');
    if (!l) { l = tumpuk(L, null, function () {
      gambar(); var g = giliran, c = L.querySelector('.laci'); L.inert = true;
      if (c) gerak(L.firstChild, [{ opacity: getComputedStyle(L.firstChild).opacity }, { opacity: 0 }], 'efek', { fill: 'forwards' });
      (c ? gerak(c, [{ transform: c.style.transform || 'none' }, { transform: 'translateY(100%)' }], 'efek', { fill: 'forwards' }) : gerak(L, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(12%)', opacity: 0 }], 'efek', { fill: 'forwards' })).then(function () { if (g !== giliran) return; L.hidden = true; L.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); }); L.replaceChildren(); L.classList.remove('sebagian'); });
    });
      if (gambarnya) { gerak(L.firstChild, [{ opacity: 0 }, { opacity: 1 }], 'efek'); gerak(L.lastChild, [{ transform: 'translateY(100%)' }, { transform: 'none' }], 'biasa'); } else gerak(L, [{ transform: 'translateY(18%) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'biasa'); }
    l.jaga = saatTutup || null; l.penting = !!saatTutup; L.scrollTop = 0;
  }
  // Laci ditarik turun: dari kepalanya kapan aja, dari isinya cuma kalau lagi di paling atas.
  (function () {
    var L = $('lembar'), g = null;
    function lepas(e) {
      if (!g) return; var q = g; g = null; if (!q.jalan) return; var c = q.c, j = q.jejak[0], laju = e.timeStamp > j[0] ? (q.dy - j[1]) / (e.timeStamp - j[0]) : 0;
      if (e.type === 'touchend' && (q.dy > c.offsetHeight * 0.3 || (q.dy > 40 && laju > 0.5)) && tutup()) return;
      gerak(c, [{ transform: 'translateY(' + q.dy + 'px)' }, { transform: 'none' }], 'biasa'); c.style.transform = ''; L.firstChild.style.opacity = '';
    }
    L.addEventListener('touchstart', function (e) { var c = e.target.closest('.laci'); if (g) return lepas({ type: 'batal', timeStamp: e.timeStamp }); if (c && e.touches.length === 1) g = { c: c, x: e.touches[0].clientX, y: e.touches[0].clientY, dy: 0, jejak: [], bisa: c.scrollTop <= 0 || !!e.target.closest('.lembar-k') }; }, { passive: true });
    L.addEventListener('touchmove', function (e) {
      if (!g) return; var dx = e.touches[0].clientX - g.x, dy = e.touches[0].clientY - g.y;
      if (!g.jalan) { if (!g.bisa || dy < 0 || Math.abs(dx) > Math.abs(dy)) { if (Math.hypot(dx, dy) > 6) g = null; return; } if (e.cancelable) e.preventDefault(); if (dy < 8) return; g.jalan = true; g.y += 8; dy -= 8; g.c.getAnimations().forEach(function (a) { a.cancel(); }); }
      if (e.cancelable) e.preventDefault(); g.dy = Math.max(0, dy); g.jejak.push([e.timeStamp, g.dy]); while (g.jejak.length > 2 && e.timeStamp - g.jejak[0][0] > 100) g.jejak.shift();
      g.c.style.transform = 'translateY(' + g.dy + 'px)'; L.firstChild.style.opacity = Math.max(0, 1 - g.dy / g.c.offsetHeight);
    }, { passive: false });
    ['touchend', 'touchcancel'].forEach(function (n) { L.addEventListener(n, lepas); });
  })();

  // ---------- Penampil gambar ----------
  function lihat(url, daerah, asal) { // daerah: bagian tinggi gambar yang disorot, 0 sampai 1
    var W = $('lihat'), g = el('img', { src: url, alt: 'Screenshot', draggable: false }), b = el('div', { kelas: 'lihat-b' }, g), kotak = el('div', { kelas: 'lihat-g' }, b), z = 1;
    if (daerah) { var s = el('div', { kelas: 'sorot' }); s.style.top = daerah[0] * 100 + '%'; s.style.height = (daerah[1] - daerah[0]) * 100 + '%'; b.append(s); }
    // Titik di bawah jari tetep di tempatnya waktu gambar digedein.
    var zum = function (n, cx, cy, langsung) {
      n = Math.max(1, Math.min(5, n)); if (n === z) return;
      if (cx === undefined) { cx = kotak.clientWidth / 2; cy = kotak.clientHeight / 2; }
      var px = (kotak.scrollLeft + cx) / z, py = (kotak.scrollTop + cy - b.offsetTop) / z, dulu = z; z = n; b.style.width = z * 100 + '%';
      kotak.scrollLeft = px * z - cx; kotak.scrollTop = py * z - cy + b.offsetTop; kecil.disabled = z <= 1; besar.disabled = z >= 5;
      if (!langsung) { b.style.transformOrigin = px * z + 'px ' + py * z + 'px'; gerak(b, [{ transform: 'scale(' + dulu / z + ')' }, { transform: 'none' }], 'cepat'); }
    };
    var kecil = tb('', 'bulat', function () { zum(z / 1.6 < 1.1 ? 1 : z / 1.6); }, { 'aria-label': tr('Kecilin'), disabled: true }, 'kurang'), besar = tb('', 'bulat', function () { zum(z * 1.6); }, { 'aria-label': tr('Gedein') }, 'tambah');
    var ketuk = 0, tx = 0, ty = 0, cubit = null;
    b.addEventListener('click', function (e) { var dua = e.timeStamp - ketuk < 350 && Math.hypot(e.clientX - tx, e.clientY - ty) < 40; ketuk = dua ? 0 : e.timeStamp; tx = e.clientX; ty = e.clientY; if (dua) zum(z > 1.05 ? 1 : 2.4, tx, ty); });
    var ukurCubit = function (t) { return { j: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 }; };
    kotak.addEventListener('touchstart', function (e) { if (e.touches.length === 2) { cubit = ukurCubit(e.touches); cubit.z = z; } }, { passive: true });
    kotak.addEventListener('touchmove', function (e) { if (!cubit || e.touches.length !== 2) return; e.preventDefault(); var c = ukurCubit(e.touches); zum(cubit.z * c.j / cubit.j, c.x, c.y, true); }, { passive: false });
    kotak.addEventListener('touchend', function (e) { if (e.touches.length < 2) cubit = null; });
    g.addEventListener('error', function () { b.replaceChildren(el('p', { kelas: 'info', teks: tr('Gambarnya gak bisa ditampilin. Coba pilih ulang screenshot-nya.') })); });
    var alat = el('div', { kelas: 'alat' }, kecil, besar, tb(tr('Tutup'), 'utama', function () { tutup(); }));
    W.replaceChildren(kotak, alat);
    tumpuk(W, null, function () { W.inert = true; gerak(W, [{ opacity: 1 }, { opacity: 0 }], 'efek', { fill: 'forwards' }).then(function () { W.hidden = true; W.replaceChildren(); W.getAnimations().forEach(function (a) { a.cancel(); }); }); if (asal && asal.focus) asal.focus({ preventScroll: true }); });
    var mulai = function () {
      if (daerah) kotak.scrollTop = Math.max(0, b.offsetTop + (daerah[0] + daerah[1]) / 2 * b.offsetHeight - kotak.clientHeight * 0.45);
      var im = asal && asal.querySelector('img'), dari = im && im.getBoundingClientRect(), ke = b.getBoundingClientRect();
      gerak(W, [{ opacity: 0 }, { opacity: 1 }], 'efek'); gerak(alat, [{ transform: 'translate(-50%,160%)' }, { transform: 'translate(-50%,0)' }], 'biasa');
      if (dari && ke.width) { b.style.transformOrigin = '0 0'; gerak(b, [{ transform: 'translate(' + (dari.left - ke.left) + 'px,' + (dari.top - ke.top) + 'px) scale(' + dari.width / ke.width + ')' }, { transform: 'none' }], 'biasa'); }
    };
    (g.decode ? g.decode() : Promise.resolve()).then(mulai, mulai);
    alat.lastChild.focus({ preventScroll: true });
  }

  function kosongan() { return { nama: '', tanggal: iso(new Date()), jumlah: 0, masuk: false, yakin: 100, manual: true }; }
  function tebakan(t) {
    if (Urai.tunai(t.nama)) return { pos: '', dari: '' };
    var o = { ingat: data.ingat, transfer: t.transfer }, g = Tebak.tebak(t.nama, o); if (g.dari !== 'ingat' && t.berita) { var b = Tebak.tebak(t.berita, { transfer: true }); if (b.nabung || nabung(b.pos)) g = b; }
    if (t.isi && t.transfer && g.dari !== 'ingat') return { pos: '', dari: '' }; // isi saldo: belum ketauan nanti dipakai buat apa
    if (t.toko && semuaPos().indexOf(g.pos) < 0) g = Tebak.tebak(t.toko, o); // barangnya gak dikenal: ditebak dari tokonya
    return semuaPos().indexOf(g.pos) >= 0 ? g : { pos: '', dari: '', nabung: g.nabung };
  }
  function tebakPos(nama) { return tebakan({ nama: nama }).pos; }
  // Pos yang paling sering dipakai, buat tombol sekali pencet.
  function posSering(n) { var h = {}; data.trx.slice(-300).forEach(function (t) { if (t.pos && !nabung(t.pos)) h[t.pos] = (h[t.pos] || 0) + 1; }); return Object.keys(h).sort(function (a, b) { return h[b] - h[a]; }).concat('Dapur & makan', 'Transportasi', 'Kebutuhan rumah', 'Hiburan & pribadi').filter(function (p, i, a) { return a.indexOf(p) === i && semuaPos().indexOf(p) >= 0; }).slice(0, n); }
  function pilihPos(v) {
    var s = el('select', {}, el('option', { value: '', teks: namaPos(TANPA) })), isi = function (l, a) { s.append(el('optgroup', { label: l }, a.map(function (p) { return el('option', { value: p, teks: namaPos(p) }); }))); };
    isi(tr('Pengeluaran'), posBelanja().concat(v && semuaPos().indexOf(v) < 0 ? [v] : [])); isi(tr('Tabungan'), posTabungan()); s.value = v || ''; return s;
  }
  function isian(t) {
    var f = { nama: el('input', { type: 'text', value: t.nama, autocomplete: 'off', spellcheck: 'false', autocapitalize: 'sentences', maxLength: 200 }), jml: kolomAngka({ kelas: 'jml', value: t.jml ? rb(t.jml) : '' }), tgl: el('input', { type: 'date', value: t.tgl }), pos: pilihPos(t.pos), cat: el('input', { type: 'text', value: t.cat || '', autocomplete: 'off', spellcheck: 'false', maxLength: 500 }) };
    f.disentuh = !!t.pos && !!t.kunciPos; f.pos.addEventListener('change', function () { f.disentuh = true; });
    f.nama.addEventListener('input', function () { if (f.disentuh) return; f.pos.value = tebakPos(f.nama.value); if (f.berubah) f.berubah(); });
    f.kotak = el('div', { kelas: 'isian' }, el('label', { kelas: 'penuh' }, tr('Keterangan'), f.nama), el('label', {}, tr('Jumlah (Rp)'), f.jml), el('label', {}, tr('Tanggal'), f.tgl), el('label', { kelas: 'l-pos' }, tr('Pos'), f.pos), el('label', {}, tr('Catatan'), f.cat));
    // Bayarnya dari uang tunai yang udah ditarik. Cuma ditawarin kalau uangnya memang ada.
    f.dompet = !!t.dompet; var ada = saldoTunai() + (t.dompet && t.id ? t.jml : 0);
    if (t.tawarTunai && (ada > 0 || t.dompet)) {
      var bt = tb('', 'cip-b penuh bayar-t', function () { f.dompet = !f.dompet; tulisT(); if (f.berubahT) f.berubahT(); }, null, 'tunai'), kt = el('span'), tulisT = function () { bt.setAttribute('aria-pressed', String(f.dompet)); var s = ada - nilai(f.jml); kt.textContent = !f.dompet ? tr('Bayar pakai uang tunai, ada {0}', rp(ada)) : s < 0 ? tr('Pakai uang tunai, kurang {0}', rp(-s)) : tr('Pakai uang tunai, sisa {0}', rp(s)); };
      bt.append(kt); f.jml.addEventListener('input', tulisT); tulisT(); f.kotak.append(bt);
    }
    f.sah = function () { var a = nilai(f.jml) > 0, b = !!f.tgl.value; f.jml.classList.toggle('galat', !a); f.tgl.classList.toggle('galat', !b); if (!a || !b) getar('salah'); return a && b; };
    f.ambil = function () { return { nama: f.nama.value.trim(), tgl: f.tgl.value, pos: f.pos.value, jml: nilai(f.jml), cat: f.cat.value.trim(), dompet: f.dompet || undefined }; };
    return f;
  }
  function ingatPos(t) { if (Urai.tunai(t.nama)) return; var k = kunciNama(t.nama); if (k && k.length > 2 && k !== 'transfer' && t.pos) data.ingat[k] = t.pos; }

  // Baris lama di sheet diinget biar gak ikut kehitung, sampai kamu hapus di sana.
  function tinggalkan(t) { if (t.kirim && t.pos && !nabung(t.pos)) data.hapusan.push({ id: idKirim(t), nama: t.ks !== undefined ? t.ks : t.nama, tgl: t.tgl, pos: t.pos, jml: t.jml, kw: t.kw || 0, asal: t.id }); }
  // Ganti isi catatan. Balikannya true kalau baris di sheet jadi gak cocok lagi.
  // Rincian belanja dari struk: n nama, q banyaknya, s satuannya (kosong berarti biji), j yang dibayar buat barang itu,
  // d diskonnya (cuma ada kalau dapet diskon). Harga sebelum diskon berarti j + d.
  var barangSama = function (a, b) { return !!a && !!b && a.length > 0 && a.length === b.length && a.every(function (x, i) { return x.j === b[i].j; }); };
  function rapiBrg(a) {
    return a.filter(function (b) { return b && typeof b === 'object' && typeof b.n === 'string' && b.n.trim(); }).slice(0, 200).map(function (b) {
      var u = function (v) { return +v > 0 && +v < 1e12 ? Math.round(+v) : 0; }, h = { n: b.n.trim().slice(0, 80), q: +b.q > 0 && +b.q < 1e5 ? Math.round(b.q * 1000) / 1000 : 1, s: b.s === 'kg' ? 'kg' : '', j: u(b.j) }; if (u(b.d)) h.d = u(b.d); return h;
    });
  }
  var koma = function (q) { return String(q).replace('.', ','); };
  // Daftar barang yang bisa dilipat. total: kolom jumlah catatannya, buat dicocokin. pot: diskon buat seluruh struk. ganti: dipanggil tiap isinya berubah.
  // pjk: pajak dan biaya di luar harga barang (PB1, service, takeaway, pembulatan).
  function rincian(brg, total, pot, ganti, pjk) {
    var isi = rapiBrg(brg), ket = el('i'), judul = el('b'), buka = false, kini = null, segarIsi = null;
    var kolomPot = kolomAngka({ value: pot ? rb(pot) : '' }), pas = tb('', 'teks', function () { kolomPot.value = rb(nilai(kolomPot) - selisih()); berubah(); }, { hidden: true });
    var kolomPjk = kolomAngka({ value: pjk ? rb(pjk) : '' }), pasPjk = tb('', 'teks', function () { kolomPjk.value = rb(nilai(kolomPjk) + selisih()); berubah(); }, { hidden: true });
    var selisih = function () { return nilai(total) + nilai(kolomPot) - nilai(kolomPjk) - isi.reduce(function (s, b) { return s + b.j; }, 0); };
    var segar = function () {
      if (!isi.length) { judul.textContent = tr('Rincian barang'); ket.textContent = tr('Boleh dikosongin'); ket.classList.remove('beda-j'); pas.hidden = pasPjk.hidden = true; return; }
      var d = selisih(), kosong = isi.filter(function (b) { return !b.j && !b.d; }).length; judul.textContent = tr('{0} barang', isi.length);
      ket.textContent = !d ? tr('Pas sama totalnya') : kosong ? tr('{0} barang belum ada harganya', kosong) : d > 0 ? tr('Kurang {0} dari totalnya', rp(d)) : tr('Lebih {0} dari totalnya', rp(-d)); ket.classList.toggle('beda-j', !!d);
      pas.hidden = d >= 0; pas.textContent = tr('Lebihnya diskon, isi {0}', rp(nilai(kolomPot) - d)); pasPjk.hidden = d <= 0 || kosong > 0; pasPjk.textContent = tr('Sisanya pajak atau biaya, isi {0}', rp(nilai(kolomPjk) + d)); if (segarIsi) segarIsi();
    };
    var berubah = function () { segar(); if (ganti) ganti(isi); };
    kolomPot.addEventListener('input', berubah); kolomPjk.addEventListener('input', berubah);
    var baris = function (b) {
      var nm = el('b'), ba = el('i'), hg = el('span', { kelas: 'angka' }), w = el('div', { kelas: 'barang', 'data-lipat': '' });
      var tulis = function () {
        var h = b.j + (b.d || 0), k = []; nm.textContent = b.n || tr('Tanpa nama'); if (b.s || b.q !== 1) k.push(koma(b.q) + (b.s ? ' ' + b.s : '') + (h ? ' × ' + rp(Math.round(h / b.q)) : '')); if (b.d) k.push(tr('diskon {0}', rp(b.d)));
        ba.textContent = k.join(', '); ba.hidden = !k.length; hg.textContent = h ? rp(b.j) : tr('Isi harga'); hg.classList.toggle('beda-j', !h);
      };
      var t = el('button', { type: 'button', 'aria-expanded': 'false', on: { click: function () {
        var bk = t.getAttribute('aria-expanded') !== 'true'; if (kini && kini !== t && kini.isConnected) lipatBaris(kini, false); kini = bk ? t : null; if (!bk) segarIsi = null;
        lipatBaris(t, bk, function () {
          var a = el('input', { type: 'text', value: b.n, maxLength: 80, autocomplete: 'off', spellcheck: 'false' }), q = el('input', { type: 'text', inputMode: 'decimal', value: koma(b.q), autocomplete: 'off' }), h = b.j + (b.d || 0), j = kolomAngka({ kelas: 'jml', value: h ? rb(h) : '' }), d = kolomAngka({ value: b.d ? rb(b.d) : '' }), lj = el('span'), jadi = el('output', { kelas: 'jadi' });
          var sisa = tb('', 'teks penuh', function () { j.value = rb(selisih() + nilai(d)); hitung(); }, { hidden: true });
          var tampil = function () { lj.textContent = b.s || b.q === 1 ? tr('Harga (Rp)') : tr('Harga {0} biji (Rp)', koma(b.q)); jadi.textContent = rp(b.j); d.classList.toggle('galat', nilai(d) > nilai(j)); };
          var hitung = function () { var x = nilai(j), y = Math.min(nilai(d), x); b.j = x - y; if (y) b.d = y; else delete b.d; tulis(); tampil(); berubah(); };
          a.addEventListener('input', function () { b.n = a.value; tulis(); berubah(); }); j.addEventListener('input', hitung); d.addEventListener('input', hitung);
          q.addEventListener('input', function () { var v = parseFloat(q.value.replace(',', '.')); if (v > 0) { b.q = v; tulis(); tampil(); berubah(); } });
          var ini = segarIsi = function () { var s = selisih(); sisa.hidden = !!nilai(j) || s <= 0; sisa.textContent = tr('Isi pakai sisa totalnya, {0}', rp(s)); }; tampil(); ini();
          return el('div', { kelas: 'isian' }, el('label', { kelas: 'penuh' }, tr('Nama barang'), a), el('label', {}, b.s ? tr('Berat (kg)') : tr('Banyaknya'), q), el('label', {}, lj, j), sisa, el('label', {}, tr('Diskon (Rp)'), d), el('label', {}, tr('Dibayar'), jadi),
            el('div', { kelas: 'penuh barang-k' }, tb(tr('Hapus barang'), 'teks merah', function () { isi.splice(isi.indexOf(b), 1); if (kini === t) { kini = null; segarIsi = null; } berubah(); lipat(w, false, function () { w.remove(); }); }, null, 'hapus'), tb(tr('Selesai'), 'nada', function () { t.click(); })));
        });
      } } }, el('span', {}, nm, ba), hg); w.append(t); tulis(); return w;
    };
    var tbl = el('button', { type: 'button', kelas: 'rinci-t', 'aria-expanded': 'false', on: { click: function () {
      buka = !buka; if (!buka) { kini = null; segarIsi = null; } lipatBaris(tbl, buka, function () {
        var d = el('div', {}, isi.map(baris)); return el('div', { kelas: 'rinci-isi' }, d, tb(tr('Tambah barang'), 'teks', function () { var b = { n: '', q: 1, s: '', j: Math.max(0, selisih()) }, w; isi.push(b); w = baris(b); d.append(w); berubah(); w.firstChild.click(); var i = w.querySelector('input'); if (i) i.focus({ preventScroll: true }); }, null, 'tambah'),
          el('label', { kelas: 'rinci-pot rinci-pjk' }, el('span', {}, el('b', { teks: tr('Pajak & biaya (Rp)') }), el('i', { teks: tr('PB1, service, takeaway, pembulatan') })), kolomPjk), pasPjk,
          el('label', { kelas: 'rinci-pot' }, el('span', {}, el('b', { teks: tr('Diskon struk (Rp)') }), el('i', { teks: tr('Potongan buat semua belanjaan') })), kolomPot), pas);
      });
    } } }, ikon('catat'), el('span', {}, judul, ket), ikon('bawah'));
    total.addEventListener('input', segar); segar();
    return { el: el('div', { kelas: 'rinci', 'data-lipat': '' }, tbl), ambil: function () { return rapiBrg(isi); }, pot: function () { return isi.length ? nilai(kolomPot) : 0; }, pjk: function () { return isi.length ? nilai(kolomPjk) : 0; } };
  }
  function ubahTrx(t, b) {
    var n = Object.assign({}, t, b, { ubah: Date.now() }), beda = n.tgl !== t.tgl || n.pos !== t.pos || n.jml !== t.jml, lepas = t.kirim && beda;
    if (nabung(n.pos) !== nabung(t.pos) || lepas) n.salin = false;
    if (lepas) { tinggalkan(t); n.kirim = false; n.kw = 0; n.kid = acak(); n.ks = n.cs = undefined; }
    // Cuma ganti keterangan atau catatan: diinget isi yang ada di sheet, biar barisnya ketemu waktu diganti.
    else if (t.kirim && t.pos && !nabung(t.pos) && t.ks === undefined && (n.nama !== t.nama || (n.cat || '') !== (t.cat || ''))) { n.ks = t.nama; n.cs = t.cat || ''; }
    // Diubah balik ke isi yang barisnya masih ada di sheet: pakai baris itu lagi.
    var u = beda && !n.kirim && data.hapusan.filter(function (x) { return !x.beres && x.asal === t.id && x.tgl === n.tgl && x.pos === n.pos && x.jml === n.jml; })[0];
    if (u) { lupakan([u.id]); n.kirim = n.salin = true; n.kw = u.kw; n.kid = u.id; if (n.nama !== u.nama) { n.ks = u.nama; n.cs = n.cat || ''; } }
    Object.assign(t, n); return lepas;
  }
  var potongNama = function (s) { s = s || tr('Tanpa keterangan'); return s.length > 34 ? s.slice(0, 32).trim() + '…' : s; };
  function hapusCatatan(id) {
    var t = data.trx.filter(function (x) { return x.id === id; })[0]; if (!t) return;
    data.trx = data.trx.filter(function (x) { return x !== t; }); tinggalkan(t); getar('hapus');
    simpan(); if (lapis.length) tutup(true); else gambarHalus();
    var bisa = t.kirim && t.pos && !nabung(t.pos) && S.url && S.skrip >= 2;
    var np = potongNama(t.nama), pernah = t.kirim && S.url, ket = bisa ? S.otomatis ? tr('Di sheet ikut dihapus habis ini.') : tr('Pencet Kirim ke sheet biar di sana juga kehapus.') : pernah ? tr('Yang di sheet hapus sendiri ya.') : '';
    kabari({ judul: tr('{0} dihapus', np), ket: rp(t.jml) + (ket ? '. ' + ket : ''), mundur: true, aksi: tr('Urungkan'), f: function () {
      data.trx.push(t); balikin(t); simpan(); gambarHalus(); kabari({ tanda: 'urung', judul: tr('{0} balik lagi', np), ket: pernah && t.kirim ? tr('Di sheet gak ada yang berubah.') : rp(t.jml) }); if (!t.kirim) kirimOtomatis();
    } });
    // Nunggu tombol Urungkan hilang dulu. Kalau app-nya keburu ditutup, dikerjain waktu dibuka lagi.
    if (bisa) setTimeout(kirimOtomatis, 8500);
  }
  // Geser catatan ke kiri buat ngehapus. Yang ke kanan dibiarin, soalnya itu gerakan balik di Android.
  // Barisnya lengket: selama belum lewat batas dia cuma ikut sebagian dan narik tetangganya, terus lepas ngejar jari. Ditarik balik, nempel lagi.
  function pasangGeser(p) {
    var g = null, telan = 0, LEPAS = .35, NEMPEL = .22, IKUT = .4, TETANGGA = [.4, .14];
    // q.m: 1 nempel, 0 lepas. Semua posisi dihitung dari sini, jadi pindahnya bisa dibalik di tengah jalan.
    // Bentuknya ikut tarikan: selama nempel sudutnya cuma melentur dikit, bulat penuh pas lepas. Sudut tetangga yang menghadap ke dia juga ikut.
    var SUDUT = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'], sudut = function (e) { var c = getComputedStyle(e); return SUDUT.map(function (s) { return parseFloat(c['border' + s + 'Radius']) || 0; }); };
    var bentuk = function (q) {
      var t = Math.min(1, -q.dx / (q.lebar * LEPAS)), k = tenang.matches ? t * t : 1 - q.m + q.m * t * t * .3;
      var isi = function (a, mana) { return a.map(function (v, i) { return (mana.indexOf(i) < 0 ? v : Math.max(0, v + (q.bulat - v) * k)) + 'px'; }).join(' '); };
      q.r.style.borderRadius = q.alas.style.borderRadius = isi(q.asli, [0, 1, 2, 3]); q.dekat.forEach(function (d) { if (d.hadap) d.e.style.borderRadius = isi(d.asli, d.hadap); });
    };
    // Alasnya dipotong di balik baris, biar warnanya gak ngintip tipis di tepinya.
    var tulis = function (q) { bentuk(q); q.kini = q.dx * (1 - (1 - IKUT) * q.m); q.alas.style.clipPath = 'inset(0 0 0 ' + Math.max(0, q.lebar + q.kini - q.bulat - 1) + 'px)'; q.r.style.transform = 'translateX(' + q.kini + 'px)'; q.dekat.forEach(function (d) { d.x = q.dx * IKUT * d.f * q.m; d.e.style.transform = 'translateX(' + d.x + 'px)'; }); };
    var pegasin = function (q) {
      if (q.jalan) return; q.jalan = true; var t0 = 0;
      requestAnimationFrame(function maju(t) {
        if (g !== q) { q.jalan = false; return; }
        var ke = q.siap ? 0 : 1, dt = Math.min(.032, t0 ? (t - t0) / 1000 : .016); t0 = t;
        for (var i = 0; i < 4; i++) { q.v += (700 * (ke - q.m) - 34 * q.v) * dt / 4; q.m += q.v * dt / 4; }
        if (Math.abs(ke - q.m) < .002 && Math.abs(q.v) < .02) { q.m = ke; q.v = 0; q.jalan = false; tulis(q); return; }
        tulis(q); requestAnimationFrame(maju);
      });
    };
    var balik = function (q, hapus) {
      var r = q.r, n = [{ transform: 'translateX(' + q.kini + 'px)' }, { transform: hapus ? 'translateX(-110%)' : 'none' }]; telan = tahanGetar = Date.now() + 400; if (hapus) q.alas.style.clipPath = '';
      q.dekat.forEach(function (d) { d.e.style.transform = d.e.style.transition = d.e.style.borderRadius = ''; if (Math.abs(d.x) > .5) gerak(d.e, [{ transform: 'translateX(' + d.x + 'px)' }, { transform: 'none' }], 'biasa'); });
      r.classList.remove('seret'); gerak(r, n, hapus ? 'efek' : 'biasa', hapus ? { fill: 'forwards' } : {}).then(function () { q.alas.remove(); if (hapus) hapusCatatan(r.dataset.id); }); r.style.transform = r.style.transition = ''; if (!hapus) r.style.borderRadius = '';
    };
    p.addEventListener('pointerdown', function (e) { var r = e.target.closest('.trx'); if (g && g.alas) return; g = r && e.isPrimary && e.pointerType !== 'mouse' && !lapis.length ? { r: r, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, jejak: [] } : null; });
    p.addEventListener('pointermove', function (e) {
      if (!g || e.pointerId !== g.id) return; var dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.alas) {
        if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return; if (dx > 0 || -dx < Math.abs(dy) * 1.2) { g = null; return; }
        var k = g.r.closest('.hari'), a = g.r.getBoundingClientRect(), b = k.getBoundingClientRect(); g.lebar = a.width; g.alas = el('div', { kelas: 'alas', 'aria-hidden': 'true', teks: tr('Hapus') });
        g.alas.style.top = a.top - b.top + 'px'; g.alas.style.height = a.height + 'px'; g.r.classList.add('seret'); g.asli = sudut(g.r); g.bulat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sudut-4')); k.prepend(g.alas);
        g.dekat = []; g.m = tenang.matches ? 0 : 1; g.v = 0; ['previousElementSibling', 'nextElementSibling'].forEach(function (arah, bawah) { var e = g.r; TETANGGA.forEach(function (f, i) { e = e && e[arah]; if (e && !(e.matches('.trx') && !tenang.matches)) e = null; if (e) { e.style.transition = 'none'; g.dekat.push({ e: e, f: f, x: 0, asli: sudut(e), hadap: i ? null : bawah ? [0, 1] : [2, 3] }); } }); }); try { p.setPointerCapture(g.id); } catch (x) {}
      }
      g.dx = Math.min(0, dx); g.jejak.push([e.timeStamp, dx]); while (g.jejak.length > 2 && e.timeStamp - g.jejak[0][0] > 100) g.jejak.shift();
      var siap = -g.dx > g.lebar * (g.siap ? NEMPEL : LEPAS); if (siap && !g.siap) getar('siap'); if (siap !== !!g.siap) { g.siap = siap; if (!tenang.matches) pegasin(g); } tulis(g); g.alas.classList.toggle('siap', siap);
    });
    p.addEventListener('pointerup', function (e) {
      if (!g || e.pointerId !== g.id) return; var q = g; g = null; if (!q.alas) return;
      var j = q.jejak[0], laju = e.timeStamp > j[0] ? (j[1] - q.dx) / (e.timeStamp - j[0]) : 0;
      balik(q, q.r.isConnected && (q.siap || (-q.dx > 60 && laju > .6)));
    });
    p.addEventListener('pointercancel', function (e) { if (!g || e.pointerId !== g.id) return; var q = g; g = null; if (q.alas) balik(q, false); });
    p.addEventListener('click', function (e) { if (Date.now() < telan && e.target.closest('.trx')) { e.preventDefault(); e.stopPropagation(); } }, true);
  }

  function sunting(t) {
    var f = isian(Object.assign({ kunciPos: true, tawarTunai: true }, t)), rc = nabung(t.pos) ? null : rincian(t.brg || [], f.jml, t.pot, null, t.pjk), isiKini = function () { return JSON.stringify([f.ambil(), rc ? [rc.ambil(), rc.pot(), rc.pjk()] : 0]); }, asal = isiKini(), gbr = el('span', { kelas: 'lambang-k' });
    var segar = function () { gbr.replaceChildren(lambang(f.pos.value)); };
    f.pos.addEventListener('change', segar); segar();
    lembar(tr('Ubah catatan'), [el('div', { kelas: 'kartu' }, f.kotak, rc ? rc.el : ''), el('div', { kelas: 'baris-tb' },
      data.rutin.some(function (r) { return r.jml === t.jml && namaSama(r.nama, t.nama); }) ? '' : tb(tr('Ulangi tiap bulan'), 'teks', function () { if (isiKini() !== asal) return roti(tr('Simpan dulu perubahannya.')); isiRutin(null, t); }, null, 'rutin'),
      tb(tr('Hapus catatan ini'), 'teks merah', function () { hapusCatatan(t.id); }, null, 'hapus'))],
      tb(tr('Simpan perubahan'), 'utama besar', function () {
        if (!f.sah()) return; getar('jadi'); var b = f.ambil(); if (rc) { b.brg = rc.ambil(); if (!b.brg.length) b.brg = undefined; b.pot = rc.pot() || undefined; b.pjk = rc.pjk() || undefined; } var pindah = nabung(b.pos) !== nabung(t.pos), kirimDulu = t.kirim, pernah = t.salin && pindah, ganti = b.pos && b.pos !== t.pos, x0 = data.trx.filter(function (x) { return x.id === t.id; })[0], lepas = x0 && ubahTrx(x0, b); ingatPos(b); simpan(); tutup(true);
        var k = kunciNama(b.nama), lain = ganti && k && !Urai.tunai(b.nama) ? data.trx.filter(function (x) { return x.id !== t.id && kunciNama(x.nama) === k && x.pos !== b.pos; }) : [];
        if (lepas && S.url) {
          var ulang = !x0.kirim && x0.pos && !nabung(x0.pos);
          if (S.skrip >= 2) roti(S.otomatis ? tr('Disimpan, sheet-nya ikut diubah.') : tr('Disimpan. Pencet Kirim ke sheet biar di sana ikut berubah.'), '', null, true);
          else roti(!ulang ? tr('Disimpan. Baris lamanya di sheet hapus sendiri ya.') : S.otomatis ? tr('Disimpan dan dikirim ulang. Baris lamanya di sheet hapus sendiri ya.') : tr('Disimpan. Kirim lagi ke sheet, terus hapus baris lamanya di sana.'), '', null, true); if (ulang || S.skrip >= 2) kirimOtomatis();
        } else if (kirimDulu && x0 && x0.ks !== undefined && S.url && S.skrip >= 2) { roti(S.otomatis ? tr('Disimpan, sheet-nya ikut diubah.') : tr('Disimpan. Pencet Kirim ke sheet biar di sana ikut berubah.')); kirimOtomatis(); }
        else if (kirimDulu) roti(tr('Disimpan di HP. Barisnya udah ada di sheet, jadi ubah juga di sana.'));
        else if (pernah) roti(tr('Disimpan. Baris ini udah pernah disalin ke Sheets, jadi hapus juga di sana.'));
        else if (lain.length) roti(tr('{0} catatan lain namanya sama.', lain.length), tr('Samain posnya'), function () { var n = lain.filter(function (x) { return ubahTrx(x, { pos: b.pos }); }).length; simpan(); gambar(); if (n) kirimOtomatis(); });
        else roti(tr('Perubahan disimpan.'));
      }),
      function () { return isiKini() === asal || confirm(tr('Perubahannya belum disimpan. Tutup aja?')); }, gbr);
  }

  // ---------- Ambil dan baca screenshot ----------
  function pesanGalat(e) {
    var t = e && e.tahap, k = e && e.kode ? tr(' (kode: {0})', String(e.kode).slice(0, 40)) : '';
    if (t === 'berkas') return window.HP ? tr('Gambar ini gak bisa diambil. Pilih ulang, atau ambil lewat Files{0}.', k) : tr('Chrome gak dikasih izin baca gambar ini. Pilih ulang, atau ambil lewat Files{0}.', k);
    if (t === 'heic') return window.HP ? tr('Format HEIC gak bisa dibuka. Ubah dulu ke JPG, atau screenshot fotonya.') : tr('Format HEIC gak bisa dibuka Chrome. Ubah dulu ke JPG, atau screenshot fotonya.');
    if (t === 'gambar') return tr('Berkas ini gak bisa dibuka sebagai gambar. Pakai PNG, JPG, atau WebP{0}.', k);
    if (t === 'mesin') return window.HP ? tr('Pembaca tulisannya gagal nyala. Coba perbarui Android System WebView. Gambarnya tetep bisa kamu lihat sambil isi manual{0}.', k) : tr('Pembaca tulisannya gagal nyala di Chrome ini. Gambarnya tetep bisa kamu lihat sambil isi manual{0}.', k);
    return tr('Gambar ini gagal dibaca. Coba lagi, atau isi manual sambil lihat gambarnya{0}.', k);
  }
  // Kalau ditekan tapi pemilih gambar gak muncul, kasih tau. Tandanya: halaman gak pernah kehilangan fokus.
  function jagaPemilih(inp) {
    inp.addEventListener('click', function () {
      var muncul = false, ada = function () { muncul = true; }, ev = [[window, 'blur'], [document, 'visibilitychange'], [inp, 'change'], [inp, 'cancel']];
      ev.forEach(function (x) { x[0].addEventListener(x[1], ada, { once: true }); });
      setTimeout(function () { ev.forEach(function (x) { x[0].removeEventListener(x[1], ada); }); var p = $('petunjuk'); if (muncul || !p || !document.hasFocus() || lapis.length) return; if (tab !== 'catat') buka('catat'); p.replaceChildren(tr('Pemilih gambarnya gak muncul? '), tb(tr('Coba cara lain'), 'teks', caraLain)); p.hidden = false; gerak(p, [{ transform: 'scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'cepat'); }, 2500);
    });
    inp.addEventListener('change', function () { var f = Array.from(inp.files); inp.value = ''; if (f.length) bacaBerkas(f, inp === kamera); });
  }
  function caraLain() {
    lembar(tr('Cara lain buka gambar'), [el('div', { kelas: 'blok' }, el('h2', { teks: tr('Lewat Files') }), el('p', { kelas: 'kecil', teks: tr('Screenshot biasanya ada di Pictures atau DCIM, folder Screenshots.') }), el('label', { kelas: 'tb utama pilih-g' }, ikon('gambar'), el('span', { teks: tr('Pilih lewat Files') }), berkas2)),
      el('div', { kelas: 'blok' }, el('h2', { teks: tr('Tempel gambar') }), el('p', { kelas: 'kecil', teks: tr('Habis screenshot, pencet salin di pratinjaunya, terus tempel di sini.') }), tb(tr('Tempel gambar'), 'nada', async function () {
        try { var a = await navigator.clipboard.read(), h = []; for (var i = 0; i < a.length; i++) { var t = a[i].types.filter(function (x) { return x.indexOf('image/') === 0; })[0]; if (t) h.push(await a[i].getType(t)); } if (!h.length) return roti(tr('Belum ada gambar yang disalin.')); bacaBerkas(h); }
        catch (e) { roti(window.HP ? tr('Gambarnya gak bisa ditempel di sini. Pakai tombol Bagikan dari galeri.') : tr('Chrome gak ngasih izin nempel gambar di sini.')); }
      })),
      window.HP ? '' : el('div', { kelas: 'blok' }, el('h2', { teks: tr('Masih gak bisa?') }), el('p', { kelas: 'kecil', teks: tr('Pastiin halamannya kebuka di Chrome, bukan di pratinjau aplikasi lain. Cirinya, ada kolom alamat Chrome di atas.') }))], null, null, gambarJudul('gambar'));
  }
  addEventListener('paste', function (e) { var f = Array.from((e.clipboardData && e.clipboardData.files) || []).filter(function (x) { return /^image\//.test(x.type); }); if (f.length && !lapis.some(function (l) { return l.penting; })) { e.preventDefault(); bacaBerkas(f); } });
  // Animasi baca struk: kertasnya digarisin, latarnya diredupin, kertasnya lepas jadi lurus, terus tulisan yang kebaca nyala satu-satu.
  // Cuma tontonan, jadi gak pernah nahan bacaannya, kecuali jeda pendek di akhir biar totalnya sempat kelihatan.
  function pindai(tulis) {
    var N = 'http://www.w3.org/2000/svg', wadah = el('div', { kelas: 'pindai', 'aria-hidden': 'true' }), depan = null, banyak = 1;
    var bentuk = function (n, a) { var s = document.createElementNS(N, n); for (var k in a) s.setAttribute(k, a[k]); return s; };
    var bingkai = function (url, w, h) {
      // Screenshot yang panjang banget gak dikecilin sampai jadi garis: dipotong, terus isinya jalan ngikutin bacaan.
      var s = bentuk('svg', { viewBox: '0 0 ' + w + ' ' + h }), k = Math.max(Math.min(wadah.clientWidth / w, wadah.clientHeight / h), Math.min(150, wadah.clientWidth) / w), tg = Math.min(h * k, wadah.clientHeight), d = el('div', { kelas: 'pindai-d' }, el('img', { src: url, alt: '' }), s), b = el('div', { kelas: 'pindai-g' }, d, el('i', { kelas: 'sinar' }));
      b.style.width = w * k + 'px'; b.style.height = tg + 'px'; d.style.height = h * k + 'px'; b.svg = s; b.k = k; b.dalam = d; b.lebih = h * k - tg; wadah.append(b); return b;
    };
    var ganti = function (b) { var lama = depan; depan = b; if (lama) gerak(lama, [{ opacity: 1 }, { opacity: 0 }], 'efek', { fill: 'forwards' }).then(function () { lama.remove(); }); };
    var tahap = {
      foto: function (x) {
        var b = bingkai(x.url, x.w, x.h), g = x.kertas.map(function (k) { return 'M' + k.garis.map(function (p) { return Math.round(p[0]) + ' ' + Math.round(p[1]); }).join('L') + 'Z'; }); ganti(b); banyak = g.length;
        if (g.length) b.svg.append(bentuk('path', { 'class': 'redup', 'fill-rule': 'evenodd', d: 'M0 0H' + x.w + 'V' + x.h + 'H0Z' + g.join('') })); g.forEach(function (d) { b.svg.append(bentuk('path', { 'class': 'garis', d: d, pathLength: 1 })); });
        tulis(g.length ? tr('Kertasnya ketemu') : tr('Baca gambar'));
      },
      maju: function (x) { if (depan && depan.lebih > 1) depan.dalam.style.transform = 'translateY(' + -depan.lebih * Math.min(1, x.f) + 'px)'; },
      baris: function (x) {
        x.item.slice(0, 60).forEach(function (u, n) { if (!(u.y1 > u.y0)) return; var r = bentuk('rect', { 'class': 'baris-k', x: x.w * 0.015, y: u.y0 - x.w * 0.012, width: x.w * 0.97, height: u.y1 - u.y0 + x.w * 0.024, rx: x.w * 0.02 }); r.style.animationDelay = Math.min(n, 10) * 60 + 'ms'; depan.svg.append(r); });
        depan.classList.add('beres'); if (x.item.length) tulis(tr('{0} transaksi ketemu', x.item.length)); return new Promise(function (ok) { setTimeout(ok, tenang.matches || x.sebentar ? 250 : 900); });
      },
      jernih: function (x) { tulis(x.mutu.indexOf('gelap') >= 0 ? tr('Fotonya gelap, dijernihin dulu') : tr('Fotonya kurang jelas, dijernihin dulu')); },
      lurus: function (x) {
        var asal = depan, b = bingkai(x.foto.url, x.foto.w, x.foto.h), k = x.kertas, w = x.foto.w * b.k, f = asal && asal.asli ? null : asal; b.asli = true; ganti(b);
        if (f) gerak(b, [{ transform: 'translate(' + (k.x - x.w / 2) * f.k + 'px,' + (k.y - x.h / 2) * f.k + 'px) rotate(' + k.sudut + 'rad) scale(' + k.w * f.k / w + ')' }, { transform: 'none' }], 'pelan'); else gerak(b, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], 'biasa');
        tulis(banyak > 1 ? tr('Baca struk {0} dari {1}', x.no + 1, banyak) : tr('Baca tulisannya'));
      },
      kata: function (x) {
        var s = bentuk('svg', { viewBox: '0 0 ' + x.w + ' ' + x.h }), a = x.h * 0.004; depan.svg.replaceWith(s); depan.svg = s;
        x.kata.slice(0, 260).forEach(function (q) { var r = bentuk('rect', { x: q.x0 - a, y: q.y0 - a, width: q.x1 - q.x0 + 2 * a, height: q.y1 - q.y0 + 2 * a, rx: 2 * a }); r.style.animationDelay = Math.round(q.y0 / x.h * 700) + 'ms'; s.append(r); });
      },
      hasil: function (x) {
        var u = x.item, f = u.foto, t = el('div', { kelas: 'sorot-j' }), tg = Math.max(0, u.y0); t.style.top = tg / f.h * 100 + '%'; t.style.height = (Math.min(f.h, u.y1) - tg) / f.h * 100 + '%'; depan.append(t); depan.classList.add('beres');
        gerak(t, [{ opacity: 0, transform: 'scaleX(.7)' }, { opacity: 1, transform: 'none' }], 'biasa'); tulis([u.toko || u.nama, rp(u.jumlah)].filter(Boolean).join(', ')); return new Promise(function (ok) { setTimeout(ok, tenang.matches ? 250 : 800); });
      }
    };
    return { el: wadah, kabar: function (x) { if (!wadah.isConnected) return; try { return tahap[x.apa](x); } catch (e) {} } };
  }
  // foto: dari tombol kamera, jadi dibaca sebagai kertas kasir. Gambarnya gak disimpan di app.
  async function bacaBerkas(fs, foto) {
    var ul = ulangan && ulangan.g.el.isConnected ? ulangan : null, batal = false, bar = el('div'); ulangan = null; var ket = el('p', { kelas: 'label', teks: tr('Nyiapin pembaca'), role: 'status' }), grup = [], layar = pindai(function (t) { ket.textContent = fs.length > 1 && !foto ? tr('Gambar {0}', kini + 1) + ': ' + t : t; }), kini = 0;
    lembar(foto ? tr('Baca struk') : tr('Baca gambar'), [el('div', { kelas: 'muat' }, layar.el, ket, el('div', { kelas: 'maju' }, bar), el('p', { kelas: 'kecil', teks: tr('Dibaca di HP ini. Yang pertama agak lama.') }))], tb(tr('Batal'), 'nada besar', function () { tutup(); }), function () { batal = true; Pembaca.batal(); }, gambarJudul(foto ? 'catat' : 'gambar'), true);
    for (var i = 0; i < fs.length && !batal; i++) {
      kini = i; var g = { url: '', no: ul ? ul.g.no : i + 1, item: [] };
      try {
        var m = await Pembaca.muat(fs[i]); g.url = m.url;
        var maju = function (x) { layar.kabar({ apa: 'maju', f: x }); bar.style.transform = 'scaleX(' + (i + 0.15 + x * 0.8) / fs.length + ')'; };
        var h = foto ? await Pembaca.struk(m, maju, layar.kabar) : await Pembaca.baca(m, maju, false, layar.kabar), u = foto ? h : Urai.urai(h.kata), kertas = foto;
        // Struk kertas yang masuk lewat Pilih gambar: dibaca ulang pakai cara struk, soalnya fotonya perlu dilurusin dan dibersihin dulu.
        if (!foto && !batal && (u.jenis === 'kasir' || (!u.item.length && !/\b(berhasil|sukses|mutasi|transfer|saldo)\b/i.test(h.kata.map(function (q) { return q.t; }).join(' '))))) { var hs = await Pembaca.struk(m, maju, layar.kabar); if (hs.item.length || (!u.item.length && hs.sebab.length)) { h = u = hs; kertas = true; } }
        if (!kertas && !batal) { layar.kabar({ apa: 'kata', w: h.w, h: h.h, kata: h.kata }); await layar.kabar({ apa: 'baris', w: h.w, h: h.h, item: u.item, sebentar: fs.length > 2 }); } if (kertas) { g.kasir = h.item; g.foto = true; g.sebab = h.sebab; } g.kata = h.kata; g.w = h.w; g.h = h.h; g.jenis = u.jenis; g.item = u.item;
      } catch (e) { g.galat = e; }
      grup.push(g);
    }
    if (ul) { lepasUrl(ul.g); if (batal) grup = grup.concat(ul.grup.filter(function (x) { return x !== ul.g; })); else grup = ul.grup.map(function (x) { return x === ul.g ? grup[0] : x; }); }
    if (batal) return grup.forEach(lepasUrl);
    tinjau(grup);
  }
  // Screenshot dari menu Bagikan, dititipin sw.js. Titipannya selalu dihapus begitu halaman kebuka, kepakai atau nggak.
  async function ambilTitipan() {
    var n = HP.titipan().split(','), f = []; if (!+n[0]) return;
    for (var i = 0; i < +n[0]; i++) try { var r = await fetch('bagikan/' + i); if (r.ok) f.push(await r.blob()); } catch (e) {}
    HP.titipanBeres(); if (f.length) bacaBerkas(f); var lewat = +n[1] + (+n[0] - f.length);
    if (!f.length) roti(tr('Gambar yang dibagikan gagal diambil. Coba bagikan lagi, atau pilih dari sini.')); else if (lewat) roti(tr('{0} gambar dilewat. Sekali bagikan maksimal 10 gambar, masing-masing 15 MB.', lewat));
  }
  // Pertama kali dibuka di APK: catatannya mau di dalam aplikasi aja, atau ditulis juga ke folder sendiri.
  function pilihTempat() {
    var pilih = function (gambarnya, judul, ket, f) { return el('button', { type: 'button', kelas: 'setel', on: { click: function () { tutup(true); f(); } } }, ikon(gambarnya), el('span', {}, el('b', { teks: judul }), el('i', { teks: ket })), ikon('kanan')); };
    lembar(tr('Catatannya mau disimpan di mana?'), [el('div', { kelas: 'daftar', id: 'tempat' },
      pilih('cadangan', tr('Di dalam aplikasi'), tr('Aplikasi lain gak bisa baca. Hilang kalau aplikasinya dicopot.'), function () {}),
      pilih('salin', tr('Juga di folder pilihanku'), tr('Tetep ada walau aplikasinya dicopot. Aplikasi lain yang boleh baca berkas bisa lihat isinya.'), pilihFolder)),
      el('p', { kelas: 'kecil', teks: tr('Bisa diganti kapan aja di Setelan, bagian Cadangan.') + ' ' + tr('Udah punya catatan dari versi web? Buka cadangannya di situ juga.') })], null, null, gambarJudul('cadangan'));
    Simpanan.taruh('1', KUNCI + '-tempat').catch(function () {});
  }
  async function ambilBagikan() {
    if (!('caches' in window) || !/^https?:$/.test(location.protocol)) return;
    // Angka di alamat bisa diisi siapa aja lewat link, jadi dibatasi lagi di sini.
    var q = new URLSearchParams(location.search), n = q.get('bagikan'), lewat = Math.min(999, Math.floor(+q.get('lewat')) || 0), f = [];
    try {
      if (n) { var c = await caches.open('bagikan'); for (var i = 0; i < Math.min(+n || 0, 10); i++) { var r = await c.match('./bagikan/' + i); if (r) f.push(new Blob([await r.arrayBuffer()], { type: r.headers.get('content-type') })); } }
    } catch (e) {}
    // Alamatnya dibersihin dan lembarnya dibuka barengan, biar gak kebaca dua kali dan gak kepotong ganti versi.
    if (n) { history.replaceState(history.state, '', location.pathname); if (f.length) bacaBerkas(f); if (lewat > 0) roti(tr('{0} gambar dilewat. Sekali bagikan maksimal 10 gambar, masing-masing 15 MB.', lewat)); else if (!f.length) roti(tr('Gambar yang dibagikan gagal diambil. Coba bagikan lagi, atau pilih dari sini.')); }
    try { await caches.delete('bagikan'); } catch (e) {}
  }
  // Bacaannya gak meyakinkan: dikasih tau sebabnya, dan bisa langsung foto ulang.
  // Cuma foto itu yang diganti, hasil dari foto lain tetep ada.
  var ulangan = null;
  function saranFoto(m, ulang) {
    var S = { gelap: tr('Fotonya terlalu gelap. Cari tempat terang atau nyalain lampu kilat.'), buram: tr('Fotonya buram atau goyang. Tahan HP-nya sebentar sampai fokus, baru foto.'), jauh: tr('Struknya kejauhan. Deketin sampai kertasnya hampir menuhin layar.'), silau: tr('Ada pantulan cahaya di kertasnya. Miringin sedikit biar gak silau.') }, a = Object.keys(S).filter(function (k) { return m.indexOf(k) >= 0; });
    return el('div', { kelas: 'saran' }, (a.length ? a.map(function (k) { return S[k]; }) : [tr('Coba foto lagi: kertasnya rata, terang, dan kelihatan semua sampai totalnya.')]).map(function (s) { return el('p', { teks: s }); }), tb(tr('Foto ulang'), 'nada', function () { if (ulang()) kamera.click(); }, null, 'kamera'));
  }
  function lepasUrl(g) { (g.kasir || []).forEach(function (x) { if (x.foto) URL.revokeObjectURL(x.foto.url); }); if (g.url && g.url.slice(0, 5) === 'blob:') URL.revokeObjectURL(g.url); }

  // ---------- Cek hasil sebelum disimpan ----------
  // Tarikan yang udah dijawab diinget, soalnya di mutasi bisa kebaca lagi padahal gak ada catatan yang jumlahnya sama.
  var CARA_TUNAI = { pos: 'Tarikan ini udah pernah kamu catat, jadi gak dicentang.', rinci: 'Tarikan ini udah pernah kamu rinci, jadi gak dicentang.', dompet: 'Tarikan ini dulu kamu tandain masih di dompet, jadi gak dicentang.' };
  function cariTunai(tgl, jml) { return data.tunai.filter(function (x) { return x.tgl === tgl && x.jml === jml; })[0]; }
  function mirip(a, b) { a = kunciNama(a); b = kunciNama(b); return a === b || (a.length > 3 && b.length > 3 && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0)); }
  // Struk difoto siang, barisnya di bank baru kebaca malam: jumlahnya harus sama persis, tanggal di bank hari itu atau besoknya.
  // Nama di struk dan di bank sering beda, jadi gak dipakai buat nentuin. t.struk: '' belum ada pasangannya, selain itu nama di bank.
  function dekat(struk, bank, n) { var d = bedaHari(struk, bank); return d >= 0 && d <= n; }
  function cariStruk(x, dipakai) {
    var ada = data.trx.filter(function (t) { return typeof t.struk === 'string' && t.jml === x.jumlah && dipakai.indexOf(t.id) < 0 && dekat(t.tgl, x.tanggal, 1); });
    return ada.filter(function (t) { return t.struk && mirip(t.struk, x.nama || '-'); })[0] || ada.filter(function (t) { return !t.struk; }).sort(function (a, b) { return bedaHari(a.tgl, x.tanggal) - bedaHari(b.tgl, x.tanggal); })[0];
  }
  // Kayaknya udah dicatat: jumlahnya sama, tanggalnya hari itu atau selisih sehari. bank: barisnya dari mutasi. kontan: dibayar tunai.
  // Yang selisih sehari gak ditanya kalau dua-duanya dari mutasi, atau memang belanja rutin (nama dan jumlah yang sama di dua hari atau lebih).
  function cariDuga(x, bank, kontan, struk, dipakai) { // dipakai: catatan yang udah ketemu pasangannya di baris lain
    if (!(x.jml > 0) || !x.tgl) return null;
    var rutin = function (d) { var h = {}; data.trx.forEach(function (t) { if (t.jml === d.jml && mirip(t.nama, d.nama)) h[t.tgl] = 1; }); return Object.keys(h).length > 1; };
    return data.trx.filter(function (d) {
      if (d.jml !== x.jml || (dipakai && dipakai.indexOf(d) >= 0) || Urai.tunai(d.nama) || (bank && (d.dompet || d.struk)) || (kontan && d.bank)) return false;
      // Dua-duanya ditulis sendiri: namanya harus mirip juga. Nama di bank dan di struk sering beda, jadi gak dipakai.
      if (!bank && !struk && !d.bank && typeof d.struk !== 'string' && !mirip(d.nama, x.nama)) return false;
      var n = Math.abs(bedaHari(d.tgl, x.tgl)); return !n || (n === 1 && !(bank && d.bank) && !rutin(d));
    }).sort(function (a, b) { var v = function (d) { return (d.tgl === x.tgl ? 0 : 2) + (mirip(d.nama, x.nama) ? 0 : 1); }; return v(a) - v(b); })[0] || null;
  }
  function tinjau(grup, beres) {
    var kartu = [], borongP = pilihPos(''), borong = el('div', { kelas: 'borong', hidden: true }, el('b'), borongP), wadah = el('div', { kelas: 'tinjau' }), atas = el('div'), bawah = el('div'), ringkasan = el('p', { kelas: 'kecil', role: 'status', hidden: true }), lipatan = false, total = '', B = {}, simpanTb = tb('', 'utama besar', simpanSemua), manual = grup.length === 1 && grup[0].item.length === 1 && grup[0].item[0].manual;
    borongP.firstChild.textContent = tr('Isi sekaligus'); borongP.setAttribute('aria-label', tr('Isi semua yang belum ada pos'));
    borongP.addEventListener('change', function () { var v = borongP.value, ks = kartu.filter(function (k) { return k.cek.checked && belumPos(k); }); borongP.value = ''; ks.forEach(function (k) { k.f.pos.value = v; k.f.disentuh = true; k.dari = ''; k.segarPos(); }); hitung(); roti(tr('{0} baris diisi {1}.', ks.length, namaPos(v)), tr('Urungkan'), function () { ks.forEach(function (k) { k.f.pos.value = ''; k.f.disentuh = false; k.segarPos(); }); hitung(); }); });
    function dompet() { return kartu.filter(function (k) { return k.tunai && k.tunai.cara === 'dompet'; }); }
    function cocokan() { return kartu.filter(function (k) { return k.sasaran && !k.cek.checked; }); }
    // Tarik tunai yang belum dijawab gak ikut diisi sekaligus, soalnya pertanyaannya beda.
    function belumPos(k) { return !k.f.pos.value && !(k.tunai && k.tunai.cara !== 'pos'); }
    function hitung() { var p = kartu.filter(function (k) { return k.cek.checked; }); simpanTb.textContent = !p.length && (dompet().length || cocokan().length || samaAja()) ? tr('Selesai') : p.length ? kartu.length === 1 ? tr('Simpan') : tr('Simpan {0} catatan', p.length) : tr('Pilih catatan dulu');
      total = p.length ? dua(p.map(function (k) { return { jml: k.tunai && k.tunai.cara === 'rinci' ? k.tunai.total() : nilai(k.f.jml), pos: k.f.pos.value }; })) : ''; simpanTb.disabled = !p.length && !dompet().length && !cocokan().length && !samaAja();
      var ks = p.filter(belumPos); borong.hidden = manual || ks.length < (borong.hidden ? 5 : 2); if (!borong.hidden) borong.firstChild.textContent = tr('{0} belum ketebak posnya', ks.length); tata();
    }
    function samaAja() { return kartu.some(function (k) { return k.duga && k.jawab && !k.cek.checked; }); }
    function belumJawab(k) { return !!k.tanyaD && !k.jawab && k.cek.checked; }
    // Satu kartu satu pertanyaan. Balikannya nama pertanyaannya, atau kosong kalau udah beres.
    function perlu(k, satu) {
      if (k.x.manual || !k.cek.checked) return '';
      return k.tunai && k.tunai.cara !== 'pos' ? 'tunai' : belumJawab(k) ? 'dobel' : k.ragu && !k.lihat && !satu ? 'ragu' : !k.f.pos.value ? 'pos' : '';
    }
    // Kartunya dibagi tiga: perlu dicek, udah beres, gak dicatat. Yang lagi kebuka gak dipindah, biar gak lari dari jari.
    function tata() {
      var ks = kartu.filter(function (k) { return !k.x.manual; }), satu = ks.length === 1, n = { perlu: 0, beres: 0, lewat: 0 }, isi = { perlu: [], beres: [], lewat: [] };
      ks.forEach(function (k, i) {
        var q = perlu(k, satu), s = q ? 'perlu' : k.cek.checked ? 'beres' : 'lewat'; n[s]++; k.el.dataset.no = i;
        if (!((k.buka || k.tahan) && k.sek)) k.sek = s; isi[k.sek].push(k);
        ['tunai', 'dobel', 'ragu', 'pos'].forEach(function (a) { k.el.classList.toggle('perlu-' + a, a === q); }); k.el.classList.toggle('ringkas', !k.buka); k.el.classList.toggle('tahan', !!k.tahan); k.kepala.setAttribute('aria-expanded', String(!!k.buka)); k.segar(q);
      });
      wadah.classList.toggle('satu', satu); wadah.classList.toggle('banyak', !satu);
      var pindah = ks.some(function (k) { return k.el.parentNode !== B[k.sek].isi; }), dulu = pindah && ks.map(function (k) { return k.el.isConnected && k.el.offsetParent ? k.el.getBoundingClientRect().top : null; });
      ['perlu', 'beres', 'lewat'].forEach(function (s) {
        var t = B[s], a = isi[s].map(function (k) { return k.el; }); Array.from(t.isi.children).forEach(function (e) { if (a.indexOf(e) < 0 && !kartu.some(function (k) { return k.el === e; })) e.remove(); });
        a.forEach(function (e, i) { if (t.isi.children[i] !== e) t.isi.insertBefore(e, t.isi.children[i] || null); });
      });
      ['perlu', 'beres', 'lewat'].forEach(function (s) { var t = B[s]; t.el.hidden = !t.isi.children.length; t.n.textContent = s === 'perlu' ? n.perlu ? tr('{0} lagi', n.perlu) : '' : String(isi[s].length); });
      var buka = lipatan || satu || !(isi.perlu.length + isi.beres.length); B.lewat.isi.hidden = !buka; B.lewat.judul.setAttribute('aria-expanded', String(buka));
      ringkasan.hidden = satu || !ks.length;
      var kabar = n.perlu ? tr('{0} dibaca, {1} perlu jawabanmu.', ks.length, n.perlu) : tr('{0} dibaca, semuanya beres. Pencet barisnya kalau mau ubah.', ks.length), jml = total ? tr('Yang dicatat {0}.', total) : '';
      if (ringkasan.dataset.isi !== kabar + jml) { ringkasan.dataset.isi = kabar + jml; ringkasan.replaceChildren(kabar, jml ? el('b', { teks: jml }) : ''); }
      if (pindah) ks.forEach(function (k, i) { if (dulu[i] === null || !k.el.offsetParent) return; var d = dulu[i] - k.el.getBoundingClientRect().top, m = innerHeight; if (Math.abs(d) > 1) gerak(k.el, [{ transform: 'translateY(' + Math.max(-m, Math.min(m, d)) + 'px)' }, { transform: 'none' }], 'biasa'); });
    }
    function bukaKartu(k, mau) {
      if (k.buka === mau) return; var h = k.el.offsetHeight; k.buka = mau; k.tahan = false; if (mau) k.lihat = true; tata(); if (!k.el.offsetParent) return;
      k.el.classList.add('gerak'); gerak(k.el, [{ height: h + 'px' }, { height: k.el.offsetHeight + 'px' }], 'biasa').then(function () { k.el.classList.remove('gerak'); });
    }
    // Habis dijawab, fokusnya ke pertanyaan berikutnya, jadi keyboard dan pembaca layar gak balik ke awal.
    function lanjut() { tutupRoti(); var k = kartu.filter(function (o) { return o.el.className.indexOf('perlu-') >= 0; })[0]; (k ? k.kepala : simpanTb).focus({ preventScroll: true }); }
    [['perlu', 'Perlu dicek'], ['beres', 'Udah beres'], ['lewat', 'Gak dicatat']].forEach(function (a) {
      var t = B[a[0]] = { n: el('span'), isi: el('div', { kelas: 'isi-b' }) }, l = a[0] === 'lewat';
      t.judul = l ? el('button', { type: 'button', kelas: 'judul-b', on: { click: function () { lipatan = !lipatan; tata(); } } }, el('span', { teks: tr(a[1]) }), t.n, ikon('bawah')) : el('h2', { kelas: 'judul-b' }, el('span', { teks: tr(a[1]) }), t.n);
      t.el = el('section', { kelas: 'bagian ' + a[0], hidden: true }, t.judul, t.isi);
    });
    wadah.append(atas, B.perlu.el, B.beres.el, B.lewat.el, bawah);
    // Biaya admin transfer dicatat jadi baris sendiri, biar nominal transfernya tetep dan posnya bener.
    // utk: biaya ini punya transfer yang mana, biar dua transfer di tanggal yang sama gak dikira dobel.
    function tambahAdmin(k, jml, sendiri) {
      var h = k.f.tgl.value, utk = k.x.jumlah + '|' + (k.x.nama || ''), biaya = function (n) { return /\bbiaya\b|\badmin\b/i.test(n); }, ket = '', lepas = false;
      var lama = data.trx.filter(function (d) { return d.tgl === h && biaya(d.nama); }), layar = kartu.filter(function (o) { return o.cek.checked && o.f.tgl.value === h && biaya(o.f.nama.value); });
      var punya = lama.some(function (d) { var i = (d.utk || '').indexOf('|'); return i > 0 && +d.utk.slice(0, i) === k.x.jumlah && mirip(d.utk.slice(i + 1), k.x.nama || ''); });
      if (sendiri) {
        var bebas = lama.concat(layar.map(function (o) { return o.x; })).filter(function (d) { return !d.utk; }).length; lepas = punya || k.kembar || bebas > 0;
        ket = punya ? tr('Biaya transfer ini udah pernah dicatat, jadi gak dicentang.') : k.kembar ? tr('Transfernya udah pernah dicatat, jadi biayanya gak dicentang. Centang kalau biayanya belum.') : bebas ? tr('Tanggal itu udah ada {0} biaya admin yang dicatat. Centang kalau ini transfer yang beda.', bebas) : k.x.biaya ? '' : tr('Otomatis, soalnya transfernya ke {0}. Kalau gratis lepas centangnya, kalau beda pencet Ubah.', k.x.bank ? tr('bank {0}', k.x.bank) : tr('bank lain'));
      } else if (lama.length + layar.length) ket = tr('Tanggal itu udah ada {0} biaya admin yang dicatat.', lama.length + layar.length);
      bikin({ nama: 'Biaya admin transfer' + (k.luar && k.x.bank ? ' ke ' + k.x.bank : ''), tanggal: h, jumlah: jml, masuk: false, yakin: 99, admin: true, ketAdmin: ket, lepas: lepas, utk: utk }, k.g, k); k.anak = kartu[kartu.indexOf(k) + 1]; hitung();
    }
    function bikin(x, g, habis) { // habis: ditaruh persis sesudah kartu ini
      var hari = iso(new Date()), t = { nama: x.nama, tgl: x.tanggal || hari, jml: x.jumlah, pos: '', cat: '', tawarTunai: !x.tarikan && !x.admin && !!(x.manual || x.struk || (g.ketik && !Urai.tunai(x.nama))), dompet: !!x.dompet || (!!x.kontan && saldoTunai() >= x.jumlah) }, tanda = [], alasan = x.masuk ? tr('Uang masuk') : '', ikut = !x.masuk, abai = !!Tebak.dariIngatan(x.nama, data.abaikan, true), kembar = false, g0 = x.manual ? { pos: '', dari: '' } : tebakan(x);
      t.pos = g0.pos; if (x.berita || x.toko) t.cat = x.berita || x.toko;
      if (x.masuk) tanda.push(x.ragu ? tr('Kayaknya uang masuk, jadi gak dicentang. Centang kalau ternyata pengeluaran.') : tr('Uang masuk, jadi gak dicentang.'));
      if (x.gagal) { ikut = false; alasan = tr('Bukan berhasil'); tanda.push(tr('Statusnya bukan berhasil, jadi gak dicentang.')); }
      if (x.isi && !x.masuk) tanda.push(tr('Isi saldo. Kalau belanjanya nanti kamu catat satu-satu, yang ini jangan dicatat biar gak dobel.'));
      if (abai && ikut) { ikut = false; alasan = tr('Bukan pengeluaran'); tanda.push(tr('Dulu kamu tandain bukan pengeluaran. Kalau ini nabung, centang terus pilih tabungannya.')); }
      if (x.ketAdmin) tanda.push(x.ketAdmin); if (x.lepas) ikut = false;
      var ditarik = !x.manual && !x.masuk && !x.gagal && !x.transfer && Urai.tunai(x.nama), dulu = ditarik && cariTunai(t.tgl, t.jml), pas = null, lawan = null, sasaran = null, ajak = '', duga = null, sama0 = null, tanyaD = false, bank = !g.ketik && !x.manual && !x.struk && !x.tarikan;
      if (dulu && ikut) { ikut = false; alasan = tr('Udah pernah dicatat'); tanda.push(tr(CARA_TUNAI[dulu.cara])); }
      if (!x.manual && !x.admin) {
        var bisa = ikut && x.tanggal && !ditarik && !(x.yakin < 80), kerabat = function (k) { return k.x.tanggal && !k.jodoh && k.cek.checked && !k.x.masuk && !k.tunai && k.x.jumlah === x.jumlah; };
        // Bayar tunai yang ada kembaliannya gak bakal muncul di bank, jadi gak dicocokin sendiri.
        if (bisa && x.struk && !x.kontan) {
          pas = data.trx.filter(function (d) { return typeof d.struk !== 'string' && !d.dompet && d.jml === t.jml && dekat(t.tgl, d.tgl, 1) && !Urai.tunai(d.nama) && !kartu.some(function (k) { return k.pas === d; }); })[0];
          if (!pas) lawan = kartu.filter(function (k) { return !k.x.struk && kerabat(k) && dekat(t.tgl, k.x.tanggal, 1); })[0];
          if (pas || lawan) { ikut = false; sasaran = pas; ajak = tr(pas && pas.brg ? 'Udah ada dari bank: "{0}", barangnya juga udah diisi.' : 'Udah ada dari bank: "{0}". Kalau dicocokin, barangnya ditempel ke catatan itu.', (pas || lawan.x).nama || tr('Tanpa keterangan')); }
        } else if (bisa && !x.struk) {
          pas = cariStruk(x, kartu.map(function (k) { return k.struk ? k.struk.id : ''; }));
          if (!pas) lawan = kartu.filter(function (k) { return k.x.struk && !k.x.kontan && kerabat(k) && dekat(k.x.tanggal, t.tgl, 1); })[0];
          if (pas && pas.struk) { ikut = false; tanda.push(tr('Cocok sama struk "{0}", jadi gak dicentang. Kalau ini belanja lain, centang.', pas.nama || tr('Tanpa keterangan'))); }
          else if (pas || lawan) { ikut = false; sasaran = pas; ajak = tr('Cocok sama struk "{0}" tanggal {1}.', (pas || lawan.x).nama || tr('Tanpa keterangan'), tglPendek(dariIso(pas ? pas.tgl : lawan.x.tanggal))); }
          else { var telat = data.trx.filter(function (d) { return d.struk === '' && d.jml === t.jml && dekat(d.tgl, t.tgl, 3) && !kartu.some(function (k) { return k.struk === d; }); })[0]; if (telat) { sasaran = telat; tanyaD = true; ajak = tr('Jumlahnya sama kayak struk "{0}" tanggal {1}. Belanjaan yang sama?', telat.nama || tr('Tanpa keterangan'), tglPendek(dariIso(telat.tgl))); } }
        }
        if (lawan) lawan.jodoh = true; if ((pas || lawan) && !tanyaD) alasan = tr('Cocok sama "{0}"', (pas || lawan.x).nama || tr('Tanpa keterangan'));
        var kem = pas || lawan ? [] : data.trx.filter(function (d) { return d.tgl === t.tgl && d.jml === t.jml && !kartu.some(function (k) { return k.g === g && k.struk === d; }); }), sama = kem.filter(function (d) { return mirip(d.nama, t.nama) || (x.toko && typeof d.struk === 'string' && (mirip(d.cat || '-', x.toko) || barangSama(d.brg, x.barang))); })[0] || (bank && !pas && !lawan && data.trx.filter(function (d) { return d.struk && d.jml === t.jml && Math.abs(bedaHari(d.tgl, t.tgl)) < 2 && mirip(d.struk, x.nama || '-') && !kartu.some(function (k) { return k.struk === d; }); })[0]) || null;
        var lain = pas || lawan ? [] : kartu.filter(function (k) { return k.g !== g && k.x.jumlah === x.jumlah && (k.x.tanggal || hari) === t.tgl; }), samaL = lain.filter(function (k) { return mirip(k.x.nama, x.nama) || (x.toko && k.x.toko === x.toko); })[0];
        if (sama || samaL) { if (ikut) tanda.push(sama ? tr('Udah pernah dicatat, jadi gak dicentang.') : tr('Sama kayak di gambar {0}, jadi gak dicentang.', samaL.g.no)); ikut = false; kembar = true; sama0 = sama; alasan = sama ? tr('Udah pernah dicatat') : tr('Sama kayak di gambar {0}', samaL.g.no); }
        else if (ikut && !pas && !lawan && !tanyaD && !ditarik) {
          duga = cariDuga(t, bank, !!x.kontan || t.dompet, !!x.struk, kartu.map(function (k) { return k.struk || k.pas || k.sama; })); if (duga && !g.ketik) sasaran = duga;
          if (!duga) { var ls = lain.filter(function (k) { return k.cek.checked; })[0]; if (ls) duga = { id: '', nama: ls.x.nama, jml: t.jml, tgl: t.tgl }; }
          if (duga) { tanyaD = true; ajak = kalimatDuga(duga); }
        }
        if (!x.tanggal) tanda.push(tr('Tanggalnya gak kebaca, diisi hari ini.'));
        if (x.yakin < 80) tanda.push(tr('Angkanya kurang jelas, cocokin sama gambar.'));
        if (x.tunda) tanda.push(tr('Masih diproses bank, jumlahnya bisa berubah.'));
      }
      var f = isian(t), k = { x: x, g: g, f: f, dari: g0.dari, lemah: g0.lemah, kembar: kembar, luar: Urai.luar(x, data.bank), struk: x.struk ? null : pas, pas: x.struk ? pas : null, jodoh: !!lawan, lawan: lawan, sasaran: sasaran, duga: duga, sama: sama0, tanyaD: tanyaD, bank: bank, alasan: alasan, ragu: !x.manual && (!x.tanggal || x.yakin < 80) }, judul = el('b', { teks: x.manual ? tr('Catatan baru') : x.nama || tr('Tanpa keterangan') }), uang = el('span', { kelas: 'angka' }), tgl = el('span'), tebakanE = el('em', { teks: tr('tebakan') }), lamb = el('span', { kelas: 'lambang-k' }), posL;
      var segar = function (q) {
        if (typeof q !== 'string') q = perlu(k); uang.textContent = rp(nilai(f.jml)); var p = f.pos.value, c = k.cek.checked, a = [f.tgl.value ? tglPendek(dariIso(f.tgl.value)) : ''];
        if (g.no && grup.length > 1) a.push(tr('gambar {0}', g.no)); if (x.toko && f.cat.value) a.push(f.cat.value);
        if (!c) a.push(k.tunai && k.tunai.cara === 'dompet' ? tr('Masuk uang tunai') : k.tunai && k.tunai.cara === 'dirinci' ? tr('Udah dirinci') : k.duga && k.jawab ? tr('Sama dengan "{0}"', k.duga.nama || tr('Tanpa keterangan')) : k.alasan || tr('Gak dicentang')); else if (p && !k.tunai) a.push(nabung(p) ? tr('Nabung ke {0}', namaPos(p)) : namaPos(p)); else if (x.transfer) a.push(tr('transfer'));
        tgl.textContent = a.filter(Boolean).join(', '); tebakanE.hidden = !(c && p && k.dari === 'tebak'); if (posL !== p) { posL = p; lamb.replaceChildren(lambang(p)); }
      }; f.cat.addEventListener('input', function () { segar(); });
      // Rincian barang dari struk. Keterangannya ikut kalau nama barangnya dibetulin, selama belum diketik sendiri.
      if (x.barang && x.barang.length) { var nl = x.nama; k.rinci = rincian(x.barang.map(function (b) { return { n: Urai.bersihNama(b.n) || b.n, q: b.q, s: b.s, j: b.j, d: b.d }; }), f.jml, 0, function (isi) { var nb = Urai.namaBarang(isi.filter(function (b) { return b.n.trim(); })); if (nb && f.nama.value === nl) { nl = f.nama.value = nb; judul.textContent = nb; } }, x.pungut); }
      else if (!x.manual && !ditarik && !x.admin && !x.masuk && !x.transfer) k.rinci = rincian([], f.jml, 0);
      // Satu barang atau masih kosong: cukup muncul waktu kartunya dibuka lewat Ubah.
      if (k.rinci && !(x.struk && x.barang && x.barang.length)) k.rinci.el.classList.add('sepi');
      k.mula = JSON.stringify(f.ambil());
      var ringkas = !x.manual && x.nama && x.tanggal && !(x.yakin < 80);
      k.buka = !ringkas && (x.manual || jumlahItem === 1);
      var ubah = tb(tr('Ubah'), 'teks', function () { bukaKartu(k, true); f.nama.focus(); });
      k.kepala = el('button', { type: 'button', kelas: 'kepala', 'aria-expanded': 'false', on: { click: function () { bukaKartu(k, !k.buka); } } }, lamb, judul, uang, el('i', {}, tgl, tebakanE));
      k.cek = el('input', { type: 'checkbox', checked: ikut, on: { change: function () { k.jawab = true; k.el.classList.toggle('lewat', !k.cek.checked); if (k.tunai) k.tunai.balik(); if (k.segarJodoh) k.segarJodoh(); hitung(); gerak(k.el, [{ transform: 'scale(.97)' }, { transform: 'none' }], 'cepat'); } } });
      f.jml.addEventListener('input', function () { segar(); hitung(); }); f.tgl.addEventListener('change', function () { segar(); if (k.anak) { k.anak.f.tgl.value = f.tgl.value; k.anak.segar(); } }); k.segar = segar; f.nama.addEventListener('input', function () { judul.textContent = f.nama.value || tr('Tanpa keterangan'); });
      var pot = '';
      var gb = x.foto || g; // struk: yang ditunjukin kertasnya aja, udah lurus
      if (gb.url && gb.w && x.y1 > x.y0) {
        var a = Math.max(0, x.y0 - 14), z = Math.min(gb.h, x.y1 + 14), im = el('img', { src: gb.url, alt: tr('Potongan screenshot') });
        pot = el('button', { type: 'button', kelas: 'potong', 'aria-label': tr('Buka gambar'), on: { click: function () { lihat(gb.url, [a / gb.h, z / gb.h], pot); } } }, im); pot.style.aspectRatio = gb.w + ' / ' + (z - a); im.style.transform = 'translateY(' + -(a / gb.h * 100) + '%)';
      }
      k.el = el('div', { kelas: 'kartu' + (ikut ? '' : ' lewat') + (x.manual ? ' manual' : ' ringkas') }, x.manual ? manual ? '' : el('label', { kelas: 'pilih' }, k.cek, judul, uang) : [k.kepala, el('div', { kelas: 'bawah' }, ubah), pot, el('label', { kelas: 'pilih' }, k.cek, el('span', { teks: tr('Catat transaksi ini') }))], tanda.map(function (s) { return el('p', { kelas: 'tanda', teks: s }); }), x.mutu && !manual ? saranFoto(x.mutu, function () { return ulangi(g); }) : '', f.kotak, k.rinci ? k.rinci.el : '');
      if (ajak) tanyaJodoh(k, ajak); if (x.manual) jagaDuga(k);
      if (k.ragu) k.el.insertBefore(el('div', { kelas: 'tanya-r cip' }, tb(tr('Udah pas'), 'cip-b', function () { k.lihat = true; hitung(); lanjut(); }), tb(tr('Betulin'), 'cip-b garis', function () { bukaKartu(k, true); (x.tanggal ? f.jml : f.tgl).focus(); })), f.kotak);
      if (x.transfer && !x.masuk && !x.gagal) {
        // Struk nulis biayanya: langsung jadi baris. Daftar mutasi biasanya udah punya baris biaya sendiri.
        if (x.biaya) setTimeout(function () { if (kartu.indexOf(k) >= 0) tambahAdmin(k, x.biaya, true); });
        else if (k.luar !== false && data.admin && !g.item.some(function (o) { return /\bbiaya\b|\badm(in)?\b/i.test(o.nama) && o.tanggal === x.tanggal; })) {
          // Banknya kebaca dan beda dari bankmu: biayanya langsung ada. Struk yang nulis biaya nol atau udah termasuk total gak ditambahin sendiri.
          if (k.luar && !x.adaBiaya) setTimeout(function () { if (kartu.indexOf(k) >= 0) tambahAdmin(k, data.admin, true); });
          else { var ba = el('p', { kelas: 'tanda tawar' }, tr('Transfer ke bank lain?'), tb(tr('Tambah biaya admin {0}', rp(data.admin)), '', function () { ba.remove(); tambahAdmin(k, data.admin); roti(tr('Biaya admin ditambahin jadi baris sendiri.')); }), data.bank ? '' : el('span', { teks: ' ' + tr('Pilih bankmu di Setelan biar lain kali otomatis.') })); f.kotak.after(ba); }
        }
      } else if (x.biaya) { var b = el('p', { kelas: 'tanda' }, tr('Ada biaya {0}, belum dihitung.', rp(x.biaya)), tb(tr('Tambahin'), '', function () { f.jml.value = rb(nilai(f.jml) + x.biaya); b.remove(); segar(); hitung(); })); k.el.insertBefore(b, f.kotak); }
      // Asal pos ditulis jelas, dan yang kosong dapet tombol sekali pencet.
      k.asal = el('span', { kelas: 'asal' }); k.cip = el('div', { kelas: 'cip' }); f.pos.parentNode.insertBefore(k.asal, f.pos); f.kotak.insertBefore(k.cip, f.kotak.querySelector('.l-pos').nextSibling);
      k.segarPos = function () {
        var ada = !!f.pos.value, T = { tebak: tr('tebakan, cek lagi'), ingat: tr('kayak sebelumnya'), ikut: tr('ikut pilihanmu') }; k.asal.textContent = ada && T[k.dari] ? T[k.dari] : ''; k.asal.className = 'asal ' + (k.dari === 'tebak' ? 'ragu' : '');
        k.cip.replaceChildren(); k.cip.hidden = ada || manual || x.manual; if (k.cip.hidden) return;
        var pos1 = function (p) { k.cip.append(tb(namaPos(p), 'cip-b' + (nabung(p) ? ' isi-t' : ''), function () { f.pos.value = p; pilihan(k); lanjut(); })); };
        k.cip.append(el('p', { teks: g0.nabung ? tr('Kayaknya nabung. Ke mana?') : x.transfer ? tr('Transfer ini buat apa?') : tr('Masuk pos apa?') }));
        if (x.transfer || g0.nabung) posTabungan().slice(0, 4).forEach(pos1);
        if (!g0.nabung) posSering(x.transfer ? 2 : 3).forEach(pos1);
        if (x.transfer) k.cip.append(tb(tr('Bukan pengeluaran'), 'cip-b garis', function () { tandaiAbai(k); lanjut(); }));
        k.cip.append(tb(tr('Lainnya'), 'cip-b garis lain', function () { k.el.classList.add('pilih-lain'); f.pos.focus(); try { f.pos.showPicker(); } catch (e) {} }));
        if (!x.transfer && !k.tunai && f.nama.value.trim() && !/\d{6,}/.test(f.nama.value)) k.cip.append(el('a', { kelas: 'tb cip-b garis cari-g', target: '_blank', rel: 'noopener noreferrer', referrerPolicy: 'no-referrer', href: 'https://www.google.com/search?q=' + encodeURIComponent(f.nama.value.trim().slice(0, 60)), teks: tr('Cari di Google') }));
      };
      f.pos.addEventListener('change', function () { pilihan(k); }); f.berubah = function () { k.dari = f.pos.value ? 'tebak' : ''; k.segarPos(); hitung(); };
      if (ditarik) tanyaTunai(k);
      if (habis) kartu.splice(kartu.indexOf(habis) + 1, 0, k); else kartu.push(k);
      k.segarPos(); k.segar(); if (x.manual) g.el.append(k.el); return k;
    }
    function kalimatDuga(d) { return tr('Kayaknya udah ada: "{0}", {1}, {2}.', d.nama || tr('Tanpa keterangan'), rp(d.jml), tglPendek(dariIso(d.tgl))); }
    // Isi manual: dicek tiap jumlah, tanggal, atau namanya berubah. Jawabannya diinget selama yang dimaksud masih catatan yang sama.
    function jagaDuga(k) {
      var f = k.f, kotak = el('div', { kelas: 'dugaan penuh', role: 'status', hidden: true }), jawab = {}; f.kotak.insertBefore(kotak, f.kotak.querySelector('.l-pos'));
      var cek = function () {
        var d = cariDuga({ nama: f.nama.value, jml: nilai(f.jml), tgl: f.tgl.value }, false, f.dompet); if ((d && d.id) === (k.duga && k.duga.id)) return;
        k.duga = d; k.tanyaD = !!d; k.jawab = !!d && !!jawab[d.id]; k.cek.checked = !(d && jawab[d.id] === 'sama'); gambarD();
      }, gambarD = function () {
        kotak.hidden = !k.duga; k.el.classList.toggle('lewat', !k.cek.checked); if (!k.duga) { kotak.replaceChildren(); return hitung(); } var d = k.duga;
        kotak.replaceChildren(el('p', { teks: kalimatDuga(d) }), el('div', { kelas: 'cip' }, [['sama', 'Catatan yang sama'], ['lain', 'Belanja lain']].map(function (a) { return tb(tr(a[1]), 'cip-b', function () { jawab[d.id] = a[0]; k.jawab = true; k.cek.checked = a[0] === 'lain'; gambarD(); kotak.querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }, { 'aria-pressed': String(jawab[d.id] === a[0]) }); }))); hitung();
      };
      k.jawabUlang = function () { k.duga = null; cek(); }; [f.nama, f.jml].forEach(function (e) { e.addEventListener('input', cek); }); f.tgl.addEventListener('change', cek); f.berubahT = cek; setTimeout(cek);
    }
    // Baris bank dan struk yang kayaknya belanjaan yang sama. Dicocokin: gak dicentang, dan barangnya nempel di catatan yang udah ada.
    function tanyaJodoh(k, ajak) {
      var c = {}, sudah = k.x.struk && k.sasaran && k.sasaran.brg, d = k.sasaran || k.duga;
      if (d && !k.x.struk && !k.duga) k.rinciJ = rincian(d.brg || [], k.f.jml, d.pot || 0, null, d.pjk);
      k.segarJodoh = function () {
        var cocok = !k.cek.checked, tau = !k.tanyaD || !!k.jawab; k.el.classList.toggle('cocok', cocok && !sudah && !k.duga); c.cocok.setAttribute('aria-pressed', String(tau && cocok)); c.lain.setAttribute('aria-pressed', String(tau && !cocok));
        // Satu struk cuma buat satu baris: yang tadinya nyocokin ke situ balik jadi belanja lain.
        if (cocok && d) kartu.forEach(function (o) { if (o === k || (o.sasaran || o.duga) !== d || !d.id) return; if (o.tanyaD) o.jawab = true; if (!o.cek.checked) o.cek.checked = true; o.el.classList.remove('lewat'); if (o.segarJodoh) o.segarJodoh(); });
      };
      [['cocok', k.duga ? 'Catatan yang sama' : 'Cocokin'], ['lain', 'Belanja lain']].forEach(function (a) { c[a[0]] = tb(tr(a[1]), 'cip-b', function () { var mau = a[0] === 'lain', baru = belumJawab(k); k.jawab = true; if (k.cek.checked !== mau) k.cek.click(); else { k.segarJodoh(); hitung(); } if (baru) lanjut(); }, { 'aria-pressed': 'false' }); });
      k.el.insertBefore(el('div', { kelas: 'jodoh' }, el('p', { teks: ajak }), el('div', { kelas: 'cip' }, c.cocok, c.lain), k.rinciJ ? k.rinciJ.el : ''), k.f.kotak); k.segarJodoh();
    }
    // Tarik tunai belum tentu pengeluaran, jadi ditanya dulu: satu pos, dirinci, atau masih di dompet.
    function tanyaTunai(k) {
      var f = k.f, u = k.tunai = { cara: '', sisa: 'simpan', teks: '' }, isi = el('div'), kotak, ket, cip = {}, anak = [], utuh = nilai(f.jml), nl = f.nama.value, asli = nl, sisaE, sisaK = {};
      var baca = function () { return Urai.cepat(u.teks, dariIso(f.tgl.value || iso(new Date()))); };
      u.total = function () { return jumlah(baca().map(function (x) { return { jml: x.jumlah }; })); };
      // Barang yang diketik ikut nempel di catatannya: "ikan 1,5 kg 60rb" jadi 1,5 kg.
      u.barang = function () { return u.cara !== 'pos' ? [] : barangKetik(baca()); };
      var barangKetik = function (a) { return rapiBrg(a.map(function (x) { var m = /^(.*?)\s*(\d+(?:[.,]\d+)?)\s*kg\b\s*(.*)$/i.exec(x.nama); return m && (m[1] || m[3]) ? { n: (m[1] + ' ' + m[3]).trim(), q: parseFloat(m[2].replace(',', '.')), s: 'kg', j: x.jumlah } : { n: x.nama, q: 1, s: '', j: x.jumlah }; })); };
      var lebihnya = function () { var n = u.total(); return n ? Math.max(0, utuh - n) : 0; };
      u.masuk = function () { return u.cara === 'dompet' ? utuh : u.cara === 'pos' || u.cara === 'dirinci' ? u.sisa === 'simpan' ? lebihnya() : 0 : 0; };
      var sisa = function () {
        var n = u.total(), d = utuh - n; ket.textContent = !n ? u.cara === 'pos' ? tr('Boleh dikosongin. Kalau diisi, barangnya ikut kesimpan di catatan ini.') : tr('Pisahin pakai koma atau baris baru.') : d > 0 ? tr('Kepakai {0} dari {1}.', rp(n), rp(utuh)) : d < 0 ? tr('Totalnya {0}, lebih {1} dari yang ditarik.', rp(n), rp(-d)) : tr('Pas {0}.', rp(n));
        sisaE.hidden = !(n && d > 0); sisaE.firstChild.textContent = tr('Sisanya {0} mau diapain?', rp(d)); for (var c in sisaK) sisaK[c].setAttribute('aria-pressed', String(u.sisa === c));
        if (u.cara !== 'pos') return;
        f.jml.value = rb(n && (d < 0 || u.sisa === 'simpan') ? n : utuh); k.segar();
        // Keterangannya ngikutin barangnya, selama belum diketik sendiri.
        var b = Urai.namaBarang(u.barang()) || asli; if (f.nama.value === nl && b !== nl) { nl = f.nama.value = b; f.nama.dispatchEvent(new Event('input')); }
      };
      f.jml.addEventListener('input', function () { utuh = nilai(f.jml); if (sisaE && u.cara && u.cara !== 'dompet') sisa(); });
      var pilih = function (c) { u.cara = c; k.tahan = true; k.cek.checked = c !== 'dompet'; tampil(); if (c === 'rinci') kotak.focus(); hitung(); };
      function balikin() { f.jml.value = rb(utuh); if (f.nama.value === nl && nl !== asli) { nl = f.nama.value = asli; f.nama.dispatchEvent(new Event('input')); } k.segar(); }
      function tampil() {
        k.el.classList.toggle('lewat', !k.cek.checked); k.el.classList.toggle('pilih-pos', u.cara === 'pos');
        for (var c in cip) cip[c].setAttribute('aria-pressed', String(u.cara === c));
        isi.replaceChildren(); if (u.cara !== 'pos') balikin();
        if (u.cara === 'dompet') isi.append(el('p', { kelas: 'kecil', teks: tr('Masuk ke Uang tunai, belum kehitung pengeluaran. Waktu dibelanjain, pilih bayar pakai uang tunai.') }));
        if (u.cara === 'rinci' || u.cara === 'pos') {
          var satu = u.cara === 'pos';
          kotak = el('textarea', { kelas: 'kotak', autocomplete: 'off', spellcheck: 'false', 'aria-label': satu ? tr('Barang yang dibeli') : tr('Rincian belanja tunai'), placeholder: satu ? tr('Barangnya, misal sayur 40rb, ikan 35rb') : tr('sayur 40rb, sabun 15rb'), on: { input: function () { u.teks = kotak.value; kotak.classList.remove('galat'); sisa(); hitung(); } } }); kotak.value = u.teks; ket = el('p', { kelas: 'kecil', role: 'status' });
          sisaE = el('div', { kelas: 'sisa-t', hidden: true }, el('p', { kelas: 'label' }), el('div', { kelas: 'cip' }, [['habis', 'Habis juga'], ['simpan', 'Simpan jadi uang tunai']].map(function (c) { return sisaK[c[0]] = tb(tr(c[1]), 'cip-b', function () { u.sisa = c[0]; sisa(); hitung(); }, { 'aria-pressed': 'false' }); })));
          isi.append(kotak, ket, sisaE, satu ? '' : tb(tr('Jadiin catatan'), 'nada', u.jadi)); sisa();
        }
      }
      // Rinciannya jadi catatan biasa, jadi posnya ditebak dan masih bisa diubah. Tarikannya sendiri gak dicatat.
      u.jadi = function () {
        var h = baca(), lb = lebihnya(); h.forEach(function (x) { x.barang = barangKetik([x]); }); if (!h.length) { kotak.classList.add('galat'); getar('salah'); kotak.focus(); return false; }
        if (lb && u.sisa === 'habis') h.push({ nama: tr('Belanja tunai lainnya'), tanggal: h[0].tanggal, jumlah: lb, masuk: false, yakin: 99 });
        var akhir = k; anak = h.map(function (x) { x.tarikan = true; return akhir = bikin(x, k.g, akhir); });
        u.cara = 'dirinci'; k.tahan = true; k.cek.checked = false; k.cek.disabled = true; k.el.classList.add('lewat'); hitung();
        isi.replaceChildren(el('p', { kelas: 'kecil', teks: tr('Dirinci jadi {0} catatan di bawah.', h.length) + (u.masuk() ? ' ' + tr('Sisanya {0} masuk uang tunai.', rp(u.masuk())) : '') }), tb(tr('Ulangi rinciannya'), 'teks', function () { anak.forEach(function (a) { a.el.remove(); }); kartu = kartu.filter(function (a) { return anak.indexOf(a) < 0; }); k.cek.disabled = false; pilih('rinci'); hitung(); }));
        gerak(anak[0].el, [{ transform: 'scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'cepat'); return true;
      };
      // Centangnya dipencet langsung: pertanyaannya mulai dari awal.
      u.balik = function () { u.cara = ''; tampil(); };
      u.kurang = function () { if (u.cara === 'rinci') { if (u.jadi()) roti(tr('Cek dulu rinciannya, terus simpan.')); else roti(tr('Isi dulu rincian belanjanya.')); } else { getar('salah'); roti(tr('Pilih dulu uang tunainya dipakai buat apa.')); } };
      [['pos', 'Satu pos'], ['rinci', 'Dirinci'], ['dompet', 'Masih di dompet']].forEach(function (c) { cip[c[0]] = tb(tr(c[1]), 'cip-b', function () { if (u.cara !== 'dirinci') pilih(c[0]); }, { 'aria-pressed': 'false' }); });
      k.el.classList.add('tunai'); k.el.insertBefore(el('div', { kelas: 'tanya' }, el('p', { kelas: 'label', teks: tr('Uangnya dipakai buat apa?') }), el('div', { kelas: 'cip' }, cip.pos, cip.rinci, cip.dompet), isi), f.kotak);
    }
    // Sekali kamu pilih, baris lain yang namanya sama (atau salah baca dikit) langsung ikut.
    function pilihan(k) {
      k.f.disentuh = true; k.dari = ''; k.segarPos(); var kunci = kunciNama(k.f.nama.value), satu = {}, n = 0; if (kunci) satu[kunci] = k.f.pos.value;
      if (k.f.pos.value) kartu.forEach(function (l) { if (l === k || l.tunai || l.f.disentuh || !Tebak.dariIngatan(l.f.nama.value, satu, l.x.transfer)) return; l.f.pos.value = k.f.pos.value; l.dari = 'ikut'; l.segarPos(); n++; });
      if (n) roti(tr('{0} baris lain dengan nama sama ikut diisi.', n)); hitung();
    }
    function tandaiAbai(k) {
      var satu = {}, kena = []; satu[kunciNama(k.f.nama.value)] = '1';
      kartu.forEach(function (l) { if (l === k || (l.x.transfer && l.cek.checked && Tebak.dariIngatan(l.f.nama.value, satu, true))) { l.cek.checked = false; l.el.classList.add('lewat'); kena.push(l); } });
      data.abaikan[kunciNama(k.f.nama.value)] = '1'; simpan(); hitung();
      roti(tr('Gak dihitung, lain kali juga.'), tr('Urungkan'), function () { delete data.abaikan[kunciNama(k.f.nama.value)]; simpan(); kena.forEach(function (l) { l.cek.checked = true; l.el.classList.remove('lewat'); }); hitung(); });
    }
    function ulangi(g) {
      if (kartu.some(function (k) { return k.g !== g && k.mula !== JSON.stringify(k.f.ambil()); }) && !confirm(tr('Struk lain yang udah kamu ubah di sini balik ke hasil bacaan. Lanjut?'))) return false;
      ulangan = { g: g, grup: grup }; return true;
    }
    function isiGrup(g) {
      var ke = kartu.findIndex(function (k) { return k.g === g; }), lainnya = kartu.filter(function (k) { return k.g !== g; }), ekor = ke < 0 ? [] : lainnya.splice(ke); kartu = lainnya; g.el.replaceChildren();
      if (g.no) {
        var s = g.kata ? el('select', { 'aria-label': tr('Cara baca gambar {0}', g.no), on: { change: function () { g.jenis = s.value; g.item = s.value === 'kasir' && g.kasir || Urai.urai(g.kata, { jenis: s.value }).item; isiGrup(g); hitung(); } } }, el('option', { value: 'daftar', teks: tr('Daftar mutasi') }), el('option', { value: 'struk', teks: tr('Satu struk') }), el('option', { value: 'kasir', teks: tr('Struk kasir') })) : ''; if (s) s.value = g.jenis;
        g.el.append(el('div', { kelas: 'grup' }, el('h2', { teks: grup.length > 1 ? tr('Gambar {0}', g.no) : tr('Cara baca') }), s));
        if (!g.item.length && g.url) { var pr = el('button', { type: 'button', kelas: 'potong pratinjau', 'aria-label': tr('Buka gambar'), on: { click: function () { lihat(g.url, null, pr); } } }, el('img', { src: g.url, alt: 'Screenshot' })); g.el.append(pr); }
      }
      if (!g.item.length) g.el.append(el('p', { kelas: 'info', teks: g.galat ? pesanGalat(g.galat) : g.foto ? tr('Total struknya gak kebaca.') : tr('Gak ada nominal yang kebaca di gambar ini. Coba ganti cara bacanya di atas, atau isi manual lewat tombol di bawah.') }));
      if (!g.item.length && g.foto && !g.galat) g.el.append(saranFoto(g.sebab || [], function () { return ulangi(g); }));
      g.item.forEach(function (x) { bikin(x, g); }); kartu = kartu.concat(ekor);
      // Yang gagal kebaca ditaruh di atas. Yang lancar cukup pilihan cara bacanya, di bawah.
      if (g.no) (g.item.length ? bawah : atas).append(g.el); else atas.append(g.el);
    }
    var jumlahItem = grup.reduce(function (n, g) { return n + g.item.length; }, 0);
    grup.forEach(function (g) { g.el = el('section'); isiGrup(g); });
    var tambahan = { item: [], el: el('section') }; wadah.append(tambahan.el);
    function bereskan() { grup.forEach(lepasUrl); }
    function selesai() { bereskan(); if (beres) beres(); }
    async function simpanSemua() {
      var p = kartu.filter(function (k) { return k.cek.checked; }), salah = p.filter(function (k) { return !k.f.sah(); });
      if (salah.length) { salah[0].el.scrollIntoView({ block: 'center' }); return roti(tr('Isi dulu jumlah dan tanggal yang ditandai merah.')); }
      var dobel = p.filter(belumJawab)[0]; if (dobel) { dobel.el.scrollIntoView({ block: 'center', behavior: tenang.matches ? 'auto' : 'smooth' }); getar('salah'); gerak(dobel.el, [{ transform: 'scale(.95)' }, { transform: 'none' }], 'cepat'); return roti(tr('Jawab dulu: catatan yang sama atau belanja lain?')); }
      var tanya = p.filter(function (k) { return k.tunai && k.tunai.cara !== 'pos'; })[0]; if (tanya) { tanya.el.scrollIntoView({ block: 'center' }); return tanya.tunai.kurang(); }
      var tarikan = kartu.filter(function (k) { return k.tunai && k.tunai.cara && nilai(k.f.jml) > 0; }).map(function (k) { return { tgl: k.x.tanggal || k.f.tgl.value, jml: k.x.jumlah, cara: k.tunai.cara === 'dirinci' ? 'rinci' : k.tunai.cara, m: k.tunai.masuk() || undefined }; });
      // Jawaban baru gantiin yang lama. Yang kebuang karena kepanjangan, uangnya tetep keitung.
      var tunai0 = data.tunai, dompet0 = data.dompet, masukT = jumlah(tarikan.map(function (x) { return { jml: x.m || 0 }; })); data.tunai = data.tunai.filter(function (x) { return !tarikan.some(function (y) { return y.tgl === x.tgl && y.jml === x.jml; }); }).concat(tarikan); while (data.tunai.length > 300) data.dompet += data.tunai.shift().m || 0;
      // Baris bank ketemu struknya, atau sebaliknya. Isi lamanya diinget buat Urungkan.
      var jodoh = cocokan().map(function (k) { var d = k.sasaran, r = k.x.struk ? d.brg ? null : k.rinci : k.rinciJ; return { id: d.id, lama: { struk: d.struk, brg: d.brg, pot: d.pot, pjk: d.pjk }, baru: { struk: (k.x.struk ? d.nama : k.x.nama) || '-', brg: r ? r.ambil() : d.brg, pot: r ? r.pot() : d.pot, pjk: r ? r.pjk() : d.pjk } }; });
      var tandai = function (isi) { jodoh.forEach(function (j) { var v = isi ? j.baru : j.lama; data.trx.forEach(function (t) { if (t.id !== j.id) return; if (typeof v.struk === 'string') t.struk = v.struk; else delete t.struk; if (v.brg && v.brg.length) t.brg = v.brg; else delete t.brg; if (v.pot && t.brg) t.pot = v.pot; else delete t.pot; if (v.pjk && t.brg) t.pjk = v.pjk; else delete t.pjk; }); }); }; tandai(true);
      var lupaTunai = function () { tandai(false); data.tunai = tunai0; data.dompet = dompet0; };
      if (!p.length) { await simpan(); selesai(); tutup(true); getar('jadi'); if (!jodoh.length && !masukT) return roti(tr('Gak ada yang ditambahin, udah kecatat.')); return roti(jodoh.length ? tr('{0} baris bank cocok sama catatan yang udah ada.', jodoh.length) : tr('{0} masuk ke uang tunai.', rp(masukT)), tr('Urungkan'), function () { lupaTunai(); simpan(); gambar(); }); }
      var lama = peta(hitungAnggaran()), w = Date.now(), id = []; p.forEach(function (k, i) { var t = Object.assign({ id: acak(), ubah: w + i, salin: false }, k.f.ambil()); if (k.rinci) { var br = k.rinci.ambil(); if (br.length) { t.brg = br; if (k.rinci.pot()) t.pot = k.rinci.pot(); if (k.rinci.pjk()) t.pjk = k.rinci.pjk(); } } if (k.x.utk) t.utk = k.x.utk; if (k.bank && !k.x.admin) t.bank = true; if (k.tunai && k.tunai.barang().length) t.brg = k.tunai.barang(); if (k.x.struk && !k.x.kontan && !t.dompet) { var bank = kartu.filter(function (o) { return o.lawan === k && !o.cek.checked; })[0]; t.struk = bank ? bank.x.nama || '-' : ''; } var kertas = kartu.filter(function (o) { return o.x.struk && o.lawan === k && !o.cek.checked; })[0]; if (kertas) { t.struk = k.x.nama || '-'; if (!t.brg && kertas.rinci && kertas.rinci.ambil().length) { t.brg = kertas.rinci.ambil(); if (kertas.rinci.pot()) t.pot = kertas.rinci.pot(); if (kertas.rinci.pjk()) t.pjk = kertas.rinci.pjk(); } } id.push(t.id); data.trx.push(t); if (k.f.disentuh || k.dari === 'ikut' || k.dari === 'ingat' || k.x.manual) ingatPos(t); delete data.abaikan[kunciNama(t.nama)]; });
      var ok = await simpan(), perdana = !data.dicoba; selesai(); bersihin(); tab = 'catat'; tutup(true); ciut(false); scrollTo(0, 0); rayakan(id);
      if (!ok) return;
      if (S.otomatis) kirimOtomatis();
      var kabar = kabarPos(lama); if (perdana && kabar) roti(kabar.trim(), '', null, true);
      if (perdana && Simpanan.cara && !Simpanan.penuh && !rusak) { data.dicoba = true; simpan(); panel.catat.prepend(el('div', { kelas: 'info', teks: tr('Catatan pertama tersimpan. Coba tutup halaman ini lalu buka lagi. Kalau catatannya masih ada, simpanan di HP-mu aman.') })); return pantau(); }
      if (S.otomatis) return roti(tr('{0} catatan disimpan.', p.length) + kabar, '', null, !!kabar);
      roti(tr('{0} catatan disimpan.', p.length) + kabar, tr('Urungkan'), function () { data.trx = data.trx.filter(function (t) { return id.indexOf(t.id) < 0; }); lupaTunai(); simpan(); gambar(); });
    }
    lembar(manual ? tr('Isi manual') : tr('Cek dulu'), [ringkasan, borong, wadah, el('div', { kelas: 'baris-tb' }, tb(tr('Tambah catatan lain'), 'teks', function () { manual = false; bikin(kosongan(), tambahan); hitung(); kartu[kartu.length - 1].f.nama.focus({ preventScroll: true }); var ke = kartu[kartu.length - 1].el; ke.scrollIntoView({ block: 'center' }); gerak(ke, [{ transform: 'scale(.85)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'cepat'); }, null, 'tambah'))], simpanTb,
      function () { var ada = kartu.some(function (k) { return k.cek.checked && (nilai(k.f.jml) || k.f.nama.value.trim()); }); if (ada && !confirm(tr('Catatan ini belum disimpan. Tutup aja?'))) return false; bereskan(); }, grup.some(function (g) { return g.no; }) ? null : gambarJudul('pena'));
    hitung(); if (manual) kartu[0].f.nama.focus({ preventScroll: true });
  }

  // Catatan baru masuk satu-satu, angka hari ini mantul sekali.
  function rayakan(id) { getar('jadi');
    gerak($('gede'), [{ transform: 'scale(.86)' }, { transform: 'none' }], 'pelan');
    var n = 0; document.querySelectorAll('.trx').forEach(function (e) { if (id.indexOf(e.dataset.id) >= 0 && n < 8) gerak(e, [{ transform: 'translateY(24px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'biasa', { delay: 90 + 40 * n++ }); });
  }

  // ---------- Aplikasi (PWA): cuma kalau halamannya dibuka dari alamat https, bukan dari file ----------
  async function cekVersi() {
    var r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (!r) return roti(tr('Cek versi cuma bisa dari aplikasinya.'));
    if (navigator.onLine === false) return roti(tr('Lagi gak ada internet.'));
    roti(tr('Lagi ngecek versi baru.'));
    try { await r.update(); } catch (e) { return roti(tr('Gagal ngecek. Coba lagi sebentar.')); }
    var w = r.installing; if (w) { roti(tr('Ada versi baru, lagi diambil.')); w.addEventListener('statechange', function () { if (w.state === 'redundant' && !versiBaru) roti(tr('Versi baru belum selesai disebar hosting. Coba lagi beberapa menit.')); }); return; }
    if (!r.waiting && !versiBaru) roti(tr('Belum ada yang lebih baru dari versi {0}.', NOMOR)); else if (versiBaru) tawarin();
  }
  var versiBaru = false, tawarin = function () { roti(tr('Versi baru udah siap.'), tr('Muat ulang'), function () { location.reload(); }); };
  function pasangAplikasi() {
    if (window.HP || !('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    [['manifest', 'manifest.webmanifest'], ['icon', 'ikon-192.png']].forEach(function (x) { var l = document.createElement('link'); l.rel = x[0]; l.href = x[1]; document.head.append(l); });
    var lama = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (r) {
      document.addEventListener('visibilitychange', function () { if (!document.hidden) r.update().catch(function () {}); });
    }, function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (lama) {
      versiBaru = true;
      // Baru dibuka dan gak lagi ngisi apa-apa: langsung ganti. Selain itu nunggu kamu.
      if (!lapis.length && !lagiKirim && !cepat.value && !belumDisimpan && performance.now() < 30000) return location.reload();
      if (!lapis.length) gambar(); tawarin();
    } lama = true; });
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  }
  pasangAplikasi();

  // ---------- Keyboard: tombol di bawah lembar naik ke atasnya, dan menu utama minggir dulu ----------
  // Halamannya gak ikut dikecilin: keyboard naik di atasnya, jadi daftar di belakangnya tetep kegambar sampai ketutup. Tinggi keyboard-nya
  // dikabarin aplikasi Android (papanHP) atau Chrome (virtualKeyboard). Browser lain tetep ngecilin halaman, dan itu dihitung juga.
  (function () {
    var penuh = 0, lebar = 0, v = window.visualViewport, vk = navigator.virtualKeyboard, luar = 0, akar = document.documentElement, dok = $('ketik');
    function ukur() {
      var putar = innerWidth !== lebar; if (putar) { lebar = innerWidth; penuh = 0; } penuh = Math.max(penuh, innerHeight);
      var tutupan = Math.max(luar, v && v.scale < 1.05 ? Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)) : 0), a = document.activeElement, f = a && /^(INPUT|TEXTAREA)$/.test(a.tagName);
      var ngetik = !!f && penuh - innerHeight + tutupan > 140, papan = (ngetik ? tutupan : 0) + 'px', tadi = akar.classList.contains('ngetik'), sama = ngetik && a === cepat, dulu = akar.classList.contains('ngetik-cepat');
      if (tadi === ngetik && dulu === sama && akar.style.getPropertyValue('--papan') === papan) { if (putar) pantau(); return; }
      var r = sama || dulu ? dok.getBoundingClientRect() : null;
      akar.style.setProperty('--papan', papan); akar.classList.toggle('ngetik', ngetik); akar.classList.toggle('ngetik-cepat', sama);
      if (tadi && !ngetik && !putar && a === cepat) cepat.blur(); // keyboard-nya ditutup: petunjuknya ikut pergi
      if (putar) pantau(); else if (r && r.width) geserDok(r);
      if (ngetik && (!tadi || a !== cepat)) kelihatan(a);
    }
    // Kolomnya jalan sekali dari tempat lama ke tempat baru, barengan sama keyboard-nya. Patokannya pinggir bawah, soalnya tingginya ikut berubah.
    function geserDok(r) {
      dok.getAnimations().forEach(function (x) { x.cancel(); }); var b = dok.getBoundingClientRect(); if (!b.width) return;
      gerak(dok, [{ transform: 'translate(' + (r.left - b.left) + 'px,' + (r.bottom - b.bottom) + 'px)', width: r.width + 'px' }, { transform: 'none', width: b.width + 'px' }], 'biasa');
    }
    function kelihatan(a) { if (a !== cepat) a.scrollIntoView({ block: 'nearest' }); }
    document.addEventListener('focusin', function (e) { if (akar.classList.contains('ngetik') && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) { ukur(); kelihatan(e.target); } });
    // Selesai ngetik cepat: kolomnya turun barengan keyboard, gak nunggu kabar kalau keyboard-nya udah ilang.
    cepat.addEventListener('blur', function () { setTimeout(ukur, 0); });
    window.papanHP = function (t) { luar = t; ukur(); };
    if (!window.HP && vk) try { vk.overlaysContent = true; vk.addEventListener('geometrychange', function () { luar = Math.round(vk.boundingRect.height); ukur(); }); } catch (e) {}
    ukur(); addEventListener('resize', ukur); if (v) { v.addEventListener('resize', ukur); v.addEventListener('scroll', ukur); }
  })();
  // ---------- Mulai ----------
  jagaPemilih(berkas); jagaPemilih(berkas2); jagaPemilih(kamera); pasangGeser(panel.catat);
  $('pulih').addEventListener('change', function () { var fs = Array.from(this.files), f = fs[0]; this.value = ''; if (!f) return; f.slice(0, 2).text().then(function (k) { return k === 'PK' ? bukaExcel(fs) : f.text().then(pulihkan); }).catch( function () { roti(tr('Berkasnya gak bisa dibuka.')); }); });
  addEventListener('storage', function (e) { if (e.key !== KUNCI) return; try { var x = e.newValue ? saring(JSON.parse(e.newValue)) : baru(); if (!x) return; data = x; rusak = null; bahasai(); warnai(); if (!lapis.length) gambar(); } catch (g) {} });
  (async function () {
    await Simpanan.siap();
    try { var s = await Simpanan.ambil(); if (s) { var isi = null; try { isi = saring(JSON.parse(s)); } catch (g) {} if (isi) data = isi; else rusak = { mentah: s, kunci: '' }; } else data = perdana(); } catch (e) { rusak = { mentah: null, kunci: '' }; }
    if (rusak) { await salinRusak(); try { data = saring(JSON.parse(await Simpanan.ambil(SEMENTARA) || 'null')) || data; } catch (e) {} } else await bacaSalinan();
    try { var tt = await Simpanan.titipan(), to = tt && saring(JSON.parse(tt)), n0 = to ? to.trx.filter(function (t) { return !data.trx.some(function (y) { return y.id === t.id; }); }).length : 0; if (n0) titipan = { mentah: tt, n: n0 }; } catch (e) {}
    try { var q = JSON.parse(await Simpanan.ambil(SIMPAN_S) || 'null'); if (q && Sheet.ALAMAT.test(q.url) && /^[0-9a-f]{64}$/.test(q.kunci)) S = { url: q.url, kunci: q.kunci, otomatis: !!q.otomatis, pesan: '', skrip: +q.skrip || 0, pasti: q.pasti === true }; } catch (e) {}
    try { A = saringA(JSON.parse(await Simpanan.ambil(SIMPAN_A) || 'null')); } catch (e) {}
    bahasai(); warnai(); gambar(); kirimOtomatis(); ambilAnggaran();
    try { var v = await Simpanan.ambil(KUNCI + '-versi'), n = NOMOR; if (v && v !== n) roti(tr('Udah update ke versi {0}.', n)); if (v !== n) await Simpanan.taruh(n, KUNCI + '-versi'); } catch (e) {}
    if (window.HP) { window.adaTitipan = ambilTitipan; await ambilTitipan(); if (!lapis.length && !rusak && !data.trx.length && !await Simpanan.ambil(KUNCI + '-tempat')) pilihTempat(); } else ambilBagikan();
    Folder.muat().then(function (r) { if (r) keFolder(); }, function () {});
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (data.ikutHP) warnai(); ambilAnggaran(); } else jadwalFolder(true); });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', warnai);
  })();
})();
