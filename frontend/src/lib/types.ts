export interface Profil {
  id: number;
  nama: string;
  nama_singkat: string;
  jenis: string;
  organisasi_induk: string;
  tagline: string;
  tentang: string;
  sejarah: string;
  visi: string;
  misi: string;
  alamat: string;
  telepon: string;
  email: string;
  jam_layanan: string;
  gambar_utama: string | null;
  statistik_1_label: string;
  statistik_1_nilai: string;
  statistik_2_label: string;
  statistik_2_nilai: string;
  statistik_3_label: string;
  statistik_3_nilai: string;
}

export interface Pengurus {
  id: number;
  nama: string;
  jabatan: string;
  periode: string;
  foto: string | null;
  urutan: number;
}

export interface Layanan {
  id: number;
  nama: string;
  slug: string;
  ringkasan: string;
  deskripsi: string;
  gambar: string | null;
  urutan: number;
}

export interface Berita {
  id: number;
  judul: string;
  slug: string;
  ringkasan: string;
  isi: string;
  gambar_sampul: string | null;
  tanggal_terbit: string;
  status: "DRAFT" | "PUBLISHED";
}

export interface Agenda {
  id: number;
  nama_kegiatan: string;
  waktu_mulai: string;
  tempat: string;
  keterangan: string;
}

export interface PesanMasuk {
  id: number;
  nama: string;
  email: string;
  subjek: string;
  pesan: string;
  waktu_kirim: string;
  sudah_dibaca: boolean;
}

export interface TautanTerkait {
  id: number;
  nama: string;
  url: string;
  urutan: number;
}

export interface Formulir {
  id: number;
  judul: string;
  deskripsi: string;
  url: string;
  status: "ACTIVE" | "INACTIVE";
  urutan: number;
  dibuat_pada: string;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export type ListResponse<T> = T[] | Paginated<T>;
