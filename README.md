# Tugas 2 — Website TK Aisyiyah dengan Django REST Framework dan Next.js/Vite

**Mata kuliah:** Pemrograman Web berbasis Framework (TIF1336)
**Jenis:** kelompok baru, **1–2 mahasiswa** · **Tenggat:** pekan ke-14, **29 Desember 2026** · **Presentasi:** di kelas, pekan ke-14 · **Pengumpulan:** Google Classroom

## Gambaran tugas

Setiap kelompok memilih satu **Pimpinan Ranting Muhammadiyah (PRM)** atau satu **Amal Usaha Muhammadiyah (AUM)** yang benar-benar ada, misalnya sekolah, klinik/rumah sakit, masjid, panti asuhan, atau BMT. Kelompok lalu membangun website untuk organisasi tersebut dengan **data riil**. Website ini harus bisa memperkenalkan organisasi, menampilkan layanan/program, membagikan berita dan agenda, serta menerima pesan dari masyarakat. Pengurus harus bisa mengelola isinya sendiri tanpa menyentuh kode.

Berbeda dengan Tugas 1, website kali ini dibangun dengan **arsitektur terpisah**:

- **Backend (BE):** Django + **Django REST Framework (DRF)**, yang menyediakan REST API dan panel admin;
- **Frontend (FE):** **Next.js** atau **Vite + React**, yang mengambil data dari API dan dipasang di **domain Anda sendiri**.

