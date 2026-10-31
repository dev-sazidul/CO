from rest_framework import serializers
from decimal import Decimal
from .models import RedemptionRequest, RedemptionStatus
from cryptos.serializers import CryptocurrencySerializer

class RedemptionRequestSerializer(serializers.ModelSerializer):
    crypto_details = CryptocurrencySerializer(source='crypto', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    usd_amount = serializers.DecimalField(max_digits=18, decimal_places=2, required=False)

    class Meta:
        model = RedemptionRequest
        fields = [
            'id', 'user', 'user_email', 'user_name', 'crypto', 'crypto_details',
            'usd_amount', 'crypto_amount', 'exchange_rate', 'payout_method',
            'payout_details', 'user_note', 'status', 'admin_note',
            'reviewed_by', 'reviewed_at', 'is_deducted',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'user', 'exchange_rate', 'status',
            'admin_note', 'reviewed_by', 'reviewed_at',
            'is_deducted', 'created_at', 'updated_at'
        ]

class AdminRedemptionReviewSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=['APPROVED', 'REJECTED', 'PROCESSING'])
    admin_note = serializers.CharField(required=False, allow_blank=True, default='')
