# Product Requirements Document (PRD)

## Attendly — Aplikasi Absensi Mahasiswa

| Metadata | Nilai |
|---|---|
| Versi dokumen | 1.0 |
| Status | Draft / baseline kebutuhan |
| Platform | Web App |
| Backend | Google Apps Script |
| Frontend | HTML, CSS, JavaScript |
| Database | Google Spreadsheet |
| Repository | `Dhellia26/absensi-mahasiswa` (Private) |

## 1. Ringkasan produk

Attendly adalah aplikasi berbasis web untuk membantu pencatatan dan pengelolaan kehadiran mahasiswa. Backend menggunakan Google Apps Script, antarmuka menggunakan HTML/CSS/JavaScript, dan data disimpan pada Google Spreadsheet.

Versi awal ditujukan sebagai prototype untuk admin dan dosen. Mahasiswa merupakan subjek pencatatan dan belum melakukan absensi mandiri.

## 2. Latar belakang dan masalah

Pencatatan kehadiran manual dapat memerlukan waktu untuk direkap, rentan salah tulis, dan menyulitkan pencarian riwayat. Attendly bertujuan memusatkan data mahasiswa, mata kuliah, dan catatan kehadiran dalam satu spreadsheet yang dapat dikelola melalui antarmuka web.

## 3. Tujuan dan indikator keberhasilan

### Tujuan

1. Memudahkan pencatatan kehadiran per mahasiswa, mata kuliah, dan tanggal.
2. Menyimpan data secara terpusat pada Google Spreadsheet.
3. Memudahkan pengelolaan data dasar mahasiswa dan mata kuliah.
4. Menyediakan tampilan ringkasan dan daftar data yang mudah dipahami.

### Indikator penerimaan

- Aplikasi dapat dibuka melalui URL Web App setelah deployment.
- Tiga sheet database dibuat otomatis dengan header yang benar.
- Dua data contoh dibuat pada masing-masing sheet baru.
- Data mahasiswa dan mata kuliah dapat dibaca dan ditambahkan.
- Absensi dapat disimpan dengan status Hadir, Izin, Sakit, atau Alpa.
- Sistem menolak NIM dan kode mata kuliah yang duplikat saat penambahan.
- Sistem menolak absensi ganda pada tanggal, mahasiswa, dan mata kuliah yang sama.
- Perubahan data yang berhasil disimpan tampil kembali setelah data dimuat ulang.

## 4. Pengguna dan peran

| Peran | Kebutuhan |
|---|---|
| Administrator | Mengelola data dasar dan memantau data absensi |
| Dosen | Memilih mata kuliah dan mencatat kehadiran mahasiswa |
| Mahasiswa | Menjadi subjek data kehadiran; belum memiliki akses mandiri pada versi awal |

**Catatan:** role dan login belum tersedia pada source code baseline. Perlu dibangun sebelum penggunaan institusional.

## 5. Ruang lingkup

### Termasuk dalam baseline

- Dashboard aplikasi.
- Pembacaan data mahasiswa, mata kuliah, dan absensi.
- Penambahan mahasiswa.
- Penambahan mata kuliah.
- Pencatatan kehadiran.
- Status Hadir, Izin, Sakit, dan Alpa.
- Validasi input dasar dan pencegahan duplikasi yang dijelaskan di atas.
- Database otomatis berbasis tiga sheet.

### Belum termasuk / pengembangan berikutnya

- Login, manajemen sesi, dan hak akses Admin/Dosen.
- Edit dan hapus data master melalui antarmuka.
- Koreksi atau pembatalan absensi yang sudah tersimpan.
- Rekap persentase kehadiran per semester/mata kuliah.
- Ekspor PDF/Excel.
- QR Code, GPS, RFID, notifikasi, dan absensi mandiri mahasiswa.
- Audit log perubahan dan workflow persetujuan.

## 6. Kebutuhan fungsional

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-01 | Sistem membuat sheet Mahasiswa, MataKuliah, dan Absensi bila belum tersedia | Must |
| FR-02 | Sistem mengisi dua data contoh per sheet saat sheet masih kosong | Must |
| FR-03 | Pengguna dapat melihat daftar mahasiswa | Must |
| FR-04 | Pengguna dapat menambahkan mahasiswa dengan NIM unik | Must |
| FR-05 | Pengguna dapat melihat daftar mata kuliah | Must |
| FR-06 | Pengguna dapat menambahkan mata kuliah dengan kode unik | Must |
| FR-07 | Pengguna dapat memilih tanggal, mahasiswa, mata kuliah, status, dan catatan absensi | Must |
| FR-08 | Sistem menolak status selain Hadir/Izin/Sakit/Alpa | Must |
| FR-09 | Sistem mencegah absensi ganda pada kombinasi tanggal, NIM, dan kode mata kuliah | Must |
| FR-10 | Sistem menampilkan ringkasan data pada dashboard | Should |
| FR-11 | Sistem menyediakan filter dan pencarian riwayat absensi | Should |
| FR-12 | Sistem menyediakan rekap dan ekspor laporan | Could |

## 7. Model data

### Sheet `Mahasiswa`

| Kolom | Deskripsi |
|---|---|
| NIM | Nomor induk mahasiswa; identitas unik |
| Nama | Nama mahasiswa |
| Program Studi | Program studi |
| Angkatan | Tahun angkatan |
| Email | Alamat email mahasiswa |

Data contoh: `2023001 / Alya Putri` dan `2023002 / Rafi Pratama`.

### Sheet `MataKuliah`

| Kolom | Deskripsi |
|---|---|
| Kode MK | Kode mata kuliah; identitas unik |
| Nama Mata Kuliah | Nama mata kuliah |
| Dosen | Nama dosen pengampu |
| Hari | Hari perkuliahan |
| Jam | Rentang jam perkuliahan |

