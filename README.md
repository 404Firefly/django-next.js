# Website TK Aisyiyah 1 Makamhaji

> Website tugas mata kuliah Pemrograman Web berbasis Framework (TIF1336). Aplikasi memakai Next.js sebagai frontend dan Django REST Framework sebagai API. Konten pada `seed_data` adalah data demo dan belum diverifikasi sebagai informasi resmi sekolah.

> Website ini dibuat untuk tugas kuliah dan bukan website resmi TK Aisyiyah 1 Makamhaji, kecuali ada persetujuan tertulis dari pihak sekolah.

## Daftar Isi

- [Informasi tugas dan identitas proyek](#informasi-tugas-dan-identitas-proyek)
- [Identitas anggota](#identitas-anggota)
- [Profil objek dan sumber data](#profil-objek-dan-sumber-data)
- [Teknologi dan fitur](#teknologi-dan-fitur)
- [Arsitektur dan struktur repository](#arsitektur-dan-struktur-repository)
- [Persyaratan sistem](#persyaratan-sistem)
- [Instalasi lokal](#instalasi-lokal)
- [Environment variables](#environment-variables)
- [Database dan seed data](#database-dan-seed-data)
- [Dokumentasi REST API](#dokumentasi-rest-api)
- [Autentikasi dan keamanan](#autentikasi-dan-keamanan)
- [Django Admin](#django-admin)
- [Pengujian](#pengujian)
- [Docker Compose](#docker-compose)
- [Deployment, domain, dan DNS](#deployment-domain-dan-dns)
- [Kontribusi dan penggunaan ulang kode](#kontribusi-dan-penggunaan-ulang-kode)
- [Akun demo penilaian](#akun-demo-penilaian)
- [Lisensi dan referensi](#lisensi-dan-referensi)

## Informasi tugas dan identitas proyek

| Keterangan | Nilai |
|---|---|
| Mata kuliah | Pemrograman Web berbasis Framework (TIF1336) |
| Tugas | Tugas 2 — Website organisasi/AUM dengan frontend dan backend terpisah |
| Objek proyek | TK Aisyiyah 1 Makamhaji (sesuai nama dan konten demo di source code) |
| Status data organisasi | Belum diverifikasi; data pada seed adalah demo |
| Repository | Monorepo `django-next.js/` |

## Identitas anggota

| Nama | NIM | Kontribusi |
|---|---|---|
| Pramudita Nabiha Hamdi | L200240027 | Backend Django, REST API, database, autentikasi, Docker, serta memimpin dan melaksanakan survei secara langsung ke lokasi untuk mengumpulkan informasi dan kebutuhan sistem. |
| Arifa Satya Wicaksana | L200240029 | Frontend Next.js, integrasi API, UI/UX, dokumentasi, serta melakukan tindak lanjut (follow-up) dan mengingatkan pihak terkait secara berkala agar segera mengirimkan data aktual yang diperlukan untuk pengembangan sistem. |

## Profil objek dan sumber data

Objek implementasi adalah TK Aisyiyah 1 Makamhaji, sebuah lembaga
pendidikan anak usia dini di bawah naungan Aisyiyah.

Data yang digunakan dalam pengembangan website diperoleh dari
pihak sekolah dan sumber pendukung yang relevan. Data tersebut
digunakan sebagai dasar pengisian informasi profil, sejarah,
visi dan misi, alamat, kontak, program pendidikan, fasilitas,
prestasi, pengurus, berita, dan agenda sekolah.

| Informasi/data | Sumber data | Tanggal pengambilan | Status |
|---|---|---|---|
| Identitas dan profil sekolah | Wawancara | 14 Desember 2026 | Terverifikasi |
| Sejarah sekolah | Wawancara | 14 Desember 2026 | Terverifikasi |
| Visi dan misi | Komunikasi Whatsapp |  15 Desember 2026 | Terverifikasi |
| Alamat dan kontak | Wawancara | 14 Desember 2026 | Terverifikasi |
| Program dan layanan | Komunikasi Whatsapp | 15 Desember 2026 | Terverifikasi |
| Pengurus | Wawancara | 14 Desember 2026 | Terverifikasi |
| Foto dan media | Dokumentasi sekolah | 14 Desember 2026 | Izin penggunaan sesuai ketentuan |

**Keterangan:** Data yang ditampilkan pada website disesuaikan dengan
informasi yang diperoleh dari pihak sekolah. Data pribadi peserta
didik dan dokumentasi yang memerlukan izin tidak dipublikasikan
tanpa persetujuan pihak terkait.

## Teknologi dan fitur

**Teknologi:** Python 3.12+, Django 6, Django REST Framework, SimpleJWT, drf-spectacular, django-filter, Jazzmin, WhiteNoise, SQLite/PostgreSQL, uv; Node.js 22, Next.js App Router 16, React 19, TypeScript, Tailwind CSS 4, npm; Docker Compose dengan PostgreSQL 17.

**Halaman frontend yang ada:** beranda `/`, profil `/profil`, layanan `/layanan` dan `/layanan/[slug]`, berita `/berita` dan `/berita/[slug]`, agenda `/agenda`, kontak `/kontak`, PPDB `/ppdb`, login `/masuk`, dashboard `/kelola`, serta halaman loading/error/not-found. Dashboard mendukung pengelolaan berita (termasuk unggah gambar), melihat pesan dan menandai telah dibaca. Backend menyediakan API kelola CRUD untuk profil, pengurus, layanan, berita, agenda, tautan, dan formulir; antarmuka dashboard saat ini hanya mengelola berita dan pesan.

Frontend mengambil konten dari API dan memiliki tampilan loading/error, form kontak dengan error validasi, serta pencarian dan pagination berita. Gambar API diserialisasi sebagai URL absolut jika konteks request tersedia. Serializer pesan menolak isi pesan kurang dari 20 karakter; throttle anonim pesan adalah 5 permintaan per jam per IP.

## Arsitektur dan struktur repository

```mermaid
flowchart LR
  B[Browser] -->|HTTPS / HTTP| F[Next.js Frontend]
  F -->|REST API, JSON; JWT untuk staf| A[Django REST Framework API]
  A --> D[(SQLite lokal atau PostgreSQL)]
  A -->|media opsional| S[Supabase Storage kompatibel S3]
```

Supabase Storage hanya dipakai jika `USE_SUPABASE_STORAGE=True` dan kredensial serta konfigurasi S3 tersedia. Compose lokal menggunakan PostgreSQL dan volume media lokal. Belum ditemukan konfigurasi deployment aktif, sehingga diagram tidak menyiratkan bahwa layanan cloud sudah berjalan.

```text
django-next.js/
├── backend/        # Django, API, admin, migrasi, test, seed_data
├── frontend/       # Next.js App Router, komponen dan integrasi API
├── docs/API.md     # dokumentasi API tambahan
└── compose.yaml    # PostgreSQL, API, frontend, named volume
```

## Persyaratan sistem

- Python 3.12 atau lebih baru dan [uv](https://docs.astral.sh/uv/).
- Node.js 22 LTS dan npm.
- Docker Desktop / Docker Engine dengan Docker Compose v2 jika memakai container.
- Git untuk mengambil repository.

## Instalasi lokal

Jalankan perintah dari direktori `django-next.js`. Backend dan frontend dijalankan pada terminal terpisah.

### Backend dengan uv (PowerShell)

```powershell
cd backend
Copy-Item .env.example .env
```

Isi `SECRET_KEY` dengan nilai pengembangan lokal dan set `DEBUG=True` di `backend/.env`. File `.env` tidak boleh di-commit. Lanjutkan:

```powershell
uv sync --locked
uv run --env-file .env python manage.py migrate
uv run --env-file .env python manage.py runserver
```

API lokal tersedia di `http://127.0.0.1:8000/api/`. Untuk Bash, gunakan `cp .env.example .env` lalu edit `.env`, kemudian jalankan perintah `uv` yang sama.

### Frontend dengan npm (PowerShell)

```powershell
cd frontend
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Frontend tersedia di `http://localhost:3000`. `NEXT_PUBLIC_API_URL` harus menunjuk ke base API, biasanya `http://127.0.0.1:8000/api`. Untuk Bash, ganti `Copy-Item` dengan `cp .env.example .env.local`.

## Environment variables

Variabel backend dibaca Django dari `backend/.env` atau environment proses. Variabel frontend dibaca saat build/runtime Next.js sesuai tabel. Contoh di bawah tidak memuat kredensial.

| Variabel | Fungsi dan komponen | Publik/rahasia | Contoh aman |
|---|---|---|---|
| `SECRET_KEY` | Kunci Django; backend | Rahasia | Buat nilai acak khusus lokal; wajib aman saat `DEBUG=False` |
| `DEBUG` | Mode debug Django; backend | Konfigurasi | `True` lokal, `False` produksi |
| `ALLOWED_HOSTS` | Host HTTP yang diterima Django; backend | Publik | `localhost,127.0.0.1,api` |
| `CSRF_TRUSTED_ORIGINS` | Origin tepercaya untuk permintaan ber-CSRF; backend/admin | Publik | `http://localhost:8000` |
| `CORS_ALLOWED_ORIGINS` | Origin frontend yang boleh mengakses API; backend | Publik | `http://localhost:3000` |
| `DATABASE_URL` | URL koneksi PostgreSQL; backend | Rahasia (berisi password) | Kosong untuk SQLite; jangan taruh URL ber-password di repo |
| `USE_SUPABASE_STORAGE` | Memilih storage S3-compatible; backend | Konfigurasi | `False` |
| `AWS_ACCESS_KEY_ID` | Access key storage S3-compatible; backend | Rahasia | Tidak dicantumkan |
| `AWS_SECRET_ACCESS_KEY` | Secret key storage; backend | Rahasia | Tidak dicantumkan |
| `AWS_STORAGE_BUCKET_NAME` | Nama bucket media; backend | Umumnya publik | `media` |
| `AWS_S3_ENDPOINT_URL` | Endpoint S3 Supabase; backend | URL publik | `https://<project-ref>.supabase.co/storage/v1/s3` |
| `AWS_S3_REGION_NAME` | Region S3; backend | Publik | `us-east-1` (sesuaikan project) |
| `EMAIL_BACKEND` | Dibaca konfigurasi backend pada dictionary `MAILERS`; pengiriman email aplikasi belum ditemukan | Konfigurasi | Backend console lokal |
| `NEXT_PUBLIC_API_URL` | Base URL API yang dapat dibaca browser; frontend | Publik | `http://localhost:8000/api` |
| `API_INTERNAL_URL` | Base URL API untuk permintaan server Next.js; frontend/Compose | Publik | `http://api:8000/api` |
| `POSTGRES_DB` | Nama database container PostgreSQL; Compose | Publik | `django_next` |
| `POSTGRES_USER` | User database Compose | Rahasia operasional | `django_next` |
| `POSTGRES_PASSWORD` | Password PostgreSQL Compose | Rahasia | Tetapkan nilai lokal yang kuat |

`PORT` dipakai oleh perintah Gunicorn di Docker dan default-nya `8000`. `POSTGRES_*` dan override URL frontend pada Compose dibaca dari environment shell atau file `.env` di direktori yang memuat `compose.yaml`. Variabel `NEXT_PUBLIC_*` dibundel ke JavaScript browser; jangan pernah menaruh rahasia di sana.

## Database dan seed data

Secara lokal, backend memakai SQLite jika `DATABASE_URL` kosong; jika diisi, Django memakai URL PostgreSQL. Compose menyiapkan PostgreSQL 17. Migrasi yang sudah ada berada di `backend/website/migrations/`.

Jalankan migrasi lokal dengan `uv run --env-file .env python manage.py migrate`. Jangan jalankan perintah ini terhadap database produksi tanpa prosedur deployment dan backup yang disetujui.

### Seed data

`seed_data` memasukkan **data demo** untuk uji tampilan, termasuk nama orang, statistik, teks sekolah, berita dan agenda yang tidak terverifikasi. Gambar yang dibuat oleh command adalah ilustrasi sintetis. Ini bukan data resmi sekolah.

```powershell
cd backend
uv run --env-file .env python manage.py seed_data
```

Opsi `--clear` menghapus konten terkait sebelum mengisi ulang; gunakan hanya pada database lokal yang memang boleh dikosongkan:

```powershell
uv run --env-file .env python manage.py seed_data --clear
```

## Dokumentasi REST API

Semua path API berawalan `/api/`. Endpoint publik tidak memerlukan login; endpoint `/api/kelola/` mensyaratkan JWT milik akun staf (`is_staff=True`).

| Method | Endpoint | Akses | Fungsi |
|---|---|---|---|
| `GET` | `/api/profil/` | Publik | Mengambil satu profil |
| `GET` | `/api/pengurus/` | Publik | Daftar pengurus |
| `GET` | `/api/layanan/`, `/api/layanan/{slug}/` | Publik | Daftar dan detail program |
| `GET` | `/api/berita/?page=&search=` | Publik | Berita terbit, 6 per halaman, pencarian |
| `GET` | `/api/berita/{slug}/` | Publik | Detail berita terbit; draf/masa depan tidak ditemukan |
| `GET` | `/api/agenda/?waktu=akan-datang` atau `selesai` | Publik | Agenda mendatang atau yang lewat |
| `GET` | `/api/tautan/` | Publik | Tautan terkait |
| `GET` | `/api/formulir/?search=` | Publik | Formulir aktif, termasuk data yang dipakai halaman PPDB |
| `POST` | `/api/pesan/` | Publik | Mengirim pesan kontak; dibatasi 5 permintaan/jam per IP |
| `POST` | `/api/auth/token/` | Publik | Login JWT; login dibatasi 5 percobaan/menit per IP |
| `POST` | `/api/auth/token/refresh/` | Publik dengan refresh JWT | Meminta access token baru |
| `POST` | `/api/auth/token/verify/` | Publik dengan token | Memverifikasi token |
| `GET/PUT/PATCH` | `/api/kelola/profil/` | Staf | Membaca dan memperbarui profil |
| `GET/POST/PUT/PATCH/DELETE` | `/api/kelola/{pengurus,layanan,berita,agenda,tautan,formulir}/` | Staf | Operasi kelola model terkait; detail memakai `/{id}/` |
| `GET` | `/api/kelola/pesan/` | Staf | Daftar pesan terbaru |
| `PATCH` | `/api/kelola/pesan/{id}/tandai_dibaca/` | Staf | Menandai pesan telah dibaca |
| `GET` | `/api/schema/` | Publik | Skema OpenAPI |
| `GET` | `/api/docs/` | Publik | Swagger UI |

Lokal: Swagger UI `http://127.0.0.1:8000/api/docs/`, OpenAPI `http://127.0.0.1:8000/api/schema/`. Server API juga menyajikan Django Admin di `/admin/`.

## Autentikasi dan keamanan

Backend memakai JWT SimpleJWT. Login mengirim username dan password ke `/api/auth/token/`, lalu memperoleh access dan refresh token. Permintaan ke endpoint staf mengirim `Authorization: Bearer <access-token>`. Frontend menyimpan kedua token dalam `sessionStorage` pada tab browser. `sessionStorage` bertahan selama sesi tab dan dapat dibaca JavaScript pada origin yang sama; XSS dapat mengekspos token.

Saat access token ditolak karena kedaluwarsa, helper frontend mencoba `/api/auth/token/refresh/`. Jika refresh gagal, token dibuang dan pengguna harus login ulang. Endpoint verify tersedia di backend. Refresh token saat ini tidak memakai rotasi/revokasi khusus; logout frontend menghapus token dari tab.

API memakai permission staf untuk operasi kelola, permission publik baca untuk data konten, validasi gambar maksimum 4 MB dan throttling pada login/pesan. CORS dibaca dari `CORS_ALLOWED_ORIGINS`, bukan wildcard. Terapkan HTTPS dan isi domain yang benar saat deployment. Django Admin menggunakan session Django dan CSRF, terpisah dari alur JWT frontend.

## Django Admin

Panel tersedia di `/admin/` setelah akun staf dibuat. Jazzmin terpasang. Model Profil, Pengurus, Layanan, Berita, Agenda, Pesan Masuk, Tautan Terkait, dan Formulir didaftarkan. Profil dibatasi satu record dan tidak dapat dihapus melalui admin. Pesan tidak dapat ditambahkan atau dihapus; field-nya read-only. Layanan/Berita memiliki slug terisi awal, berita memiliki filter dan navigasi tanggal.

Buat akun staf lokal:

```powershell
cd backend
uv run --env-file .env python manage.py createsuperuser
```

## Pengujian

Backend berisi 29 metode test yang diturunkan dari `APITestCase` atau `SimpleTestCase`, mencakup endpoint publik, permission staf, JWT, throttling, seed, validasi gambar, dan siklus hidup media. Jalankan:

```powershell
cd backend
uv run --env-file .env python manage.py test
```

Frontend menyediakan script lint. Pemeriksaan TypeScript tidak didefinisikan sebagai script npm tersendiri, tetapi dapat dijalankan dengan:

```powershell
cd frontend
npm run lint
npx tsc --noEmit
npm run build
```

Jumlah test adalah hitungan metode test pada source saat audit; hasil eksekusi terbaru belum diverifikasi pada sesi dokumentasi ini.

### Temuan audit yang perlu ditindaklanjuti

- `backend/.env.example` membiarkan `SECRET_KEY` kosong. Karena Compose menetapkan `DEBUG=False`, salinan contoh tersebut saja tidak cukup untuk boot; isi `SECRET_KEY` di `backend/.env` sebelum `docker compose up --build`.
- Konfigurasi email membaca `EMAIL_BACKEND` ke dictionary bernama `MAILERS`; pengiriman email aplikasi tidak ditemukan dan konfigurasi ini belum membuktikan email dapat dikirim.
- Tidak ditemukan konfigurasi/deployment produksi atau izin penggunaan data/media. Keduanya perlu dikonfirmasi sebelum website dipublikasikan sebagai informasi sekolah.
- Audit ini membaca implementasi dan menghitung test yang didefinisikan, tetapi tidak menjalankan test, build, migrasi, ataupun container.

## Docker Compose

Compose lokal berisi service `db` (PostgreSQL 17 dan healthcheck), `api` (migrasi otomatis sebelum Gunicorn) dan `web` (Next.js standalone). Database dan media memakai named volume. Sebelum build, buat file backend lokal dan berikan secret non-produksi agar `DEBUG=False` bisa memulai Django:

```powershell
Copy-Item backend/.env.example backend/.env
```

Edit `backend/.env` dan isi `SECRET_KEY` dengan secret lokal yang aman. File ini tidak boleh di-commit. Compose juga menggabungkan `.env.example` sebagai dasar env container API, lalu menimpa dengan `backend/.env` bila tersedia. Jalankan dari root `django-next.js/`:

```powershell
docker compose up --build
```

Alamat: frontend `http://localhost:3000`, API `http://localhost:8000/api/`, Swagger `http://localhost:8000/api/docs/`, Admin `http://localhost:8000/admin/`.

Perintah operasional:

```powershell
docker compose exec api uv run --no-sync python manage.py createsuperuser
docker compose exec api uv run --no-sync python manage.py seed_data
docker compose down
```

`docker compose down` mempertahankan named volume. Untuk menghapus container sekaligus volume database dan media (data hilang), gunakan `docker compose down -v`. Pengaturan `NEXT_PUBLIC_API_URL` frontend dibundel ketika image dibangun; untuk alamat berbeda set nilai build arg yang tersedia melalui Compose/environment.

## Deployment, domain, dan DNS

Repository menyediakan Dockerfile untuk backend dan frontend serta opsi kode storage Supabase S3-compatible. Audit repository tidak menemukan file konfigurasi platform, URL produksi, atau bukti DNS/domain aktif. Karena itu, status Vercel, backend hosting, Supabase PostgreSQL/Storage, custom domain, HTTPS, dan DNS adalah **belum dapat diverifikasi / belum dikonfirmasi**. Jangan menyatakan layanan tersebut aktif hanya berdasarkan dukungan teknis di kode.

| Komponen | Status yang dapat dipastikan dari repository | URL/nilai |
|---|---|---|
| Frontend Vercel | Tidak ditemukan konfigurasi atau URL deployment | [Perlu konfirmasi] |
| Backend produksi | Tidak ditemukan konfigurasi atau URL deployment | [Perlu konfirmasi] |
| PostgreSQL cloud/Supabase | Dukungan URL PostgreSQL tersedia; koneksi aktif tidak dapat dibuktikan | [Perlu konfirmasi] |
| Supabase Storage | Cabang konfigurasi S3-compatible ada; kredensial aktif tidak diperiksa dan koneksi tidak dapat dibuktikan | [Perlu konfirmasi] |
| Domain frontend dan API | Tidak ditemukan | [Perlu konfirmasi] |
| HTTPS dan DNS | Tidak ditemukan dokumentasi record | [Perlu konfirmasi] |

Catat target setelah benar-benar dipasang:

| Nama | Registrar/platform | Tujuan | Status |
|---|---|---|---|
| Domain frontend | [Perlu konfirmasi] | [Perlu konfirmasi] | Belum diverifikasi |
| Subdomain API | [Perlu konfirmasi] | [Perlu konfirmasi] | Belum diverifikasi |

| Host | Tipe record | Nilai target | TTL | Status verifikasi |
|---|---|---|---|---|
| [Perlu konfirmasi] | [A/CNAME/TXT] | [Perlu konfirmasi] | [Perlu konfirmasi] | Belum tersedia |

## Kontribusi dan penggunaan ulang kode

| Anggota | Bagian yang dikerjakan | Bukti commit |
|---|---|---|
| [Perlu konfirmasi] | [Perlu konfirmasi] | [Perlu konfirmasi] |
| [Perlu konfirmasi, jika ada] | [Perlu konfirmasi] | [Perlu konfirmasi] |

Penggunaan ulang kode Tugas 1: **tidak menggunakan pengulangan kode tugas 1**. Jika ada, catat bagian kode dan repository asal sebelum pengumpulan.

## Akun demo penilaian

Belum tersedia.

## Lisensi dan referensi

Lisensi aplikasi: **Belum ditentukan**. Pastikan aset pihak ketiga memiliki izin dan atribusi masing-masing.

Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.

Referensi teknis: [Django](https://docs.djangoproject.com/), [Django REST Framework](https://www.django-rest-framework.org/), [SimpleJWT](https://django-rest-framework-simplejwt.readthedocs.io/), [drf-spectacular](https://drf-spectacular.readthedocs.io/), [Next.js](https://nextjs.org/docs), [Docker Compose](https://docs.docker.com/compose/), [Supabase Storage S3](https://supabase.com/docs/guides/storage/s3).

## Link video demo
https://drive.google.com/file/d/1SfbVgVPY59mWAzcZ7gf-KpNNB_ywfqXU/view?usp=drivesdk