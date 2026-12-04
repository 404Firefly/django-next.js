
from django.contrib.auth import get_user_model
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APITestCase

from .models import Berita, Formulir, PesanMasuk


User = get_user_model()


class PublicAPITest(APITestCase):
    def setUp(self):
        # Membuat berita terbit dan draf untuk pengujian.
        Berita.objects.create(
            judul="Kegiatan Sekolah",
            isi="Berita kegiatan sekolah.",
            tanggal_terbit=timezone.now(),
            status=Berita.Status.TERBIT,
        )

        Berita.objects.create(
            judul="Rencana Kegiatan",
            isi="Berita yang masih berupa draf.",
            tanggal_terbit=timezone.now(),
            status=Berita.Status.DRAF,
        )

        Formulir.objects.create(
            judul="Pendaftaran Siswa Baru",
            url="https://forms.google.com/pendaftaran",
            status=Formulir.Status.AKTIF,
        )

        Formulir.objects.create(
            judul="Formulir Lama",
            url="https://forms.google.com/lama",
            status=Formulir.Status.NONAKTIF,
        )

    def test_public_only_sees_published_news(self):
        response = self.client.get("/api/berita/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        titles = [
            item["judul"]
            for item in response.data["results"]
        ]

        self.assertIn("Kegiatan Sekolah", titles)
        self.assertNotIn("Rencana Kegiatan", titles)

    def test_public_only_sees_active_forms(self):
        response = self.client.get("/api/formulir/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        titles = [
            item["judul"]
            for item in response.data["results"]
        ]

        self.assertIn("Pendaftaran Siswa Baru", titles)
        self.assertNotIn("Formulir Lama", titles)

    def test_visitor_can_send_message(self):
        payload = {
            "nama": "Pengunjung",
            "email": "pengunjung@example.com",
            "subjek": "Pertanyaan pendaftaran",
            "pesan": "Bagaimana cara mendaftar?",
        }

        response = self.client.post(
            "/api/pesan/",
            payload,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(PesanMasuk.objects.count(), 1)


class AdminAPITest(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username="admin_test",
            password="password-test-123",
            is_staff=True,
        )

    def test_visitor_cannot_access_admin_api(self):
        response = self.client.get("/api/admin/berita/")

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )

    def test_admin_can_access_admin_api(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get("/api/admin/berita/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_admin_can_create_news(self):
        self.client.force_authenticate(user=self.admin)

        payload = {
            "judul": "Berita Baru",
            "isi": "Isi berita untuk pengujian.",
            "tanggal_terbit": timezone.now().isoformat(),
            "status": Berita.Status.DRAF,
        }

        response = self.client.post(
            "/api/admin/berita/",
            payload,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertTrue(
            Berita.objects.filter(judul="Berita Baru").exists()
        )
