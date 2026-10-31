from rest_framework import serializers
from decimal import Decimal
from .models import CryptoPurchase, PurchaseStatus
from cryptos.serializers import CryptocurrencySerializer
from accounts.serializers import UserSerializer

class CryptoPurchaseSerializer(serializers.ModelSerializer):
    crypto_details = CryptocurrencySerializer(source='crypto', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)

    class Meta:
        model = CryptoPurchase
        fields = [
            'id', 'user', 'user_email', 'user_name', 'crypto', 'crypto_details',
            'usd_amount', 'crypto_amount', 'exchange_rate', 'payment_method',
            'payment_account_id', 'transaction_id', 'receipt_image',
            'status', 'admin_note', 'reviewed_by', 'reviewed_at',
            'is_credited', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'user', 'crypto_amount', 'exchange_rate',
            'status', 'admin_note', 'reviewed_by', 'reviewed_at',
            'is_credited', 'created_at', 'updated_at'
        ]

    def validate_usd_amount(self, value):
        if value < Decimal('20.00'):
            raise serializers.ValidationError("Minimum purchase amount is $20.00 USD.")
        return value

class AdminPurchaseReviewSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=['APPROVE', 'REJECT'])
    admin_note = serializers.CharField(required=False, allow_blank=True, default='')
