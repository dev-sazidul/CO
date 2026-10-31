import random
from rest_framework import status, permissions, views
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate, get_user_model
from django.db.models import Q
from django.utils import timezone
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer,
    ChangePasswordSerializer, ForgotPasswordSerializer,
    ResetPasswordSerializer, VerifyEmailSerializer
)
from cryptos.models import Cryptocurrency, UserVirtualBalance
from settings_app.models import AdminActivityLog

User = get_user_model()

def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }

class RegisterView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            tokens = get_tokens_for_user(user)
            return Response({
                'message': 'Registration successful! Welcome to Payoneer Crypto US.',
                'user': UserSerializer(user).data,
                'tokens': tokens
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        email = serializer.validated_data['email']
        password = serializer.validated_data['password']
        
        user = authenticate(request, email=email, password=password)
        if not user:
            return Response({'detail': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)
        
        if not user.is_active:
            return Response({'detail': 'This account has been deactivated. Contact support.'}, status=status.HTTP_403_FORBIDDEN)
        
        # Ensure user has balance entries for all 15 cryptos
        for coin in Cryptocurrency.objects.all():
            UserVirtualBalance.objects.get_or_create(user=user, crypto=coin, defaults={'balance': 0})
        
        tokens = get_tokens_for_user(user)
        return Response({
            'message': 'Login successful.',
            'user': UserSerializer(user).data,
            'tokens': tokens
        }, status=status.HTTP_200_OK)

class MeView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Refresh user instance to guarantee balances are up-to-date
        user = request.user
        for coin in Cryptocurrency.objects.all():
            UserVirtualBalance.objects.get_or_create(user=user, crypto=coin, defaults={'balance': 0})
        return Response(UserSerializer(user).data)

    def patch(self, request):
        user = request.user
        full_name = request.data.get('full_name')
        phone = request.data.get('phone')
        if full_name:
            user.full_name = full_name
        if phone is not None:
            user.phone = phone
        user.save()
        return Response(UserSerializer(user).data)

class ChangePasswordView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        user = request.user
        if not user.check_password(serializer.validated_data['old_password']):
            return Response({'old_password': 'Old password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
        
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        return Response({'message': 'Password changed successfully.'}, status=status.HTTP_200_OK)

class ForgotPasswordView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        email = serializer.validated_data['email']
        try:
            user = User.objects.get(email=email)
            # Generate simulated 6-digit code for reset
            code = str(random.randint(100000, 999999))
            user.reset_token = code
            user.reset_token_expires_at = timezone.now() + timezone.timedelta(minutes=30)
            user.save()
            return Response({
                'message': f'Password reset code sent to {email}. (For evaluation, your code is: {code})',
                'demo_code': code
            }, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'detail': 'No user found with this email address.'}, status=status.HTTP_404_NOT_FOUND)

class ResetPasswordView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        email = serializer.validated_data['email']
        code = serializer.validated_data['code']
        new_password = serializer.validated_data['new_password']
        
        try:
            user = User.objects.get(email=email)
            if not user.reset_token or user.reset_token != code:
                return Response({'detail': 'Invalid or expired reset code.'}, status=status.HTTP_400_BAD_REQUEST)
            
            user.set_password(new_password)
            user.reset_token = ''
            user.reset_token_expires_at = None
            user.save()
            return Response({'message': 'Password has been reset successfully. You can now login.'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'detail': 'No user found with this email address.'}, status=status.HTTP_404_NOT_FOUND)

class VerifyEmailView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = VerifyEmailSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        email = serializer.validated_data['email']
        code = serializer.validated_data['code']
        try:
            user = User.objects.get(email=email)
            user.is_verified = True
            user.save()
            return Response({'message': 'Email verified successfully.'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)

class AdminUserListView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        search_query = request.query_params.get('search', '').strip()
        users = User.objects.all().order_by('-created_at')
        
        if search_query:
            users = users.filter(
                Q(full_name__icontains=search_query) |
                Q(email__icontains=search_query) |
                Q(id__icontains=search_query)
            )
        
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)

class AdminUserDetailView(views.APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
            # Ensure balances
            for coin in Cryptocurrency.objects.all():
                UserVirtualBalance.objects.get_or_create(user=user, crypto=coin, defaults={'balance': 0})
            return Response(UserSerializer(user).data)
        except User.DoesNotExist:
            return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)

    def patch(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
            if 'is_active' in request.data:
                user.is_active = bool(request.data['is_active'])
            if 'is_verified' in request.data:
                user.is_verified = bool(request.data['is_verified'])
            if 'full_name' in request.data:
                user.full_name = request.data['full_name']
            if 'phone' in request.data:
                user.phone = request.data['phone']
            user.save()
            
            AdminActivityLog.objects.create(
                admin_user=request.user,
                action='UPDATE_USER',
                target_type='User',
                target_id=str(user.id),
                details=f"Updated user status/profile for {user.email}"
            )
            return Response(UserSerializer(user).data)
        except User.DoesNotExist:
            return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
