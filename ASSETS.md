# Materi Rumah Kue

| Materi | Sumber dan penggunaan |
|---|---|
| Foto sepuluh varian | Pemilik memberikan foto dan izin publikasi untuk proyek. Versi terkompresi ada di `public/img/asli-*.webp`. Harga Kue Kacang Topping Mente mengikuti pembaruan Rp65.000 dari tim. File sumber pribadi tidak perlu disertakan di repositori publik. |
| Foto cerita, tekstur remah dan gambar berbagi | Foto yang sama digunakan untuk `cerita-*.webp`, `remah.webp` dan bagian foto di `berbagi.jpg`. Komposisi gambar berbagi dibuat dengan `tests/social.mjs`. |
| Identitas dan kutipan | Logo berasal dari gambar pemilik, lalu diperjelas dengan bantuan AI. Kutipan di Cerita Kami berasal dari jawaban tertulis pemilik tentang belajar resep. Nomor kontak digunakan untuk pemesanan. |
| Ilustrasi | Imagegen digunakan untuk elemen rasa, ilustrasi kue satuan, isian dan eksplorasi kemasan. Ikon dan ilustrasi Dapur untuk Kastengel, Chocochips Cookies dan Nutella Choconut dibuat dengan Imagegen berdasarkan foto pemilik. Ilustrasi Kue Kacang berbentuk sabit dan Kue Kacang Topping Mente berwarna cokelat gelap dibuat terpisah dengan Imagegen berdasarkan foto pemilik. Sharp memisahkan lembar ilustrasi menjadi WebP transparan 627 × 627 dan ikon 156 × 156. Foto loyang Nastar di bagian cerita berasal dari pemilik. |
| Visual produk | Model prosedural, shader, desain label, motif ketupat dan ikon antarmuka dibuat untuk proyek ini. `cover-*.webp` dan `thumb-*.webp` menggunakan geometri Three.js. Pratinjau Kastengel, Chocochips Cookies, Nutella Choconut, Kue Kacang dan Kue Kacang Topping Mente dirender secara lokal dengan pencahayaan prosedural. Foto Kastengel dan Chocochips Cookies juga menjadi sumber tekstur remah. Jumlah kue serta kemasan pada layar hanya untuk memperlihatkan varian. |
| Video inspirasi | Referensi dari tim dipelajari untuk urutan animasi, pemilihan produk, komposisi dan alur. Cuplikan, merek, musik dan audio referensi tidak disertakan. |
| Montserrat | SIL OFL 1.1, salinan di [lisensi font](public/fonts/Montserrat-OFL.txt). Judul memakai serif dari perangkat pengunjung. |
| Three.js | MIT, salinan di [lisensi Three.js](public/licenses/Three-MIT.txt). |
| Peralatan pengembangan | TypeScript, Vite, Playwright, Sharp dan axe-core dipakai untuk build, persiapan aset dan pengujian. Versi serta dependensi terkunci di `package-lock.json`. |

Hak penggunaan foto dan identitas usaha tetap pada pemilik. Izin publikasi proyek ini tidak memberikan lisensi umum untuk memakai ulang materi tersebut dalam usaha lain.