Data contoh: `TI301 / Pemrograman Web` dan `SI205 / Basis Data`.

### Sheet `Absensi`

| Kolom | Deskripsi |
|---|---|
| ID Absensi | ID unik yang dibuat sistem |
| Tanggal | Tanggal perkuliahan |
| NIM | Referensi ke Mahasiswa |
| Nama Mahasiswa | Salinan nama saat absensi dibuat |
| Kode MK | Referensi ke MataKuliah |
| Mata Kuliah | Salinan nama mata kuliah |
| Status | Hadir, Izin, Sakit, atau Alpa |
| Catatan | Keterangan tambahan |
| Dibuat Pada | Waktu penyimpanan |

Data contoh: `DEMO-001` untuk Alya Putri berstatus Hadir dan `DEMO-002` untuk Rafi Pratama berstatus Izin.

## 8. Alur utama

1. Pemilik/admin menyiapkan Spreadsheet atau proyek Apps Script.
2. `setupDatabase()` membuat sheet dan data contoh bila diperlukan.
3. Pengguna membuka URL Web App.
4. Aplikasi memuat data melalui fungsi server `getAppData()`.
5. Admin menambahkan data mahasiswa/mata kuliah jika diperlukan.
6. Dosen memilih tanggal, mahasiswa, mata kuliah, dan status kehadiran.
7. `saveAttendance()` memvalidasi data dan memeriksa duplikasi.
8. Data tersimpan ke sheet Absensi dan dapat dimuat kembali.

## 9. Kebutuhan non-fungsional

### Kemudahan penggunaan

- Antarmuka responsif untuk laptop dan ponsel.
- Label, navigasi, dan status mudah dipahami.
- Pesan sukses dan kesalahan harus jelas.

### Kinerja dan kapasitas

- Target awal: 100–300 mahasiswa.
- Operasi baca/tulis harus mempertimbangkan kuota, batas waktu eksekusi, dan batas Google Apps Script.
- Uji dengan volume data yang menyerupai penggunaan kampus sebelum peluncuran.

### Keamanan dan privasi

- Repository tetap Private dan tidak memuat data pribadi nyata.
- Spreadsheet hanya dibagikan kepada petugas berwenang.
- Deployment Web App dibatasi sesuai domain/akun kampus jika tersedia.
- Autentikasi dan otorisasi per peran wajib ditambahkan sebelum operasional resmi.
- Hindari menempatkan rahasia, token, atau kredensial di source code.
- Sediakan backup dan prosedur pemulihan data.

## 10. Batasan teknis dan asumsi

- Aplikasi memerlukan koneksi internet.
- Google Apps Script menjalankan backend dan menyajikan HTML.
- Google Spreadsheet menjadi penyimpanan data.
- Jika script terikat pada Spreadsheet, `SpreadsheetApp.getActiveSpreadsheet()` menggunakan file terikat tersebut.
- Jika proyek mandiri, fungsi database membuat Spreadsheet baru dan menyimpan ID pada Script Properties.
- Ketersediaan Web App dan kapasitas mengikuti ketentuan serta kuota Google.

## 11. Rencana rilis

| Fase | Hasil | Prioritas |
|---|---|---|
| MVP | Database, dashboard, data mahasiswa, mata kuliah, input absensi | Must |
| Stabilitas | Pengujian, validasi, backup, penanganan error | Must |
| Keamanan | Login dan hak akses Admin/Dosen | Must sebelum produksi |
| Pelaporan | Rekap per mata kuliah/semester dan ekspor | Should |
| Pengembangan | QR Code, notifikasi, portal mahasiswa | Could |

## 12. Skenario pengujian penerimaan

1. Jalankan `setupDatabase()` pada spreadsheet kosong dan verifikasi tiga sheet serta dua baris contoh per sheet.
2. Jalankan kembali `setupDatabase()` dan pastikan data yang sudah ada tidak ditambahkan ulang.
3. Tambahkan mahasiswa baru; pastikan data muncul di sheet Mahasiswa.
4. Tambahkan NIM yang sama; sistem harus menolak.
5. Tambahkan mata kuliah baru; pastikan data muncul di sheet MataKuliah.
6. Tambahkan kode mata kuliah yang sama; sistem harus menolak.
7. Simpan absensi dengan setiap status yang diizinkan; pastikan baris tersimpan.
8. Simpan absensi dengan kombinasi tanggal, NIM, dan mata kuliah yang sama; sistem harus menolak.
9. Buka ulang Web App dan pastikan data tersimpan tetap terbaca.
10. Uji akses dengan akun yang diizinkan dan akun yang tidak diizinkan sesuai konfigurasi deployment.

## 13. Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| URL Web App tersebar | Batasi akses deployment dan tambahkan autentikasi/otorisasi |
| Spreadsheet dibagikan terlalu luas | Tinjau izin berbagi dan gunakan akun institusi |
| Kuota Apps Script tercapai | Pantau penggunaan, optimalkan pembacaan batch, evaluasi arsitektur jika skala meningkat |
| Kesalahan atau kehilangan data | Backup berkala dan uji pemulihan |
| Perubahan kode tidak tampil | Buat versi deployment baru dan uji URL `/exec` |

## 14. Definisi selesai

Baseline dianggap siap untuk uji coba terbatas setelah seluruh skenario penerimaan lulus, akses database dibatasi, backup tersedia, dan keterbatasan autentikasi dipahami. Aplikasi belum boleh dianggap siap untuk penggunaan akademik resmi sebelum autentikasi, otorisasi, audit perubahan, dan prosedur perlindungan data diterapkan.
