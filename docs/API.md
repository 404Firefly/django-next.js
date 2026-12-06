# Dokumentasi REST API - Website TK Aisyiyah

## 1. Informasi API

- Backend: Django 6.x
- REST Framework: Django REST Framework
- Format respons: JSON
- Base URL Development: `http://127.0.0.1:8000/api/`

## 2. API Publik

Seluruh endpoint berikut dapat diakses tanpa autentikasi.

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/profil/` | Mengambil profil sekolah |
| GET | `/api/pengurus/` | Mengambil daftar pengurus |
| GET | `/api/layanan/` | Mengambil daftar layanan |
| GET | `/api/layanan/{slug}/` | Detail layanan |
| GET | `/api/berita/` | Daftar berita terbit |
| GET | `/api/berita/{slug}/` | Detail berita |
| GET | `/api/agenda/` | Daftar agenda |
| GET | `/api/agenda/?waktu=akan-datang` | Agenda mendatang |
| GET | `/api/agenda/?waktu=selesai` | Agenda selesai |
| GET | `/api/tautan/` | Daftar tautan terkait |
| GET | `/api/formulir/` | Daftar formulir aktif |
| POST | `/api/pesan/` | Mengirim pesan pengunjung |

### Pencarian dan Pagination Berita

- Pencarian menggunakan parameter `search`.
- Pagination menggunakan parameter `page`.
- Jumlah berita default: 6 berita per halaman.
- Ukuran halaman dapat diubah menggunakan parameter `page_size`, maksimal 12.

Contoh:

`/api/berita/?search=pendidikan&page=1`

### Filter Agenda

- `waktu=akan-datang`: agenda yang belum berlangsung.
- `waktu=selesai`: agenda yang sudah berlangsung.

## 3. API Autentikasi

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/token/` | Login administrator |
| POST | `/api/auth/token/refresh/` | Memperbarui token |
| POST | `/api/auth/token/verify/` | Memverifikasi token |

Token akses dikirim melalui HTTP Header:

`Authorization: Bearer ACCESS_TOKEN`


## 4. API Pengelolaan

Seluruh endpoint pengelolaan hanya dapat diakses oleh pengguna dengan `is_staff = True`.

### Profil

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/kelola/profil/` | Mengambil profil |
| PUT/PATCH | `/api/kelola/profil/` | Memperbarui profil |

### Pengurus

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/kelola/pengurus/` | Daftar pengurus |
| POST | `/api/kelola/pengurus/` | Menambah pengurus |
| GET | `/api/kelola/pengurus/{id}/` | Detail pengurus |
| PUT/PATCH | `/api/kelola/pengurus/{id}/` | Mengubah pengurus |
| DELETE | `/api/kelola/pengurus/{id}/` | Menghapus pengurus |

### Layanan

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/kelola/layanan/` | Daftar layanan |
| POST | `/api/kelola/layanan/` | Menambah layanan |
| GET | `/api/kelola/layanan/{id}/` | Detail layanan |
| PUT/PATCH | `/api/kelola/layanan/{id}/` | Mengubah layanan |
| DELETE | `/api/kelola/layanan/{id}/` | Menghapus layanan |

### Berita

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/kelola/berita/` | Daftar seluruh berita |
| POST | `/api/kelola/berita/` | Membuat berita |
| GET | `/api/kelola/berita/{id}/` | Detail berita |
| PUT/PATCH | `/api/kelola/berita/{id}/` | Mengubah berita |
| DELETE | `/api/kelola/berita/{id}/` | Menghapus berita |

### Agenda

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/kelola/agenda/` | Daftar agenda |
| POST | `/api/kelola/agenda/` | Menambah agenda |
| GET | `/api/kelola/agenda/{id}/` | Detail agenda |
| PUT/PATCH | `/api/kelola/agenda/{id}/` | Mengubah agenda |
| DELETE | `/api/kelola/agenda/{id}/` | Menghapus agenda |

### Pesan Masuk

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/kelola/pesan/` | Daftar pesan masuk |
| GET | `/api/kelola/pesan/{id}/` | Detail pesan |
| PATCH | `/api/kelola/pesan/{id}/tandai_dibaca/` | Menandai pesan sudah dibaca |

Pesan masuk tidak dapat dibuat, diedit isi pesannya, atau dihapus melalui API pengelolaan.

### Tautan Terkait

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/kelola/tautan/` | Daftar tautan |
| POST | `/api/kelola/tautan/` | Menambah tautan |
| GET | `/api/kelola/tautan/{id}/` | Detail tautan |
| PUT/PATCH | `/api/kelola/tautan/{id}/` | Mengubah tautan |
| DELETE | `/api/kelola/tautan/{id}/` | Menghapus tautan |

### Formulir

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/kelola/formulir/` | Daftar formulir |
| POST | `/api/kelola/formulir/` | Menambah formulir |
| GET | `/api/kelola/formulir/{id}/` | Detail formulir |
| PUT/PATCH | `/api/kelola/formulir/{id}/` | Mengubah formulir |
| DELETE | `/api/kelola/formulir/{id}/` | Menghapus formulir |

Upload gambar pada endpoint yang mendukung gambar menggunakan `multipart/form-data`.


## 5. Dokumentasi Interaktif

| Fitur | Endpoint |
|---|---|
| OpenAPI Schema | `/api/schema/` |
| Swagger UI | `/api/docs/` |

## 6. Catatan

- API menggunakan JWT untuk autentikasi pengelolaan.
- Endpoint publik bersifat read-only, kecuali pengiriman pesan.
- Pesan masuk hanya dapat dibaca dan ditandai sudah dibaca melalui API pengelolaan.
- Berita draft dan berita dengan tanggal terbit di masa depan tidak ditampilkan pada API publik.
- Gambar dikembalikan dalam bentuk URL absolut.
