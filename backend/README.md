# Backend Django REST Framework

## 1. Tujuan

Backend ini menyediakan REST API dan Django Admin untuk mengelola konten
organisasi: profil, pengurus, layanan/program, berita, agenda, pesan masuk,
tautan terkait, dan formulir eksternal. Frontend berkomunikasi dengan backend
melalui HTTP/JSON; tidak ada akses langsung frontend ke database.

Dokumentasi ini mencerminkan implementasi saat ini. Tidak ada data organisasi
contoh yang dibuat atau disajikan sebagai data riil.

## 2. Teknologi dan dependensi

- Python `>=3.12`
- Django `>=6.0,<7.0`
- Django REST Framework `>=3.17`
- Simple JWT untuk autentikasi Bearer
- `django-cors-headers` dan `drf-spectacular`
- `django-filter`, `dj-database-url`, `psycopg`
- Pillow untuk validasi gambar
- WhiteNoise untuk static files
- `uv` dengan `pyproject.toml` dan `uv.lock`
- Gunicorn tersedia sebagai server WSGI produksi
- `django-storages` terpasang, tetapi backend object storage belum dikonfigurasi

Dependensi dan batas versi definitif tercatat di `pyproject.toml`; versi
terkunci tercatat di `uv.lock`.

## 3. Struktur backend

```text
backend/
├── config/
│   ├── settings.py       # konfigurasi Django, DRF, database, CORS, storage
│   ├── urls.py           # admin, JWT, schema dan Swagger
│   ├── asgi.py
│   └── wsgi.py
├── website/
│   ├── models.py         # model dan query berita terbit
│   ├── serializers.py    # serializer DRF, validasi dan URL gambar absolut
│   ├── views.py          # endpoint publik
│   ├── admin_views.py    # endpoint pengelolaan khusus staf
│   ├── permissions.py    # IsStaffOrReadOnly
│   ├── pagination.py     # pagination berita
│   ├── throttles.py      # throttling login
│   ├── validators.py     # batas ukuran gambar
│   ├── signals.py        # pembersihan file gambar yang tidak terpakai
│   ├── admin.py          # Django Admin
│   ├── migrations/
│   └── management/commands/seed_data.py
├── manage.py
├── pyproject.toml
├── uv.lock
├── .env.example
└── README.md
```

Tidak ada service layer terpisah; operasi saat ini ditangani oleh model,
serializer, ViewSet/generic view, dan signal yang relevan.

## 4. Instalasi dan konfigurasi environment

Gunakan Python 3.12 atau lebih baru dan instal `uv`. Di PowerShell:

```powershell
cd backend
uv sync --locked
Copy-Item .env.example .env
```

`settings.py` membaca environment dari proses. Django **tidak** memuat `.env`
secara otomatis; gunakan opsi `uv run --env-file .env` pada setiap perintah
seperti contoh di bawah. File `.env` berisi konfigurasi lokal/rahasia dan tidak
boleh di-commit. `.env.example` berisi nama variabel dan nilai pengembangan
non-rahasia.

| Variabel | Fungsi dan ketentuan |
|---|---|
| `SECRET_KEY` | Wajib dan harus berupa kunci kuat saat `DEBUG=False`. Kunci bawaan hanya dipakai untuk pengembangan ketika `DEBUG=True`. |
| `DEBUG` | Default kode adalah `False` (fail-closed). `.env.example` mengaktifkan `True` untuk pengembangan lokal. |
| `ALLOWED_HOSTS` | Daftar hostname dipisah koma; default lokal `localhost,127.0.0.1`. |
| `CSRF_TRUSTED_ORIGINS` | Origin lengkap termasuk skema, misalnya `https://api.example.org`; dipakai terutama oleh Django Admin. |
| `CORS_ALLOWED_ORIGINS` | Origin frontend yang diizinkan, dipisah koma. Tidak ada izin semua origin. |
| `DATABASE_URL` | Kosong berarti SQLite di `backend/db.sqlite3`; URL PostgreSQL diproses oleh `dj-database-url`. |
| `EMAIL_BACKEND` | Default console ketika debug aktif dan SMTP ketika debug nonaktif. Form kontak saat ini menyimpan pesan; tidak mengirim email. |

