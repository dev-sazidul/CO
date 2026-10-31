from django.db import models
from django.conf import settings
from decimal import Decimal

# Exactly the 15 virtual cryptocurrencies required
SUPPORTED_SYMBOLS = [
    'BTC', 'ETH', 'USDT', 'BNB', 'XRP', 
    'USDC', 'SOL', 'TRX', 'HYPE', 'ZEC', 
    'DOGE', 'XMR', 'USDS', 'WBT', 'LEO'
]

class Cryptocurrency(models.Model):
    symbol = models.CharField(max_length=10, unique=True, db_index=True)
    name = models.CharField(max_length=100)
    price_usd = models.DecimalField(max_digits=18, decimal_places=6, default=Decimal('0.00'))
    change_24h = models.DecimalField(max_digits=8, decimal_places=2, default=Decimal('0.00'))
    high_24h = models.DecimalField(max_digits=18, decimal_places=6, default=Decimal('0.00'))
    low_24h = models.DecimalField(max_digits=18, decimal_places=6, default=Decimal('0.00'))
    volume_24h = models.CharField(max_length=64, default='$100M')
    market_cap = models.CharField(max_length=64, default='$1B')
    description = models.TextField(blank=True, default='')
    logo_svg = models.TextField(blank=True, default='', help_text="SVG code or icon key")
    color = models.CharField(max_length=20, default='#3B82F6')
    is_active = models.BooleanField(default=True)
    is_buy_enabled = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'Cryptocurrencies'
        ordering = ['order', 'symbol']

    def __str__(self):
        return f"{self.name} ({self.symbol}) - ${self.price_usd}"

class UserVirtualBalance(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='virtual_balances')
    crypto = models.ForeignKey(Cryptocurrency, on_delete=models.CASCADE, related_name='user_balances')
    balance = models.DecimalField(max_digits=24, decimal_places=8, default=Decimal('0.00000000'))
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'crypto')
        ordering = ['crypto__order']

    def __str__(self):
        return f"{self.user.email} - {self.crypto.symbol}: {self.balance}"

    @property
    def value_usd(self):
        return round(self.balance * self.crypto.price_usd, 2)
