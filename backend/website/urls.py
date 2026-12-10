from django.urls import include, path
from rest_framework.routers import DefaultRouter
from . import admin_views

from . import views

kelola_router = DefaultRouter()
public_router = DefaultRouter()

public_router.register(
    "pengurus",
    views.PengurusViewSet,
    basename="pengurus",
)
public_router.register(
    "layanan",
    views.LayananViewSet,
    basename="layanan",
)
public_router.register(
    "berita",
    views.BeritaViewSet,
    basename="berita",
)
public_router.register(
    "agenda",
    views.AgendaViewSet,
    basename="agenda",
)
public_router.register(
    "pesan",
    views.PesanMasukCreateViewSet,
    basename="pesan",
)
public_router.register(
    "tautan",
    views.TautanTerkaitViewSet,
    basename="tautan",
)
public_router.register(
    "formulir",
    views.FormulirViewSet,
    basename="formulir",
)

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
    path(
        "profil/",
        views.ProfilView.as_view(),
        name="profil",
    ),
    path("", include(public_router.urls)),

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
]