Untuk produksi, tetapkan sekurang-kurangnya `DEBUG=False`, `SECRET_KEY` kuat,
`ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS`, dan
`DATABASE_URL` PostgreSQL. Contoh format URL database (gunakan kredensial milik
deployment, jangan salin nilai contoh sebagai kredensial):

```text
postgresql://<user>:<password>@<host>:5432/<database>
```

Jangan menaruh secret produksi di repositori atau dokumentasi.

## 5. Migrasi, seed, dan menjalankan server

Migrasikan database lokal, buat akun staf, lalu jalankan server:

```powershell
uv run --env-file .env python manage.py migrate
uv run --env-file .env python manage.py createsuperuser
uv run --env-file .env python manage.py runserver
```

API lokal berada di `http://127.0.0.1:8000/api/`, dokumentasi di
`http://127.0.0.1:8000/api/docs/`, dan Django Admin di
`http://127.0.0.1:8000/admin/`.

Command `seed_data` mengisi data demo TK Aisyiyah 1 Makamhaji untuk pengujian.
Tidak dianggap sebagai data resmi atau pengganti verifikasi organisasi:

```powershell
uv run --env-file .env python manage.py seed_data
uv run --env-file .env python manage.py seed_data --clear
```

Opsi `--clear` menghapus konten demo lama beserta pesan, formulir, tautan,
agenda, berita, layanan, pengurus, dan profil sebelum mengisi ulang data demo.

Command tersebut berhenti dengan `CommandError` sampai dataset organisasi yang
riil dan terverifikasi beserta sumber serta izin medianya tersedia. Jangan
mengganti data tersebut dengan konten rekaan. Profil awal dapat dibuat lewat
Django Admin; endpoint API profil hanya membaca/memperbarui profil yang sudah
ada.

## 6. Database, model, dan relasi

| Model | Data utama dan aturan |
|---|---|
| `Profil` | Profil organisasi, jenis PRM/AUM, informasi kontak, visi/misi, gambar hero, dan tiga pasangan label/nilai statistik. `singleton` unik membatasi satu baris. |
| `Pengurus` | Nama, jabatan, periode, foto, dan urutan tampilan. |
| `Layanan` | Nama, slug unik otomatis, ringkasan, deskripsi, gambar, dan urutan. |
| `Berita` | Judul, slug unik otomatis, ringkasan, isi, gambar sampul, waktu terbit, status draf/terbit, serta timestamp. |
| `Agenda` | Nama kegiatan, waktu mulai, tempat, dan keterangan. |
| `PesanMasuk` | Nama, email, subjek, isi pesan, waktu kirim, dan status dibaca. |
| `TautanTerkait` | Nama, URL tervalidasi, dan urutan. |
| `Formulir` | Judul, deskripsi, URL tervalidasi, status aktif/nonaktif, urutan, dan waktu dibuat. |

Semua model berdiri sendiri; tidak ada foreign key atau relasi cascade antarmodel
pada skema sekarang. `Profil.singleton` dan slug menerapkan keunikan di database.
Slug berita/layanan dibuat dari judul/nama dan diberi akhiran angka bila slug
yang dihasilkan sudah digunakan. Field pilihan dan tipe field Django/DRF
memvalidasi jenis data, email, URL, serta status.

`BeritaQuerySet.terbit()` hanya mengembalikan berita berstatus `PUBLISHED` dengan
`tanggal_terbit` yang tidak berada di masa depan; endpoint publik memakai
queryset tersebut.

Migrasi yang tersedia: `0001_initial`, `0002_formulir`, dan `0003` untuk
menambahkan validator ukuran gambar ke state model. Migrasi terakhir tidak
mengubah kolom atau menghapus data.

## 7. Endpoint API

Semua URL memakai trailing slash. Endpoint mengembalikan JSON kecuali Swagger
UI. Daftar endpoint berikut berdasarkan URL routing dan ViewSet saat ini.

### Endpoint publik

