
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Mengisi data riil yang telah diverifikasi."

    def handle(self, *args, **options):
        raise CommandError(
            "Seed data riil belum tersedia. Lengkapi command ini hanya "
            "dengan data organisasi yang sudah diverifikasi; data contoh "
            "tidak akan dibuat."
        )
