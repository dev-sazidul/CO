from decimal import Decimal
from rest_framework import status, permissions, views
from rest_framework.response import Response
from django.db import transaction
from django.utils import timezone
from django.shortcuts import get_object_or_404
from .models import CryptoPurchase, PurchaseStatus
from .serializers import CryptoPurchaseSerializer, AdminPurchaseReviewSerializer
from cryptos.models import Cryptocurrency, UserVirtualBalance
from transactions.models import TransactionLedger, TransactionType
from notifications.models import Notification
from settings_app.models import AdminActivityLog, PaymentSetting

class UserPurchaseListCreateView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        purchases = CryptoPurchase.objects.filter(user=request.user).select_related('crypto').order_by('-created_at')
        serializer = CryptoPurchaseSerializer(purchases, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        serializer = CryptoPurchaseSerializer(data=request.data, context={'request': request})
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        crypto = serializer.validated_data['crypto']
        usd_amount = serializer.validated_data['usd_amount']
        
        if not crypto.is_buy_enabled:
            return Response({'detail': f'Purchasing for {crypto.symbol} is currently disabled by administrator.'}, status=status.HTTP_400_BAD_REQUEST)

        # Snapshot current admin configured price
        exchange_rate = crypto.price_usd
        if exchange_rate <= 0:
            return Response({'detail': 'Price not set for this cryptocurrency.'}, status=status.HTTP_400_BAD_REQUEST)

        crypto_amount = round(usd_amount / exchange_rate, 8)
        
        # Payment details
        payment_method = request.data.get('payment_method', 'Payoneer Direct')
        payment_account_id = request.data.get('payment_account_id', '')

        purchase = serializer.save(
            user=request.user,
            crypto_amount=crypto_amount,
            exchange_rate=exchange_rate,
            payment_method=payment_method,
            payment_account_id=payment_account_id,
            status=PurchaseStatus.PENDING
        )

        # Notify user
        Notification.objects.create(
            user=request.user,
            title="Purchase Submitted for Verification",
            message=f"Your purchase of ${usd_amount} USD ({crypto_amount} {crypto.symbol}) has been received. Your payment will be manually verified within 24 hours.",
            notification_type='PURCHASE',
            link='/dashboard/purchases'
        )

        return Response(
            CryptoPurchaseSerializer(purchase, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )

class UserPurchaseDetailView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        purchase = get_object_or_404(CryptoPurchase, pk=pk, user=request.user)
        return Response(CryptoPurchaseSerializer(purchase, context={'request': request}).data)

class AdminPurchaseListView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        purchases = CryptoPurchase.objects.all().select_related('user', 'crypto').order_by('-created_at')
        
        status_filter = request.query_params.get('status')
        if status_filter and status_filter.upper() in PurchaseStatus.values:
            purchases = purchases.filter(status=status_filter.upper())
            
        search = request.query_params.get('search', '').strip()
        if search:
            purchases = purchases.filter(
                transaction_id__icontains=search
            ) | purchases.filter(
                user__email__icontains=search
            ) | purchases.filter(
                user__full_name__icontains=search
            )

        serializer = CryptoPurchaseSerializer(purchases, many=True, context={'request': request})
        return Response(serializer.data)

class AdminPurchaseReviewView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        serializer = AdminPurchaseReviewSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        action = serializer.validated_data['action']
        admin_note = serializer.validated_data.get('admin_note', '')

        with transaction.atomic():
            purchase = CryptoPurchase.objects.select_for_update().get(pk=pk)

            # Prevent double credit or re-approval
            if purchase.status == PurchaseStatus.APPROVED or purchase.is_credited:
                return Response(
                    {'detail': 'This purchase has already been approved and credited. Cannot modify.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if action == 'APPROVE':
                # Credit virtual crypto balance
                user_balance_obj, _ = UserVirtualBalance.objects.select_for_update().get_or_create(
                    user=purchase.user,
                    crypto=purchase.crypto,
                    defaults={'balance': Decimal('0')}
                )
                balance_before = user_balance_obj.balance
                balance_after = balance_before + purchase.crypto_amount
                
                user_balance_obj.balance = balance_after
                user_balance_obj.save()

                purchase.status = PurchaseStatus.APPROVED
                purchase.is_credited = True
                purchase.reviewed_by = request.user
                purchase.reviewed_at = timezone.now()
                purchase.admin_note = admin_note
                purchase.save()

                # Add to Transaction Ledger
                TransactionLedger.objects.create(
                    user=purchase.user,
                    crypto=purchase.crypto,
                    transaction_type=TransactionType.PURCHASE,
                    amount_crypto=purchase.crypto_amount,
                    amount_usd=purchase.usd_amount,
                    balance_before=balance_before,
                    balance_after=balance_after,
                    reference_id=f"PUR-{purchase.id.hex[:8].upper()}",
                    description=f"Virtual Purchase Verified: ${purchase.usd_amount} USD for {purchase.crypto_amount} {purchase.crypto.symbol}",
                    admin_note=admin_note,
                    created_by_admin=request.user
                )

                # Send notification to user
                Notification.objects.create(
                    user=purchase.user,
                    title="Purchase Approved & Virtual Balance Credited",
                    message=f"Great news! Your purchase of {purchase.crypto_amount} {purchase.crypto.symbol} (${purchase.usd_amount} USD) has been verified and credited to your virtual portfolio.",
                    notification_type='PURCHASE',
                    link='/dashboard/assets'
                )

                # Log admin activity
                AdminActivityLog.objects.create(
                    admin_user=request.user,
                    action='APPROVE_PURCHASE',
                    target_type='CryptoPurchase',
                    target_id=str(purchase.id),
                    details=f"Approved purchase of {purchase.crypto_amount} {purchase.crypto.symbol} (${purchase.usd_amount}) for {purchase.user.email}."
                )

                message = f"Purchase approved and {purchase.crypto_amount} {purchase.crypto.symbol} credited to user virtual balance."

            else:
                purchase.status = PurchaseStatus.REJECTED
                purchase.reviewed_by = request.user
                purchase.reviewed_at = timezone.now()
                purchase.admin_note = admin_note
                purchase.save()

                # Send notification to user
                Notification.objects.create(
                    user=purchase.user,
                    title="Purchase Request Rejected",
                    message=f"Your purchase request for ${purchase.usd_amount} USD ({purchase.crypto.symbol}) was rejected. Reason/Note: {admin_note or 'Payment verification could not be completed.'}",
                    notification_type='PURCHASE',
                    link='/dashboard/purchases'
                )

                # Log admin activity
                AdminActivityLog.objects.create(
                    admin_user=request.user,
                    action='REJECT_PURCHASE',
                    target_type='CryptoPurchase',
                    target_id=str(purchase.id),
                    details=f"Rejected purchase for {purchase.user.email}. Note: {admin_note}"
                )

                message = "Purchase request rejected."

        return Response({
            'message': message,
            'purchase': CryptoPurchaseSerializer(purchase, context={'request': request}).data
        }, status=status.HTTP_200_OK)
