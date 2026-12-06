from rest_framework import serializers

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


class AbsoluteImageField(serializers.ImageField):
    def to_representation(self, value):
        url = super().to_representation(value)

        if not url:
            return None

        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(url)

        return url

class ProfilSerializer(serializers.ModelSerializer):
    gambar_utama = AbsoluteImageField(
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Profil
        fields = "__all__"
        read_only_fields = ("id", "singleton")

class PengurusSerializer(serializers.ModelSerializer):
    foto = AbsoluteImageField(
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Pengurus
        fields = "__all__"

class LayananSerializer(serializers.ModelSerializer):
    gambar = AbsoluteImageField(
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Layanan
        fields = "__all__"

class BeritaSerializer(serializers.ModelSerializer):
    gambar_sampul = AbsoluteImageField(
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Berita
        fields = "__all__"
        read_only_fields = ("id", "dibuat_pada", "diperbarui_pada")

class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = "__all__"


class PesanMasukSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = "__all__"
        read_only_fields = (
            "id",
            "waktu_kirim",
            "sudah_dibaca",
        )
    def validate_pesan(self, value):
        if len(value.strip()) < 20:
            raise serializers.ValidationError(
                "Pesan harus berisi minimal 20 karakter."
            )

        return value
        


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = "__all__"


class FormulirSerializer(serializers.ModelSerializer):
    class Meta:
        model = Formulir
        fields = "__all__"
        read_only_fields = ("id", "dibuat_pada")
