from django.urls import include, path
from rest_framework.routers import DefaultRouter
from . import admin_views

from . import views

kelola_router = DefaultRouter()

kelola_router.register(
    "pengurus",
    admin_views.PengurusAdminViewSet,
    basename="kelola-pengurus",
)
kelola_router.register(
    "layanan",
    admin_views.LayananAdminViewSet,
    basename="kelola-layanan",
)
kelola_router.register(
    "berita",
    admin_views.BeritaAdminViewSet,
    basename="kelola-berita",
)
kelola_router.register(
    "agenda",
    admin_views.AgendaAdminViewSet,
    basename="kelola-agenda",
)
kelola_router.register(
    "pesan",
    admin_views.PesanMasukAdminViewSet,
    basename="kelola-pesan",
)
kelola_router.register(
    "tautan",
    admin_views.TautanTerkaitAdminViewSet,
    basename="kelola-tautan",
)
kelola_router.register(
    "formulir",
    admin_views.FormulirAdminViewSet,
    basename="kelola-formulir",
)

urlpatterns = [
    # API khusus administrator
    path(
        "kelola/profil/",
        admin_views.ProfilAdminView.as_view(),
        name="kelola-profil",
    ),
    path(
        "kelola/",
        include(kelola_router.urls),
    ),
    
    # Profil sekolah
    path(
        "profil/",
        views.ProfilView.as_view(),
        name="profil",
    ),

    # Pengurus
    path(
        "pengurus/",
        views.PengurusListView.as_view(),
        name="pengurus",
    ),

    # Layanan dan program
    path(
        "layanan/",
        views.LayananListView.as_view(),
        name="layanan",
    ),

    path(
        "layanan/<slug:slug>/",
        views.LayananDetailView.as_view(),
        name="layanan-detail",
    ),

    # Berita
    path(
        "berita/",
        views.BeritaListView.as_view(),
        name="berita",
    ),
    path(
        "berita/<slug:slug>/",
        views.BeritaDetailView.as_view(),
        name="berita-detail",
    ),

    # Agenda
    path(
        "agenda/",
        views.AgendaListView.as_view(),
        name="agenda",
    ),

    # Pesan masuk
    path(
        "pesan/",
        views.PesanMasukCreateView.as_view(),
        name="pesan",
    ),

    # Tautan terkait
    path(
        "tautan/",
        views.TautanTerkaitListView.as_view(),
        name="tautan",
    ),

    # Formulir Google Form
    path(
        "formulir/",
        views.FormulirListView.as_view(),
        name="formulir",
    ),
]
