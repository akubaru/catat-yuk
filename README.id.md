# Catat Yuk

[English](README.md)

Aplikasi web (PWA) buat nyatet pengeluaran dari screenshot bank, langsung di HP. Gambarnya dibaca di HP dan gak pernah dikirim ke mana-mana. Kalau mau, catatannya bisa masuk ke Google Sheet milikmu sendiri lewat Google Apps Script.

## Jangan pakai akun ini buat situs GitHub Pages lain

Akun GitHub yang nampilin aplikasi ini **cuma boleh punya satu situs Pages, yaitu catat-yuk**. Jangan nyalain Pages di repo lain, termasuk repo `<nama-akun>.github.io`, fork, dan percobaan sebentar.

Alasannya:

- Semua situs Pages di satu akun alamatnya `https://<nama-akun>.github.io/...`. Buat browser itu satu origin yang sama, walau nama foldernya beda.
- Simpanan browser (localStorage, IndexedDB, cache) dibagi per origin, bukan per folder. Jadi halaman lain di akun ini bisa baca semua catatan di HP, plus alamat dan kunci sambungan ke Google Sheet.
- Halaman lain itu gak harus jahat. Cukup pakai pustaka pihak ketiga yang kebobolan, datanya udah bisa keambil.

Butuh situs lain? Pakai akun GitHub lain, atau hosting dengan domain yang beda.

Telanjur ada situs lain yang nyala? Matiin dulu, terus jalankan `resetKunci` dan `kodeSambung` di editor Apps Script, dan sambungin ulang HP-nya. Kunci yang lama langsung gak berlaku.

## Lisensi

[GPL-3.0](LICENSE). Kamu bebas pakai, ubah, dan bagiin. Kalau yang kamu bagiin itu versi ubahanmu, kodenya harus ikut dibuka dengan lisensi yang sama. Gak ada jaminan apa pun.

Karya orang lain yang dipakai ada di [THIRD-PARTY.md](THIRD-PARTY.md).

## Mau ikut bantu?

Silakan kirim pull request. Kalau perubahannya besar, buka issue dulu. Semua pull request dicek sebelum digabung, jadi tolong:

- satu perubahan saja per pull request, dan semua tes lolos
- jangan nambahin pelacak, iklan, atau sambungan ke server lain
- catatan yang disimpan versi lama harus tetap kebaca
- pakai data karangan di kode, tes, issue, dan pull request. Repo ini publik, jadi jangan unggah screenshot atau angka aslimu ke sini. (Di app-nya sendiri, silakan pakai data asli: datanya tetap di HP-mu, kecuali kamu sambungin ke Google Sheet.)
