import uuid
from decimal import Decimal
from django.db import models
from django.conf import settings
from cryptos.models import Cryptocurrency

class RedemptionStatus(models.TextChoices):
    PENDING = 'PENDING', 'Pending Review'
    PROCESSING = 'PROCESSING', 'Processing'
    APPROVED = 'APPROVED', 'Approved'
    REJECTED = 'REJECTED', 'Rejected'

class RedemptionRequest(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='redemption_requests')
    crypto = models.ForeignKey(Cryptocurrency, on_delete=models.CASCADE, related_name='redemptions')
    usd_amount = models.DecimalField(max_digits=18, decimal_places=2)
    crypto_amount = models.DecimalField(max_digits=24, decimal_places=8)
    exchange_rate = models.DecimalField(max_digits=18, decimal_places=6)
    payout_method = models.CharField(max_length=120, default='Payoneer Virtual Settlement')
    payout_details = models.TextField(blank=True, default='', help_text="User payment destination details")
    user_note = models.TextField(blank=True, default='', help_text="Additional note from user")
    status = models.CharField(max_length=20, choices=RedemptionStatus.choices, default=RedemptionStatus.PENDING)
    admin_note = models.TextField(blank=True, default='')
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_redemptions'
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    is_deducted = models.BooleanField(
        default=False,
        help_text="Duplicate deduction prevention guard"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Redemption {self.id} - {self.user.email} - {self.crypto_amount} {self.crypto.symbol} (${self.usd_amount})"
