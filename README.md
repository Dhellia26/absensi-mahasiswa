# Attendly — Aplikasi Absensi Mahasiswa

Aplikasi web sederhana untuk pencatatan kehadiran mahasiswa menggunakan **Google Apps Script** sebagai backend dan **Google Spreadsheet** sebagai database. Antarmuka dibuat dengan HTML, CSS, dan JavaScript.

> Status: starter/prototype. Lakukan pengujian dan penguatan keamanan sebelum dipakai untuk data akademik sungguhan.

## Fitur pada source code ini

- Dashboard dan tampilan responsif.
- Membaca data mahasiswa, mata kuliah, dan absensi dari Spreadsheet.
- Menambahkan data mahasiswa dan mata kuliah.
- Mencatat status kehadiran: Hadir, Izin, Sakit, atau Alpa.
- Validasi NIM dan kode mata kuliah duplikat saat menambahkan data.
- Mencegah absensi ganda untuk kombinasi tanggal, NIM, dan mata kuliah.
- Membuat tiga sheet database dan mengisi dua data contoh per sheet jika sheet masih kosong.

## Struktur repository

```text
absensi-mahasiswa/
├── Code.gs       # Backend Google Apps Script
├── Index.html    # Frontend HTML, CSS, dan JavaScript
├── README.md     # Dokumentasi instalasi dan penggunaan
├── PRD.md        # Product Requirements Document
└── .gitignore    # Aturan file yang tidak perlu di-commit
```

## Persyaratan

- Akun Google yang dapat menggunakan Google Apps Script dan Google Sheets.
- Browser modern dan koneksi internet.
- Akun GitHub untuk menyimpan source code (repository disarankan Private).

## Instalasi di Google Apps Script

### Opsi A — Script terikat ke Spreadsheet (disarankan untuk database dalam file yang sama)

1. Buat Google Spreadsheet baru, misalnya `Database Absensi Mahasiswa`.
2. Dari Spreadsheet, buka **Extensions → Apps Script**.
3. Ganti isi file `Code.gs` dengan source code repository ini.
4. Tambahkan file HTML melalui tombol **+ → HTML**, beri nama persis `Index`, lalu tempel isi `Index.html`.
5. Simpan proyek.
6. Di editor Apps Script, pilih fungsi `setupDatabase` lalu klik **Run**.
7. Tinjau dan berikan izin Google yang diminta.
8. Kembali ke Spreadsheet dan pastikan sheet `Mahasiswa`, `MataKuliah`, dan `Absensi` telah dibuat.

### Opsi B — Proyek Apps Script mandiri

Jika membuat proyek dari `script.google.com` (bukan dari Spreadsheet), jalankan `setupDatabase()`. Fungsi `getSpreadsheet_()` akan membuat spreadsheet bernama `Database Absensi Mahasiswa` dan menyimpan ID-nya pada Script Properties. Catat URL spreadsheet hasil pembuatan.

## Deploy sebagai Web App

1. Di editor Apps Script, klik **Deploy → New deployment**.
2. Pilih jenis **Web app**.
3. Isi deskripsi deployment, misalnya `Attendly v1.0`.
4. Pilih **Execute as: Me** agar operasi database berjalan menggunakan otorisasi pemilik script.
5. Atur **Who has access** sesuai kebijakan kampus. Untuk penggunaan internal, prioritaskan akun/domain organisasi kampus jika opsi tersebut tersedia. Hindari akses publik untuk data mahasiswa.
6. Klik **Deploy**, selesaikan otorisasi, lalu salin URL Web App yang berakhiran `/exec`.
7. Buka URL tersebut dan uji alur baca serta simpan data.

## Memperbarui aplikasi setelah perubahan kode

1. Edit dan simpan source code di Apps Script.
2. Buka **Deploy → Manage deployments**.
3. Pilih deployment Web App yang digunakan, klik Edit.
4. Pada Version, pilih **New version**, lalu Deploy.
5. Umumnya URL deployment tetap sama ketika deployment yang sama diperbarui. Uji kembali aplikasi setelah deploy.

## Database yang dibuat

| Sheet | Kolom |
|---|---|
| `Mahasiswa` | NIM, Nama, Program Studi, Angkatan, Email |
| `MataKuliah` | Kode MK, Nama Mata Kuliah, Dosen, Hari, Jam |
| `Absensi` | ID Absensi, Tanggal, NIM, Nama Mahasiswa, Kode MK, Mata Kuliah, Status, Catatan, Dibuat Pada |

Saat sheet baru dibuat, fungsi `setupDatabase()` menambahkan dua baris data contoh pada setiap sheet. Fungsi tidak mengisi ulang data contoh jika sheet sudah memiliki isi.

## Fungsi backend utama

| Fungsi | Kegunaan |
|---|---|
| `doGet()` | Menyajikan halaman web dan memastikan database tersedia |
| `setupDatabase()` | Membuat sheet, header, dan data contoh |
| `getAppData()` | Mengambil data mahasiswa, mata kuliah, dan absensi |
| `saveAttendance(payload)` | Menyimpan absensi dan memeriksa duplikasi |
| `addStudent(payload)` | Menambahkan mahasiswa dan memeriksa NIM duplikat |
| `addCourse(payload)` | Menambahkan mata kuliah dan memeriksa kode duplikat |

## Catatan keamanan dan operasional

- Repository ini sebaiknya tetap **Private**. Jangan commit password, token, kredensial, atau data mahasiswa asli.
- URL Web App bukan mekanisme login. Source code awal ini belum menyediakan autentikasi dan role-based access Admin/Dosen. Batasi akses deployment sesuai kebijakan organisasi dan tambahkan autentikasi/otorisasi sebelum pemakaian resmi.
- Karena deployment dapat berjalan sebagai pemilik script, pengguna yang memperoleh akses Web App dapat memicu fungsi yang tersedia. Jangan membagikan URL secara luas tanpa kontrol akses.
- Batasi akses Spreadsheet hanya kepada petugas yang berwenang.
- Lakukan backup Spreadsheet secara berkala dan uji pemulihan backup.
- Perhatikan kuota dan batas eksekusi Google Apps Script.
- Jangan gunakan data dummy sebagai data akademik nyata.

## GitHub

Repository target: <https://github.com/Dhellia26/absensi-mahasiswa>

Setelah repository dibuat di GitHub, unggah seluruh file pada struktur di atas. Panduan upload tersedia pada bagian akhir instruksi setup yang diberikan bersama repository.

## Lisensi

Belum ditentukan. Tambahkan file LICENSE jika proyek akan dibagikan atau digunakan oleh pihak lain.
