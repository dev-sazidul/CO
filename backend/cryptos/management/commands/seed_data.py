import os
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from cryptos.models import Cryptocurrency, UserVirtualBalance
from settings_app.models import PaymentSetting, WebsiteSetting, AdminActivityLog
from purchases.models import CryptoPurchase, PurchaseStatus
from redemptions.models import RedemptionRequest, RedemptionStatus
from transactions.models import TransactionLedger, TransactionType
from notifications.models import Notification

User = get_user_model()

# The 15 virtual cryptos
CRYPTO_DATA = [
    {
        'symbol': 'BTC',
        'name': 'Bitcoin',
        'price_usd': Decimal('91240.500000'),
        'change_24h': Decimal('3.45'),
        'high_24h': Decimal('92400.00'),
        'low_24h': Decimal('89800.00'),
        'volume_24h': '$42.8B',
        'market_cap': '$1.80T',
        'color': '#F7931A',
        'description': 'The premier decentralized virtual digital currency. Virtual simulation tracking on-chain metrics.',
        'order': 1,
    },
    {
        'symbol': 'ETH',
        'name': 'Ethereum',
        'price_usd': Decimal('3380.200000'),
        'change_24h': Decimal('2.15'),
        'high_24h': Decimal('3440.00'),
        'low_24h': Decimal('3290.00'),
        'volume_24h': '$24.1B',
        'market_cap': '$406B',
        'color': '#627EEA',
        'description': 'Smart contract virtual pioneer asset. Tracked simulated holdings on Payoneer Crypto US.',
        'order': 2,
    },
    {
        'symbol': 'USDT',
        'name': 'Tether USD',
        'price_usd': Decimal('1.000000'),
        'change_24h': Decimal('0.02'),
        'high_24h': Decimal('1.002'),
        'low_24h': Decimal('0.999'),
        'volume_24h': '$68.5B',
        'market_cap': '$132B',
        'color': '#26A17B',
        'description': 'Virtual dollar-pegged stable asset. Used for consistent virtual accounting and portfolio baseline.',
        'order': 3,
    },
    {
        'symbol': 'BNB',
        'name': 'BNB',
        'price_usd': Decimal('645.800000'),
        'change_24h': Decimal('-0.85'),
        'high_24h': Decimal('658.00'),
        'low_24h': Decimal('638.50'),
        'volume_24h': '$1.8B',
        'market_cap': '$94B',
        'color': '#F3BA2F',
        'description': 'Ecosystem utility virtual asset tracking multi-chain performance and trading fee utilities.',
        'order': 4,
    },
    {
        'symbol': 'XRP',
        'name': 'XRP',
        'price_usd': Decimal('2.450000'),
        'change_24h': Decimal('8.60'),
        'high_24h': Decimal('2.58'),
        'low_24h': Decimal('2.22'),
        'volume_24h': '$8.9B',
        'market_cap': '$140B',
        'color': '#23292F',
        'description': 'Institutional payment and cross-border settlement virtual asset tracking global liquidity.',
        'order': 5,
    },
    {
        'symbol': 'USDC',
        'name': 'USD Coin',
        'price_usd': Decimal('1.000000'),
        'change_24h': Decimal('0.01'),
        'high_24h': Decimal('1.001'),
        'low_24h': Decimal('0.999'),
        'volume_24h': '$9.2B',
        'market_cap': '$42B',
        'color': '#2775CA',
        'description': 'Regulated virtual dollar reserve asset for portfolio liquidity and dollar preservation.',
        'order': 6,
    },
    {
        'symbol': 'SOL',
        'name': 'Solana',
        'price_usd': Decimal('198.400000'),
        'change_24h': Decimal('5.20'),
        'high_24h': Decimal('204.50'),
        'low_24h': Decimal('188.00'),
        'volume_24h': '$7.4B',
        'market_cap': '$93B',
        'color': '#14F195',
        'description': 'High-performance blockchain virtual asset known for lightning throughput and decentralized finance.',
        'order': 7,
    },
    {
        'symbol': 'TRX',
        'name': 'TRON',
        'price_usd': Decimal('0.245000'),
        'change_24h': Decimal('1.10'),
        'high_24h': Decimal('0.252'),
        'low_24h': Decimal('0.239'),
        'volume_24h': '$1.1B',
        'market_cap': '$21B',
        'color': '#FF0013',
        'description': 'Decentralized content and transaction network virtual asset tracking stablecoin rail liquidity.',
        'order': 8,
    },
    {
        'symbol': 'HYPE',
        'name': 'Hyperliquid',
        'price_usd': Decimal('24.800000'),
        'change_24h': Decimal('12.40'),
        'high_24h': Decimal('26.20'),
        'low_24h': Decimal('21.50'),
        'volume_24h': '$540M',
        'market_cap': '$8.2B',
        'color': '#50E3C2',
        'description': 'Next-generation on-chain derivatives L1 virtual token with high capital efficiency.',
        'order': 9,
    },
    {
        'symbol': 'ZEC',
        'name': 'Zcash',
        'price_usd': Decimal('48.600000'),
        'change_24h': Decimal('-1.40'),
        'high_24h': Decimal('50.20'),
        'low_24h': Decimal('47.30'),
        'volume_24h': '$88M',
        'market_cap': '$780M',
        'color': '#F4B240',
        'description': 'Privacy-preserving virtual digital asset utilizing zero-knowledge cryptographic simulations.',
        'order': 10,
    },
    {
        'symbol': 'DOGE',
        'name': 'Dogecoin',
        'price_usd': Decimal('0.385000'),
        'change_24h': Decimal('6.75'),
        'high_24h': Decimal('0.412'),
        'low_24h': Decimal('0.355'),
        'volume_24h': '$4.5B',
        'market_cap': '$56B',
        'color': '#C2A633',
        'description': 'Decentralized peer-to-peer virtual meme asset with global grassroots liquidity and adoption.',
        'order': 11,
    },
    {
        'symbol': 'XMR',
        'name': 'Monero',
        'price_usd': Decimal('165.200000'),
        'change_24h': Decimal('0.95'),
        'high_24h': Decimal('168.00'),
        'low_24h': Decimal('162.50'),
        'volume_24h': '$95M',
        'market_cap': '$3.0B',
        'color': '#FF6600',
        'description': 'Private and untraceable virtual cryptocurrency simulation with fungible balance tracking.',
        'order': 12,
    },
    {
        'symbol': 'USDS',
        'name': 'Sky Dollar',
        'price_usd': Decimal('1.000000'),
        'change_24h': Decimal('0.00'),
        'high_24h': Decimal('1.001'),
        'low_24h': Decimal('0.999'),
        'volume_24h': '$220M',
        'market_cap': '$5.5B',
        'color': '#1B75BC',
        'description': 'Next-gen decentralized stablecoin virtual asset evolved from the MakerDAO/Sky ecosystem.',
        'order': 13,
    },
    {
        'symbol': 'WBT',
        'name': 'WhiteBIT Coin',
        'price_usd': Decimal('20.100000'),
        'change_24h': Decimal('1.80'),
        'high_24h': Decimal('20.50'),
        'low_24h': Decimal('19.70'),
        'volume_24h': '$45M',
        'market_cap': '$2.8B',
        'color': '#FF8D00',
        'description': 'Exchange ecosystem virtual benchmark asset tracking trading utility benefits.',
        'order': 14,
    },
    {
        'symbol': 'LEO',
        'name': 'UNUS SED LEO',
        'price_usd': Decimal('9.400000'),
        'change_24h': Decimal('0.35'),
        'high_24h': Decimal('9.55'),
        'low_24h': Decimal('9.30'),
        'volume_24h': '$12M',
        'market_cap': '$8.7B',
        'color': '#E08238',
        'description': 'Institutional exchange utility virtual asset engineered for ecosystem fee discounts and burns.',
        'order': 15,
    },
]

