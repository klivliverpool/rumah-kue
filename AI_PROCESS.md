# Cara tim menggunakan AI

## Masalah yang dipilih

Rumah Kue berjualan sejak 2022 di Desa Sumbermanjing Kulon. Pemilik menceritakan bahwa pembeli awal umumnya teman kerja dan orang terdekat. Orang yang baru mengenal tokonya sering bertanya tentang harga dan kualitas. Tim menggunakan masukan ini untuk memilih tiga hal yang bisa langsung dilakukan pengunjung, yaitu melihat produk asli, mencoba kombinasi sesuai anggaran dan menyiapkan pesanan.

## Pembagian peran

Pemilik memberikan nama usaha, foto, harga, informasi tentang usaha dan izin publikasi. Tim memilih objek, mengumpulkan data, memberikan arah seni dan video referensi, lalu menilai hasil dari iterasi ke iterasi. Codex membantu menerjemahkan arahan tim menjadi kode TypeScript, antarmuka, pemodelan Three.js, shader, pengujian otomatis dan dokumentasi. Imagegen membantu membuat aset visual. Pemeriksaan akhir data usaha tetap memerlukan pemilik.

## Contoh arahan dan hasil revisi

Berikut potongan permintaan yang benar-benar diberikan kepada asisten.

> Pastikan texture kuenya realistis dan asli sesuai foto referensi.

Tim membandingkan model dengan foto produk. Tampilan lama mengandalkan potongan gambar di jendela kemasan. Saat diputar, kue terlihat datar. Revisi membatasi gambar pada pita label dan menyusun kue dengan instancing. Bentuk kue ditentukan per varian, termasuk bulan sabit Putri Salju dan posisi berdiri Lidah Kucing. Warna panggang, remah dan kilap dihitung pada permukaan model. Lihat [susunan isi](src/stack.ts) dan [shader bersama](src/pastry.ts).

> kue dulu baru teks disebelahnya kemudian closenya juga dikasih animasi.

Kanvas yang sama berpindah dari beranda ke detail dengan ukuran dan posisi awal mengikuti toples di layar. Satu urutan gerak mengangkat tutup, mengeluarkan lima kue, kemudian mengaktifkan panel teks. Urutan dapat dibalik di tengah gerakan. Pengujian memeriksa bahwa elemen kanvas yang sama kembali ke beranda ketika penutupan terjadi saat membuka atau saat kue terbelah.

> kemudian texture kue di dapur juga upgrade agar sama dengan texture kue diawal

Model di Dapur dan detail memakai shader yang sama. Gulir mengubah adonan, warna panggang, topping, alas kayu, loyang dan piring. Setiap rasa memiliki empat tahap tanpa takaran atau resep. Lihat [pengendali Dapur](src/kitchen.ts) dan [adegan pembuatan](src/oven.ts).

## Arsip visual sebelum katalog diperluas menjadi sepuluh rasa

