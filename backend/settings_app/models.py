import uuid
from decimal import Decimal
from django.db import models
from django.conf import settings

class PaymentSetting(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    method_name = models.CharField(max_length=120, default='Payoneer Direct Transfer')
    account_id = models.CharField(max_length=255, default='PAY-CRYPTO-8849-US')
    account_name = models.CharField(max_length=255, default='Payoneer Crypto US Operations')
    bank_name = models.CharField(max_length=255, blank=True, default='First Century Bank, N.A.')
    routing_number = models.CharField(max_length=120, blank=True, default='083000137')
    instructions = models.TextField(
        default="1. Send funds from your Payoneer or bank account to the details above.\n2. In the payment memo/note, include your registered email.\n3. Save receipt / screenshot and submit below along with your Transaction Reference ID."
    )
    qr_code_url = models.CharField(max_length=500, blank=True, default='')
    support_email = models.CharField(max_length=120, default='billing@payoneercrypto.us')
    support_phone = models.CharField(max_length=60, default='+1 (800) 492-8172')
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', '-created_at']

    def __str__(self):
        return f"{self.method_name} ({self.account_id})"

class WebsiteSetting(models.Model):
    platform_name = models.CharField(max_length=100, default='Payoneer Crypto US')
    tagline = models.CharField(max_length=255, default='Premier Virtual Cryptocurrency Portfolio & Management')
    min_purchase_usd = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('20.00'))
    max_purchase_usd = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('50000.00'))
    purchase_processing_hours = models.PositiveIntegerField(default=24)
    redemption_processing_hours = models.PositiveIntegerField(default=48)
    announcement_banner = models.CharField(
        max_length=255,
        default="Notice: All assets on Payoneer Crypto US are simulated virtual assets for portfolio tracking and virtual management."
    )
    virtual_asset_disclaimer = models.TextField(
        default="IMPORTANT DISCLOSURE: All digital assets displayed, purchased, or managed on Payoneer Crypto US are simulated virtual assets, not actual on-chain blockchain tokens. No real blockchain transfers, private keys, or actual cryptocurrency custody are provided or promised. All transactions are simulated ledger credits verified manually by our administrative review team."
    )
    contact_email = models.EmailField(default='support@payoneercrypto.us')
    contact_phone = models.CharField(max_length=50, default='+1 (800) 492-8172')
    office_address = models.CharField(max_length=255, default='150 5th Avenue, Suite 1100, New York, NY 10011, USA')
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.platform_name

    @classmethod
    def get_settings(cls):
        obj, created = cls.objects.get_or_create(id=1)
        return obj

class AdminActivityLog(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    admin_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='activity_logs')
    action = models.CharField(max_length=100)
    target_type = models.CharField(max_length=100)
    target_id = models.CharField(max_length=100, blank=True, default='')
    details = models.TextField()
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.created_at:%Y-%m-%d %H:%M} - {self.admin_user.email}: {self.action} on {self.target_type}"
