from django.urls import path
from .views import (
    UserPurchaseListCreateView, UserPurchaseDetailView,
    AdminPurchaseListView, AdminPurchaseReviewView
)

urlpatterns = [
    path('', UserPurchaseListCreateView.as_view(), name='purchase-list-create'),
    path('<uuid:pk>/', UserPurchaseDetailView.as_view(), name='purchase-detail'),
    
    # Admin endpoints
    path('admin/all/', AdminPurchaseListView.as_view(), name='admin-purchase-list'),
    path('admin/<uuid:pk>/review/', AdminPurchaseReviewView.as_view(), name='admin-purchase-review'),
]
