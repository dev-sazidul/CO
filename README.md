# Payoneer Crypto US

> **Premier Virtual Cryptocurrency Purchase & Portfolio Management Platform**

Payoneer Crypto US is an institutional-grade, exchange-style virtual digital asset management platform. It allows users to simulate, track, purchase, and redeem **15 virtual cryptocurrencies** using manual external USD fiat payment rails (Payoneer, ACH/Wire, USDT) verified by platform compliance administrators within 24 hours.

---

## ⚠️ Virtual Asset Regulatory Mandate & Disclosure
**All digital currencies displayed and managed on Payoneer Crypto US are simulated virtual assets**, not actual blockchain tokens or registered securities. 
- No real blockchain custody, private key issuance, or on-chain cryptocurrency transactions are performed or promised.
- Balances are securely maintained in an audited double-entry simulation ledger.
- Purchases and redemptions undergo strict manual administrator inspection.

---

## 💎 The 15 Supported Virtual Cryptocurrencies
The platform supports **ONLY** these 15 virtual assets:

| # | Symbol | Name | Description | Base Color |
|---|---|---|---|---|
| 1 | **BTC** | Bitcoin | Decentralized benchmark virtual asset | `#F7931A` |
| 2 | **ETH** | Ethereum | Smart contract virtual pioneer asset | `#627EEA` |
| 3 | **USDT** | Tether USD | Virtual dollar-pegged reserve | `#26A17B` |
| 4 | **BNB** | BNB | Ecosystem utility virtual asset | `#F3BA2F` |
| 5 | **XRP** | XRP | Institutional settlement virtual asset | `#23292F` |
| 6 | **USDC** | USD Coin | Audited dollar reserve virtual token | `#2775CA` |
| 7 | **SOL** | Solana | High-performance throughput virtual asset | `#14F195` |
| 8 | **TRX** | TRON | Decentralized rails virtual token | `#FF0013` |
| 9 | **HYPE** | Hyperliquid | High capital-efficiency derivatives token | `#50E3C2` |
| 10 | **ZEC** | Zcash | Privacy cryptographic simulation asset | `#F4B240` |
| 11 | **DOGE** | Dogecoin | Peer-to-peer liquidity virtual asset | `#C2A633` |
| 12 | **XMR** | Monero | Private fungible virtual digital asset | `#FF6600` |
| 13 | **USDS** | Sky Dollar | Next-gen decentralized stablecoin | `#1B75BC` |
| 14 | **WBT** | WhiteBIT Coin | Exchange ecosystem benchmark virtual asset | `#FF8D00` |
| 15 | **LEO** | UNUS SED LEO | Institutional utility token | `#E08238` |

---

## 🛠️ Technology Stack

- **Frontend**: React 19 + Vite 6 + TypeScript + Tailwind CSS
- **Icons & Visuals**: Lucide React + custom SVG crypto badge renderings
- **Backend**: Python 3.14 + Django 6.1 + Django REST Framework
- **Authentication**: JWT (`djangorestframework-simplejwt`)
- **Database**: PostgreSQL (with automatic zero-config SQLite development fallback)
- **Security**: Idempotent duplicate-approval prevention, atomic database transactions, role-based access control, file upload sandboxing.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Python 3.10+ (Python 3.14 recommended)
- Node.js 18+ (Node.js 26 recommended) & npm

### 2. Backend Setup
```bash
# 1. Activate virtual environment
source venv/bin/activate

# 2. Install dependencies
pip install -r backend/requirements.txt (or django djangorestframework djangorestframework-simplejwt django-cors-headers pillow python-dotenv)

# 3. Apply database migrations
python backend/manage.py migrate

# 4. Seed initial data (15 cryptos, default admin & demo user, payment settings)
python backend/manage.py seed_data

# 5. Start Django development server
python backend/manage.py runserver 127.0.0.1:8008
```

### 3. Frontend Setup
```bash
# 1. Navigate to frontend
cd frontend

# 2. Install dependencies
npm install

# 3. Start Vite dev server (proxies /api to Django on port 8008)
npm run dev
# Server ready at http://localhost:5174/
```

### 4. Build for Production
```bash
cd frontend
npm run build
```

---

## 🔑 Demo Credentials (1-Click Auto Fill available on Login page)

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Administrator** | `admin@payoneercrypto.us` | `AdminPass123!` | Full Admin Console & Operator Rights |
| **Standard User** | `user@payoneercrypto.us` | `UserPass123!` | User Dashboard, Portfolio, Purchases |

