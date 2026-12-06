
from django.core.management.base import BaseCommand

from website.models import Profil


class Command(BaseCommand):
    help = "Mengisi atau memeriksa data awal website."

    def handle(self, *args, **options):
        _, dibuat = Profil.objects.get_or_create(
            singleton=1,
            defaults={
                "nama": "TK Aisyiyah",
                "nama_singkat": "TK ABA",
                "jenis": Profil.Jenis.PENDIDIKAN,
                "tagline": "Mendidik dengan iman dan ilmu.",
                "tentang": "Data profil contoh yang perlu dilengkapi.",
                "sejarah": "",
                "visi": "",
                "misi": "",
            },
        )

        if dibuat:
            self.stdout.write(
                self.style.SUCCESS("Data profil contoh berhasil dibuat.")
            )
        else:
            self.stdout.write(
                self.style.SUCCESS("Data profil sudah tersedia.")
            )

        self.stdout.write(
            self.style.WARNING(
                "Lengkapi profil menggunakan informasi organisasi "
                "yang sudah diverifikasi."
            )
        )
