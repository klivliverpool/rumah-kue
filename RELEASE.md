# Pemeriksaan rilis Rumah Kue

## Yang sudah diperiksa di komputer pengembangan

- [x] Build produksi lolos TypeScript dan Vite. Tes katalog, geometri, keranjang dan pergerakan dijalankan secara lokal. Hasil Playwright dan axe-core terdahulu berlaku untuk versi sebelumnya.
- [x] Sepuluh rasa memiliki foto asli. Dua foto Kastengel, satu foto Chococips Cookies dan foto loyang Nastar sudah masuk paket situs.
- [x] Perhitungan paket Rp150.000 menghasilkan Nastar dan Putri Salju seharga Rp140.000 dengan sisa Rp10.000 sebelum ongkir.
- [x] Keranjang menghasilkan draf yang memuat pilihan dan subtotal. Tes membaca isi tautan WhatsApp secara lokal tanpa mengirim pesan.
- [x] Simulasi rekap pribadi membaca 5.422 rumus dan memeriksa subtotal, duplikat, status dan ringkasan. Data contoh tetap di luar repositori.
- [x] Hasil pengukuran beranda versi sebelumnya tersedia untuk [emulasi seluler](docs/lighthouse-mobile.json) dan [desktop](docs/lighthouse-desktop.json).

## Sebelum tim menerbitkan situs

- [ ] Cocokkan [data produk](PRODUCT.md) dengan pemilik, terutama waktu produksi dan kemungkinan pengambilan sendiri.
- [ ] Jalankan `npm test` dengan Chromium. Cek perpindahan Kastengel ke Chococips Cookies dan kembali, lalu uji tombol foto kedua Kastengel.
- [ ] Uji pada Android dan Safari iPhone. Coba seret toples, geser latar, buka, pilih kue, cubit, belah, kembali, lalu gulir ke Dapur. Periksa juga tanpa WebGL dan dengan pengaturan kurangi gerakan.
- [ ] Minta calon pembeli menemukan foto produk, menyusun dua toples dengan batas Rp150.000 dan menyiapkan chat. Periksa apakah harga dan langkah konfirmasi bisa dipahami tanpa panduan.
- [x] Build lokal menggunakan domain produksi [Rumah Kue](https://rumah-kue-two.vercel.app/) untuk alamat kanonis dan gambar berbagi.
- [x] Simulasi API dan Apps Script mencatat satu baris saat pengiriman ulang dengan kode yang sama.
- [ ] Ikuti [aktivasi Google Sheets](integrations/README.md), publikasikan ulang dan uji satu draf contoh tanpa mengirim chat. Tandai sebagai Batal setelah pengecekan.
- [ ] Uji URL publik melalui jaringan seluler, periksa kartu berbagi, buka tautan langsung ke satu rasa dan pastikan tombol WhatsApp menuju nomor usaha. Ulangi pengukuran performa pada URL publik.

## Serah terima ke tim lomba

Tautan localhost hanya berfungsi di perangkat yang menjalankan server. Hindari memasukkan URL tersebut ke poster atau video.

- [x] README memuat tautan situs, [repositori publik](https://github.com/klivliverpool/rumah-kue) dan pembagian pekerjaan.
- [ ] Sesuaikan kredit anggota dengan persetujuan tim. Pastikan GitHub dan Vercel menampilkan revisi sepuluh varian setelah publikasi.
- [ ] Cocokkan versi demo YouTube 3–5 menit dengan situs yang sudah diuji. Pindai kedua QR dari poster PDF maksimal 10 MB dan cocokkan alamat GitHub serta YouTube dengan formulir.
- [ ] Lengkapi surat pernyataan resmi sesuai panduan. Tim memeriksa identitas, akses berkas, persyaratan kehadiran dan bukti pengumpulan. Tenggat pengumpulan Kamis, 31 Desember 2026 pukul 23.00 WIB.
