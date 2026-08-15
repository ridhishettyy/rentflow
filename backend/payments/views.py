from django_filters.rest_framework import DjangoFilterBackend

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError

from .models import Payment
from .serializers import PaymentSerializer


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.select_related(
        "lease",
        "lease__tenant",
        "lease__unit",
    ).all()

    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["status", "lease", "payment_method"]

    def perform_create(self, serializer):
        lease = serializer.validated_data["lease"]
        amount = serializer.validated_data["amount"]
        status = serializer.validated_data.get("status", "PENDING")
        due_date = serializer.validated_data["due_date"]
        transaction_reference = serializer.validated_data.get(
            "transaction_reference"
        )

        if amount <= 0:
            raise ValidationError(
                {"amount": "Payment amount must be greater than zero."}
            )

        if transaction_reference:
            if Payment.objects.filter(
                transaction_reference=transaction_reference
            ).exists():
                raise ValidationError(
                    {
                        "transaction_reference":
                        "This transaction reference already exists."
                    }
                )

        if status == "PAID":
            if Payment.objects.filter(
                lease=lease,
                due_date=due_date,
                status="PAID",
            ).exists():
                raise ValidationError(
                    {
                        "payment":
                        "A paid payment already exists for this lease and due date."
                    }
                )

        serializer.save()