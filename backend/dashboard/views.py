from django.db.models import Sum
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from properties.models import Property, Unit
from tenants.models import Tenant
from leases.models import Lease
from payments.models import Payment
from maintenance.models import MaintenanceRequest


class DashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        total_properties = Property.objects.count()

        total_units = Unit.objects.count()

        occupied_units = Unit.objects.filter(
            status="OCCUPIED"
        ).count()

        vacant_units = Unit.objects.filter(
            status="VACANT"
        ).count()

        total_tenants = Tenant.objects.count()

        active_leases = Lease.objects.filter(
            status="ACTIVE"
        ).count()

        monthly_rent = Lease.objects.filter(
            status="ACTIVE"
        ).aggregate(
            total=Sum("monthly_rent")
        )["total"] or 0

        rent_collected = Payment.objects.filter(
            status="PAID"
        ).aggregate(
            total=Sum("amount")
        )["total"] or 0

        pending_payments = Payment.objects.filter(
            status="PENDING"
        ).aggregate(
            total=Sum("amount")
        )["total"] or 0

        overdue_payments = Payment.objects.filter(
            status="OVERDUE"
        ).aggregate(
            total=Sum("amount")
        )["total"] or 0

        open_maintenance = MaintenanceRequest.objects.filter(
            status="OPEN"
        ).count()

        in_progress_maintenance = MaintenanceRequest.objects.filter(
            status="IN_PROGRESS"
        ).count()

        return Response({
            "properties": {
                "total": total_properties,
            },

            "units": {
                "total": total_units,
                "occupied": occupied_units,
                "vacant": vacant_units,
            },

            "tenants": {
                "total": total_tenants,
            },

            "leases": {
                "active": active_leases,
                "monthly_rent": monthly_rent,
            },

            "payments": {
                "rent_collected": rent_collected,
                "pending": pending_payments,
                "overdue": overdue_payments,
            },

            "maintenance": {
                "open": open_maintenance,
                "in_progress": in_progress_maintenance,
            },
        })
