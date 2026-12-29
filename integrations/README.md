# Mengaktifkan rekap Rumah Kue

Pengelola memerlukan akun Google untuk spreadsheet dan akses ke proyek Vercel Rumah Kue. Pemasangan di bawah memakai PowerShell pada komputer pengelola yang sudah memiliki Vercel CLI dan profil publikasi lokal. Kode sumber di GitHub tidak menyertakan profil atau data pelanggan.

## Sekali saat pemasangan

1. Buka [spreadsheet baru](https://sheets.new/) di akun pengelola. Beri nama **Rekap Rumah Kue**, biarkan akses umum **Dibatasi** dan buka **Ekstensi → Apps Script**.
2. Di folder proyek, jalankan `npm.cmd run setup:rekap`. Ikuti terminal. Setelah menekan Enter, kode pribadi tersalin otomatis. Kembali ke editor Google, ganti seluruh isi Code.gs dengan Ctrl+A lalu Ctrl+V dan simpan. Jangan bagikan isi clipboard atau tangkapan layar kode.
3. Pilih fungsi **setup**, tekan **Run**, lalu periksa dan setujui permintaan akses untuk skrip milik sendiri. Pastikan tab **Pesanan** dan **Ringkasan** sudah muncul. Jangan mengubah judul atau urutan kolom.
4. Di Apps Script pilih **Deploy → New deployment → Web app**. Pilih **Execute as Me** dan **Who has access Anyone** agar fungsi Vercel bisa memanggil skrip. Hanya aktifkan akses ini di deployment aplikasi web. File spreadsheet tetap privat. Jika akun organisasi tidak mengizinkan opsi ini, gunakan akun pengelola yang mengizinkannya.
5. Salin **Web app URL** berakhiran `/exec` dan tempel ke terminal yang masih terbuka. Penginstal menguji koneksi tanpa menulis pesanan lalu memasang konfigurasi privat `RK_SHEETS` di Vercel Production. Tunggu pesan sukses. Hapus riwayat clipboard kode jika fitur tersebut aktif.
6. Jalankan `.\PUBLIKASI.cmd` untuk menerapkan versi baru. Jika mengulang instalasi, kunci akan berubah. Tempel kode baru, jalankan **setup** lagi dan terbitkan **New version** melalui **Manage deployments** sebelum memasukkan URL. Hindari mengulang instalasi untuk publikasi biasa.

## Uji setelah publikasi

- Pilih dua Kue Kacang dan satu Kastengel, masukkan nama **Uji** dan klik **Lanjut ke WhatsApp**. Tidak perlu mengirim chat. Pastikan kode di draf sama dengan satu baris baru di **Pesanan** dengan subtotal Rp185.000 dan status **Menunggu konfirmasi**.
- Ubah status contoh ke **Batal**. Saat menerima pesanan sebenarnya, cocokkan kode serta isi chat, lalu ubah status ke **Dikonfirmasi** atau **Selesai** sesuai kondisi. Pesanan yang chatnya tidak pernah dikirim bisa tetap tercatat menunggu.
- Gagal menyimpan dapat dicoba ulang dari keranjang yang sama. Membuat ulang draf atau memuat ulang halaman bisa menghasilkan kode baru. Hubungi pembeli lewat chat sebelum memproses pesanan.
- Nama dan nomor WhatsApp hanya terbaca jika diisi pembeli. Batasi editor spreadsheet pada pengelola tepercaya dan hapus data pelanggan yang sudah tidak diperlukan. Rekap Excel lama tidak tersinkronisasi otomatis.
- Formulir publik dapat menerima entri palsu. Pemeriksaan input, pembatasan sementara per instans dan pengecekan duplikat membantu mengurangi gangguan. Pengelola tetap perlu memeriksa chat sebelum menyiapkan pesanan.

## Catatan teknis

Fungsi Vercel menghitung ulang harga berdasarkan `src/products.json` dan hanya mengirim data saat pengunjung menekan tombol WhatsApp atau mencoba menyimpan ulang. Google Apps Script memeriksa kunci, mengunci penulisan dan mencari kode yang sama sebelum menambah baris. Penambahan jenis kue atau perubahan nama kolom perlu diselaraskan dengan skrip dan lembar kerja. Perubahan harga mengikuti katalog di server.

Di komputer lain, profil lokal `private/vercel-project.json` memuat `who` dari `vercel whoami` dan `id` proyek rumah-kue. Setelah aktivasi, lakukan deployment dari akar proyek termasuk direktori `api`. Folder `dist` hanya berisi tampilan statis. Jangan mengunggah versi Code.gs yang berisi kunci.

Panduan resmi tersedia di [Google Apps Script Web Apps](https://developers.google.com/apps-script/guides/web) dan [Vercel CLI env](https://vercel.com/docs/cli/env).
