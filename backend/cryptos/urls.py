from django.urls import path
from .views import (
    CryptocurrencyListView, CryptocurrencyDetailView,
    UserBalancesListView, AdminCryptoListView,
    AdminCryptoUpdateView, AdminManualBalanceAdjustView
)

urlpatterns = [
    path('', CryptocurrencyListView.as_view(), name='crypto-list'),
    path('user-balances/', UserBalancesListView.as_view(), name='user-balances'),
    path('<str:symbol>/', CryptocurrencyDetailView.as_view(), name='crypto-detail'),
    
    # Admin endpoints
    path('admin/all/', AdminCryptoListView.as_view(), name='admin-crypto-list'),
    path('admin/<int:pk>/', AdminCryptoUpdateView.as_view(), name='admin-crypto-update'),
    path('admin/balance-adjust/', AdminManualBalanceAdjustView.as_view(), name='admin-balance-adjust'),
]
