// Tebak pos dari nama toko. Murni, tanpa jaringan. Angka = seberapa kuat petunjuknya (3 kuat, 2 lumayan, 1 lemah).
var Tebak = (function () {
  var D = 'Dapur & makan', T = 'Transportasi', B = 'Kebutuhan bayi', R = 'Kebutuhan rumah', H = 'Hiburan & pribadi', J = 'Jasa bersih-bersih', C = 'Cicilan utang', I = 'Internet';
  var KAMUS = [
    [D, 3, 'rumah makan|warung makan|warung nasi|grabfood|grab food|gofood|go food|shopeefood|shopee food|air mineral|es teh|es krim|es buah|es campur|es kelapa|es doger|es cendol|es kopi|kopi susu|mcd|mcdonald|mcdonalds|kfc|hokben|solaria|yoshinoya|burger king|pizza hut|dominos|starbucks|kopi kenangan|janji jiwa|fore coffee|tomoro|point coffee|jco|dunkin|richeese|mixue|chatime|kopitiam|gacoan|wingstop|marugame|bakmi gm|holland bakery|breadtalk|roti o|rotio|rotiboy|sour sally|hop hop|haus|teh poci|es teh indonesia|superindo|super indo|hypermart|lotte mart|lottemart|transmart|carrefour|giant|hero supermarket|ranch market|farmers market|food hall|foodhall|aeon supermarket|tip top|naga swalayan|hari hari|yogya supermarket|segari|sayurbox|astro|warteg|warkop|bakso|baso|martabak|soto|sate|satay|pecel|lele|geprek|gudeg|rawon|rendang|nasgor|seblak|cilok|cireng|batagor|coto|konro|burjo|burjonet|kue ibu|kueh|siomay|siomai|somay|pempek|dimsum|ketoprak|gado gado|lotek|karedok|bakmi|bakmie|mie ayam|mi ayam|kwetiau|bihun|ramen|sushi|bubur|nasi|ayam|bebek|iga|sop|catering|katering|resto|restoran|restaurant|bakery|patisserie|kebab|burger|pizza|gorengan|jajanan|kuliner|kedai|kantin|angkringan|lesehan|seafood|padang'],
    [D, 2, 'makan|makanan|minuman|kopi|coffee|cafe|kafe|caffe|roti|cake|kue|donat|donut|pastry|brownies|dessert|gelato|juice|jus|boba|teh|tea|milk|dapur|kitchen|food|foods|eatery|bistro|grill|bbq|steak|chicken|noodle|mie|mi|ikan|daging|sapi|kambing|udang|telur|telor|tahu|tempe|sayur|sayuran|buah|beras|sembako|bumbu|cabe|frozen|snack|cemilan|camilan|keripik|kripik|rujak|asinan|sambal|penyet|bakar|goreng|geprekan|tongseng|gulai|tengkleng|cakwe|risol|pisang|singkong|ubi|kentang|jagung|dawet|cendol|wedang|jamu|susu|yogurt|galon|aqua|warung|depot|pasar|swalayan|supermarket|market|minimarket|grosir|kelontong|toserba|indomaret|idm|alfamart|alfa mart|alfamidi|alfa midi|lawson|familymart|family mart|circle k|sunda|manado|betawi|madura|lamongan|tegal|selera|sedap|lezat|nikmat|mantap|lapar|kenyang|sarapan|kfd'],
    [D, 1, 'mart|bu|mbok|mak|pojok'],
    [T, 3, 'spbu|pertamina|pertamax|pertalite|bensin|bbm|vivo energy|bp akr|shell|parkir|parking|secure parking|sky parking|centre park|tol|toll|jasa marga|jasamarga|etoll|e toll|emoney|e money|flazz|brizzi|tapcash|grab|grabcar|grabbike|gojek|go jek|goride|gocar|maxim|indrive|bluebird|blue bird|taksi|taxi|ojek|ojol|travel mobil|krl|commuter|commuterline|kci|mrt|lrt|transjakarta|busway|damri|kereta|kai|railink|whoosh|kcic|bengkel|tambal ban|ban|oli|servis motor|service motor|servis mobil|cuci motor|cuci mobil|car wash|carwash|autocare|auto care|otomotif|sparepart|spare part|ahass|yamaha|honda|suzuki|toyota|daihatsu|planet ban|shop and drive|shop drive|sewa mobil|sewa motor|rental mobil|rental motor|terminal|samsat|angkot|bus|top up gopay|topup gopay|gopay|top up ovo|topup ovo|ovo|top up emoney|shuttle|ferry|asdp|pelni|motor|mobil|aki'],
    [T, 2, 'auto|speed|variasi|tyre|tire|garage|garasi|velg|knalpot|bandara|airport|stasiun|transport|trans|charging|spklu'],
    [B, 3, 'bayi|baby|babyshop|baby shop|popok|pampers|mamypoko|mamy poko|merries|sweety|diapers|diaper|sgm|bebelac|lactogen|morinaga|nutrilon|enfamil|mpasi|balita|newborn|susu formula|susu bayi|stroller|mothercare|imunisasi|asi|breastpump|bunda baby|mom baby|mom and baby|moms|kids baby|daycare|baby spa|perlengkapan bayi|cussons baby|zwitsal|pigeon'],
    [B, 2, 'kids|kid|anak|mom|mommy|posyandu|bidan|toddler|mainan'],
    [R, 3, 'toko bangunan|tb|bangunan|material|mitra10|mitra 10|depo bangunan|ace hardware|ace|azko|ikea|informa|jysk|mr diy|mrdiy|krisbow|perabot|perabotan|furniture|furnitur|mebel|meubel|elektronik|electronic|electronics|electronic city|hartono|sabun|deterjen|detergent|kasur|springbed|spring bed|lampu|keramik|cat tembok|gorden|sprei|bedding|homecare|alat rumah tangga|kebutuhan rumah|servis ac|service ac|tukang|besi|kaca|aluminium|plastik|tanaman|nursery|gas alam|pgn|gas|gas elpiji|elpiji|lpg|tabung gas|kunci|sanitary|hardware|houseware|home living|dekoruma'],
    [R, 2, 'rumah|home|house|apotek|apotik|farma|pharmacy|kimia farma|k24|guardian|watsons|century|klinik|clinic|dokter|rs|rumah sakit|kelistrikan|cat|kayu|taman|bunga|florist|ac|alat|teknik'],
    [R, 1, 'toko|tk|store|shop|tokopedia|shopee|lazada|blibli|bukalapak|tiktok shop'],
    ['Laundry', 4, 'laundry|laundri|londri|loundry|laundromat|laundrette|binatu|dry clean|dry cleaning|dryclean|cuci kiloan|cuci setrika|cuci sepatu|penatu|setrika|wash and dry|washndry'],
    [J, 4, 'cleaning service|cleaning|cleaner|cleaners|clean|bersih bersih|jasa bersih|bersih|goclean|go clean|sedot wc|housekeeping|asisten rumah tangga|art harian|pembersih|kebersihan|iuran sampah|sampah|poles lantai|cuci sofa|cuci kasur|hydro vacuum|pest control|fumigasi'],
    [J, 1, 'sejasa'],
    ['BPJS', 5, 'bpjs|bpjs kesehatan|bpjs ketenagakerjaan|jkn'],
    [I, 3, 'indihome|wifi|wi fi|internet|biznet|first media|firstmedia|myrepublic|my republic|iconnet|icon net|iconplus|cbn|oxygen id|mnc play|transvision|telkom|telkomsel|simpati|indosat|im3|xl axiata|xl|axis|smartfren|byu|by u|pulsa|paket data|kuota|broadband|fiber|hotspot|orbit|starlink|net'],
    [I, 2, 'cell|cellular|selular|seluler|cel|provider|data'],
    ['Listrik', 4, 'pln|listrik|token listrik|pln prabayar|pln pascabayar|pln mobile'],
    ['Air', 4, 'pdam|pam jaya|pam|aetra|palyja|air bersih|air minum daerah|perumda air|tirta|perumdam|spam'],
    ['YouTube Premium', 6, 'youtube|youtubepremium|youtube premium|yt premium|google youtube|you tube|google youtubepremium'],
    ['Dana darurat', 6, 'dana darurat|tabungan darurat'], ['Tabungan anak', 6, 'tabungan anak|tab anak|nabung anak|tabungan sekolah anak'], ['Dana tahunan', 6, 'dana tahunan|tabungan tahunan'],
    ['Sewa', 4, 'sewa|sewa rumah|kontrakan|kontrakkan|kost|kosan|kos|indekos|sewa kamar|sewa apartemen|ipl|mamikos|uang sewa|apartemen|apartment'],
    [C, 4, 'cicilan|angsuran|kredit|kredivo|akulaku|spaylater|paylater|pay later|adira|fif|fifgroup|baf|bussan|oto finance|mandiri utama finance|muf|mtf|acc finance|astra credit|bca finance|bfi|mega finance|wom finance|home credit|homecredit|pinjaman|pinjol|easycash|adakami|kartu kredit|credit card|kpr|kta|pegadaian|gadai|finance|multifinance|leasing|koperasi|hutang|utang|indodana|finansia'],
    ['Orang tua', 4, 'orang tua|orangtua|ortu|mertua'], ['Uang istri', 4, 'istri|uang istri|nafkah'],
    [H, 3, 'netflix|spotify|disney|hotstar|vidio|viu|wetv|iqiyi|hbo|prime video|apple music|joox|google play|app store|apple com bill|itunes|steam|steamgames|garena|codashop|unipin|playstation|nintendo|xbox|game|games|gaming|mobile legends|topup game|bioskop|xxi|cgv|cinepolis|cinema|cineplex|karaoke|inul vizta|timezone|funworld|kidzania|dufan|ancol|taman safari|wisata|tiket masuk|tiket|traveloka|agoda|booking com|airbnb|hotel|villa|resort|oyo|reddoorz|gym|fitness|futsal|badminton|sport|sports|decathlon|barbershop|barber|barberman|pangkas rambut|pangkas|cukur|potong rambut|salon|spa|pijat|massage|refleksi|kecantikan|beauty|skincare|kosmetik|cosmetic|parfum|perfume|sociolla|uniqlo|h m|zara|matahari|ramayana|distro|fashion|busana|butik|boutique|baju|kaos|batik|hijab|sepatu|shoes|sneakers|sandal|tas|jam tangan|optik|gramedia|toko buku|buku|books|bookstore|komik|hobi|hobby|pancing|aquarium|pet shop|petshop|kolam renang|konser|billiard|biliar|rental ps|warnet|vape|vapor|rokok'],
    [H, 5, 'biaya admin|biaya adm|biaya transfer|adm bulanan|biaya txn'],
    [H, 2, 'clothing|wear|outfit|style|collection|konveksi|studio|foto|photo|music|musik|gitar|sepeda|bike|renang|toys|playground|aksesoris|nail|hair|rambut|gift|kado|mall|plaza|fun|play|travel']
  ];
  var KATA = {}, FRASA = [], PANJANG = []; // indeks: kata tunggal dan frasa
  KAMUS.forEach(function (k) { k[2].split('|').forEach(function (w) { var e = { w: w, pos: k[0], n: k[1] }; if (w.indexOf(' ') > 0) FRASA.push(e); else if (!KATA[w] || KATA[w].n < e.n) { KATA[w] = e; } }); });
  Object.keys(KATA).forEach(function (w) { if (w.length >= 4) PANJANG.push(KATA[w]); });
  // Nama orang dan kata umum di nama PT: jangan sampai dianggap salah baca dari kata lain.
  var BUKAN = {}; ('transaksi|lainnya|aktivitas|pembayaran|berhasil|januari|februari|maret|april|juni|juli|agustus|september|oktober|november|desember|agus|utomo|airin|santosa|dimas|arya|priyo|budi|eko|dwi|tri|sri|siti|nur|rina|rini|dewi|putri|putra|andi|adi|ari|aris|ahmad|muhammad|mohamad|abdul|hendra|hendri|indra|irma|yanti|yuni|wati|wulan|lestari|lestaria|rahayu|rahmat|rahman|hidayat|kurnia|kurniawan|setiawan|gunawan|wijaya|wibowo|susanto|susanti|nugroho|saputra|saputri|pratama|pratiwi|permata|maulana|ramadhan|fauzi|fitri|fitria|ayu|bayu|galih|bagus|rizki|rizky|reza|dian|diana|dina|dini|lina|maya|mega|nita|novi|ratna|rudi|rudy|sari|suryani|surya|teguh|tuti|vina|wahyu|yoga|yusuf|zainal|joko|bambang|heri|hery|deni|denny|doni|ferry|firman|hasan|husen|imam|iwan|jaya|kusuma|makmur|sentosa|abadi|utama|persada|anugrah|anugerah|cipta|karya|sinar|harapan|baru|mandiri|sejahtera|sukses|bersama|berkah|mitra|global|prima|nusantara|indonesia|indo|group|grup|maju|mulia|agung|tunggal|cahaya|bintang|kencana|perkasa|raya|lancar|barokah|rejeki|rezeki|santoso|basuki|harto|hartono|hartini|martini|sutrisno|supriyadi|haryanto|hariyati|haryati|purnomo|purwanto|sugeng|slamet|solihin|sopian|taufik|topan|umar|usman|yudi|yudha').split('|').forEach(function (w) { BUKAN[w] = 1; });
  FRASA.sort(function (a, b) { return b.w.length - a.w.length; });
  var HURUF = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 6: 'g', 7: 't', 8: 'b' };
  function kunci(s) { return s.toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function bagi(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean).map(function (w) { return /[a-z]/.test(w) && /\d/.test(w) && !KATA[w] ? w.replace(/[013456780]/g, function (d) { return HURUF[d]; }) : w; });
  }
  function jarak(a, b, mak) { // jarak ketik, berhenti kalau lewat batas
    if (Math.abs(a.length - b.length) > mak) return 99;
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var c = [i], m = i; for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < m) m = c[j]; } if (m > mak) return 99; p = c; }
    return p[b.length];
  }
  function cari(w) { // kata persis, lalu salah baca dikit, lalu nempel sama kata lain
    var e = KATA[w]; if (e) return { e: e, f: 1 };
    if (w.length < 5 || BUKAN[w]) return null;
    var b = null, i;
    for (i = 0; i < PANJANG.length; i++) { e = PANJANG[i]; if (e.w.length >= 5 && (w.length > 5 || w[0] === e.w[0]) && jarak(w, e.w, e.w.length >= 9 ? 2 : 1) < 99 && (!b || e.w.length > b.w.length)) b = e; }
    if (b) return { e: b, f: .8 };
    for (i = 0; i < PANJANG.length; i++) { e = PANJANG[i]; var t = w.length - e.w.length; if (e.n < 2 || t < 1) continue; if ((w.slice(-e.w.length) === e.w && (t <= 2 || e.w.length >= 5)) || (w.slice(0, e.w.length) === e.w && (t >= 3 || e.w.length >= 5))) if (!b || e.w.length > b.w.length) b = e; }
    return b ? { e: b, f: .7 } : null;
  }
  // Pernah disimpan dengan nama yang sama, atau yang bedanya cuma salah baca.
  function dariIngatan(nama, ingat, orang) {
    var k = kunci(nama); if (!k) return '';
    if (Object.prototype.hasOwnProperty.call(ingat, k)) return ingat[k];
    if (k.length < 6) return '';
    var h = '', d = 99, mak = orang || k.length < 10 ? 1 : k.length < 16 ? 2 : 3;
    for (var q in ingat) { var j = q.length < 6 ? 99 : jarak(k, q, mak); if (j < d) { d = j; h = ingat[q]; } }
    return h;
  }
  function tebak(nama, opsi) {
    opsi = opsi || {}; var p = dariIngatan(nama, opsi.ingat || {}, opsi.transfer); if (p) return { pos: p, dari: 'ingat' };
    if (/\b(trf|tf|transfer|kiriman|buat|untuk|utk|bulanan)\b.*\b(mama?h?|papa?h?|ibu|bapa?k|ayah|bunda|emak)\b/i.test(nama)) return { pos: 'Orang tua', dari: 'tebak', lemah: true };
    var w = bagi(nama), s = ' ' + w.join(' ') + ' ', skor = {}, pakai = {}, kuat = {};
    var tambah = function (e, f) { var n = e.n * f; skor[e.pos] = (skor[e.pos] || 0) + n; kuat[e.pos] = Math.max(kuat[e.pos] || 0, n); };
    FRASA.forEach(function (e) { if (s.indexOf(' ' + e.w + ' ') >= 0 && !e.w.split(' ').every(function (x) { return pakai[x]; })) { e.w.split(' ').forEach(function (x) { pakai[x] = 1; }); tambah(e, 1.6); } });
    w.forEach(function (x) { if (pakai[x]) return; var h = cari(x); if (h && (!opsi.transfer || (h.f === 1 && h.e.n >= 3))) tambah(h.e, h.f); });
    var m = '', q; for (q in skor) if (!m || kuat[q] > kuat[m] || (kuat[q] === kuat[m] && skor[q] > skor[m])) m = q;
    // Barisnya bilang nabung tapi gak jelas ke mana: jangan ngarang, biar dipilih sendiri.
    if (/\b(tabungan|nabung|menabung|pocket|savings?|celengan)\b/i.test(nama) && !/^(Dana|Tabungan)/.test(m) && (opsi.transfer || !m)) return { pos: '', dari: '', nabung: true };
    return m && kuat[m] >= .7 ? { pos: m, dari: 'tebak', lemah: kuat[m] < 1.5 } : { pos: '', dari: '' };
  }
  // Nama orang: dua sampai empat kata, semuanya huruf, gak ada kata toko sama sekali.
  function orang(nama) { var w = bagi(nama); return w.length > 0 && w.length < 5 && w.every(function (x) { return /^[a-z]+$/.test(x); }) && !/^(pt|cv|ud|pd|tb)$/.test(w[0]) && (w.length < 2 || w.some(function (x) { return BUKAN[x]; })); }
  return { tebak: tebak, orang: orang, kunci: kunci, jarak: jarak, dariIngatan: dariIngatan };
})();
if (typeof module !== 'undefined') module.exports = Tebak;
