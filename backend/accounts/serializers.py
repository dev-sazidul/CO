from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from cryptos.models import Cryptocurrency, UserVirtualBalance

User = get_user_model()

class UserVirtualBalanceSummarySerializer(serializers.ModelSerializer):
    symbol = serializers.CharField(source='crypto.symbol', read_only=True)
    name = serializers.CharField(source='crypto.name', read_only=True)
    price_usd = serializers.DecimalField(source='crypto.price_usd', max_digits=18, decimal_places=6, read_only=True)
    color = serializers.CharField(source='crypto.color', read_only=True)
    value_usd = serializers.ReadOnlyField()

    class Meta:
        model = UserVirtualBalance
        fields = ['id', 'crypto', 'symbol', 'name', 'balance', 'price_usd', 'value_usd', 'color', 'updated_at']

class UserSerializer(serializers.ModelSerializer):
    virtual_balances = UserVirtualBalanceSummarySerializer(many=True, read_only=True)
    total_portfolio_usd = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'full_name', 'phone', 'is_verified',
            'is_staff', 'is_superuser', 'is_active', 'created_at',
            'virtual_balances', 'total_portfolio_usd'
        ]
        read_only_fields = ['id', 'is_staff', 'is_superuser', 'created_at']

    def get_total_portfolio_usd(self, obj):
        total = sum(bal.value_usd for bal in obj.virtual_balances.all())
        return round(total, 2)

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ['email', 'full_name', 'phone', 'password', 'confirm_password']

    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)
        
        # Initialize virtual balances for all 15 coins
        for coin in Cryptocurrency.objects.all():
            UserVirtualBalance.objects.get_or_create(user=user, crypto=coin, defaults={'balance': 0})
            
        return user

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, min_length=6)

class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    code = serializers.CharField()
    new_password = serializers.CharField(min_length=6)

class VerifyEmailSerializer(serializers.Serializer):
    email = serializers.EmailField()
    code = serializers.CharField()
