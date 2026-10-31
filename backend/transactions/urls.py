from django.urls import path
from .views import UserTransactionListView, AdminTransactionListView

urlpatterns = [
    path('', UserTransactionListView.as_view(), name='user-transaction-list'),
    path('admin/all/', AdminTransactionListView.as_view(), name='admin-transaction-list'),
]