Tangkapan layar berikut mendokumentasikan tahap pengembangan. Untuk melihat aset saat ini, buka [katalog proyek](README.md#katalog).

| Beranda sebelum iterasi paket | Beranda dengan paket |
|---|---|
| ![Beranda lama](docs/beranda-sebelum.jpg) | ![Beranda saat iterasi paket](docs/beranda.jpg) |

| Dapur sebelum revisi | Dapur pada iterasi delapan rasa |
|---|---|
| ![Dapur lama](docs/dapur-sebelum.jpg) | ![Dapur pada iterasi delapan rasa](docs/dapur.jpg) |

## Dari pertanyaan harga ke fitur paket

Dalam audit bersama Codex, tim memilih untuk menambahkan simulasi anggaran. Sepuluh jenis kue menghasilkan 1.023 kombinasi rasa yang tidak kosong. Perhitungan dilakukan di perangkat dengan menjumlahkan harga katalog, memilih jumlah rasa yang sesuai, lalu menyaring pilihan yang terlalu mahal. Jika memungkinkan, saran pertama memasukkan Nastar karena pemilik menyebutnya sebagai produk terlaris. Anggaran berlaku untuk kombinasi yang sedang disusun. Pesanan lama tetap ikut dihitung di keranjang.

Contoh untuk Rp150.000 adalah Nastar Rp75.000 dan Putri Salju Rp65.000. Pengunjung melihat total Rp140.000 dan sisa Rp10.000. Fitur Ganti memeriksa ulang harga sebelum menampilkan rasa pengganti. Tidak ada diskon rekaan. Satu paket berisi satu toples per rasa. Untuk beberapa toples dari rasa yang sama, ubah jumlah di keranjang.

![Simulasi paket](docs/paket.jpg)

## Satu merek, sepuluh label

> Beda kue beda label.

Tim mengoreksi pembacaan awal gambar identitas. Kata Nastar menunjukkan rasa. Saat menggambar label, situs memakai bentuk rumah dan pita Rumah Kue dari logo pemilik, lalu mencetak nama varian pada kertas yang warnanya disesuaikan dengan rasa. Gambar katalog dirender ulang dari model yang sama. Foto asli di panel produk diberi bingkai cetak, kain kotak-kotak dan cap Rumah Kue. Hiasan disembunyikan saat pembeli memperbesar foto.

| Produk | Foto pemilik | Model untuk katalog |
|---|---|---|
| Kastengel | <img src="public/img/asli-kastengel.webp" width="140" alt="Kastengel asli"> | <img src="public/img/thumb-kastengel.webp" width="140" alt="Kemasan Kastengel"> |
| Chocochips Cookies | <img src="public/img/asli-chocochips.webp" width="140" alt="Kukis asli"> | <img src="public/img/thumb-chocochips.webp" width="140" alt="Kemasan kukis"> |

## Pengujian setelah revisi pemilik

- **Keranjang.** Dengan simulasi DOM, tim membuka kembali pesanan satu Chocochips Cookies. Harga sempat berubah dari Rp50.000 menjadi Rp100.000. Kini tombol berubah menjadi Lihat pesanan dan jumlah tetap satu sampai pembeli menekan +. [Uji regresi](tests/storefront.mjs) juga memeriksa pergantian mode katalog.
- **Model 3D.** Model di Dapur berubah saat digulir. Kami menyimpan bentuk dasar per produk dan menyalin datanya untuk tiap adegan. [Tes katalog](tests/catalog.mjs) mengubah satu titik pada salinan dan memeriksa bentuk berikutnya. [Tes dapur](tests/kitchen.mjs) memeriksa seluruh titik ketika proses memanggang selesai.
- **Paket.** Tombol Ganti membatasi pilihan sesuai sisa anggaran. Jika keranjang sudah terisi, nilai sebelumnya ditampilkan di dekat tombol tambah agar pembeli tahu bahwa paket akan digabungkan.

## Tindak lanjut ulasan antarmuka

Ulasan Gemini yang diteruskan tim menyebut tiga gambar katalog belum tampil. Ketiganya ada dan dapat didekode. Katalog kini meminta seluruh thumbnail saat mendekati layar. Foto ukuran besar dimuat saat pengunjung menunjukkan minat. Setiap kartu punya tombol **Lihat foto** sehingga pengunjung dapat langsung memeriksa produk milik UMKM.

Kami mempertahankan ejaan Mente dari pemilik. Jadwal pesanan dikonfirmasi lewat WhatsApp. Uji simulasi menunda foto pertama Kastengel, menggagalkan foto kedua, lalu mencoba lagi untuk memastikan respons lama tidak menimpa pilihan baru.

### Pemeriksaan visual dan alur pemesanan · 30 Desember 2026

Catatan Helium menyoroti Kastengel yang terlihat kurang tajam. Pada versi yang ditinjau, berkas Kastengel berukuran 800 × 800 piksel dan Nastar 390 × 390. Kami membandingkan sepuluh gambar pada ukuran tampilan yang sama dan menemukan perbedaan detail remah serta pencahayaan. Berdasarkan empat foto pemilik, Imagegen menghasilkan satu lembar ilustrasi transparan. Kami memisahkannya menjadi empat ilustrasi untuk mode tanpa WebGL dan empat ikon kecil. Foto di **Lihat foto** tetap berasal dari pemilik.

Centang sebelumnya menunggu 130 milidetik sebelum memulai transisi. Centang kini mengikuti pilihan langsung. Nomor permintaan memastikan gambar lama yang terlambat selesai tidak mengganti rasa yang dipilih. [Simulasi etalase](tests/storefront.mjs) juga menggabungkan paket Nastar dan Putri Salju dengan Chocochips Cookies, lalu mencocokkan tiga baris dan subtotal Rp190.000 di tautan WhatsApp dengan draf.

## Apa yang diuji

- [Alur utama](tests/smoke.mjs) memeriksa sepuluh varian, sepuluh lebar layar, gestur, keyboard, kue terbelah, foto produk, keranjang dan tampilan tanpa WebGL.
- [Anggaran dan pesanan](tests/checkout.mjs) memeriksa anggaran minimum, pergantian rasa, penjumlahan, penolakan tanggal lampau, keterbacaan tombol di layar kecil, aksesibilitas dan isi tautan WhatsApp. Tes membaca draf lokal tanpa mengirim pesan.
- [Lighthouse](tests/lighthouse.mjs) menjalankan panel Lighthouse di Chromium lokal terhadap build produksi. Hasil baru disimpan di `private/audit/`. Folder `docs/` berisi arsip pengukuran lama.
- Tim menemukan kasus saat peramban tidak menghasilkan klik setelah geser pada layar sentuh. Penanganan sentuhan sekarang memeriksa pelepasan jari dan membedakannya dari gerakan seret. Kasus lain muncul ketika mode foto tertinggal setelah pratinjau ditutup. Statusnya kini diatur ulang saat kembali ke beranda.

## Asal visual

Foto produk yang dapat dibuka melalui **Lihat foto** berasal dari pemilik. Kemasan 3D, penampang dan tahap di Dapur adalah visualisasi. Foto loyang Nastar dari pemilik menggantikan ilustrasi tangan pada rancangan awal. Lihat [inventaris aset](ASSETS.md).

### Arsip prompt rancangan awal yang sudah diganti

> Use case photorealistic-natural. Vertical 4:5 editorial detail for an independent East Javanese home bakery's story. A natural candid close-up at the instant before enclosing pineapple jam in nastar dough. Only two adult female hands, realistic brown skin, short clean unpainted nails, modest muted indigo cotton sleeves just visible at wrists, no jewelry, no face. One open palm holds a small 4 cm disc of pale yellow butter dough and a dark amber ball of fibrous pineapple jam, fingertips of other hand delicately curling one edge around the filling. Below is a well-used aluminum tray with a dozen small neat pale yellow spherical unbaked nastar, a few crumbs, a chipped off-white enamel bowl with a thin blue rim and jam in upper background, a simple dark teak table in a modest Indonesian home kitchen. Frame diagonally from above, with the thumb, dough and filling crisply focused at center. Indirect soft side daylight through a window on a humid afternoon, deep natural shadows, slight 35mm film grain and tactile imperfect skin texture, subtle earthy colors. Documentary food photography, no branding, no typography, no steam, no flowers, no festive props, no multiple frames, no plastic CGI perfection, no extra fingers.

## Hal yang belum bisa dibuktikan dengan simulasi

Waktu produksi masih perkiraan. Tanggal, metode pembayaran, cara penerimaan, ongkir serta ketersediaan perlu disetujui pemilik. Emulasi perangkat tidak menggantikan pengujian dengan pembeli nyata, Safari dan HP fisik. Tidak ada klaim penjualan, testimoni pelanggan atau skor juri yang dibuat oleh asisten.

## Revisi pemilik · 29 Desember 2026

Pemilik mengoreksi kapasitas dua toples, nama kue kacang dengan topping mente dan bentuk Nutella Choconut. Geometri dan tekstur Kastengel serta Chocochips Cookies disesuaikan dengan foto asli yang kemudian dikirim pemilik. Model dan gambar pratinjau menggunakan geometri yang sama. Tim mencoba integrasi spreadsheet, lalu memilih pemesanan lewat WhatsApp saja agar pemilik cukup memeriksa satu aplikasi. Kode di draf membantu mencocokkan pesanan saat konfirmasi.

Uji geser dengan input trackpad berselang menunjukkan satu gerakan dari Kastengel dapat melewati Chocochips Cookies hingga Nastar. Setelah koreksi, rangkaian input yang sama berhenti di Chocochips Cookies. Pengujian lokal memeriksa geometri dan sumber tekstur katalog serta Dapur pada sepuluh rasa. Perubahan terbaru masih memerlukan pemeriksaan visual pada browser dengan WebGL aktif.
