import uuid
from decimal import Decimal
from django.db import models
from django.conf import settings
from cryptos.models import Cryptocurrency

class TransactionType(models.TextChoices):
    PURCHASE = 'PURCHASE', 'Virtual Crypto Purchase'
    REDEMPTION = 'REDEMPTION', 'Virtual Asset Redemption'
    MANUAL_CREDIT = 'MANUAL_CREDIT', 'Admin Manual Credit'
    MANUAL_DEBIT = 'MANUAL_DEBIT', 'Admin Manual Debit'
    SYSTEM_ADJUSTMENT = 'SYSTEM_ADJUSTMENT', 'System Adjustment'

class TransactionLedger(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='ledger_transactions')
    crypto = models.ForeignKey(Cryptocurrency, on_delete=models.CASCADE, related_name='ledger_entries')
    transaction_type = models.CharField(max_length=30, choices=TransactionType.choices)
    amount_crypto = models.DecimalField(max_digits=24, decimal_places=8)
    amount_usd = models.DecimalField(max_digits=18, decimal_places=2, default=Decimal('0.00'))
    balance_before = models.DecimalField(max_digits=24, decimal_places=8, default=Decimal('0.00000000'))
    balance_after = models.DecimalField(max_digits=24, decimal_places=8, default=Decimal('0.00000000'))
    reference_id = models.CharField(max_length=100, blank=True, default='')
    description = models.TextField(blank=True, default='')
    admin_note = models.TextField(blank=True, default='')
    created_by_admin = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='admin_authorized_transactions'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.transaction_type}] {self.user.email} - {self.amount_crypto} {self.crypto.symbol} (${self.amount_usd})"
