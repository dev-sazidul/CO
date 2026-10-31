import uuid
from decimal import Decimal
from django.db import models
from django.conf import settings
from cryptos.models import Cryptocurrency

class PurchaseStatus(models.TextChoices):
    PENDING = 'PENDING', 'Pending Verification'
    APPROVED = 'APPROVED', 'Approved'
    REJECTED = 'REJECTED', 'Rejected'

class CryptoPurchase(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='crypto_purchases')
    crypto = models.ForeignKey(Cryptocurrency, on_delete=models.CASCADE, related_name='purchases')
    usd_amount = models.DecimalField(max_digits=18, decimal_places=2)
    crypto_amount = models.DecimalField(max_digits=24, decimal_places=8)
    exchange_rate = models.DecimalField(max_digits=18, decimal_places=6)
    payment_method = models.CharField(max_length=120, default='Payoneer Direct')
    payment_account_id = models.CharField(max_length=255, blank=True, default='')
    transaction_id = models.CharField(max_length=255, help_text="External payment reference/ID entered by user")
    receipt_image = models.ImageField(upload_to='receipts/%Y/%m/', blank=True, null=True)
    status = models.CharField(max_length=20, choices=PurchaseStatus.choices, default=PurchaseStatus.PENDING)
    admin_note = models.TextField(blank=True, default='')
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_purchases'
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    is_credited = models.BooleanField(
        default=False,
        help_text="Duplicate prevention guard: True once virtual balance has been credited"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Purchase {self.id} - {self.user.email} - {self.crypto_amount} {self.crypto.symbol} ({self.status})"