| Bagian | Isi | Bobot |
|---|---|---|
| [A](#bagian-a--backend-django--drf) | REST API dengan Django + DRF, panel admin, autentikasi, dan data riil PRM/AUM | 30 |
| [B](#bagian-b--frontend-nextjs-atau-vite--react) | Frontend Next.js atau Vite + React: halaman publik dan dashboard pengurus | 25 |
| [C](#bagian-c--docker) | Menjalankan database, API, dan frontend dengan Docker | 10 |
| [D](#bagian-d--deployment-dan-domain) | Deployment dan **domain wajib** untuk frontend | 20 |
| [E](#yang-dikumpulkan) | Dokumentasi, video demo, dan **presentasi di kelas** | 15 |

Kerjakan berurutan: A dulu sampai API berjalan di laptop, lalu B, lalu C dan D. **Daftarkan domain sejak pekan pertama**, karena verifikasi domain bisa memakan waktu beberapa hari. **Presentasi di kelas** meskipun bobotnya tidak besar, tetapi **menjadi syarat wajib** mendapatkan nilai keseluruhan.

## Teknologi wajib

**Backend**
- **Python 3.12 atau lebih baru**, **Django 6.x**, dan **Django REST Framework 3.17 atau lebih baru**
- **uv** untuk mengelola dependensi (`pyproject.toml` + `uv.lock` wajib di-commit)
- **django-cors-headers** untuk CORS dan **drf-spectacular** untuk dokumentasi API (OpenAPI/Swagger)
- Autentikasi berbasis token: **djangorestframework-simplejwt** (JWT) atau `TokenAuthentication` bawaan DRF. Token dikirim lewat header `Authorization`, **bukan** cookie, karena FE dan BE berada di domain yang berbeda.
- **SQLite** untuk pengembangan, **PostgreSQL** (Supabase atau Neon) untuk produksi

**Frontend**, pilih salah satu:
- **Next.js** (App Router), atau
- **Vite + React** dengan **React Router**

Ketentuan frontend: Node.js versi LTS, *lockfile* (`package-lock.json`/`pnpm-lock.yaml`) wajib di-commit. TypeScript dianjurkan tetapi tidak wajib. CSS bebas: Tailwind, Bootstrap, CSS Modules, atau buatan sendiri.

**Repo**
- **Satu repo GitHub** (monorepo) dengan struktur:
  ```
  backend/    # proyek Django + DRF
  frontend/   # proyek Next.js atau Vite
  compose.yaml
  README.md
  ```
- Jika berdua, setiap anggota melakukan commit dari akunnya sendiri, dan riwayat commit menunjukkan proses pengerjaan (bukan satu commit besar di akhir).

## Memilih PRM/AUM dan mengumpulkan data

1. **Pilih objek.** Pilih satu PRM atau AUM riil. Satu objek hanya untuk satu kelompok: daftarkan pilihan Anda ke dosen paling lambat **pekan ke-11, 8 Desember 2026**. Yang lebih dulu mendaftar yang dipakai.
2. **Kumpulkan data riil**, mis. dari website atau media sosial resmi, berita di Suara Muhammadiyah atau media lokal, atau langsung dari pengurus. Data yang dibutuhkan: profil, sejarah, visi dan misi, susunan pengurus/pimpinan, layanan atau program, angka-angka penting, serta berita dan agenda terbaru. Banyak PRM dan AUM hanya punya sedikit data di internet, jadi rencanakan **wawancara dengan pengurus** sejak awal.
3. **Catat sumber setiap data** di README repo Anda (tabel: data → sumber → tanggal diambil).
4. **Minta izin** kepada pengurus jika memakai foto atau data yang belum dipublikasikan, dan sebutkan nama pengurus yang memberi izin di README.
5. **Lindungi data pribadi.** Hanya tampilkan data yang memang sudah dipublikasikan atau yang diizinkan. **Jangan** menampilkan nomor HP pribadi, alamat rumah, NIK, atau data pribadi lain tanpa izin. Untuk kontak, pakai kontak resmi sekretariat/kantor. Untuk AUM ada aturan tambahan:
   - **tidak boleh** ada foto anak/siswa/santri yang wajahnya dapat dikenali **tanpa izin tertulis** dari pihak AUM;
   - **tidak boleh** ada data pasien, penerima manfaat, atau anak asuh (nama, foto, kondisi).
6. **Jika suatu data tidak bisa didapat**, kosongkan atau tulis "belum tersedia". **Jangan mengarang** data dan menyajikannya seolah-olah riil.
7. **Pasang keterangan di footer website**, mis. *"Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi PRM/AUM …"*. **Pengecualian:** jika pengurus menyetujui website dipakai (lihat [bonus](#rubrik-penilaian)) **secara tertulis**, keterangan ini boleh diganti menjadi *"Dikembangkan oleh mahasiswa … dalam tugas kuliah Pemrograman Web berbasis Framework"*.

**Logo:** pakai logo Muhammadiyah dari [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg) **tanpa diubah**, dengan atribusi di footer: *"Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0"*. Logo AUM sendiri (mis. logo sekolah) hanya boleh dipakai **dengan izin** pengurus. Foto dari sumber lain wajib diberi kredit.

**Memakai ulang kode Tugas 1.** Anda boleh memakai ulang kode Tugas 1 milik Anda sendiri atau milik kelompok lama Anda, misalnya model, admin, atau `seed`. Syaratnya: **cantumkan di README** bagian mana yang dipakai ulang dan dari repo mana. Kemiripan pada bagian yang dicantumkan tidak dihitung sebagai plagiarisme. Bagian yang tidak dicantumkan tetap dinilai biasa.

---

## Bagian A — Backend Django + DRF

### A1. Model data

| Model | Isi minimal |
|---|---|
| **Profil** | nama, nama singkat, **jenis** (*pilihan*: PRM, AUM pendidikan, AUM kesehatan, AUM sosial, AUM ekonomi, AUM lainnya), organisasi induk (mis. "PCM Kartasura"), tagline, tentang, sejarah, visi, misi (satu misi per baris), alamat, telepon, email, jam layanan (opsional), gambar utama (hero), dan **tiga angka penting** (label + nilai, mis. "Siswa aktif — 420" atau "Anggota ber-KTAM — 150"). Hanya boleh ada **satu** baris. |
| **Pengurus** | nama, jabatan, periode (mis. 2022–2027), foto, urutan tampil |
| **Layanan/Program** | nama, slug (unik, otomatis dari nama), ringkasan, deskripsi, gambar, urutan. Isinya bergantung pada objek: pengajian rutin dan program kerja (PRM), jenjang/ekstrakurikuler (sekolah), poli/layanan (klinik), dsb. |
| **Berita** | judul, slug (unik, otomatis dari judul), ringkasan, isi, gambar sampul, tanggal terbit, status terbit (draf/terbit) |
| **Agenda** | nama kegiatan, waktu mulai, tempat, keterangan |
| **Pesan masuk** | nama, email, subjek, pesan, waktu kirim, sudah dibaca |
| **Tautan terkait** | nama, URL, urutan. Isi dengan website resmi PCM/PDM induk dan [PP Muhammadiyah](https://muhammadiyah.or.id); pastikan setiap URL bisa dibuka. |

### A2. Endpoint API

Semua endpoint berada di bawah `/api/` dan mengembalikan JSON.

**Publik** (tanpa login, hanya baca kecuali kirim pesan):

| Method & URL | Isi |
|---|---|
| `GET /api/profil/` | Profil organisasi (satu objek, bukan list) |
| `GET /api/pengurus/` | Daftar pengurus, urut sesuai field urutan |
| `GET /api/layanan/`, `GET /api/layanan/<slug>/` | Daftar dan detail layanan/program |
| `GET /api/berita/` | Berita yang sudah terbit, **6 per halaman** (`?page=`), dengan pencarian `?search=` pada judul dan isi |
| `GET /api/berita/<slug>/` | Detail berita. Berita draf atau bertanggal di masa depan harus **404** |
| `GET /api/agenda/?waktu=akan-datang` / `?waktu=selesai` | Agenda mendatang (urut terdekat) atau yang sudah terlaksana (urut terbaru) |
| `GET /api/tautan/` | Tautan terkait |
| `POST /api/pesan/` | Mengirim pesan kontak. Respons **201** jika valid, **400** berisi error per field jika tidak valid. Dibatasi dengan *throttling*, mis. 5 pesan/jam per IP. |

**Autentikasi dan kelola** (khusus pengguna staf, `is_staff=True`):

| Method & URL | Isi |
|---|---|
| `POST /api/auth/token/` (+ `/api/auth/token/refresh/` jika memakai JWT) | Login, mengembalikan token |
| `/api/kelola/berita/` | CRUD lengkap berita, **termasuk draf**, dengan unggah gambar sampul (`multipart/form-data`) |
| `/api/kelola/pesan/` | Daftar pesan masuk (terbaru di atas) dan menandai pesan sudah dibaca. Pesan **tidak bisa** dibuat atau diubah isinya dari endpoint ini. |

**Dokumentasi:** `GET /api/schema/` (OpenAPI) dan `GET /api/docs/` (Swagger UI) dari drf-spectacular.

### A3. Panel admin

Django admin tetap dipakai untuk mengelola semua konten, dengan ketentuan yang sama seperti Tugas 1:

- semua model terdaftar dengan `list_display` yang informatif, plus `search_fields` dan/atau `list_filter` jika relevan;
- Profil tidak bisa ditambah jika sudah ada satu baris, dan tidak bisa dihapus;
- Berita dan Layanan memakai `prepopulated_fields` untuk slug, dan Berita memakai `date_hierarchy`;
- Pesan masuk bersifat **baca-saja**;
- judul admin diganti, mis. "Admin Website PRM …".

### A4. Konsep DRF yang harus terlihat di kode

- [ ] **ModelSerializer** untuk setiap resource, dengan minimal satu validasi `validate_<field>` atau `validate()` (mis. pesan minimal 20 karakter)
- [ ] URL gambar di respons API berupa **URL absolut** yang bisa langsung dipakai FE
- [ ] **ViewSet** + **Router** (`DefaultRouter`/`SimpleRouter`); endpoint publik memakai `ReadOnlyModelViewSet` atau sejenisnya
- [ ] **Pagination** (`PageNumberPagination`, 6 per halaman) pada berita
- [ ] **Pencarian/filter** (`SearchFilter` atau django-filter) pada berita, dan filter `waktu` pada agenda
- [ ] **Permission**: publik hanya baca, endpoint kelola khusus staf, ditambah **minimal satu custom permission class**
- [ ] **Throttling** pada `POST /api/pesan/`
- [ ] **CORS** hanya mengizinkan domain FE Anda, dibaca dari environment variable (**bukan** `CORS_ALLOW_ALL_ORIGINS=True`)
- [ ] **Custom manager** atau method QuerySet untuk berita yang sudah terbit, dipakai di endpoint publik
- [ ] Slug otomatis yang tetap unik jika ada judul yang sama
- [ ] **Management command** `seed_data` yang mengisi **data riil** objek Anda (beserta gambarnya) ke database kosong
- [ ] Minimal **6 test** dengan `APITestCase` (`manage.py test`), mis.:
  1. semua endpoint publik merespons 200;
  2. berita draf/masa depan tidak muncul di list dan detailnya 404;
  3. `POST /api/pesan/` yang valid → 201 dan tersimpan;
  4. `POST /api/pesan/` yang tidak valid → 400;
  5. `/api/kelola/berita/` tanpa token → 401;
  6. staf dengan token bisa membuat berita → 201 (dan non-staf → 403).

### A5. Konfigurasi lewat environment variable

| Variabel | Keterangan |
|---|---|
| `SECRET_KEY` | wajib di produksi; jangan pernah di-commit |
| `DEBUG` | `True` di laptop, **`False` di produksi** |
| `ALLOWED_HOSTS` | domain API, dipisah koma |
| `CSRF_TRUSTED_ORIGINS` | domain API lengkap dengan `https://` (dibutuhkan untuk login admin) |
| `CORS_ALLOWED_ORIGINS` | domain FE lengkap dengan `https://`, dipisah koma (mis. `https://prm-sukamaju.budi.my.id,http://localhost:3000`) |
| `DATABASE_URL` | kosong → SQLite; berisi URL PostgreSQL → database cloud (pakai `dj-database-url`) |
| kunci object storage | sesuai layanan yang dipakai (lihat Bagian D) |

Sertakan `backend/.env.example` berisi nama-nama variabel **tanpa nilai rahasia**, dan masukkan `.env` ke `.gitignore`.

---

## Bagian B — Frontend Next.js atau Vite + React

### B1. Halaman publik

| URL | Isi |
|---|---|
| `/` | **Beranda:** hero dengan gambar utama, tiga angka penting, 3 layanan/program, 3 berita terbaru, 3 agenda mendatang |
| `/profil` | Tentang, sejarah, visi, misi (daftar bernomor), dan **kartu pengurus** (foto, jabatan, periode) |
| `/layanan` | Daftar layanan/program dalam bentuk kartu |
| `/layanan/[slug]` | Detail layanan/program |
| `/berita` | Daftar berita dengan **navigasi halaman** dan **kotak pencarian**. Halaman dan kata kunci tercermin di URL (mis. `/berita?page=2&q=pengajian`) |
| `/berita/[slug]` | Detail berita beserta beberapa berita lainnya |
| `/agenda` | Agenda **akan datang** dan **sudah terlaksana**, dipisah |
| `/kontak` | Alamat, jam layanan, peta (opsional), dan **formulir kontak** yang mengirim ke `POST /api/pesan/`. Error validasi dari API tampil **di bawah field yang bersangkutan**; jika berhasil, formulir dikosongkan dan muncul pesan sukses. |
| URL lain | Halaman **404** buatan sendiri. Slug berita/layanan yang tidak ada juga menampilkan 404. |

### B2. Dashboard pengurus

| URL | Isi |
|---|---|
| `/masuk` | Formulir login ke `POST /api/auth/token/`. Jika gagal, tampilkan pesan yang jelas. |
| `/kelola` | **Hanya bisa dibuka setelah login**; jika belum login, arahkan ke `/masuk`. Isinya: tabel berita (termasuk draf), tambah/ubah/hapus berita **dengan unggah gambar**, daftar pesan masuk dengan penanda belum dibaca, tombol tandai sudah dibaca, dan tombol **keluar**. |

Jelaskan di README repo **di mana token disimpan** (memori, `localStorage`, atau `sessionStorage`), apa risikonya (mis. XSS), dan apa yang terjadi saat token kedaluwarsa.

### B3. Ketentuan umum frontend

- Satu **layout** bersama dengan header (logo, nama singkat, menu navigasi **responsif**) dan footer (nama, alamat, kontak resmi, **Tautan terkait** dari API, keterangan tugas kuliah, atribusi logo dan foto).
- Setiap pengambilan data punya **state loading** dan **state error** (mis. API sedang tidak bisa diakses).
- Setiap halaman punya **judul halaman** (`<title>`) dan deskripsi meta yang sesuai, mis. judul berita di halaman detail berita.
- **URL API tidak boleh ditulis langsung di kode.** Baca dari environment variable: `NEXT_PUBLIC_API_URL` (Next.js) atau `VITE_API_URL` (Vite). Sertakan `frontend/.env.example`.

### B4. Jebakan umum

> - **Next.js di Docker butuh dua URL API.** Kode yang berjalan di server Next.js (Server Component) berada di dalam jaringan Docker, jadi memakai `http://api:8000`. Kode yang berjalan di browser memakai URL publik, mis. `http://localhost:8000`. Pakai dua variabel, mis. `API_INTERNAL_URL` dan `NEXT_PUBLIC_API_URL`.
> - **Next.js dan data yang berubah.** Jika halaman di-*build* statis, berita baru tidak muncul sampai build ulang, dan build bisa gagal jika API sedang "tidur" (Render free). Pakai rendering dinamis atau `revalidate`.
> - **Variabel `VITE_*` dan `NEXT_PUBLIC_*` ditanam saat build.** Mengubahnya di dashboard platform baru berlaku setelah build ulang. Di Docker, kirim lewat `build args`.
> - **SPA Vite di Vercel/Netlify/nginx** perlu aturan *rewrite*/*fallback* ke `index.html`; tanpanya, me-refresh `/berita/xyz` menghasilkan 404.
> - **Django di Vercel** membatasi ukuran request **4,5 MB**, termasuk unggahan gambar dari dashboard. Kompres gambar atau batasi ukurannya di FE.

---

## Bagian C — Docker

Tujuannya: siapa pun yang meng-clone repo Anda cukup menjalankan **satu perintah** untuk mendapatkan website lengkap.

```bash
docker compose up --build
# frontend: http://localhost:3000
# API:      http://localhost:8000/api/   · docs: http://localhost:8000/api/docs/
```

### Yang harus dibuat

1. **`backend/Dockerfile`**: base image resmi Python slim, dependensi diinstal dengan **uv** dari `uv.lock`, `collectstatic` saat build, dijalankan dengan **Gunicorn** pada port dari variabel `PORT` (default 8000), sebagai **user non-root**. File statis admin disajikan dengan **WhiteNoise**.
2. **`frontend/Dockerfile`** dengan *multi-stage build*:
   - Next.js: `output: "standalone"`, lalu dijalankan dengan `node server.js`;
   - Vite: hasil `npm run build` disajikan oleh **nginx** (dengan fallback SPA ke `index.html`).
3. **`.dockerignore`** di masing-masing folder: kecualikan `.venv/`, `node_modules/`, `.next/`, `dist/`, `.git/`, `.env`, `db.sqlite3`, `media/`, `staticfiles/`, `__pycache__/`.
4. **`compose.yaml`** dengan tiga service:
   - `db`: `postgres:17`, named volume, `healthcheck` (`pg_isready`);
   - `api`: dari `backend/Dockerfile`, membaca `.env`, menunggu `db` sehat, menjalankan `migrate` sebelum Gunicorn, `media/` di volume;
   - `web`: dari `frontend/Dockerfile`, port 3000, `depends_on: api`.

### Cara memeriksa

- [ ] `docker compose up --build` di folder hasil clone yang bersih langsung jalan tanpa langkah manual lain
- [ ] `docker compose exec api uv run python manage.py seed_data` dan `createsuperuser` berhasil, lalu data tampil di `http://localhost:3000`
- [ ] Login di `http://localhost:3000/masuk` dan menambah berita bergambar berhasil
- [ ] Admin Django tetap bergaya dengan `DEBUG=False`
- [ ] Setelah `docker compose down` lalu `up` lagi, data dan gambar unggahan **masih ada**

---

## Bagian D — Deployment dan domain

### Status persiapan proyek

Hasil audit kode dan pengecekan lokal saat ini:

| Area | Status | Bukti/catatan |
|---|---|---|
| Backend A | Sebagian siap | 29 test Django lulus, migration check dan system check bersih, endpoint, JWT, DRF, admin, CORS, dan OpenAPI tersedia. |
| Data riil A1/A4/A5 | Belum siap | `seed_data` kini menyediakan data demo TK Aisyiyah 1 Makamhaji untuk uji coba. Data resmi, sumber, dan izin media masih harus diverifikasi. |
| Frontend B | Siap untuk integrasi | Next.js App Router, halaman publik/dashboard, session storage token, loading/error, validasi kontak, dan build/lint/type-check telah tersedia. |
| Docker C | Siap diuji lokal | Compose memvalidasi tiga service, PostgreSQL 17, volume database/media, migrasi otomatis, dan dua Dockerfile tersedia. |
| Deployment/domain D | Belum diterapkan | Belum ada URL produksi, registrar/domain aktif, kredensial platform, database cloud, atau object storage permanen. |

Status di atas wajib diperbarui setelah data riil disiapkan dan deployment benar-benar aktif.

### Rencana deployment yang direkomendasikan

Tanpa mengambil bonus AWS/GCP, susunan non-bonus yang sederhana dan teruji untuk proyek ini adalah:

| Komponen | Platform awal | Alasan |
|---|---|---|
| Frontend Next.js | Vercel | Dukungan bawaan Next.js App Router, HTTPS, dan custom domain. |
| Backend Django | Render Web Service | Menjalankan Dockerfile backend, environment variable, Gunicorn, dan health/redeploy yang sederhana. |
| Database PostgreSQL | Neon atau Supabase | PostgreSQL terpisah dari layanan backend agar data tetap bertahan saat redeploy. |
| Media permanen | Supabase Storage/S3 atau Cloudinary | Gambar unggah tidak boleh tetap pada filesystem container; pilih satu layanan dan konfigurasi `django-storages`/secret hanya melalui environment. |
| Domain | `.my.id` atau `.web.id` milik salah satu anggota | Membuat subdomain proyek pribadi untuk frontend dengan HTTPS; tidak boleh meniru domain resmi organisasi. |

URL dan nama aktual harus diisi dari hasil pendaftaran; belum ada nilai yang boleh dianggap selesai pada tahap persiapan ini.

#### Langkah persiapan sebelum membuat service

1. Selesaikan identitas organisasi, tabel sumber data, nama pengurus pemberi izin, dan kredit foto.
2. Isi `seed_data` hanya dengan data yang telah diverifikasi, lalu uji pada database PostgreSQL atau Docker bersih.
3. Pilih satu database cloud dan satu penyimpanan media permanen.
4. Daftarkan domain pribadi untuk minimal satu tahun dan pastikan tetap aktif sampai penilaian selesai.
5. Siapkan environment variable produksi untuk backend dan frontend; jangan menaruh nilainya di Git.
6. Pasang custom domain frontend pada platform pilihan, lalu buat record DNS dari instruksi platform.
7. Pastikan backend publik dipasang sebagai API HTTPS. API pada subdomain sendiri adalah bonus dan tidak diwajibkan.

#### DNS yang harus dicatat saat deployment

| Nama | Jenis | Nilai/tujuan | Status |
|---|---|---|---|
| `prm-sukamaju.<domain>` | CNAME | Target yang diberikan Vercel/Render/Railway | Belum dikonfigurasi |
| `api.prm-sukamaju.<domain>` | CNAME | Target backend Render/Railway | Opsional/bonus |
| TXT/CAA/record verifikasi | Sesuai registrar/platform | Verifikasi kepemilikan atau domain | Menunggu setup platform |

Ganti nama domain contoh di tabel ini dengan nama domain pribadi yang benar-benar didaftarkan. Jangan menulis token verifikasi atau secret DNS ke README.

#### Environment variable produksi

Backend wajib memakai:

| Variabel | Pengaturan produksi |
|---|---|
| `SECRET_KEY` | Secret acak kuat, hanya di dashboard platform |
| `DEBUG` | `False` |
| `ALLOWED_HOSTS` | Hostname API produksi dan host internal bila diperlukan |
| `CSRF_TRUSTED_ORIGINS` | URL API lengkap dengan `https://` |
| `CORS_ALLOWED_ORIGINS` | Hanya origin frontend produksi dan `http://localhost:3000` untuk pengembangan |
| `DATABASE_URL` | URL PostgreSQL cloud |
| Variabel storage | Kredensial Supabase Storage/S3/Cloudinary yang dipilih |

Frontend Next.js wajib memiliki `NEXT_PUBLIC_API_URL` untuk request browser dan `API_INTERNAL_URL` untuk Server Component dalam Docker/internal network. Kedua nilai tidak boleh berisi secret.

### D1. Platform

Pilihan platform **sama seperti Tugas 1**. Lihat catatan tiap platform dan database di README Tugas 1.

| Komponen | Pilihan |
|---|---|
| Frontend | **Vercel** (dukungan bawaan untuk Next.js dan Vite), Render (Static Site / Web Service), atau Railway |
| Backend | Render, Railway, atau Vercel |
| Database | Supabase atau Neon (PostgreSQL) |
| Media (gambar unggahan) | Object storage: Supabase Storage (protokol S3, lewat `django-storages`), Cloudinary, atau Cloudflare R2 |

Di monorepo, atur **Root Directory** setiap service di dashboard platform (`frontend/` atau `backend/`).

**Bonus AWS/GCP.** Anda mendapat bonus jika backend (beserta database/media) dan/atau frontend berjalan di **akun AWS atau Google Cloud milik Anda sendiri**. Vercel atau Render yang kebetulan berjalan di atas AWS/GCP tidak dihitung. Contoh susunan:

| Cloud | Backend | Database / media | Frontend |
|---|---|---|---|
| **Google Cloud** | Cloud Run (memakai `backend/Dockerfile` dari Bagian C) | Cloud SQL atau tetap Neon/Supabase; Cloud Storage | Cloud Run atau Firebase Hosting |
| **AWS** | ECS Fargate, Elastic Beanstalk, Lightsail Containers, atau EC2 | RDS atau tetap Neon/Supabase; S3 | Amplify Hosting atau S3 + CloudFront |

Catatan penting untuk AWS/GCP:
- Pendaftaran biasanya membutuhkan **kartu kredit/debit**. Bonus ini **opsional**; tidak ada pengurangan nilai jika Anda tidak mengambilnya.
- Cek ketentuan **free tier/kredit** terbaru sebelum mulai, **pasang budget alert** (mis. US$5), dan **hapus resource** setelah penilaian selesai. Biaya yang muncul adalah tanggung jawab Anda.
- Jangan pernah meng-commit *access key*. Pakai secret manager atau environment variable layanan.

### D2. Domain (wajib)

Frontend **wajib** dapat diakses lewat domain Anda sendiri dengan **HTTPS**. URL bawaan platform (`*.vercel.app`, `*.onrender.com`, dsb.) **tidak cukup**.

1. **Daftarkan domain pribadi** atas nama Anda, mis. `budi.my.id`. Jika budget terbatas, pakai **`.my.id`** atau **`.web.id`**: keduanya domain Indonesia untuk perorangan dan umumnya hanya **puluhan ribu rupiah per tahun**. Bandingkan juga **harga perpanjangan**, bukan hanya harga promo tahun pertama. Daftar lewat registrar resmi PANDI, dan siapkan KTP jika diminta untuk verifikasi. Kelompok berdua cukup memakai domain milik salah satu anggota.
2. **Pasang website di subdomain proyek**, mis. `https://prm-sukamaju.budi.my.id`, dengan menambahkan record DNS (biasanya `CNAME`) sesuai petunjuk platform. Domain pribadi ini bisa Anda pakai lagi untuk portofolio dan tugas lain.
3. **Dilarang** mendaftarkan domain yang meniru nama atau domain resmi organisasi (mis. `smpmuh1sukamaju.sch.id` atau `prmsukamaju.or.id`) tanpa persetujuan tertulis pengurus. Domain resmi atas nama organisasi hanya untuk [bonus](#rubrik-penilaian).
4. **Disarankan** (dan bernilai bonus): API juga di subdomain Anda, mis. `https://api.prm-sukamaju.budi.my.id`.
5. Daftarkan **minimal untuk 1 tahun**, dan pastikan domain tetap aktif sampai penilaian selesai.
6. Catat di README repo: registrar, nama domain, dan **tabel record DNS** yang Anda buat.

### D3. Syarat deployment

- [ ] Frontend bisa diakses lewat **HTTPS di domain Anda sendiri**
- [ ] API bisa diakses lewat HTTPS, dan `/api/docs/` terbuka
- [ ] `DEBUG=False`; URL yang tidak ada menampilkan 404, bukan halaman error Django berwarna kuning
- [ ] Semua rahasia diatur di **environment variable platform**, tidak ada di repo
- [ ] `CORS_ALLOWED_ORIGINS` hanya berisi domain FE Anda (dan `localhost` untuk pengembangan)
- [ ] Database produksi adalah PostgreSQL, berisi data riil dari `seed_data`
- [ ] Login `/kelola` di versi produksi berhasil, dan berita baru langsung tampil di beranda
- [ ] Gambar yang diunggah **masih ada setelah redeploy** (tersimpan di object storage)
- [ ] Pesan dari formulir kontak tersimpan dan terlihat di dashboard database (atau RDS/Cloud SQL)

---

## Yang dikumpulkan

Paling lambat **pekan ke-14, 29 Desember 2026**, melalui Google Classroom:

1. **Link repo GitHub**. Repo boleh publik; jika privat, undang akun dosen. `README.md` di repo Anda berisi:
   - nama dan NIM anggota;
   - **PRM/AUM yang dipilih** (nama, jenis, wilayah, organisasi induk) dan **tabel sumber data**, termasuk nama pengurus yang memberi izin jika ada;
   - **kode yang dipakai ulang** dari Tugas 1 (jika ada) dan sumbernya;
   - **tabel kontribusi** (jika berdua);
   - **diagram arsitektur**: browser → FE → API → database dan object storage, beserta domain dan platform masing-masing;
   - cara menjalankan di laptop (backend dengan uv, frontend dengan npm/pnpm) dan dengan Docker;
   - URL produksi FE, API, dan `/api/docs/`, serta platform yang dipilih beserta **alasannya**;
   - informasi domain dan tabel record DNS;
   - daftar environment variable (rujuk ke `.env.example`) dan penjelasan penyimpanan token;
   - akun demo staf untuk penilaian (dikirim terpisah, jangan di-commit).
2. **URL produksi** yang tetap menyala sampai penilaian selesai.
3. **Video demo** 5–10 menit (YouTube *unlisted* atau Google Drive) yang memperlihatkan:
   - semua halaman publik di domain Anda, termasuk tampilan di layar HP;
   - Swagger UI di `/api/docs/` dan satu contoh request;
   - login ke `/kelola`, menambah berita bergambar, lalu melihatnya di beranda;
   - mengirim pesan kontak (termasuk contoh error validasi), lalu menandainya sudah dibaca di `/kelola`;
   - `docker compose up --build` dari folder bersih;
   - pengaturan DNS dan environment variable di dashboard platform (nilai rahasia **disamarkan**).
4. **Slide presentasi** (PDF).

## Presentasi (pekan ke-14)

Setiap kelompok mempresentasikan hasilnya di kelas pada **pekan ke-14, 29 Desember 2026**, **5 menit presentasi + 5 menit tanya jawab**:

- objek yang dipilih, cara mengumpulkan data, dan izin yang diperoleh;
- **demo langsung** di domain Anda, termasuk dashboard `/kelola`;
- arsitektur: FE, API, database, object storage, domain/DNS, dan alasan memilih platform;
- kendala terbesar dan cara mengatasinya.

Presentasi adalah **syarat wajib** untuk mendapatkan nilai tugas ini: mahasiswa yang tidak hadir presentasi tanpa alasan sah **tidak mendapat nilai Tugas 2 sama sekali**, bukan hanya kehilangan poin presentasi. Jika berdua, **setiap anggota wajib berbicara**, dan dosen dapat bertanya kepada anggota mana pun tentang bagian mana pun dari kode.

## Rubrik penilaian

| Komponen | Poin | Nilai penuh jika |
|---|---|---|
| **A. API publik & data riil** | 10 | Semua endpoint publik A2 berjalan sesuai ketentuan; isinya data riil yang lengkap, bersumber, dan tanpa data pribadi yang tidak diizinkan |
| **A. Konsep DRF & test** | 12 | Semua poin A4 ada di kode, dan test lulus |
| **A. Autentikasi, kelola & admin** | 5 | Endpoint kelola aman (401/403 sesuai ketentuan), ketentuan admin A3 terpenuhi |
| **A. Konfigurasi** | 3 | Ketentuan A5 terpenuhi; `.env.example` lengkap; tidak ada rahasia di repo |
| **B. Halaman publik** | 12 | Semua halaman B1 ada, rapi, responsif, dengan judul halaman yang sesuai |
| **B. Integrasi API** | 6 | Pagination, pencarian, state loading/error, dan error validasi formulir berjalan; URL API dari env |
| **B. Dashboard pengurus** | 7 | Semua fitur B2 berjalan, termasuk unggah gambar, proteksi halaman, dan penjelasan penyimpanan token |
| **C. Docker** | 10 | Semua cek di Bagian C lulus dari hasil clone yang bersih |
| **D. Backend & database produksi** | 8 | API, admin, dan database produksi berjalan sesuai D3 |
| **D. Domain & HTTPS** | 6 | FE di subdomain domain pribadi dengan HTTPS; DNS terdokumentasi |
| **D. Media permanen** | 3 | Gambar unggahan tetap ada setelah redeploy |
| **D. Rahasia & environment** | 3 | Rahasia hanya di env platform; CORS terbatas ke domain FE |
| **E. Dokumentasi & video** | 5 | README repo lengkap, video jelas dan mencakup semua poin |
| **E. Presentasi** | 10 | Demo produksi lancar, penjelasan arsitektur tepat, semua anggota menguasai materi saat tanya jawab |

**Bonus** (maks +15, nilai akhir maks 100):

| Tugas | Poin |
|---|---|
| Backend (beserta database atau media) berjalan di **akun AWS atau GCP** Anda sendiri | +5 |
| Frontend juga berjalan di AWS atau GCP | +2 |
| API di subdomain Anda sendiri (mis. `api.prm-sukamaju.budi.my.id`) dengan HTTPS | +2 |
| GitHub Actions yang menjalankan test backend dan build frontend setiap push | +3 |
| **PRM/AUM setuju memakai website Anda** (syarat di bawah) | +5 |
| Website dipakai di **domain resmi atas nama PRM/AUM** (mis. domain `.or.id` atau `.sch.id` milik organisasi), dengan HTTPS | +3 |

Syarat bonus **PRM/AUM setuju memakai website**: bukti persetujuan dari pengurus (surat bertanda tangan, atau pesan dari kontak resmi), dengan **kontak pengurus yang dapat dikonfirmasi dosen**.

Untuk bonus domain resmi: domain harus **didaftarkan atas nama PRM/AUM** (bukan atas nama mahasiswa) dan dipilih atau disetujui pengurus. Jika AUM sudah punya domain, memasang website di domain atau subdomain resminya juga dihitung.

**Pengurangan:**

| Masalah | Poin |
|---|---|
| `SECRET_KEY`, password database, token, atau kunci storage/cloud ada di repo (termasuk di riwayat commit) | −10 |
| Data dikarang lalu disajikan seolah-olah riil, atau data pribadi ditampilkan tanpa izin (termasuk foto anak dan data pasien) | −10 |
| `DEBUG=True` di produksi | −5 |
| `CORS_ALLOW_ALL_ORIGINS=True` di produksi | −3 |
| Mendaftarkan domain yang meniru nama/domain resmi organisasi tanpa persetujuan tertulis | −5 |
| Keterangan "tugas kuliah, bukan website resmi" (atau penggantinya yang disetujui pengurus) atau atribusi logo/foto tidak ada | −5 |
| Domain tidak aktif saat penilaian | komponen **D. Domain & HTTPS** bernilai 0 |
| Anggota tanpa commit atau kontribusi yang tercatat | nilai anggota tersebut dikurangi, sesuai pertimbangan dosen |
| Tidak hadir presentasi tanpa alasan sah | nilai Tugas 2 mahasiswa tersebut = 0 |
| Terlambat | sesuai kebijakan mata kuliah |
| Kode sama dengan kelompok lain (di luar kode Tugas 1 yang sudah dicantumkan) | nilai 0 untuk semua kelompok yang terlibat |

## Referensi

- Django REST Framework: https://www.django-rest-framework.org/
- drf-spectacular: https://drf-spectacular.readthedocs.io/
- django-cors-headers: https://github.com/adamchainz/django-cors-headers
- Simple JWT: https://django-rest-framework-simplejwt.readthedocs.io/
- django-storages: https://django-storages.readthedocs.io/
- Next.js: https://nextjs.org/docs
- Vite: https://vite.dev/guide/ · variabel env Vite: https://vite.dev/guide/env-and-mode
- React Router: https://reactrouter.com/
- Domain kustom di Vercel: https://vercel.com/docs/domains
- Django di Cloud Run: https://cloud.google.com/python/django/run
- Django di AWS Elastic Beanstalk: https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/create-deploy-python-django.html
- PANDI (pengelola domain .id): https://pandi.id/

## Implementasi frontend Next.js

Frontend saat ini berada di `frontend/` dan menggunakan Next.js App Router, React, TypeScript, dan Tailwind CSS. Data ditampilkan hanya dari REST API Django; direktori ini tidak menyimpan atau membuat data konten pengganti.

### Menjalankan secara lokal

Jalankan backend dan frontend di terminal terpisah.

Terminal backend:

```powershell
cd backend
Copy-Item .env.example .env
uv run --env-file .env python manage.py migrate
uv run --env-file .env python manage.py runserver
```

Terminal frontend:

```powershell
cd frontend
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Frontend tersedia di `http://localhost:3000`. Variabel `NEXT_PUBLIC_API_URL` di `frontend/.env.local` harus menunjuk ke base API, misalnya `http://127.0.0.1:8000/api`. Untuk origin frontend selain `http://localhost:3000`, sesuaikan `CORS_ALLOWED_ORIGINS` di konfigurasi backend.

> **Data demo:** `backend/website/management/commands/seed_data.py` mengisi data contoh TK Aisyiyah 1 Makamhaji untuk pengujian. Jalankan `uv run python manage.py seed_data` atau tambahkan `--clear` untuk menghapus dan mengisi ulang konten demo. Data ini tidak boleh dianggap sebagai data resmi. Sebelum produksi, ganti dengan data terverifikasi beserta sumber dan izin.

### Halaman dan endpoint frontend

| Halaman | Endpoint DRF |
|---|---|
| `/` | `profil/`, `layanan/`, `berita/`, `agenda/?waktu=akan-datang` |
| `/profil` | `profil/`, `pengurus/` |
| `/layanan`, `/layanan/[slug]` | `layanan/`, `layanan/{slug}/` |
| `/ppdb` | `formulir/?search=PPDB` (hanya tautan PPDB aktif; pendaftaran diisi melalui formulir eksternal) |
| `/berita`, `/berita/[slug]` | `berita/?page=&search=` (URL memakai `q`, diteruskan ke API sebagai `search`), `berita/{slug}/` |
| `/agenda` | `agenda/?waktu=akan-datang`, `agenda/?waktu=selesai` |
| `/kontak` | `profil/`, `POST pesan/` |
| `/masuk` | `POST auth/token/` |
| `/kelola` | `kelola/berita/`, `kelola/pesan/`, `kelola/pesan/{id}/tandai_dibaca/` |

Dashboard mengirim perubahan berita sebagai `multipart/form-data` ke endpoint kelola berita, sehingga upload gambar ditangani backend.

### Penyimpanan token

JWT disimpan di `sessionStorage` (berlaku untuk tab browser saat ini), bukan cookie atau `localStorage`. Script yang berhasil menjalankan XSS pada origin yang sama dapat membaca token; gunakan HTTPS, validasi input, dan hindari memasukkan HTML tak tepercaya. Saat access token kedaluwarsa, frontend mencoba memperbaruinya melalui `POST /api/auth/token/refresh/`. Jika refresh token juga tidak valid/kedaluwarsa, token dihapus dan pengurus diarahkan kembali ke `/masuk`.

Build dan pemeriksaan frontend:

```powershell
cd frontend
npm run lint
npx tsc --noEmit
npm run build
```

### Menjalankan dengan Docker

Dengan Docker Compose v2.24 atau lebih baru, jalankan dari root repo:

```powershell
docker compose up --build
```

Frontend tersedia di `http://localhost:3000`, API di `http://localhost:8000/api/`,
dan Swagger UI di `http://localhost:8000/api/docs/`. Compose menjalankan
PostgreSQL 17, migrasi otomatis sebelum Gunicorn, dan menyimpan database serta
media pada named volume. `DEBUG` dinonaktifkan di container API; WhiteNoise
menyajikan static files admin.

Compose membaca `backend/.env.example` dan, jika ada, menimpa nilainya dengan
`backend/.env`. Kunci bawaan di contoh hanya placeholder pengembangan lokal;
ganti dengan secret yang kuat sebelum memakai konfigurasi ini di lingkungan
yang dapat diakses pihak lain. `NEXT_PUBLIC_API_URL` frontend ditanam pada saat
image dibangun; untuk URL lain, set nilainya saat menjalankan `docker compose`.
Command `seed_data` saat ini hanya memuat data demo untuk pengujian;
dataset riil beserta izin medianya masih harus disiapkan sebelum produksi.

Perintah operasional:

```powershell
docker compose exec api uv run python manage.py createsuperuser
docker compose down
```

Data PostgreSQL dan gambar tetap tersimpan setelah `down` dan `up` kembali.
Gunakan `docker compose down -v` hanya jika memang ingin menghapus kedua volume
tersebut.