| Method dan URL | Fungsi, parameter, dan respons |
|---|---|
| `GET /api/profil/` | Satu objek profil (bukan array/pagination); `404` bila profil belum dibuat. |
| `GET /api/pengurus/`, `GET /api/pengurus/{id}/` | Daftar/detail pengurus; dapat dicari dengan `?search=` dan difilter `?periode=`. |
| `GET /api/layanan/`, `GET /api/layanan/{slug}/` | Daftar/detail layanan atau program; pencarian memakai `?search=`. |
| `GET /api/berita/`, `GET /api/berita/{slug}/` | Berita terbit dan detailnya. Daftar memakai `?page=` (6 per halaman), pencarian `?search=`, dan pengurutan `?ordering=`. Draf/berita masa depan tidak terlihat dan detailnya `404`. |
| `GET /api/agenda/` | Daftar agenda; `?waktu=akan-datang` mengurutkan terdekat dahulu, `?waktu=selesai` mengurutkan terbaru dahulu. |
| `GET /api/agenda/{id}/` | Detail agenda. |
| `POST /api/pesan/` | Menerima pesan kontak; valid → `201`, input tidak valid → `400` berisi error per field. Minimal isi pesan 20 karakter; dibatasi 5 permintaan per jam per IP. |
| `GET /api/tautan/`, `GET /api/tautan/{id}/` | Daftar/detail tautan terkait. |
| `GET /api/formulir/`, `GET /api/formulir/{id}/` | Daftar/detail formulir yang aktif saja. Endpoint tambahan di luar daftar model minimum README proyek. |

Untuk list selain berita, DRF memakai `PageNumberPagination` global dengan
default 10 item per halaman. Berita memakai 6 item per halaman; parameter
`page_size` dapat meminta hingga 12. Respons list berbentuk
`count`, `next`, `previous`, dan `results`. Endpoint detail merespons satu
objek.

### Endpoint autentikasi dan pengelolaan staf

Endpoint berikut memerlukan JWT dengan pengguna `is_staff=True`, kecuali login,
refresh, dan verifikasi token.

| Method dan URL | Fungsi |
|---|---|
| `POST /api/auth/token/` | Login memakai `username` dan `password`; menghasilkan access dan refresh token. Dibatasi 5 percobaan per menit per IP. |
| `POST /api/auth/token/refresh/` | Memvalidasi refresh token dan mengeluarkan access token baru. |
| `POST /api/auth/token/verify/` | Memverifikasi token. |
| `GET /api/kelola/profil/` | Membaca profil tunggal. |
| `PUT`, `PATCH /api/kelola/profil/` | Mengganti/memperbarui profil yang sudah ada; profil yang belum ada menghasilkan `404`. Pembuatan awal dilakukan melalui Django Admin. |
| `GET`, `POST /api/kelola/{pengurus,layanan,berita,agenda,tautan,formulir}/` | Melihat daftar atau membuat konten. |
| `GET /api/kelola/{resource}/{id}/` | Membaca satu konten. Untuk layanan dan berita, detail kelola menggunakan primary key, bukan slug. |
| `PUT`, `PATCH`, `DELETE /api/kelola/{resource}/{id}/` | Memperbarui atau menghapus konten untuk enam resource di atas. |
| `GET /api/kelola/pesan/`, `GET /api/kelola/pesan/{id}/` | Membaca pesan masuk; daftar terbaru di atas. |
| `PATCH /api/kelola/pesan/{id}/tandai_dibaca/` | Menandai pesan telah dibaca. Endpoint pesan tidak mendukung pembuatan, perubahan isi, atau penghapusan. |

`{resource}` pada tabel adalah salah satu dari `pengurus`, `layanan`, `berita`,
`agenda`, `tautan`, atau `formulir`.

### Dokumentasi API dan endpoint admin

- `GET /api/schema/`: skema OpenAPI.
- `GET /api/docs/`: Swagger UI; keduanya dapat diakses tanpa login.
- `/admin/`: Django Admin untuk pengelolaan konten.

### Format request, response, dan error

Contoh body pesan kontak:

```json
{
  "nama": "Nama pengirim",
  "email": "pengirim@example.org",
  "subjek": "Subjek pesan",
  "pesan": "Isi pesan dengan minimal dua puluh karakter."
}
```

Contoh body login dan bentuk respons token:

```json
{
  "username": "<username-staf>",
  "password": "<password>"
}
```

```json
{
  "refresh": "<refresh-token>",
  "access": "<access-token>"
}
```

Refresh menerima `{"refresh": "<refresh-token>"}` dan mengembalikan access
token. Daftar berpaginasikan memakai bentuk umum:

```json
{
  "count": 0,
  "next": null,
  "previous": null,
  "results": []
}
```

