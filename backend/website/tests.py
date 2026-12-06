from datetime import timedelta
from django.contrib.auth import get_user_model
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APITestCase

from .models import Berita, Formulir, PesanMasuk


User = get_user_model()


class PublicAPITest(APITestCase):
    def test_all_public_endpoints_return_200(self):
        endpoints = [
            "/api/profil/",
            "/api/pengurus/",
            "/api/layanan/",
            "/api/berita/",
            "/api/agenda/",
            "/api/tautan/",
            "/api/formulir/",
        ]

        for endpoint in endpoints:
            with self.subTest(endpoint=endpoint):
                response = self.client.get(endpoint)

                self.assertEqual(
                    response.status_code,
                    status.HTTP_200_OK,
                    msg=f"Endpoint {endpoint} gagal diakses.",
                )
                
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

    def test_public_cannot_see_future_news(self):
        berita_mendatang = Berita.objects.create(
            judul="Berita Masa Depan",
            isi="Berita yang belum waktunya diterbitkan.",
            tanggal_terbit=timezone.now() + timedelta(days=1),
            status=Berita.Status.TERBIT,
        )

        response = self.client.get("/api/berita/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        titles = [
            item["judul"]
            for item in response.data["results"]
        ]

        self.assertNotIn(berita_mendatang.judul, titles)

    def test_public_cannot_access_draft_news_detail(self):
        berita = Berita.objects.get(
            judul="Rencana Kegiatan"
        )

        response = self.client.get(
            f"/api/berita/{berita.slug}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )


    def test_public_cannot_access_future_news_detail(self):
        berita = Berita.objects.create(
            judul="Berita Terjadwal",
            isi="Berita yang akan diterbitkan nanti.",
            tanggal_terbit=timezone.now() + timedelta(days=1),
            status=Berita.Status.TERBIT,
        )

        response = self.client.get(
            f"/api/berita/{berita.slug}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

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

    def test_visitor_cannot_send_invalid_message(self):
        payload = {
            "nama": "Pengunjung",
            "email": "pengunjung@example.com",
            "subjek": "Pertanyaan",
            "pesan": "Halo",
        }

        response = self.client.post(
            "/api/pesan/",
            payload,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(PesanMasuk.objects.count(), 0)

    def test_non_staff_cannot_access_admin_api(self):
        user = User.objects.create_user(
            username="user_test",
            password="password-test-123",
            is_staff=False,
        )

        self.client.force_authenticate(user=user)

        response = self.client.get("/api/kelola/berita/")

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_message_api_throttling(self):
        self.client.credentials(HTTP_X_FORWARDED_FOR="192.0.2.10")

        payload = {
            "nama": "Pengunjung",
            "email": "pengunjung@example.com",
            "subjek": "Pertanyaan pendaftaran",
            "pesan": "Saya ingin mengetahui informasi pendaftaran sekolah.",
        }

        responses = []

        for _ in range(6):
            response = self.client.post(
                "/api/pesan/",
                payload,
                format="json",
            )
            responses.append(response.status_code)

        self.assertEqual(
            responses[:5],
            [status.HTTP_201_CREATED] * 5,
        )

        self.assertEqual(
            responses[5],
            status.HTTP_429_TOO_MANY_REQUESTS,
        )



class AdminAPITest(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username="admin_test",
            password="password-test-123",
            is_staff=True,
        )

    def test_visitor_cannot_access_admin_api(self):
        response = self.client.get("/api/kelola/berita/")

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )

    def test_admin_can_access_admin_api(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get("/api/kelola/berita/")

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
            "/api/kelola/berita/",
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
    def test_admin_can_access_message_api(self):
        self.client.force_authenticate(user=self.admin)

        PesanMasuk.objects.create(
            nama="Pengunjung",
            email="pengunjung@example.com",
            subjek="Pertanyaan",
            pesan="Saya ingin bertanya tentang pendaftaran sekolah.",
        )

        response = self.client.get("/api/kelola/pesan/")

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )


    def test_admin_can_mark_message_as_read(self):
        self.client.force_authenticate(user=self.admin)

        pesan = PesanMasuk.objects.create(
            nama="Pengunjung",
            email="pengunjung@example.com",
            subjek="Pertanyaan",
            pesan="Saya ingin bertanya tentang pendaftaran sekolah.",
        )

        response = self.client.patch(
            f"/api/kelola/pesan/{pesan.id}/tandai_dibaca/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        pesan.refresh_from_db()

        self.assertTrue(pesan.sudah_dibaca)

    def test_admin_cannot_update_message_content(self):
        self.client.force_authenticate(user=self.admin)

        pesan = PesanMasuk.objects.create(
            nama="Pengunjung",
            email="pengunjung@example.com",
            subjek="Pertanyaan",
            pesan="Saya ingin bertanya tentang pendaftaran sekolah.",
        )

        response = self.client.patch(
            f"/api/kelola/pesan/{pesan.id}/",
            {
                "pesan": "Isi pesan diubah oleh admin.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_405_METHOD_NOT_ALLOWED,
        )

        pesan.refresh_from_db()

        self.assertEqual(
            pesan.pesan,
            "Saya ingin bertanya tentang pendaftaran sekolah.",
        )


    def test_admin_cannot_delete_message(self):
        self.client.force_authenticate(user=self.admin)

        pesan = PesanMasuk.objects.create(
            nama="Pengunjung",
            email="pengunjung@example.com",
            subjek="Pertanyaan",
            pesan="Saya ingin bertanya tentang pendaftaran sekolah.",
        )

        response = self.client.delete(
            f"/api/kelola/pesan/{pesan.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_405_METHOD_NOT_ALLOWED,
        )

        self.assertTrue(
            PesanMasuk.objects.filter(id=pesan.id).exists()
        )