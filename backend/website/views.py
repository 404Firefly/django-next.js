from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from django.shortcuts import get_object_or_404
from rest_framework import generics, mixins, viewsets
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import AllowAny
from rest_framework.throttling import AnonRateThrottle

from .permissions import IsStaffOrReadOnly
from .pagination import BeritaPagination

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

from .serializers import (
    ProfilSerializer,
    PengurusSerializer,
    LayananSerializer,
    BeritaSerializer,
    AgendaSerializer,
    PesanMasukSerializer,
    TautanTerkaitSerializer,
    FormulirSerializer,
)


# API PROFIL
class ProfilView(generics.RetrieveAPIView):
    queryset = Profil.objects.all()
    serializer_class = ProfilSerializer
    authentication_classes = []
    permission_classes = [IsStaffOrReadOnly]

    def get_object(self):
        return get_object_or_404(self.get_queryset().order_by("pk"))


# API PENGURUS
class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    authentication_classes = []
    permission_classes = [IsStaffOrReadOnly]
    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]
    search_fields = ["nama", "jabatan"]
    filterset_fields = ["periode"]
    ordering_fields = ["nama", "urutan"]


# API LAYANAN
class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    authentication_classes = []
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"
    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]
    search_fields = ["nama", "ringkasan", "deskripsi"]
    ordering_fields = ["nama", "urutan"]

# API BERITA
class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BeritaSerializer
    authentication_classes = []
    permission_classes = [IsStaffOrReadOnly]
    pagination_class = BeritaPagination

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    search_fields = ["judul", "ringkasan", "isi"]
    filterset_fields = ["status"]
    ordering_fields = ["judul", "tanggal_terbit"]
    lookup_field = "slug"

    def get_queryset(self):
        return Berita.objects.terbit()


# API AGENDA
class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AgendaSerializer
    authentication_classes = []
    permission_classes = [IsStaffOrReadOnly]

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    search_fields = ["nama_kegiatan", "tempat", "keterangan"]
    ordering_fields = ["nama_kegiatan", "waktu_mulai"]

    def get_queryset(self):
        queryset = Agenda.objects.all()

        waktu = self.request.query_params.get("waktu")
        sekarang = timezone.now()

        if waktu == "akan-datang":
            queryset = queryset.filter(
                waktu_mulai__gte=sekarang
            ).order_by("waktu_mulai")

        elif waktu == "selesai":
            queryset = queryset.filter(
                waktu_mulai__lt=sekarang
            ).order_by("-waktu_mulai")

        return queryset

# API PESAN MASUK
class PesanMasukCreateViewSet(
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = PesanMasukSerializer
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]


# API TAUTAN TERKAIT
class TautanTerkaitViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    authentication_classes = []
    permission_classes = [IsStaffOrReadOnly]


# API FORMULIR GOOGLE FORM
class FormulirViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Formulir.objects.filter(
        status=Formulir.Status.AKTIF
    )
    serializer_class = FormulirSerializer
    authentication_classes = []
    permission_classes = [IsStaffOrReadOnly]
    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]
    search_fields = ["judul", "deskripsi"]
    ordering_fields = ["judul", "urutan"]