class Command(BaseCommand):
    help = 'Seeds initial data for Payoneer Crypto US platform'

    def handle(self, *args, **options):
        self.stdout.write("Seeding Payoneer Crypto US platform data...")

        # 1. Create or update the 15 Cryptocurrencies
        created_cryptos = {}
        for cdata in CRYPTO_DATA:
            crypto, created = Cryptocurrency.objects.update_or_create(
                symbol=cdata['symbol'],
                defaults=cdata
            )
            created_cryptos[crypto.symbol] = crypto
            action_name = "Created" if created else "Updated"
            self.stdout.write(f"  {action_name} crypto: {crypto.symbol} (${crypto.price_usd})")

        # 2. Seed Default Administrator
        admin_email = 'admin@payoneercrypto.us'
        admin_user, admin_created = User.objects.get_or_create(
            email=admin_email,
            defaults={
                'full_name': 'Chief Administrator',
                'phone': '+1 (800) 492-8172',
                'is_staff': True,
                'is_superuser': True,
                'is_verified': True,
            }
        )
        if admin_created:
            admin_user.set_password('AdminPass123!')
            admin_user.save()
            self.stdout.write(f"  Created Superuser: {admin_email} (Pass: AdminPass123!)")
        else:
            admin_user.is_staff = True
            admin_user.is_superuser = True
            admin_user.set_password('AdminPass123!')
            admin_user.save()
            self.stdout.write(f"  Updated Superuser: {admin_email}")

        # 3. Seed Demo Regular User
        user_email = 'user@payoneercrypto.us'
        demo_user, user_created = User.objects.get_or_create(
            email=user_email,
            defaults={
                'full_name': 'Alex Mercer',
                'phone': '+1 (555) 234-8901',
                'is_verified': True,
            }
        )
        if user_created:
            demo_user.set_password('UserPass123!')
            demo_user.save()
            self.stdout.write(f"  Created Demo User: {user_email} (Pass: UserPass123!)")
        else:
            demo_user.set_password('UserPass123!')
            demo_user.save()
            self.stdout.write(f"  Updated Demo User: {user_email}")

        # 4. Initialize virtual balances for all users across the 15 cryptos
        for user in [admin_user, demo_user]:
            for sym, coin in created_cryptos.items():
                init_bal = Decimal('0.00000000')
                if user == demo_user:
                    if sym == 'BTC':
                        init_bal = Decimal('0.15000000')
                    elif sym == 'ETH':
                        init_bal = Decimal('2.50000000')
                    elif sym == 'SOL':
                        init_bal = Decimal('14.20000000')
                    elif sym == 'USDT':
                        init_bal = Decimal('1500.00000000')

                bal_obj, b_created = UserVirtualBalance.objects.get_or_create(
                    user=user,
                    crypto=coin,
                    defaults={'balance': init_bal}
                )
                if not b_created and user == demo_user and bal_obj.balance == 0:
                    bal_obj.balance = init_bal
                    bal_obj.save()

        # 5. Seed Website Settings
        site_setting = WebsiteSetting.get_settings()
        site_setting.platform_name = 'Payoneer Crypto US'
        site_setting.tagline = 'Premier Virtual Cryptocurrency Portfolio & Management Platform'
        site_setting.min_purchase_usd = Decimal('20.00')
        site_setting.max_purchase_usd = Decimal('50000.00')
        site_setting.purchase_processing_hours = 24
        site_setting.redemption_processing_hours = 48
        site_setting.virtual_asset_disclaimer = (
            "IMPORTANT DISCLOSURE: Payoneer Crypto US provides simulated virtual cryptocurrency tracking, "
            "purchase simulation, and virtual asset management. All cryptocurrencies displayed and purchased "
            "herein are virtual simulated digital assets and NOT real blockchain holdings, on-chain tokens, or "
            "securities. Purchases are external manual fiat transfers verified manually by administrator operators. "
            "No real blockchain custody, private key issuance, or on-chain withdrawal is performed."
        )
        site_setting.contact_email = 'support@payoneercrypto.us'
        site_setting.contact_phone = '+1 (800) 492-8172'
        site_setting.office_address = '150 5th Avenue, Suite 1100, New York, NY 10011, USA'
        site_setting.save()
        self.stdout.write("  Configured Website Settings & Disclaimers")

        # 6. Seed Payment Settings
        PaymentSetting.objects.all().delete()
        PaymentSetting.objects.create(
            method_name='Payoneer Direct Transfer (US)',
            account_id='payoneer-billing@payoneercrypto.us',
            account_name='Payoneer Crypto US LLC',
            bank_name='First Century Bank, N.A.',
            routing_number='083000137',
            instructions=(
                "1. Log into your Payoneer Account (or mobile app).\n"
                "2. Click 'Pay' -> 'Make a Payment' -> 'To a recipient\'s Payoneer account'.\n"
                "3. Enter our Payoneer email: payoneer-billing@payoneercrypto.us\n"
                "4. Enter the exact USD amount.\n"
                "5. In payment purpose / memo, enter your registered email address.\n"
                "6. After completion, capture your receipt or transaction confirmation number and upload below."
            ),
            support_email='billing@payoneercrypto.us',
            support_phone='+1 (800) 492-8172',
            is_active=True,
            order=1
        )

        PaymentSetting.objects.create(
            method_name='Payoneer Receiving Account (Bank Wire / ACH)',
            account_id='Account #: 993821049281',
            account_name='Payoneer Crypto US Custody Inc',
            bank_name='First Century Bank, N.A.',
            routing_number='083000137',
            instructions=(
                "1. Initiate a local US ACH or Domestic Wire transfer from your banking portal.\n"
                "2. Recipient Name: Payoneer Crypto US Custody Inc\n"
                "3. Bank: First Century Bank, N.A. (Routing: 083000137, Account: 993821049281)\n"
                "4. Type: Checking\n"
                "5. Reference/Memo: Your user email on Payoneer Crypto US\n"
                "6. Save wire transfer receipt PDF or screenshot and attach below."
            ),
            support_email='treasury@payoneercrypto.us',
            support_phone='+1 (800) 492-8172',
            is_active=True,
            order=2
        )

        PaymentSetting.objects.create(
            method_name='Institutional USDT Settlement (TRC20)',
            account_id='TXpayoneerCryptoUS99824XyzTRC20Official',
            account_name='Payoneer Virtual Settlement TRC20',
            bank_name='TRON Network',
            routing_number='TRC20 Protocol',
            instructions=(
                "1. Send USDT (TRC20) to our receiving address above.\n"
                "2. Copy the Transaction Hash / TXID.\n"
                "3. Take a screenshot of the completed transfer.\n"
                "4. Upload the screenshot and paste the TXID below for rapid 24h verification."
            ),
            support_email='crypto-desk@payoneercrypto.us',
            support_phone='+1 (800) 492-8172',
            is_active=True,
            order=3
        )
        self.stdout.write("  Configured 3 Dynamic Payment Methods")

        # 7. Seed Sample Purchases & Transactions for Demo User
        btc = created_cryptos['BTC']
        eth = created_cryptos['ETH']
        sol = created_cryptos['SOL']

        # Approved purchase
        p1, _ = CryptoPurchase.objects.get_or_create(
            transaction_id='TXN-PAY-88491028',
            defaults={
                'user': demo_user,
                'crypto': btc,
                'usd_amount': Decimal('13686.08'),
                'crypto_amount': Decimal('0.15000000'),
                'exchange_rate': btc.price_usd,
                'payment_method': 'Payoneer Direct Transfer (US)',
                'payment_account_id': 'payoneer-billing@payoneercrypto.us',
                'status': PurchaseStatus.APPROVED,
                'is_credited': True,
                'reviewed_by': admin_user,
                'reviewed_at': timezone.now() - timezone.timedelta(days=2),
                'admin_note': 'Payment verified via Payoneer internal transfer. Balance credited.'
            }
        )

        # Pending purchase for demonstration
        p2, _ = CryptoPurchase.objects.get_or_create(
            transaction_id='TXN-ACH-44910294',
            defaults={
                'user': demo_user,
                'crypto': sol,
                'usd_amount': Decimal('500.00'),
                'crypto_amount': Decimal('2.52016129'),
                'exchange_rate': sol.price_usd,
                'payment_method': 'Payoneer Receiving Account (Bank Wire / ACH)',
                'payment_account_id': 'Account #: 993821049281',
                'status': PurchaseStatus.PENDING,
                'is_credited': False,
                'admin_note': ''
            }
        )

        # Seed sample ledger entries
        TransactionLedger.objects.get_or_create(
            reference_id=f"PUR-{p1.id.hex[:8].upper()}",
            defaults={
                'user': demo_user,
                'crypto': btc,
                'transaction_type': TransactionType.PURCHASE,
                'amount_crypto': Decimal('0.15000000'),
                'amount_usd': Decimal('13686.08'),
                'balance_before': Decimal('0.00000000'),
                'balance_after': Decimal('0.15000000'),
                'description': f"Virtual Purchase Verified: $13,686.08 USD for 0.15000000 BTC",
                'admin_note': 'Verified Payoneer payment.',
                'created_by_admin': admin_user
            }
        )

        # Seed sample notifications
        Notification.objects.get_or_create(
            user=demo_user,
            title="Welcome to Payoneer Crypto US",
            defaults={
                'message': "Welcome to your premier virtual cryptocurrency management portal. Explore the markets and start building your virtual portfolio.",
                'notification_type': 'SYSTEM',
                'is_read': True,
                'link': '/dashboard/buy'
            }
        )

        Notification.objects.get_or_create(
            user=demo_user,
            title="Purchase Verified & Credited",
            defaults={
                'message': "Your purchase of 0.15 BTC ($13,686.08 USD) has been verified and credited to your virtual portfolio.",
                'notification_type': 'PURCHASE',
                'is_read': False,
                'link': '/dashboard/assets'
            }
        )

        Notification.objects.get_or_create(
            user=demo_user,
            title="Purchase Pending Verification",
            defaults={
                'message': "Your purchase of 2.52 SOL ($500.00 USD) has been submitted and is currently pending administrator verification.",
                'notification_type': 'PURCHASE',
                'is_read': False,
                'link': '/dashboard/purchases'
            }
        )

        self.stdout.write(self.style.SUCCESS("Successfully seeded all Payoneer Crypto US initial data!"))
