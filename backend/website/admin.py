
from django.contrib import admin

from .models import (
    Profil,
    Pengurus,
    Layanan,
    Berita,
    Agenda,
    PesanMasuk,
    TautanTerkait,
    Formulir,
)


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "jenis", "organisasi_induk")

    def has_add_permission(self, request):
        # Hanya boleh ada satu profil.
        return not Profil.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    search_fields = ("nama", "jabatan")
    list_filter = ("periode",)
    ordering = ("urutan", "nama")


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "slug", "urutan")
    search_fields = ("nama", "ringkasan")
    prepopulated_fields = {"slug": ("nama",)}
    ordering = ("urutan", "nama")


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "status", "tanggal_terbit")
    search_fields = ("judul", "ringkasan", "isi")
    list_filter = ("status", "tanggal_terbit")
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal_terbit"


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama_kegiatan", "waktu_mulai", "tempat")
    search_fields = ("nama_kegiatan", "tempat")
    list_filter = ("waktu_mulai",)
    date_hierarchy = "waktu_mulai"


@admin.register(PesanMasuk)
class PesanMasukAdmin(admin.ModelAdmin):
    list_display = ("nama", "subjek", "email", "waktu_kirim", "sudah_dibaca")
    search_fields = ("nama", "email", "subjek", "pesan")
    list_filter = ("sudah_dibaca", "waktu_kirim")
    readonly_fields = (
        "nama",
        "email",
        "subjek",
        "pesan",
        "waktu_kirim",
        "sudah_dibaca",
    )

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(TautanTerkait)
class TautanTerkaitAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
    search_fields = ("nama",)
    ordering = ("urutan", "nama")


@admin.register(Formulir)
class FormulirAdmin(admin.ModelAdmin):
    list_display = ("judul", "url", "status", "urutan")
    search_fields = ("judul", "deskripsi")
    list_filter = ("status",)
    ordering = ("urutan", "judul")


admin.site.site_header = "Admin Website TK Aisyiyah"
admin.site.site_title = "Website TK Aisyiyah"
admin.site.index_title = "Pengelolaan Konten Website"
