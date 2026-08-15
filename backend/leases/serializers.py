from rest_framework import serializers
from .models import Lease


class LeaseSerializer(serializers.ModelSerializer):
    tenant_name = serializers.CharField(
        source="tenant.__str__",
        read_only=True
    )

    unit_number = serializers.CharField(
        source="unit.unit_number",
        read_only=True
    )

    class Meta:
        model = Lease
        fields = [
            "id",
            "tenant",
            "tenant_name",
            "unit",
            "unit_number",
            "start_date",
            "end_date",
            "monthly_rent",
            "security_deposit",
            "status",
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

    def validate(self, data):
        if data["end_date"] <= data["start_date"]:
            raise serializers.ValidationError(
                "End date must be after start date."
            )

        return data