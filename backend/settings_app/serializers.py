from rest_framework import serializers
from .models import PaymentSetting, WebsiteSetting, AdminActivityLog

class PaymentSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentSetting
        fields = [
            'id', 'method_name', 'account_id', 'account_name',
            'bank_name', 'routing_number', 'instructions', 'qr_code_url',
            'support_email', 'support_phone', 'is_active', 'order',
            'created_at', 'updated_at'
        ]

class WebsiteSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = WebsiteSetting
        fields = [
            'platform_name', 'tagline', 'min_purchase_usd',
            'max_purchase_usd', 'purchase_processing_hours',
            'redemption_processing_hours', 'announcement_banner',
            'virtual_asset_disclaimer', 'contact_email',
            'contact_phone', 'office_address', 'updated_at'
        ]

class AdminActivityLogSerializer(serializers.ModelSerializer):
    admin_email = serializers.CharField(source='admin_user.email', read_only=True)
    admin_name = serializers.CharField(source='admin_user.full_name', read_only=True)

    class Meta:
        model = AdminActivityLog
        fields = [
            'id', 'admin_user', 'admin_email', 'admin_name',
            'action', 'target_type', 'target_id', 'details',
            'ip_address', 'created_at'
        ]
