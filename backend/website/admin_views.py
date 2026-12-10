from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import viewsets, generics
from rest_framework.permissions import IsAdminUser

from rest_framework.parsers import (
    JSONParser,
    FormParser,
    MultiPartParser,
)
from django.shortcuts import get_object_or_404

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

class ProfilAdminView(generics.RetrieveUpdateAPIView):
    queryset = Profil.objects.all()
    serializer_class = ProfilSerializer
    permission_classes = [IsAdminUser]
    parser_classes = [
        JSONParser,
        FormParser,
        MultiPartParser,
    ]

    def get_object(self):
        return get_object_or_404(Profil.objects.all().order_by("pk"))

class PengurusAdminViewSet(viewsets.ModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [IsAdminUser]
    parser_classes = [
    JSONParser,
    FormParser,
    MultiPartParser,]

class LayananAdminViewSet(viewsets.ModelViewSet):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = [IsAdminUser]
    parser_classes = [
    JSONParser,
    FormParser,
    MultiPartParser,]

class BeritaAdminViewSet(viewsets.ModelViewSet):
    queryset = Berita.objects.all()
    serializer_class = BeritaSerializer
    permission_classes = [IsAdminUser]
    parser_classes = [
    JSONParser,
    FormParser,
    MultiPartParser,]

class AgendaAdminViewSet(viewsets.ModelViewSet):
    queryset = Agenda.objects.all()
    serializer_class = AgendaSerializer
    permission_classes = [IsAdminUser]
    parser_classes = [
    JSONParser,
    FormParser,
    MultiPartParser,]

class PesanMasukAdminViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = PesanMasuk.objects.all().order_by("-waktu_kirim")
    serializer_class = PesanMasukSerializer
    permission_classes = [IsAdminUser]

    @action(detail=True, methods=["patch"])
    def tandai_dibaca(self, request, pk=None):
        pesan = self.get_object()
        pesan.sudah_dibaca = True
        pesan.save(update_fields=["sudah_dibaca"])

        serializer = self.get_serializer(pesan)
        return Response(serializer.data)

class TautanTerkaitAdminViewSet(viewsets.ModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    permission_classes = [IsAdminUser]
    parser_classes = [
    JSONParser,
    FormParser,
    MultiPartParser,]

class FormulirAdminViewSet(viewsets.ModelViewSet):
    queryset = Formulir.objects.all()
    serializer_class = FormulirSerializer
    permission_classes = [IsAdminUser]
    parser_classes = [
    JSONParser,
    FormParser,
    MultiPartParser,]
