from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    tenant_name = serializers.CharField(
        source="lease.tenant.__str__",
        read_only=True
    )

    unit_number = serializers.CharField(
        source="lease.unit.unit_number",
        read_only=True
    )

    class Meta:
        model = Payment
        fields = [
            "id",
            "lease",
            "tenant_name",
            "unit_number",
            "amount",
            "due_date",
            "payment_date",
            "status",
            "payment_method",
            "transaction_reference",
            "notes",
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