from decimal import Decimal
from rest_framework import status, permissions, views
from rest_framework.response import Response
from django.db import transaction
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from .models import Cryptocurrency, UserVirtualBalance
from .serializers import (
    CryptocurrencySerializer, UserVirtualBalanceSerializer,
    ManualBalanceAdjustSerializer
)
from transactions.models import TransactionLedger, TransactionType
from notifications.models import Notification
from settings_app.models import AdminActivityLog

User = get_user_model()

class CryptocurrencyListView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        cryptos = Cryptocurrency.objects.filter(is_active=True).order_by('order', 'symbol')
        serializer = CryptocurrencySerializer(cryptos, many=True)
        return Response(serializer.data)

class CryptocurrencyDetailView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, symbol):
        crypto = get_object_or_404(Cryptocurrency, symbol__iexact=symbol)
        serializer = CryptocurrencySerializer(crypto)
        return Response(serializer.data)

class UserBalancesListView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        # Guarantee all 15 coins exist for this user
        for coin in Cryptocurrency.objects.filter(is_active=True):
            UserVirtualBalance.objects.get_or_create(user=user, crypto=coin, defaults={'balance': 0})
        
        balances = UserVirtualBalance.objects.filter(user=user).select_related('crypto').order_by('crypto__order')
        total_usd = sum(bal.value_usd for bal in balances)
        
        serializer = UserVirtualBalanceSerializer(balances, many=True)
        return Response({
            'total_portfolio_usd': round(total_usd, 2),
            'balances': serializer.data
        })

class AdminCryptoListView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        cryptos = Cryptocurrency.objects.all().order_by('order', 'symbol')
        serializer = CryptocurrencySerializer(cryptos, many=True)
        return Response(serializer.data)

class AdminCryptoUpdateView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def patch(self, request, pk):
        crypto = get_object_or_404(Cryptocurrency, pk=pk)
        old_price = crypto.price_usd
        serializer = CryptocurrencySerializer(crypto, data=request.data, partial=True)
        if serializer.is_valid():
            updated_crypto = serializer.save()
            
            # Log admin activity
            AdminActivityLog.objects.create(
                admin_user=request.user,
                action='UPDATE_CRYPTO',
                target_type='Cryptocurrency',
                target_id=str(crypto.id),
                details=f"Updated {crypto.symbol}. Price: ${old_price} -> ${updated_crypto.price_usd}"
            )
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AdminManualBalanceAdjustView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        serializer = ManualBalanceAdjustSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        user_id = serializer.validated_data['user_id']
        crypto_id = serializer.validated_data['crypto_id']
        action = serializer.validated_data['action']
        amount = serializer.validated_data['amount']
        admin_note = serializer.validated_data['admin_note']

        target_user = get_object_or_404(User, id=user_id)
        crypto = get_object_or_404(Cryptocurrency, id=crypto_id)

        with transaction.atomic():
            user_balance_obj, _ = UserVirtualBalance.objects.select_for_update().get_or_create(
                user=target_user,
                crypto=crypto,
                defaults={'balance': Decimal('0')}
            )
            balance_before = user_balance_obj.balance

            if action == 'ADD':
                balance_after = balance_before + amount
                tx_type = TransactionType.MANUAL_CREDIT
                action_text = f"Credited {amount} {crypto.symbol}"
            else:
                if balance_before < amount:
                    return Response(
                        {'detail': f"Cannot deduct {amount} {crypto.symbol}. User current balance is only {balance_before} {crypto.symbol}."},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                balance_after = balance_before - amount
                tx_type = TransactionType.MANUAL_DEBIT
                action_text = f"Deducted {amount} {crypto.symbol}"

            user_balance_obj.balance = balance_after
            user_balance_obj.save()

            usd_val = round(amount * crypto.price_usd, 2)

            # Record in Transaction Ledger
            ledger = TransactionLedger.objects.create(
                user=target_user,
                crypto=crypto,
                transaction_type=tx_type,
                amount_crypto=amount,
                amount_usd=usd_val,
                balance_before=balance_before,
                balance_after=balance_after,
                reference_id=f"ADM-ADJ-{target_user.id.hex[:6].upper()}",
                description=f"Manual administrative balance adjustment: {action_text}",
                admin_note=admin_note,
                created_by_admin=request.user
            )

            # Notify user
            Notification.objects.create(
                user=target_user,
                title=f"Virtual Balance Updated: {crypto.symbol}",
                message=f"Your virtual {crypto.symbol} balance has been updated by administration: {action_text}. Note: {admin_note}",
                notification_type='BALANCE',
                link='/dashboard/assets'
            )

            # Log admin activity
            AdminActivityLog.objects.create(
                admin_user=request.user,
                action='MANUAL_BALANCE_ADJUST',
                target_type='UserVirtualBalance',
                target_id=str(user_balance_obj.id),
                details=f"{action_text} for {target_user.email}. Before: {balance_before}, After: {balance_after}. Note: {admin_note}"
            )

        return Response({
            'message': f"Successfully {action.lower()}ed {amount} {crypto.symbol} for {target_user.email}.",
            'balance_before': str(balance_before),
            'balance_after': str(balance_after),
            'ledger_id': str(ledger.id)
        }, status=status.HTTP_200_OK)
