from decimal import Decimal
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from cryptos.models import Cryptocurrency, UserVirtualBalance
from purchases.models import CryptoPurchase, PurchaseStatus
from transactions.models import TransactionLedger, TransactionType
from settings_app.models import WebsiteSetting, PaymentSetting

User = get_user_model()

class PayoneerCryptoPlatformTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.website_settings = WebsiteSetting.get_settings()
        
        # Create test crypto
        self.btc = Cryptocurrency.objects.create(
            symbol='BTC',
            name='Bitcoin',
            price_usd=Decimal('90000.00'),
            is_active=True,
            is_buy_enabled=True,
            order=1
        )
        self.sol = Cryptocurrency.objects.create(
            symbol='SOL',
            name='Solana',
            price_usd=Decimal('200.00'),
            is_active=True,
            is_buy_enabled=True,
            order=2
        )

        # Create admin user
        self.admin = User.objects.create_superuser(
            email='admin@test.com',
            password='AdminPass123!',
            full_name='Test Administrator'
        )

        # Create normal user
        self.user = User.objects.create_user(
            email='user@test.com',
            password='UserPass123!',
            full_name='Test User'
        )
        
        # Give user initial SOL balance
        UserVirtualBalance.objects.create(
            user=self.user,
            crypto=self.sol,
            balance=Decimal('5.00000000')
        )

    def test_login_and_token_generation(self):
        res = self.client.post('/api/auth/login/', {
            'email': 'user@test.com',
            'password': 'UserPass123!'
        })
        self.assertEqual(res.status_code, 200)
        self.assertIn('tokens', res.data)
        self.assertIn('access', res.data['tokens'])

    def test_minimum_purchase_validation(self):
        self.client.force_authenticate(user=self.user)
        # Attempt purchase with $15 (< $20 min)
        res = self.client.post('/api/purchases/', {
            'crypto': self.btc.id,
            'usd_amount': '15.00',
            'transaction_id': 'TX-MIN-FAIL-01',
            'payment_method': 'Payoneer Direct'
        })
        self.assertEqual(res.status_code, 400)
        self.assertIn('usd_amount', res.data)

    def test_valid_purchase_submission(self):
        self.client.force_authenticate(user=self.user)
        res = self.client.post('/api/purchases/', {
            'crypto': self.btc.id,
            'usd_amount': '900.00',
            'transaction_id': 'TX-SUCCESS-9921',
            'payment_method': 'Payoneer Direct'
        })
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data['status'], 'PENDING')
        # $900 at $90,000/BTC = 0.01 BTC
        self.assertEqual(Decimal(res.data['crypto_amount']), Decimal('0.01000000'))

    def test_admin_purchase_approval_and_duplicate_prevention(self):
        # User submits purchase
        purchase = CryptoPurchase.objects.create(
            user=self.user,
            crypto=self.btc,
            usd_amount=Decimal('900.00'),
            crypto_amount=Decimal('0.01000000'),
            exchange_rate=Decimal('90000.00'),
            transaction_id='TX-APPROVE-TEST',
            payment_method='Payoneer Direct',
            status=PurchaseStatus.PENDING
        )

        # Admin approves
        self.client.force_authenticate(user=self.admin)
        res = self.client.post(f'/api/purchases/admin/{purchase.id}/review/', {
            'action': 'APPROVE',
            'admin_note': 'Payment verified on Payoneer ledger.'
        })
        self.assertEqual(res.status_code, 200)
        purchase.refresh_from_db()
        self.assertEqual(purchase.status, PurchaseStatus.APPROVED)
        self.assertTrue(purchase.is_credited)

        # Verify user virtual balance credited
        user_btc_bal = UserVirtualBalance.objects.get(user=self.user, crypto=self.btc)
        self.assertEqual(user_btc_bal.balance, Decimal('0.01000000'))

        # Verify duplicate approval prevention
        res_dup = self.client.post(f'/api/purchases/admin/{purchase.id}/review/', {
            'action': 'APPROVE',
            'admin_note': 'Duplicate approval attempt'
        })
        self.assertEqual(res_dup.status_code, 400)
        user_btc_bal.refresh_from_db()
        # Balance should still be 0.01, not doubled!
        self.assertEqual(user_btc_bal.balance, Decimal('0.01000000'))

    def test_admin_manual_balance_adjustment(self):
        self.client.force_authenticate(user=self.admin)
        # Manually credit 0.05 BTC
        res = self.client.post('/api/cryptos/admin/balance-adjust/', {
            'user_id': str(self.user.id),
            'crypto_id': self.btc.id,
            'action': 'ADD',
            'amount': '0.05000000',
            'admin_note': 'Special promotional virtual reward'
        })
        self.assertEqual(res.status_code, 200)
        user_bal = UserVirtualBalance.objects.get(user=self.user, crypto=self.btc)
        self.assertEqual(user_bal.balance, Decimal('0.05000000'))

        # Verify ledger entry
        ledger = TransactionLedger.objects.filter(user=self.user, crypto=self.btc, transaction_type=TransactionType.MANUAL_CREDIT).first()
        self.assertIsNotNone(ledger)
        self.assertEqual(ledger.amount_crypto, Decimal('0.05000000'))

    def test_user_redemption_insufficient_and_sufficient_balance(self):
        self.client.force_authenticate(user=self.user)
        # Attempt to redeem 10 SOL when user only has 5
        res_fail = self.client.post('/api/redemptions/', {
            'crypto': self.sol.id,
            'crypto_amount': '10.00000000',
            'payout_method': 'Payoneer Transfer',
            'payout_details': 'payoneer-alex@mercer.com',
            'user_note': 'Withdrawal simulation'
        })
        self.assertEqual(res_fail.status_code, 400)

        # Redeem 2 SOL (success)
        res_succ = self.client.post('/api/redemptions/', {
            'crypto': self.sol.id,
            'crypto_amount': '2.00000000',
            'payout_method': 'Payoneer Transfer',
            'payout_details': 'payoneer-alex@mercer.com',
            'user_note': 'Withdrawal simulation'
        })
        self.assertEqual(res_succ.status_code, 201)
        # Check held balance reduced from 5 to 3
        bal = UserVirtualBalance.objects.get(user=self.user, crypto=self.sol)
        self.assertEqual(bal.balance, Decimal('3.00000000'))
