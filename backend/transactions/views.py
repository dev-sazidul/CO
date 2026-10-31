from rest_framework import permissions, views
from rest_framework.response import Response
from .models import TransactionLedger
from .serializers import TransactionLedgerSerializer

class UserTransactionListView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        txs = TransactionLedger.objects.filter(user=request.user).select_related('crypto', 'created_by_admin').order_by('-created_at')
        
        tx_type = request.query_params.get('type')
        if tx_type:
            txs = txs.filter(transaction_type=tx_type.upper())
            
        crypto_id = request.query_params.get('crypto_id')
        if crypto_id:
            txs = txs.filter(crypto_id=crypto_id)

        serializer = TransactionLedgerSerializer(txs[:100], many=True)
        return Response(serializer.data)

class AdminTransactionListView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        txs = TransactionLedger.objects.all().select_related('user', 'crypto', 'created_by_admin').order_by('-created_at')
        
        user_id = request.query_params.get('user_id')
        if user_id:
            txs = txs.filter(user_id=user_id)
            
        crypto_id = request.query_params.get('crypto_id')
        if crypto_id:
            txs = txs.filter(crypto_id=crypto_id)
            
        tx_type = request.query_params.get('type')
        if tx_type:
            txs = txs.filter(transaction_type=tx_type.upper())

        search = request.query_params.get('search', '').strip()
        if search:
            txs = txs.filter(
                reference_id__icontains=search
            ) | txs.filter(
                user__email__icontains=search
            )

        serializer = TransactionLedgerSerializer(txs[:200], many=True)
        return Response(serializer.data)
