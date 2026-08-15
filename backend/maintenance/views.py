from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError

from .models import MaintenanceRequest
from .serializers import MaintenanceRequestSerializer


class MaintenanceRequestViewSet(viewsets.ModelViewSet):
    queryset = MaintenanceRequest.objects.select_related(
        "tenant",
        "unit",
    ).all()

    serializer_class = MaintenanceRequestSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["status", "priority", "unit", "tenant"]

    def perform_create(self, serializer):
        serializer.save(status="OPEN")

    def perform_update(self, serializer):
        maintenance_request = self.get_object()
        old_status = maintenance_request.status

        new_status = serializer.validated_data.get(
            "status",
            old_status,
        )

        valid_transitions = {
            "OPEN": ["OPEN", "IN_PROGRESS"],
            "IN_PROGRESS": ["IN_PROGRESS", "RESOLVED"],
            "RESOLVED": ["RESOLVED"],
        }

        if new_status not in valid_transitions.get(old_status, []):
            raise ValidationError(
                {
                    "status":
                    f"Invalid status transition: {old_status} → {new_status}."
                }
            )

        if new_status == "RESOLVED":
            serializer.save(
                status="RESOLVED",
                resolved_at=timezone.now(),
            )
        else:
            serializer.save()