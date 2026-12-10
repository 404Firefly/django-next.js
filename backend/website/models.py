from django.db import models
from django.utils.text import slugify
from django.utils import timezone

from .validators import validate_image_size


class Profil(models.Model):
    class Jenis(models.TextChoices):
        PRM = "PRM", "Pimpinan Ranting Muhammadiyah"
        PENDIDIKAN = "AUM_PENDIDIKAN", "AUM Pendidikan"
        KESEHATAN = "AUM_KESEHATAN", "AUM Kesehatan"
        SOSIAL = "AUM_SOSIAL", "AUM Sosial"
        EKONOMI = "AUM_EKONOMI", "AUM Ekonomi"
        LAINNYA = "AUM_LAINNYA", "AUM Lainnya"

    singleton = models.PositiveSmallIntegerField(
        default=1,
        unique=True,
        editable=False,
    )

    nama = models.CharField(max_length=200, blank=True)
    nama_singkat = models.CharField(max_length=100, blank=True)
    jenis = models.CharField(
        max_length=30,
        choices=Jenis.choices,
        default=Jenis.PENDIDIKAN,
    )
    organisasi_induk = models.CharField(max_length=200, blank=True)

    tagline = models.CharField(max_length=255, blank=True)
    tentang = models.TextField(blank=True)
    sejarah = models.TextField(blank=True)
    visi = models.TextField(blank=True)
    misi = models.TextField(
        blank=True,
        help_text="Tuliskan satu misi pada setiap baris.",
    )

    alamat = models.TextField(blank=True)
    telepon = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    jam_layanan = models.CharField(max_length=200, blank=True)
    gambar_utama = models.ImageField(
        upload_to="profil/",
        blank=True,
        null=True,
        validators=[validate_image_size],
    )
    statistik_1_label = models.CharField(max_length=100, blank=True)
    statistik_1_nilai = models.CharField(max_length=50, blank=True)
    statistik_2_label = models.CharField(max_length=100, blank=True)
    statistik_2_nilai = models.CharField(max_length=50, blank=True)
    statistik_3_label = models.CharField(max_length=100, blank=True)
    statistik_3_nilai = models.CharField(max_length=50, blank=True)

    class Meta:
        verbose_name = "Profil"
        verbose_name_plural = "Profil"

    def __str__(self):
        return self.nama or "Profil Organisasi"


class Pengurus(models.Model):
    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=30, blank=True)
    foto = models.ImageField(
        upload_to="pengurus/",
        blank=True,
        null=True,
        validators=[validate_image_size],
    )
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "Pengurus"
        verbose_name_plural = "Pengurus"

    def __str__(self):
        return f"{self.nama} - {self.jabatan}"


class Layanan(models.Model):
    nama = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300, blank=True)
    deskripsi = models.TextField(blank=True)
    gambar = models.ImageField(
        upload_to="layanan/",
        blank=True,
        null=True,
        validators=[validate_image_size],
    )
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "Layanan/Program"
        verbose_name_plural = "Layanan/Program"

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.nama) or "layanan"
            candidate = base_slug
            number = 2

            while Layanan.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f"{base_slug}-{number}"
                number += 1

            self.slug = candidate

        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama

class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        return self.filter(
            status="PUBLISHED",
            tanggal_terbit__lte=timezone.now(),
        )


class BeritaManager(models.Manager):
    def get_queryset(self):
        return BeritaQuerySet(self.model, using=self._db)

    def terbit(self):
        return self.get_queryset().terbit()

class Berita(models.Model):
    objects = BeritaManager()
    
    class Status(models.TextChoices):
        DRAF = "DRAFT", "Draf"
        TERBIT = "PUBLISHED", "Terbit"

    judul = models.CharField(max_length=250)
    slug = models.SlugField(max_length=270, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300, blank=True)
    isi = models.TextField()
    gambar_sampul = models.ImageField(
        upload_to="berita/",
        blank=True,
        null=True,
        validators=[validate_image_size],
    )
    tanggal_terbit = models.DateTimeField()
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.DRAF,
    )
    dibuat_pada = models.DateTimeField(auto_now_add=True)
    diperbarui_pada = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-tanggal_terbit"]
        verbose_name = "Berita"
        verbose_name_plural = "Berita"

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.judul) or "berita"
            candidate = base_slug
            number = 2

            while Berita.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f"{base_slug}-{number}"
                number += 1

            self.slug = candidate

        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul


class Agenda(models.Model):
    nama_kegiatan = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=200, blank=True)
    keterangan = models.TextField(blank=True)

    class Meta:
        ordering = ["waktu_mulai"]
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda"

    def __str__(self):
        return self.nama_kegiatan


class PesanMasuk(models.Model):
    nama = models.CharField(max_length=150)
    email = models.EmailField()
    subjek = models.CharField(max_length=200)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-waktu_kirim"]
        verbose_name = "Pesan Masuk"
        verbose_name_plural = "Pesan Masuk"

    def __str__(self):
        return f"{self.subjek} - {self.nama}"


class TautanTerkait(models.Model):
    nama = models.CharField(max_length=150)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "Tautan Terkait"
        verbose_name_plural = "Tautan Terkait"

    def __str__(self):
        return self.nama
    
class Formulir(models.Model):
    class Status(models.TextChoices):
        AKTIF = "ACTIVE", "Aktif"
        NONAKTIF = "INACTIVE", "Nonaktif"

    judul = models.CharField(max_length=200)
    deskripsi = models.TextField(blank=True)
    url = models.URLField()
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.AKTIF,
    )
    urutan = models.PositiveIntegerField(default=0)
    dibuat_pada = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["urutan", "judul"]
        verbose_name = "Formulir"
        verbose_name_plural = "Formulir"

    def __str__(self):
        return self.judul