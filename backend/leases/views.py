from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError

from .models import Lease
from .serializers import LeaseSerializer


class LeaseViewSet(viewsets.ModelViewSet):
    queryset = Lease.objects.select_related(
        "tenant",
        "unit",
    ).all()

    serializer_class = LeaseSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        unit = serializer.validated_data["unit"]
        status = serializer.validated_data.get("status", "ACTIVE")

        if status == "ACTIVE" and unit.status == "OCCUPIED":
            raise ValidationError(
                {"unit": "This unit is already occupied."}
            )

        new_lease = serializer.save()

        if new_lease.status == "ACTIVE":
            new_lease.unit.status = "OCCUPIED"
            new_lease.unit.save(update_fields=["status"])

    def perform_update(self, serializer):
        old_lease = self.get_object()
        old_unit = old_lease.unit

        updated_lease = serializer.save()

        if updated_lease.status == "ACTIVE":
            updated_lease.unit.status = "OCCUPIED"
            updated_lease.unit.save(update_fields=["status"])

        elif updated_lease.status in ["EXPIRED", "TERMINATED"]:
            updated_lease.unit.status = "VACANT"
            updated_lease.unit.save(update_fields=["status"])

        if (
            old_unit != updated_lease.unit
            and updated_lease.status == "ACTIVE"
        ):
            old_unit.status = "VACANT"
            old_unit.save(update_fields=["status"])