from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import AllowAny
from rest_framework.throttling import AnonRateThrottle
from .permissions import IsStaffOrReadOnly
from .pagination import BeritaPagination
from django.utils import timezone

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
    serializer_class = ProfilSerializer
    permission_classes = [IsStaffOrReadOnly]

    def get_object(self):
        return Profil.objects.first()


# API PENGURUS
class PengurusListView(generics.ListAPIView):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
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
class LayananListView(generics.ListAPIView):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = [IsStaffOrReadOnly]
    filter_backends = [
    DjangoFilterBackend,
    SearchFilter,
    OrderingFilter,
]
    search_fields = ["nama", "ringkasan", "deskripsi"]
    ordering_fields = ["nama", "urutan"]

class LayananDetailView(generics.RetrieveAPIView):
    serializer_class = LayananSerializer
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"

    def get_queryset(self):
        return Layanan.objects.all()

# API BERITA
class BeritaListView(generics.ListAPIView):
    serializer_class = BeritaSerializer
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

    def get_queryset(self):
        return Berita.objects.terbit()

class BeritaDetailView(generics.RetrieveAPIView):
    serializer_class = BeritaSerializer
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"

    def get_queryset(self):
        return Berita.objects.terbit()

# API AGENDA
class AgendaListView(generics.ListAPIView):
    serializer_class = AgendaSerializer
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
class PesanMasukCreateView(generics.CreateAPIView):
    serializer_class = PesanMasukSerializer
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]


# API TAUTAN TERKAIT
class TautanTerkaitListView(generics.ListAPIView):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    permission_classes = [IsStaffOrReadOnly]


# API FORMULIR GOOGLE FORM
class FormulirListView(generics.ListAPIView):
    queryset = Formulir.objects.filter(
        status=Formulir.Status.AKTIF
    )
    serializer_class = FormulirSerializer
    permission_classes = [IsStaffOrReadOnly]
    filter_backends = [
    DjangoFilterBackend,
    SearchFilter,
    OrderingFilter,
]
    search_fields = ["judul", "deskripsi"]
    ordering_fields = ["judul", "urutan"]


