from rest_framework import serializers
from decimal import Decimal
from .models import Cryptocurrency, UserVirtualBalance

class CryptocurrencySerializer(serializers.ModelSerializer):
    class Meta:
        model = Cryptocurrency
        fields = [
            'id', 'symbol', 'name', 'price_usd', 'change_24h',
            'high_24h', 'low_24h', 'volume_24h', 'market_cap',
            'description', 'logo_svg', 'color', 'is_active',
            'is_buy_enabled', 'order', 'updated_at'
        ]

class UserVirtualBalanceSerializer(serializers.ModelSerializer):
    crypto_details = CryptocurrencySerializer(source='crypto', read_only=True)
    value_usd = serializers.ReadOnlyField()

    class Meta:
        model = UserVirtualBalance
        fields = [
            'id', 'user', 'crypto', 'crypto_details',
            'balance', 'value_usd', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'updated_at']

class ManualBalanceAdjustSerializer(serializers.Serializer):
    user_id = serializers.UUIDField(required=True)
    crypto_id = serializers.IntegerField(required=True)
    action = serializers.ChoiceField(choices=['ADD', 'DEDUCT'], required=True)
    amount = serializers.DecimalField(max_digits=24, decimal_places=8, min_value=Decimal('0.00000001'), required=True)
    admin_note = serializers.CharField(required=True, min_length=3)
