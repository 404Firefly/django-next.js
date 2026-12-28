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