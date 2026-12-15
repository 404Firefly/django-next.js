from datetime import timedelta
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.management import call_command
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase, override_settings
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APITestCase

from .models import (
    Berita,
    Formulir,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
)
from .validators import (
    MAX_IMAGE_UPLOAD_SIZE,
    validate_image_size,
)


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
                
    def test_profile_endpoint_returns_one_object(self):
        response = self.client.get("/api/profil/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["nama"], "Organisasi Uji")

    def test_public_service_detail_uses_slug(self):
        service = Layanan.objects.get(nama="Program sekolah")

        response = self.client.get(f"/api/layanan/{service.slug}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["slug"], service.slug)

    def test_public_news_detail_uses_slug(self):
        article = Berita.objects.get(judul="Kegiatan Sekolah")

        response = self.client.get(f"/api/berita/{article.slug}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["slug"], article.slug)

    def setUp(self):
        Profil.objects.create(
            nama="Organisasi Uji",
            nama_singkat="OU",
        )
        Layanan.objects.create(nama="Program sekolah")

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
    admin_password = "password-test-123"

    def setUp(self):
        self.admin = User.objects.create_user(
            username="admin_test",
            password=self.admin_password,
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

    def test_admin_profile_endpoint_returns_404_when_profile_is_missing(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get("/api/kelola/profil/")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_admin_can_create_news(self):
        token_response = self.client.post(
            "/api/auth/token/",
            {
                "username": "admin_test",
                "password": self.admin_password,
            },
            format="json",
        )

        self.assertEqual(token_response.status_code, status.HTTP_200_OK)
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {token_response.data['access']}"
        )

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

    def test_non_staff_jwt_cannot_access_admin_api(self):
        User.objects.create_user(
            username="user_jwt_test",
            password=self.admin_password,
            is_staff=False,
        )
        token_response = self.client.post(
            "/api/auth/token/",
            {
                "username": "user_jwt_test",
                "password": self.admin_password,
            },
            format="json",
        )

        self.assertEqual(token_response.status_code, status.HTTP_200_OK)
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {token_response.data['access']}"
        )

        response = self.client.get("/api/kelola/berita/")

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class SeedDataCommandTest(APITestCase):
    def test_seed_command_loads_demo_profile_and_content(self):
        call_command("seed_data")

        self.assertEqual(
            Profil.objects.filter(
                nama="TK Aisyiyah 1 Makamhaji",
            ).count(),
            1,
        )
        self.assertGreaterEqual(Layanan.objects.count(), 4)
        self.assertGreaterEqual(Berita.objects.count(), 6)


class LoginThrottleTest(APITestCase):
    def test_anonymous_login_attempts_are_throttled(self):
        cache.clear()
        self.addCleanup(cache.clear)

        for _ in range(5):
            response = self.client.post(
                "/api/auth/token/",
                {"username": "unknown", "password": "invalid"},
                format="json",
            )
            self.assertNotEqual(
                response.status_code,
                status.HTTP_429_TOO_MANY_REQUESTS,
            )

        response = self.client.post(
            "/api/auth/token/",
            {"username": "unknown", "password": "invalid"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_429_TOO_MANY_REQUESTS,
        )


class ImageValidationTest(SimpleTestCase):
    def test_image_upload_size_is_limited_to_four_megabytes(self):
        oversized_file = SimpleUploadedFile(
            "large.png",
            b"x" * (MAX_IMAGE_UPLOAD_SIZE + 1),
            content_type="image/png",
        )

        with self.assertRaises(DjangoValidationError):
            validate_image_size(oversized_file)

    def test_size_validator_is_attached_to_every_image_field(self):
        image_fields = (
            (Profil, "gambar_utama"),
            (Layanan, "gambar"),
            (Berita, "gambar_sampul"),
            (Pengurus, "foto"),
        )

        for model, field_name in image_fields:
            with self.subTest(model=model.__name__, field=field_name):
                validators = model._meta.get_field(field_name).validators
                self.assertIn(validate_image_size, validators)


class ImageLifecycleTest(APITestCase):
    def setUp(self):
        self.media_directory = TemporaryDirectory()
        self.override_media = override_settings(
            MEDIA_ROOT=self.media_directory.name,
        )
        self.override_media.enable()
        self.addCleanup(self.override_media.disable)
        self.addCleanup(self.media_directory.cleanup)

    @staticmethod
    def image_upload(name):
        image_buffer = BytesIO()
        Image.new("RGB", (1, 1), color="red").save(
            image_buffer,
            format="PNG",
        )
        return SimpleUploadedFile(
            name,
            image_buffer.getvalue(),
            content_type="image/png",
        )

    def test_replacing_image_removes_old_file_after_commit(self):
        profile = Profil.objects.create(nama="Organisasi Uji")
        profile.gambar_utama.save(
            "first.png",
            self.image_upload("first.png"),
            save=True,
        )
        old_path = profile.gambar_utama.path

        with self.captureOnCommitCallbacks(execute=True):
            profile.gambar_utama.save(
                "second.png",
                self.image_upload("second.png"),
                save=True,
            )

        self.assertFalse(Path(old_path).exists())
        self.assertTrue(Path(profile.gambar_utama.path).exists())

    def test_deleting_record_removes_unreferenced_image_after_commit(self):
        profile = Profil.objects.create(nama="Organisasi Uji")
        profile.gambar_utama.save(
            "profile.png",
            self.image_upload("profile.png"),
            save=True,
        )
        image_path = profile.gambar_utama.path

        with self.captureOnCommitCallbacks(execute=True):
            profile.delete()

        self.assertFalse(Path(image_path).exists())

    def test_shared_image_is_kept_while_another_record_references_it(self):
        profile = Profil.objects.create(nama="Organisasi Uji")
        profile.gambar_utama.save(
            "shared.png",
            self.image_upload("shared.png"),
            save=True,
        )
        image_path = profile.gambar_utama.path
        Layanan.objects.create(
            nama="Layanan Uji",
            gambar=profile.gambar_utama.name,
        )

        with self.captureOnCommitCallbacks(execute=True):
            profile.delete()

        self.assertTrue(Path(image_path).exists())