Error validasi DRF dikembalikan sebagai object dengan nama field dan daftar
pesan, misalnya `{"pesan": ["..."]}`. Endpoint terproteksi mengembalikan
`401` untuk permintaan tanpa autentikasi dan `403` bagi pengguna terautentikasi
yang bukan staf; resource yang tidak ada mengembalikan `404`; throttling
mengembalikan `429`.

Upload berita menggunakan `multipart/form-data` ke
`POST /api/kelola/berita/`. Field lain dikirim sebagai field form; file gambar
menggunakan nama `gambar_sampul`. Serializer berita juga menerima field model
lain seperti `judul`, `ringkasan`, `isi`, `tanggal_terbit`, dan `status`.

## 8. Serializers dan validasi

Resource menggunakan `ModelSerializer`. Validasi khusus pesan menolak isi yang
setelah spasi dihapus memiliki kurang dari 20 karakter. Model juga memvalidasi
email, URL, pilihan status/jenis, unique constraint, dan gambar.

`ImageField` memvalidasi konten gambar dan validator model membatasi ukuran
berkas hingga 4 MiB pada API maupun Django Admin. URL gambar dalam response
serializer dibangun absolut menggunakan request saat tersedia.

Format error mengikuti Django REST Framework; tidak ada format error envelope
khusus/global.

## 9. Autentikasi dan matriks hak akses

Autentikasi API memakai `JWTAuthentication`; kirim token melalui header:

```text
Authorization: Bearer <access-token>
```

Login menerima JSON username/password di `/api/auth/token/`. Masa berlaku
access/refresh memakai default Simple JWT saat ini karena tidak dioverride
secara lokal (default paket: 5 menit dan 1 hari). Rotasi refresh token dan
blacklist tidak diaktifkan. **Endpoint logout/revokasi token tidak tersedia**;
klien perlu membuang token lokal, sedangkan refresh token tetap valid sampai
kedaluwarsa.

| Resource | Anonim | Pengguna login non-staf | Staf |
|---|---|---|---|
| Profil, pengurus, layanan, berita, agenda, tautan, formulir publik | GET | GET | GET |
| `POST /api/pesan/` | POST sesuai validasi/throttle | POST sesuai validasi/throttle | POST sesuai validasi/throttle |
| `/api/kelola/profil/` | Ditolak | Ditolak | GET, PUT, PATCH |
| `/api/kelola/{pengurus,layanan,berita,agenda,tautan,formulir}/` | Ditolak | Ditolak | CRUD |
| `/api/kelola/pesan/` | Ditolak | Ditolak | GET; PATCH aksi tandai dibaca |
| Token obtain/refresh/verify | Diizinkan | Diizinkan | Diizinkan |
| `/api/schema/`, `/api/docs/` | GET | GET | GET |

Permission kustom `IsStaffOrReadOnly` membatasi metode tulis pada resource yang
menggunakannya; endpoint pengelolaan memakai `IsAdminUser`.

## 10. Fitur backend

- Profil tunggal, pengurus, layanan/program, berita, agenda, tautan terkait, dan
  formulir dikelola melalui Django Admin dan endpoint kelola yang tersedia.
- Berita publik mengecualikan draf dan tanggal terbit yang masih di masa depan.
- Agenda mendukung filter waktu dan pengurutan sesuai status pelaksanaan.
- Pesan kontak divalidasi, dibatasi dengan throttling, disimpan di database, dan
  dapat ditandai dibaca oleh staf. Pesan tidak dikirim lewat email.
- Formulir publik hanya menampilkan data berstatus aktif.
- Django Admin membuat pesan masuk baca-saja; profil tidak dapat dihapus dan
  hanya dapat ditambah jika belum ada; berita/layanan memiliki slug terisi
  otomatis dan berita memakai hierarki tanggal.

Tidak ada operasi database langsung dari frontend.

## 11. Upload dan penyimpanan file

Gambar profil, pengurus, layanan, dan berita disimpan menggunakan Django
`FileSystemStorage` di `MEDIA_ROOT` (`backend/media/`) dengan subfolder
berdasarkan resource. Field gambar memvalidasi file sebagai gambar dan batas
maksimum 4 MiB. Upload API dikirim sebagai `multipart/form-data`; image URL
dalam response berupa URL absolut.

