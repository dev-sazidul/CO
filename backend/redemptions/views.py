from decimal import Decimal
from rest_framework import status, permissions, views
from rest_framework.response import Response
from django.db import transaction
from django.utils import timezone
from django.shortcuts import get_object_or_404
from .models import RedemptionRequest, RedemptionStatus
from .serializers import RedemptionRequestSerializer, AdminRedemptionReviewSerializer
from cryptos.models import Cryptocurrency, UserVirtualBalance
from transactions.models import TransactionLedger, TransactionType
from notifications.models import Notification
from settings_app.models import AdminActivityLog

class UserRedemptionListCreateView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        redemptions = RedemptionRequest.objects.filter(user=request.user).select_related('crypto').order_by('-created_at')
        serializer = RedemptionRequestSerializer(redemptions, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = RedemptionRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        crypto = serializer.validated_data['crypto']
        crypto_amount = serializer.validated_data['crypto_amount']
        
        if crypto_amount <= 0:
            return Response({'detail': 'Redemption quantity must be greater than zero.'}, status=status.HTTP_400_BAD_REQUEST)

        exchange_rate = crypto.price_usd
        calculated_usd = round(crypto_amount * exchange_rate, 2)
        
        with transaction.atomic():
            user_balance_obj, _ = UserVirtualBalance.objects.select_for_update().get_or_create(
                user=request.user,
                crypto=crypto,
                defaults={'balance': Decimal('0')}
            )

            if user_balance_obj.balance < crypto_amount:
                return Response(
                    {'detail': f"Insufficient balance. You have {user_balance_obj.balance} {crypto.symbol}, but requested {crypto_amount} {crypto.symbol}."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Hold balance for redemption
            balance_before = user_balance_obj.balance
            balance_after = balance_before - crypto_amount
            user_balance_obj.balance = balance_after
            user_balance_obj.save()

            redemption = serializer.save(
                user=request.user,
                usd_amount=calculated_usd,
                exchange_rate=exchange_rate,
                is_deducted=True,
                status=RedemptionStatus.PENDING
            )

            # Record in Ledger
            TransactionLedger.objects.create(
                user=request.user,
                crypto=crypto,
                transaction_type=TransactionType.REDEMPTION,
                amount_crypto=crypto_amount,
                amount_usd=calculated_usd,
                balance_before=balance_before,
                balance_after=balance_after,
                reference_id=f"RED-{redemption.id.hex[:8].upper()}",
                description=f"Redemption request submitted: {crypto_amount} {crypto.symbol} (${calculated_usd} USD)"
            )

            # Notify user
            Notification.objects.create(
                user=request.user,
                title="Redemption Request Submitted",
                message=f"Your redemption request for {crypto_amount} {crypto.symbol} (${calculated_usd} USD) is under review. Processing may take up to 48 hours.",
                notification_type='REDEMPTION',
                link='/dashboard/redemptions'
            )

        return Response(RedemptionRequestSerializer(redemption).data, status=status.HTTP_201_CREATED)

class AdminRedemptionListView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        redemptions = RedemptionRequest.objects.all().select_related('user', 'crypto').order_by('-created_at')
        
        status_filter = request.query_params.get('status')
        if status_filter and status_filter.upper() in RedemptionStatus.values:
            redemptions = redemptions.filter(status=status_filter.upper())

        serializer = RedemptionRequestSerializer(redemptions, many=True)
        return Response(serializer.data)

class AdminRedemptionReviewView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        serializer = AdminRedemptionReviewSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        target_status = serializer.validated_data['status']
        admin_note = serializer.validated_data.get('admin_note', '')

        with transaction.atomic():
            redemption = RedemptionRequest.objects.select_for_update().get(pk=pk)

            # Prevent re-decision once finalized
            if redemption.status in [RedemptionStatus.APPROVED, RedemptionStatus.REJECTED]:
                return Response(
                    {'detail': f'This redemption has already been finalized as {redemption.status}.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            redemption.admin_note = admin_note
            redemption.reviewed_by = request.user
            redemption.reviewed_at = timezone.now()

            if target_status == 'APPROVED':
                redemption.status = RedemptionStatus.APPROVED
                redemption.save()

                Notification.objects.create(
                    user=redemption.user,
                    title="Redemption Approved",
                    message=f"Your redemption request for {redemption.crypto_amount} {redemption.crypto.symbol} (${redemption.usd_amount} USD) has been approved! Note: {admin_note or 'Completed successfully.'}",
                    notification_type='REDEMPTION',
                    link='/dashboard/redemptions'
                )

                AdminActivityLog.objects.create(
                    admin_user=request.user,
                    action='APPROVE_REDEMPTION',
                    target_type='RedemptionRequest',
                    target_id=str(redemption.id),
                    details=f"Approved redemption of {redemption.crypto_amount} {redemption.crypto.symbol} for {redemption.user.email}."
                )

            elif target_status == 'REJECTED':
                redemption.status = RedemptionStatus.REJECTED
                redemption.save()

                # Refund held balance back to user
                user_bal, _ = UserVirtualBalance.objects.select_for_update().get_or_create(
                    user=redemption.user,
                    crypto=redemption.crypto,
                    defaults={'balance': Decimal('0')}
                )
                bal_before = user_bal.balance
                bal_after = bal_before + redemption.crypto_amount
                user_bal.balance = bal_after
                user_bal.save()

                TransactionLedger.objects.create(
                    user=redemption.user,
                    crypto=redemption.crypto,
                    transaction_type=TransactionType.SYSTEM_ADJUSTMENT,
                    amount_crypto=redemption.crypto_amount,
                    amount_usd=redemption.usd_amount,
                    balance_before=bal_before,
                    balance_after=bal_after,
                    reference_id=f"REF-RED-{redemption.id.hex[:6].upper()}",
                    description=f"Refunded {redemption.crypto_amount} {redemption.crypto.symbol} due to rejected redemption request",
                    admin_note=admin_note,
                    created_by_admin=request.user
                )

                Notification.objects.create(
                    user=redemption.user,
                    title="Redemption Request Rejected",
                    message=f"Your redemption request for {redemption.crypto_amount} {redemption.crypto.symbol} was rejected. Funds ({redemption.crypto_amount} {redemption.crypto.symbol}) have been refunded to your virtual balance. Reason: {admin_note or 'Check details.'}",
                    notification_type='REDEMPTION',
                    link='/dashboard/redemptions'
                )

                AdminActivityLog.objects.create(
                    admin_user=request.user,
                    action='REJECT_REDEMPTION',
                    target_type='RedemptionRequest',
                    target_id=str(redemption.id),
                    details=f"Rejected redemption for {redemption.user.email}. Restored {redemption.crypto_amount} {redemption.crypto.symbol} to balance."
                )

            elif target_status == 'PROCESSING':
                redemption.status = RedemptionStatus.PROCESSING
                redemption.save()

                Notification.objects.create(
                    user=redemption.user,
                    title="Redemption Processing",
                    message=f"Your redemption of {redemption.crypto_amount} {redemption.crypto.symbol} is currently being processed by administration.",
                    notification_type='REDEMPTION',
                    link='/dashboard/redemptions'
                )

        return Response(RedemptionRequestSerializer(redemption).data, status=status.HTTP_200_OK)
