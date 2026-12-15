from datetime import timedelta
from io import BytesIO

from PIL import Image, ImageDraw
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from website.models import (
    Agenda,
    Berita,
    Formulir,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)


class Command(BaseCommand):
    help = "Mengisi data demo TK Aisyiyah 1 Makamhaji untuk uji coba."

    def add_arguments(self, parser):
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Hapus konten lama sebelum mengisi data demo.",
        )

    def seed_image(self, instance, field_name, source_name):
        if getattr(instance, field_name):
            return

        image_buffer = BytesIO()
        image = Image.new("RGB", (800, 450), color="#F5B041")
        draw = ImageDraw.Draw(image)
        draw.rectangle((0, 0, 800, 450), fill="#FFF7E6")
        draw.ellipse((300, 95, 500, 295), fill="#F5B041")
        draw.ellipse((340, 135, 460, 255), fill="#FFF7E6")
        draw.text(
            (400, 340),
            "TK AISYIYAH 1 MAKAMHAJI",
            fill="#2F4F4F",
            anchor="mm",
        )
        image.save(image_buffer, format="PNG")
        getattr(instance, field_name).save(
            source_name,
            ContentFile(image_buffer.getvalue()),
            save=True,
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if options["clear"]:
            PesanMasuk.objects.all().delete()
            Formulir.objects.all().delete()
            TautanTerkait.objects.all().delete()
            Agenda.objects.all().delete()
            Berita.objects.all().delete()
            Layanan.objects.all().delete()
            Pengurus.objects.all().delete()
            Profil.objects.all().delete()

        profil, _ = Profil.objects.update_or_create(
            singleton=1,
            defaults={
                "nama": "TK Aisyiyah 1 Makamhaji",
                "nama_singkat": "TK Aisyiyah Makamhaji",
                "jenis": Profil.Jenis.PENDIDIKAN,
                "organisasi_induk": "Pimpinan Daerah Muhammadiyah Sukoharjo",
                "tagline": "Belajar ceria, tumbuh berkarakter Islami.",
                "tentang": (
                    "TK Aisyiyah 1 Makamhaji adalah lembaga pendidikan anak usia dini "
                    "yang menyediakan lingkungan belajar aman, menyenangkan, dan "
                    "berbasis nilai-nilai Islami. Data berikut adalah data demo untuk "
                    "pengujian aplikasi."
                ),
                "sejarah": (
                    "Informasi sejarah rinci belum tersedia. Bagian ini menggunakan "
                    "teks pengganti untuk keperluan pengujian tampilan."
                ),
                "visi": "Terwujudnya anak didik yang beriman, mandiri, ceria, dan berakhlak mulia.",
                "misi": "\n".join((
                    "Menumbuhkan keimanan dan akhlak mulia sejak dini.",
                    "Mengembangkan kemampuan sosial, bahasa, motorik, dan kreativitas.",
                    "Menciptakan suasana belajar yang aman, ramah, dan menyenangkan.",
                )),
                "alamat": "Makamhaji, Kartasura, Kabupaten Sukoharjo, Jawa Tengah",
                "telepon": "(0271) 000000",
                "email": "demo.tkaisyiyahmakamhaji@example.com",
                "jam_layanan": "Senin-Jumat, 07.00-12.00 WIB",
                "statistik_1_label": "Peserta didik",
                "statistik_1_nilai": "120",
                "statistik_2_label": "Program unggulan",
                "statistik_2_nilai": "6",
                "statistik_3_label": "Pengajar",
                "statistik_3_nilai": "12",
            },
        )
        self.seed_image(profil, "gambar_utama", "gambarhero1.png")

        pengurus = (
            ("Siti Nurhayati", "Kepala Sekolah", "2026-2031", 1),
            ("Ratna Puspitasari", "Ketua Komite", "2026-2029", 2),
            ("Dewi Anggraeni", "Guru Kelompok A", "2026-2029", 3),
            ("Aulia Rahma", "Guru Kelompok B", "2026-2029", 4),
        )
        for nama, jabatan, periode, urutan in pengurus:
            Pengurus.objects.update_or_create(
                nama=nama,
                defaults={
                    "jabatan": jabatan,
                    "periode": periode,
                    "urutan": urutan,
                },
            )

        layanan = (
            (
                "Pembelajaran Tematik",
                "Kegiatan belajar bermain yang mengembangkan kognitif, bahasa, sosial, dan motorik.",
                "Pembelajaran tematik dirancang secara bertahap sesuai tahap perkembangan anak.",
                1,
            ),
            (
                "Tahsin dan Pembiasaan Ibadah",
                "Pembiasaan doa harian, hafalan surat pendek, dan kegiatan ibadah sederhana.",
                "Anak dibimbing dengan pendekatan bertahap, menyenangkan, dan penuh teladan.",
                2,
            ),
            (
                "Seni dan Kreativitas",
                "Melukis, menggambar, kerajinan, musik, dan gerak serta lagu.",
                "Kegiatan kreatif memberi ruang bagi anak untuk berekspresi dengan aman.",
                3,
            ),
            (
                "Motorik dan Olahraga",
                "Permainan melatih keseimbangan, koordinasi, kekuatan, dan kerja sama.",
                "Aktivitas fisik dilakukan dengan alat aman dan diawasi tenaga pendidik.",
                4,
            ),
        )
        for nama, ringkasan, deskripsi, urutan in layanan:
            item, _ = Layanan.objects.update_or_create(
                nama=nama,
                defaults={
                    "ringkasan": ringkasan,
                    "deskripsi": deskripsi,
                    "urutan": urutan,
                },
            )
            self.seed_image(item, "gambar", "gambarhero1.png")

        now = timezone.now()
        berita_items = (
            (
                "Penerimaan Peserta Didik Baru Dibuka",
                "Informasi demo pendaftaran peserta didik baru TK Aisyiyah 1 Makamhaji.",
                "Pendaftaran dibuka untuk keperluan demonstrasi website. Jadwal, persyaratan, dan kontak resmi perlu diperbarui oleh pihak sekolah.",
                now - timedelta(days=1),
                Berita.Status.TERBIT,
            ),
            (
                "Anak Belajar Lewat Bermain",
                "Pembelajaran tematik menghadirkan kegiatan bermain sambil belajar.",
                "Guru merancang kegiatan mengenal warna, huruf, angka, alam sekitar, dan kerja sama melalui bermain yang aman.",
                now - timedelta(days=3),
                Berita.Status.TERBIT,
            ),
            (
                "Kegiatan Senam Pagi Bersama",
                "Anak-anak melatih kebugaran dan motorik melalui senam pagi.",
                "Senam pagi dilaksanakan dengan gerakan sederhana, lagu anak, dan permainan agar anak tetap ceria.",
                now - timedelta(days=5),
                Berita.Status.TERBIT,
            ),
            (
                "Pekan Kreativitas dan Seni",
                "Anak menunjukkan hasil karya dari kegiatan seni dan kerajinan.",
                "Kegiatan bertema kreativitas memberi kesempatan anak berekspresi melalui menggambar, mewarnai, dan membuat kerajinan.",
                now - timedelta(days=8),
                Berita.Status.TERBIT,
            ),
            (
                "Pembiasaan Doa dan Hafalan",
                "Kegiatan harian menumbuhkan kebiasaan baik dan hafalan surat pendek.",
                "Pembiasaan dilaksanakan secara bertahap dengan bimbingan guru dan suasana yang ramah.",
                now - timedelta(days=12),
                Berita.Status.TERBIT,
            ),
            (
                "Rencana Kunjungan Edukatif",
                "Konsep kunjungan edukatif yang menjadi contoh agenda sekolah.",
                "Rencana ini masih berupa konten demo dan belum menunjukkan jadwal resmi sekolah.",
                now - timedelta(hours=2),
                Berita.Status.DRAF,
            ),
            (
                "Pengumuman Tahun Ajaran Mendatang",
                "Pengumuman contoh untuk uji tampilan berita terjadwal.",
                "Informasi pada berita ini belum merupakan pengumuman resmi dan hanya digunakan untuk pengujian.",
                now + timedelta(days=7),
                Berita.Status.TERBIT,
            ),
        )
        for judul, ringkasan, isi, tanggal, status in berita_items:
            item, _ = Berita.objects.update_or_create(
                judul=judul,
                defaults={
                    "ringkasan": ringkasan,
                    "isi": isi,
                    "tanggal_terbit": tanggal,
                    "status": status,
                },
            )
            self.seed_image(item, "gambar_sampul", "gambarhero1.png")

        agenda_items = (
            (
                "Rapat Orang Tua Peserta Didik",
                now + timedelta(days=7),
                "Aula TK Aisyiyah 1 Makamhaji",
                "Agenda demo untuk koordinasi kegiatan dan informasi sekolah.",
            ),
            (
                "Pentas Kreativitas Anak",
                now + timedelta(days=21),
                "Halaman Sekolah",
                "Agenda demo menampilkan karya, musik, dan gerak peserta didik.",
            ),
            (
                "Senam dan Jalan Sehat",
                now - timedelta(days=14),
                "Lingkungan Sekolah",
                "Agenda selesai yang digunakan sebagai data uji tampilan.",
            ),
        )
        for nama, waktu_mulai, tempat, keterangan in agenda_items:
            Agenda.objects.update_or_create(
                nama_kegiatan=nama,
                defaults={
                    "waktu_mulai": waktu_mulai,
                    "tempat": tempat,
                    "keterangan": keterangan,
                },
            )

        tautan_items = (
            ("Website Muhammadiyah", "https://muhammadiyah.or.id", 1),
            ("Majelis Dikdasmen Muhammadiyah", "https://dikdasmenppmuhammadiyah.org", 2),
            ("PDM Sukoharjo", "https://pdm-sukoharjo.or.id", 3),
        )
        for nama, url, urutan in tautan_items:
            TautanTerkait.objects.update_or_create(
                nama=nama,
                defaults={"url": url, "urutan": urutan},
            )

        Formulir.objects.update_or_create(
            judul="Pendaftaran Peserta Didik Baru",
            defaults={
                "deskripsi": "Formulir demo untuk uji coba halaman PPDB.",
                "url": "https://forms.google.com/",
                "status": Formulir.Status.AKTIF,
                "urutan": 1,
            },
        )

        self.stdout.write(self.style.SUCCESS(
            "Data demo TK Aisyiyah 1 Makamhaji berhasil dimuat. "
            "Data ini hanya untuk pengujian dan belum dapat dianggap sebagai data resmi."
        ))