Saat gambar diganti atau record terkait dihapus, signal menjadwalkan
penghapusan file lama setelah transaksi database berhasil. Sebelum menghapus,
backend memeriksa apakah image path yang sama masih direferensikan model gambar
lain. Kegagalan penghapusan filesystem dicatat ke log.

Penyimpanan object/cloud belum diaktifkan. Walaupun `django-storages` ada di
dependensi, tidak ada backend S3, bucket, kredensial, atau storage production
yang dikonfigurasi. Saat `DEBUG=False`, Django tidak menyajikan media melalui
static helper; produksi memerlukan object storage atau web server media yang
terkonfigurasi.

## 12. Keamanan dan konfigurasi

- `DEBUG` default `False`. Tanpa `SECRET_KEY` aman, startup gagal ketika
  `DEBUG=False`; secret berkunci awalan `django-insecure-` juga ditolak.
- Kunci pengembangan bawaan hanya digunakan ketika `DEBUG=True`; jangan
  digunakan di produksi.
- `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, dan `CSRF_TRUSTED_ORIGINS` dibaca dari
  environment. CORS tidak mengizinkan semua origin.
- API memakai JWT Bearer, tidak menggunakan cookie untuk autentikasi API.
  Django Admin tetap memakai middleware session dan CSRF Django.
- Login dibatasi 5 percobaan/menit per IP; pesan kontak 5 request/jam per IP.
  Cache belum dikonfigurasi untuk backend bersama, sehingga throttling bawaan
  lokal tidak cukup sebagai pembatas lintas worker produksi.
- Django password validators standar diaktifkan.
- Input email, URL, status dan gambar divalidasi. Jangan menyimpan data pribadi
  atau foto tanpa izin yang sesuai.
- Static files memakai WhiteNoise dengan compressed manifest storage.
- `EMAIL_BACKEND` beralih ke SMTP saat `DEBUG=False`, tetapi fitur pengiriman
  email belum digunakan dan konfigurasi SMTP produksi belum diverifikasi.

## 13. Pengujian

Jalankan perintah berikut dari direktori `backend`:

```powershell
uv run --env-file .env python manage.py test
uv run --env-file .env python manage.py check
uv run --env-file .env python manage.py makemigrations --check --dry-run
uv run --env-file .env python manage.py spectacular --validate
```

`check --deploy` dapat digunakan untuk pemeriksaan konfigurasi deployment:

```powershell
uv run --env-file .env python manage.py check --deploy
```

Pengujian yang berjalan pada audit ini: **29 tes lulus**. Cakupan mencakup
endpoint publik, profil tunggal, detail berbasis slug, berita draf/masa depan,
formulir aktif, validasi/throttling pesan, permission staf dan JWT, CRUD berita
terproteksi, penandaan pesan, proteksi terhadap seed data contoh, rate limit
login, batas ukuran gambar, dan pembersihan file gambar setelah replace/delete.
System check bersih, `makemigrations --check --dry-run` tidak menemukan
perubahan, dan OpenAPI lolos validasi. Uji skema juga memastikan profil berupa
objek publik serta `/api/schema/` dan `/api/docs/` merespons `200` tanpa login.

Tes menggunakan database test terisolasi; database lokal yang sudah ada tidak
di-reset atau dimodifikasi untuk audit ini. Endpoint token obtain dan permission
diuji; refresh/verify belum memiliki test khusus. PostgreSQL, SMTP, object
storage, dan deployment nyata belum diuji. Tidak semua kombinasi CRUD,
kegagalan filesystem, atau kondisi beban diuji.

### Hasil `check --deploy`

Dengan konfigurasi `DEBUG=False` dan secret sementara khusus pemeriksaan,
Django mengeluarkan empat warning yang masih perlu ditangani sebelum produksi:

- `SECURE_HSTS_SECONDS` belum ditetapkan;
- `SECURE_SSL_REDIRECT` belum aktif/dikonfigurasi untuk proxy;
- `SESSION_COOKIE_SECURE` belum aktif;
- `CSRF_COOKIE_SECURE` belum aktif.

Nilai tersebut bergantung pada domain, terminasi TLS, dan reverse proxy yang
akan dipakai; jangan mengaktifkan HSTS tanpa memastikan seluruh domain selalu
menggunakan HTTPS.

## 14. Kesiapan deployment dan keterbatasan

**Belum siap dinyatakan siap produksi.** Django dapat memakai PostgreSQL melalui
`DATABASE_URL`, WhiteNoise tersedia untuk static files, dan Gunicorn tersedia,
tetapi belum ada uji koneksi PostgreSQL/deployment. Sebelum rilis:

1. set secret kuat dan `DEBUG=False`; batasi host, CORS, serta CSRF ke domain
   sebenarnya;
2. konfigurasikan HTTPS di load balancer/reverse proxy, secure cookies, dan
   HSTS setelah kebijakan domain dipastikan;
3. gunakan cache bersama atau pembatasan request pada proxy untuk throttling
   lintas worker;
4. pilih serta uji PostgreSQL dan strategi backup;
5. atur penyajian media/object storage dan kredensialnya dengan aman;
6. isi data organisasi yang terverifikasi dan izin/kredit media;
7. konfigurasi SMTP hanya jika notifikasi email memang akan dikembangkan.

Belum diimplementasikan atau belum tersedia: dataset/seed data riil yang
sudah diverifikasi beserta bukti izin, object storage, pengiriman email pesan
kontak, endpoint logout/revokasi JWT, deployment, domain HTTPS, dan uji
PostgreSQL/production. `seed_data` saat ini hanya menyediakan data demo untuk
pengujian dan tidak boleh dianggap sebagai data organisasi resmi.

## 15. Riwayat audit dan perbaikan

Audit memeriksa settings, routing, model, migrasi, serializer, permission,
endpoint publik/kelola, Django Admin, seed command, dependensi, tes, dan
konfigurasi environment tanpa membuka `.env` atau file rahasia.

Perbaikan audit:

- `DEBUG` kini default `False`, sehingga konfigurasi produksi yang tidak lengkap
  tidak diam-diam menyalakan debug; local `.env.example` tetap menentukan
  `DEBUG=True`.
- Endpoint login dibatasi 5 percobaan per menit per IP.
- Semua field gambar memiliki validasi maksimal 4 MiB; file lama dibersihkan
  setelah gambar diganti atau record dihapus.
- Endpoint profil admin mengembalikan `404` bila profil belum tersedia.
- Endpoint profil publik memakai response object tunggal yang benar dan schema
  OpenAPI tidak menandainya sebagai endpoint terautentikasi.
- Default email backend menjadi console untuk pengembangan dan SMTP untuk
  konfigurasi non-debug; belum ada fitur kirim email.
- README root diperbarui agar perintah lokal memakai `uv --env-file`.

Migration `0003` hanya merekam validator gambar pada state model; tidak
menghapus atau mengubah isi data. Tidak ada perubahan pada frontend.

## 16. Ringkasan status audit

| Aspek | Status | Keterangan |
|---|---|---|
| Struktur backend | Berhasil | Pemisahan config, model, serializer, endpoint publik/kelola, permission, admin, dan migrasi berjalan; 29 tes lulus. |
| Database | Perlu Perbaikan | SQLite dan konsistensi migrasi teruji; konfigurasi URL PostgreSQL tersedia tetapi koneksi/migrasi di PostgreSQL belum diuji. Model tidak memiliki relasi foreign key. |
| API | Berhasil | Endpoint terdaftar, kontrak profil objek tunggal dan dokumentasi OpenAPI divalidasi; tes publik, validasi, error, dan akses kelola lulus. |
| Autentikasi | Berhasil | JWT obtain dan permission staf/non-staf diuji; refresh/verify tersedia tetapi belum memiliki test khusus. Login dibatasi; logout/revokasi token belum tersedia. |
| Keamanan | Perlu Perbaikan | `DEBUG` fail-closed, CORS/CSRF dibatasi, dan secret produksi diwajibkan. `check --deploy` masih melaporkan empat warning HTTPS/HSTS/cookie. |
| Upload file | Berhasil | Validasi gambar dan batas 4 MiB berlaku; lifecycle replace/delete diuji. Penyimpanan masih lokal, object storage belum dikonfigurasi. |
| Pengujian | Berhasil | 29 tes lulus; Django check dan pemeriksaan migrasi bersih; OpenAPI lolos validasi. PostgreSQL, SMTP, object storage, dan deployment belum diuji. |
| Kesiapan produksi | Perlu Perbaikan | Belum ada data seed riil, HTTPS/domain, object storage, cache bersama, PostgreSQL teruji, atau deployment produksi. |