from django.urls import path
from .views import (
    PublicPaymentSettingsView, PublicWebsiteSettingsView,
    AdminPaymentSettingsListCreateView, AdminPaymentSettingDetailView,
    AdminWebsiteSettingsView, AdminActivityLogsListView,
    AdminAnalyticsOverviewView
)

urlpatterns = [
    path('public-payment-methods/', PublicPaymentSettingsView.as_view(), name='public-payment-settings'),
    path('public-website-settings/', PublicWebsiteSettingsView.as_view(), name='public-website-settings'),
    
    # Admin endpoints
    path('admin/analytics/', AdminAnalyticsOverviewView.as_view(), name='admin-analytics'),
    path('admin/payments/', AdminPaymentSettingsListCreateView.as_view(), name='admin-payment-list-create'),
    path('admin/payments/<uuid:pk>/', AdminPaymentSettingDetailView.as_view(), name='admin-payment-detail'),
    path('admin/website/', AdminWebsiteSettingsView.as_view(), name='admin-website-settings'),
    path('admin/activity-logs/', AdminActivityLogsListView.as_view(), name='admin-activity-logs'),
]
