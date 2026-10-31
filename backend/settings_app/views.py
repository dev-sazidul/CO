from decimal import Decimal
from rest_framework import status, permissions, views
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Sum, Count
from django.utils import timezone
from django.contrib.auth import get_user_model
from .models import PaymentSetting, WebsiteSetting, AdminActivityLog
from .serializers import (
    PaymentSettingSerializer, WebsiteSettingSerializer, AdminActivityLogSerializer
)
from purchases.models import CryptoPurchase, PurchaseStatus
from redemptions.models import RedemptionRequest, RedemptionStatus
from cryptos.models import Cryptocurrency, UserVirtualBalance

User = get_user_model()

class PublicPaymentSettingsView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        settings = PaymentSetting.objects.filter(is_active=True).order_by('order')
        serializer = PaymentSettingSerializer(settings, many=True)
        return Response(serializer.data)

class PublicWebsiteSettingsView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        setting = WebsiteSetting.get_settings()
        serializer = WebsiteSettingSerializer(setting)
        return Response(serializer.data)

class AdminPaymentSettingsListCreateView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        settings = PaymentSetting.objects.all().order_by('order')
        serializer = PaymentSettingSerializer(settings, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = PaymentSettingSerializer(data=request.data)
        if serializer.is_valid():
            item = serializer.save()
            AdminActivityLog.objects.create(
                admin_user=request.user,
                action='CREATE_PAYMENT_SETTING',
                target_type='PaymentSetting',
                target_id=str(item.id),
                details=f"Created payment method {item.method_name} ({item.account_id})"
            )
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AdminPaymentSettingDetailView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request, pk):
        item = get_object_or_404(PaymentSetting, pk=pk)
        return Response(PaymentSettingSerializer(item).data)

    def patch(self, request, pk):
        item = get_object_or_404(PaymentSetting, pk=pk)
        serializer = PaymentSettingSerializer(item, data=request.data, partial=True)
        if serializer.is_valid():
            updated = serializer.save()
            AdminActivityLog.objects.create(
                admin_user=request.user,
                action='UPDATE_PAYMENT_SETTING',
                target_type='PaymentSetting',
                target_id=str(item.id),
                details=f"Updated payment setting: {updated.method_name}"
            )
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        item = get_object_or_404(PaymentSetting, pk=pk)
        name = item.method_name
        item.delete()
        AdminActivityLog.objects.create(
            admin_user=request.user,
            action='DELETE_PAYMENT_SETTING',
            target_type='PaymentSetting',
            target_id=str(pk),
            details=f"Deleted payment setting: {name}"
        )
        return Response(status=status.HTTP_204_NO_CONTENT)

class AdminWebsiteSettingsView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        setting = WebsiteSetting.get_settings()
        return Response(WebsiteSettingSerializer(setting).data)

    def patch(self, request):
        setting = WebsiteSetting.get_settings()
        serializer = WebsiteSettingSerializer(setting, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            AdminActivityLog.objects.create(
                admin_user=request.user,
                action='UPDATE_WEBSITE_SETTINGS',
                target_type='WebsiteSetting',
                target_id=str(setting.id),
                details="Updated platform website settings and disclaimers."
            )
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AdminActivityLogsListView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        logs = AdminActivityLog.objects.all().select_related('admin_user').order_by('-created_at')
        serializer = AdminActivityLogSerializer(logs[:100], many=True)
        return Response(serializer.data)

class AdminAnalyticsOverviewView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        now = timezone.now()
        last_24h = now - timezone.timedelta(hours=24)

        total_users = User.objects.count()
        pending_purchases = CryptoPurchase.objects.filter(status=PurchaseStatus.PENDING).count()
        approved_purchases = CryptoPurchase.objects.filter(status=PurchaseStatus.APPROVED).count()
        rejected_purchases = CryptoPurchase.objects.filter(status=PurchaseStatus.REJECTED).count()
        
        pending_redemptions = RedemptionRequest.objects.filter(status=RedemptionStatus.PENDING).count()
        approved_redemptions = RedemptionRequest.objects.filter(status=RedemptionStatus.APPROVED).count()

        total_approved_usd = CryptoPurchase.objects.filter(status=PurchaseStatus.APPROVED).aggregate(
            total=Sum('usd_amount')
        )['total'] or Decimal('0.00')

        purchases_24h_usd = CryptoPurchase.objects.filter(
            status=PurchaseStatus.APPROVED,
            reviewed_at__gte=last_24h
        ).aggregate(total=Sum('usd_amount'))['total'] or Decimal('0.00')

        # Total platform virtual portfolio valuation
        user_balances = UserVirtualBalance.objects.select_related('crypto').all()
        total_platform_virtual_usd = sum(bal.value_usd for bal in user_balances)

        # Asset distribution across the 15 cryptos
        distribution = []
        cryptos = Cryptocurrency.objects.all().order_by('order')
        for c in cryptos:
            total_coin_held = UserVirtualBalance.objects.filter(crypto=c).aggregate(total=Sum('balance'))['total'] or Decimal('0.0')
            val = round(total_coin_held * c.price_usd, 2)
            distribution.append({
                'symbol': c.symbol,
                'name': c.name,
                'price_usd': str(c.price_usd),
                'total_held': str(total_coin_held),
                'value_usd': float(val),
                'color': c.color
            })

        return Response({
            'total_users': total_users,
            'pending_purchases': pending_purchases,
            'approved_purchases': approved_purchases,
            'rejected_purchases': rejected_purchases,
            'pending_redemptions': pending_redemptions,
            'approved_redemptions': approved_redemptions,
            'total_approved_volume_usd': float(total_approved_usd),
            'volume_24h_usd': float(purchases_24h_usd),
            'total_platform_virtual_usd': float(total_platform_virtual_usd),
            'asset_distribution': distribution
        })
