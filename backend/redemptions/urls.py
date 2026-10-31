from django.urls import path
from .views import (
    UserRedemptionListCreateView, AdminRedemptionListView, AdminRedemptionReviewView
)

urlpatterns = [
    path('', UserRedemptionListCreateView.as_view(), name='redemption-list-create'),
    
    # Admin endpoints
    path('admin/all/', AdminRedemptionListView.as_view(), name='admin-redemption-list'),
    path('admin/<uuid:pk>/review/', AdminRedemptionReviewView.as_view(), name='admin-redemption-review'),
]
