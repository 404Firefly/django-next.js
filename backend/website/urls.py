from django.urls import include, path
from rest_framework.routers import DefaultRouter
from . import admin_views

from . import views

admin_router = DefaultRouter()

admin_router.register(
    "pengurus",
    admin_views.PengurusAdminViewSet,
    basename="admin-pengurus",
)
admin_router.register(
    "layanan",
    admin_views.LayananAdminViewSet,
    basename="admin-layanan",
)
admin_router.register(
    "berita",
    admin_views.BeritaAdminViewSet,
    basename="admin-berita",
)
admin_router.register(
    "agenda",
    admin_views.AgendaAdminViewSet,
    basename="admin-agenda",
)
admin_router.register(
    "pesan",
    admin_views.PesanMasukAdminViewSet,
    basename="admin-pesan",
)
admin_router.register(
    "tautan",
    admin_views.TautanTerkaitAdminViewSet,
    basename="admin-tautan",
)
admin_router.register(
    "formulir",
    admin_views.FormulirAdminViewSet,
    basename="admin-formulir",
)

urlpatterns = [
    # API khusus administrator
    path(
        "admin/profil/",
        admin_views.ProfilAdminView.as_view(),
        name="admin-profil",
    ),
    path(
        "admin/",
        include(admin_router.urls),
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