---

## 📦 Key System Modules & Features

### 1. Manual Crypto Purchase Flow ($20 Min)
- User selects any of the 15 virtual cryptos.
- Input USD amount (system rejects amounts below $20.00).
- Automatic calculation of estimated virtual quantity using live admin rates.
- Displays dynamic administrator payment accounts (Payoneer ID, ACH Routing, USDT address).
- User makes external payment, uploads receipt, inputs transaction reference ID, and submits.
- Display SLA Notice: *"Your payment will be manually verified. Once approved, your virtual asset balance will be credited within 24 hours."*
- **Duplicate Credit Protection**: Once an administrator approves, the virtual balance is atomically credited and status transitions to `APPROVED` with idempotent locking. Subsequent attempts are rejected with HTTP 400.

### 2. Redemption Request System (48h Review)
- Users can redeem held virtual balances for USD settlement.
- Validates available balance; holds requested balance during review.
- If rejected by admin, the held virtual quantity is refunded to the user's ledger automatically.
- Display SLA Notice: *"All requests are subject to manual review. Processing may take up to 48 hours."*

### 3. Complete Transaction Ledger & Audit Logs
- Every purchase credit, redemption debit, manual administrative addition, or deduction is logged in `TransactionLedger` with:
  - `amount_crypto` & `amount_usd`
  - `balance_before` & `balance_after`
  - `reference_id`
  - Administrator audit note & operator email
- Admin Activity Logs record every administrative price change, user status toggle, and payment setting modification.

### 4. Dynamic Payment & Website Settings
- Administrators can configure receiving account numbers, Payoneer IDs, and wire instructions.
- Checkout dynamically loads active payment methods from `/api/settings/public-payment-methods/`.

---

## 📡 API Reference Overview

### Public & Authentication
- `POST /api/auth/register/` - Register new user account.
- `POST /api/auth/login/` - Authenticate & obtain JWT tokens.
- `GET /api/auth/me/` - Fetch profile & 15 virtual coin balances.
- `POST /api/auth/forgot-password/` - Request password reset code.
- `POST /api/auth/reset-password/` - Reset password with code.
- `GET /api/cryptos/` - List all 15 active virtual cryptos with live rates.
- `GET /api/settings/public-payment-methods/` - Dynamic checkout payment methods.
- `GET /api/settings/public-website-settings/` - Site notices & disclaimers.

### User Dashboard
- `GET /api/cryptos/user-balances/` - Portfolio breakdown & total USD valuation.
- `GET, POST /api/purchases/` - List purchase history & submit new purchase with receipt.
- `GET, POST /api/redemptions/` - List & submit redemption requests.
- `GET /api/transactions/` - User audit ledger.
- `GET, PATCH /api/notifications/` - User in-app notifications inbox & mark as read.

### Admin Console (`IsAdminUser` required)
- `GET /api/settings/admin/analytics/` - Platform KPIs, pending counts & volume.
- `GET, PATCH /api/auth/admin/users/` - User directory, balance viewer, and ban toggle.
- `GET, PATCH /api/cryptos/admin/all/` - Configure crypto USD prices and toggles.
- `POST /api/cryptos/admin/balance-adjust/` - Manually credit or debit user balances.
- `GET, POST /api/purchases/admin/all/` - Review purchase receipts, 1-click approve/reject.
- `GET, POST /api/redemptions/admin/all/` - Review redemption requests.
- `GET /api/transactions/admin/all/` - Master platform ledger.
- `GET, POST, PATCH, DELETE /api/settings/admin/payments/` - Configure payment accounts.
- `GET, PATCH /api/settings/admin/website/` - Configure SLAs, minimum amounts & disclaimers.
- `GET /api/settings/admin/activity-logs/` - Admin audit trail.

---

## 🧪 Testing & Verification
The platform includes automated unit tests verifying core business logic:
```bash
source venv/bin/activate
python backend/manage.py test accounts
```
**Test Coverage Includes:**
- Minimum purchase threshold enforcement ($20 USD).
- Automated virtual crypto quantity calculation.
- Administrative purchase approval & duplicate credit prevention.
- Manual balance adjustment with ledger proof.
- User redemption requests with sufficient/insufficient balance checks.
