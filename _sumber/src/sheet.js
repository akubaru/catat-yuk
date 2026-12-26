// Sambungan ke Google Sheets lewat skrip milik kamu sendiri. Gak dipakai sama sekali sebelum kamu sambungin.
var Sheet = (function () {
  var ALAMAT = /^https:\/\/script\.google\.com\/(?:a\/(?:macros\/)?[\w.-]+\/)?macros\/s\/[\w-]{20,}\/exec$|^https:\/\/script\.google\.com\/a\/macros\/[\w.-]+\/s\/[\w-]{20,}\/exec$/;
  function kunciBaru() { return Array.from(crypto.getRandomValues(new Uint8Array(32))).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function salah(kode, pesan) { var e = new Error(pesan); e.kode = kode; return e; }
  async function minta(s, isi) {
    if (!ALAMAT.test(s.url)) throw salah('alamat', tr('Alamatnya belum pas. Harusnya diawali script.google.com dan diakhiri /exec.'));
    var h, t, batas = new AbortController(), jam = setTimeout(function () { batas.abort(); }, 60000);
    // text/plain: dianggap kiriman sederhana, jadi browser gak nanya izin tambahan yang gak dijawab Google.
    try { h = await fetch(s.url, { method: 'POST', body: JSON.stringify(Object.assign({ kunci: s.kunci }, isi)), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: batas.signal }); t = await h.text(); }
    catch (e) { throw salah('jaringan', navigator.onLine === false ? tr('HP lagi gak ada internet.') : tr('Gak kesambung. Cek internetnya, terus pastiin akses skripnya "Siapa saja".')); }
    finally { clearTimeout(jam); }
    try { h = JSON.parse(t); } catch (e) { throw salah('jawaban', tr('Jawabannya bukan dari skrip ini. Cek lagi alamat dan akses "Siapa saja".')); }
    if (!h || h.ok !== true) throw salah((h && h.kode) || 'skrip', trSkrip(String((h && h.pesan) || 'Skripnya nolak.').slice(0, 200)));
    return h;
  }
  return { minta: minta, kunciBaru: kunciBaru, ALAMAT: ALAMAT };
})();
