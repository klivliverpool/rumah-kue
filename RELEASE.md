# Pemeriksaan rilis Rumah Kue

## Yang sudah diperiksa di komputer pengembangan

- [x] Build produksi lolos TypeScript dan Vite. Tes katalog, geometri, keranjang dan pergerakan dijalankan secara lokal. Hasil Playwright dan axe-core terdahulu berlaku untuk versi sebelumnya.
- [x] Sepuluh rasa memiliki foto asli. Dua foto Kastengel, satu foto Chococips Cookies dan foto loyang Nastar sudah masuk paket situs.
- [x] Perhitungan paket Rp150.000 menghasilkan Nastar dan Putri Salju seharga Rp140.000 dengan sisa Rp10.000 sebelum ongkir.
- [x] Keranjang menghasilkan draf yang memuat pilihan dan subtotal. Tes membaca isi tautan WhatsApp secara lokal tanpa mengirim pesan.
- [x] Hasil pengukuran beranda tersedia untuk [emulasi seluler](docs/lighthouse-mobile.json) dan [desktop](docs/lighthouse-desktop.json).

## Sebelum tim menerbitkan situs

- [ ] Cocokkan [data produk](PRODUCT.md) dengan pemilik, terutama waktu produksi dan kemungkinan pengambilan sendiri.
- [ ] Jalankan `npm test` dengan Chromium. Cek perpindahan Kastengel ke Chococips Cookies dan kembali, lalu uji tombol foto kedua Kastengel.
- [ ] Uji pada Android dan Safari iPhone. Coba seret toples, geser latar, buka, pilih kue, cubit, belah, kembali, lalu gulir ke Dapur. Periksa juga tanpa WebGL dan dengan pengaturan kurangi gerakan.
- [ ] Minta calon pembeli menemukan foto produk, menyusun dua toples dengan batas Rp150.000 dan menyiapkan chat. Periksa apakah harga dan langkah konfirmasi bisa dipahami tanpa panduan.
- [ ] Tetapkan alamat hosting di akar domain. Gunakan domain produksi otomatis di Vercel atau atur `SITE_ORIGIN`, buat ulang build dan jalankan tes. Publikasikan isi `dist/` saja untuk situs statis. URL proyek di subfolder memerlukan penyesuaian jalur aset terlebih dahulu.
- [ ] Uji URL publik melalui jaringan seluler, periksa kartu berbagi, buka tautan langsung ke satu rasa dan pastikan tombol WhatsApp menuju nomor usaha. Ulangi pengukuran performa pada URL publik.

## Serah terima ke tim lomba

Tautan localhost hanya berfungsi di perangkat yang menjalankan server. Hindari memasukkan URL tersebut ke poster atau video.

- [ ] Setelah disetujui tim, sertakan tautan situs dan kontribusi anggota di README. Periksa repositori GitHub publik melalui jendela privat. Pastikan dokumen pribadi dan foto mentah tidak ikut terunggah.
- [ ] Cocokkan versi demo YouTube 3–5 menit dengan situs yang sudah diuji. Pindai kedua QR dari poster PDF maksimal 10 MB dan cocokkan alamat GitHub serta YouTube dengan formulir.
- [ ] Lengkapi surat pernyataan resmi sesuai panduan. Tim memeriksa identitas, akses berkas, persyaratan kehadiran dan bukti pengumpulan. Tenggat pengumpulan Kamis, 31 Desember 2026 pukul 23.00 WIB.
