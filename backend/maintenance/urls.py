from rest_framework.routers import DefaultRouter

from .views import MaintenanceRequestViewSet


router = DefaultRouter()

router.register(
    "maintenance",
    MaintenanceRequestViewSet
)

urlpatterns = router.urls