# Frontend Website TK Aisyiyah 1 Makamhaji

Frontend Next.js untuk halaman publik dan dashboard pengurus. Data diambil dari REST API Django; lihat [README backend](../backend/README.md) dan [README utama](../README.md).

## Teknologi

- Next.js 16 (App Router) dan React 19
- TypeScript
- CSS Modules dan Tailwind CSS 4
- Font Poppins dan Baloo 2 lewat `next/font/google`
- Node.js 22 dan npm

## Menjalankan

Jalankan backend lebih dulu di `http://127.0.0.1:8000`, lalu dari folder `frontend/`:

```powershell
Copy-Item .env.example .env.local
```

Ubah isi `.env.local` menjadi:

```dotenv
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

```powershell
npm ci
npm run dev
```

Buka <http://localhost:3000>. Di Bash, ganti `Copy-Item` dengan `cp`.

## Environment variables

| Variabel | Dipakai oleh | Contoh lokal | Contoh Docker |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Browser | `http://127.0.0.1:8000` | `http://localhost:8000` |
| `API_INTERNAL_URL` | Server Next.js | tidak perlu | `http://api:8000` |

- Isi alamat server **tanpa `/api`**, karena setiap pemanggilan di kode sudah diawali `api/`. Nilai berakhiran `/api` menghasilkan `/api/api/...` (404). `.env.example` saat ini masih berakhiran `/api`.
- Nama file harus persis `.env.local` (tanpa spasi).
- `NEXT_PUBLIC_*` ditanam saat build, jadi perlu build ulang setelah diubah. Jangan isi dengan rahasia.

## Script

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi (perlu internet untuk Google Fonts) |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Pemeriksaan tipe |

## Halaman

| URL | Isi | Endpoint |
|---|---|---|
| `/` | Hero, angka penting, layanan, berita, agenda mendatang | `profil`, `layanan`, `berita`, `agenda` |
| `/profil` | Tentang, sejarah, visi, misi, pengurus | `profil`, `pengurus` |
| `/layanan`, `/layanan/[slug]` | Daftar dan detail program | `layanan` |
| `/berita` | Daftar, pencarian, pagination (`?q=`, `?page=`) | `berita` |
| `/berita/[slug]` | Detail dan berita lainnya | `berita` |
| `/agenda` | Akan datang dan sudah terlaksana | `agenda` |
| `/kontak` | Kontak dan formulir pesan | `profil`, `pesan` |
| `/ppdb` | Tautan formulir PPDB aktif | `formulir` |
| `/masuk` | Login staf | `auth/token` |
| `/kelola` | Dashboard pengurus | `kelola/berita`, `kelola/pesan` |

Semua endpoint berada di bawah `/api/`. Halaman yang tidak ada, termasuk slug yang salah, menampilkan tampilan 404 buatan sendiri.

## Struktur

```text
frontend/
├── public/          # logo, foto, dan ilustrasi
├── src/
│   ├── app/         # route, layout, loading, error, not-found
│   ├── components/  # tampilan tiap halaman dan CSS Modules
│   └── lib/
│       ├── api.ts     # alamat API, GET/POST, pesan error
│       ├── auth.ts    # token, refresh, request staf
│       ├── format.ts  # format tampilan
│       └── types.ts   # tipe data API
├── Dockerfile
└── next.config.ts
```

## Integrasi API

- Data diambil di komponen klien dengan `cache: "no-store"`, sehingga berita baru muncul tanpa build ulang.
- Pengambilan data memiliki tampilan loading dan error.
- Error validasi formulir kontak ditampilkan per field.
- Judul tab halaman detail berita dan layanan diperbarui di browser setelah data dimuat.

## Dashboard dan penyimpanan token

Login di `/masuk` memanggil `POST /api/auth/token/`. Di `/kelola`, staf dapat menambah, mengubah, dan menghapus berita (termasuk draf dan gambar sampul), membaca pesan, menandai pesan sudah dibaca, dan keluar. Tanpa sesi, pengguna diarahkan ke `/masuk`.

- **Lokasi token:** access dan refresh token disimpan di `sessionStorage` (kunci `tk-aisyiyah-auth`), berlaku selama tab terbuka.
- **Risiko:** JavaScript pada origin yang sama dapat membacanya, sehingga celah XSS dapat membocorkan token.
- **Token kedaluwarsa:** saat API membalas 401, frontend meminta access token baru lewat `/api/auth/token/refresh/` lalu mengulang permintaan. Jika gagal, token dihapus dan pengguna harus login ulang.
- **Keluar:** token dihapus dari browser, tetapi tidak dicabut di server.

## Docker dan deployment

`Dockerfile` memakai multi-stage build dan `output: "standalone"`, dijalankan dengan `node server.js` sebagai user non-root. Cara menjalankan seluruh layanan ada di [README utama](../README.md#menjalankan-dengan-docker).

Untuk Vercel: set Root Directory ke `frontend/`, isi `NEXT_PUBLIC_API_URL` dengan alamat HTTPS API (tanpa `/api`), dan tambahkan domain frontend ke `CORS_ALLOWED_ORIGINS` di backend.

## Atribusi

Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.

Website ini dibuat untuk tugas kuliah dan bukan website resmi TK Aisyiyah 1 Makamhaji.