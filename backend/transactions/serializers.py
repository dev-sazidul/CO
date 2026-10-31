from rest_framework import serializers
from .models import TransactionLedger
from cryptos.serializers import CryptocurrencySerializer

class TransactionLedgerSerializer(serializers.ModelSerializer):
    crypto_details = CryptocurrencySerializer(source='crypto', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    created_by_admin_email = serializers.CharField(source='created_by_admin.email', read_only=True, default='')

    class Meta:
        model = TransactionLedger
        fields = [
            'id', 'user', 'user_email', 'user_name', 'crypto', 'crypto_details',
            'transaction_type', 'amount_crypto', 'amount_usd', 'balance_before',
            'balance_after', 'reference_id', 'description', 'admin_note',
            'created_by_admin_email', 'created_at'
        ]
