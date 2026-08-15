from rest_framework import serializers
from .models import MaintenanceRequest


class MaintenanceRequestSerializer(serializers.ModelSerializer):
    tenant_name = serializers.CharField(
        source="tenant.__str__",
        read_only=True
    )

    unit_number = serializers.CharField(
        source="unit.unit_number",
        read_only=True
    )

    class Meta:
        model = MaintenanceRequest
        fields = [
            "id",
            "tenant",
            "tenant_name",
            "unit",
            "unit_number",
            "title",
            "description",
            "priority",
            "status",
            "assigned_to",
            "estimated_cost",
            "actual_cost",
            "resolved_at",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "tenant_name",
            "unit_number",
            "created_at",
            "updated_at",
        ]