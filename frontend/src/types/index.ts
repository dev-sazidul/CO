export interface Cryptocurrency {
  id: number;
  symbol: string;
  name: string;
  price_usd: string;
  change_24h: string;
  high_24h: string;
  low_24h: string;
  volume_24h: string;
  market_cap: string;
  description: string;
  logo_svg: string;
  color: string;
  is_active: boolean;
  is_buy_enabled: boolean;
  order: number;
  updated_at: string;
}

export interface UserVirtualBalance {
  id: number;
  crypto: number;
  symbol: string;
  name: string;
  balance: string;
  price_usd: string;
  value_usd: number;
  color: string;
  crypto_details?: Cryptocurrency;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  is_verified: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  is_active: boolean;
  created_at: string;
  virtual_balances: UserVirtualBalance[];
  total_portfolio_usd: number;
}

export type PurchaseStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface CryptoPurchase {
  id: string;
  user: string;
  user_email: string;
  user_name: string;
  crypto: number;
  crypto_details: Cryptocurrency;
  usd_amount: string;
  crypto_amount: string;
  exchange_rate: string;
  payment_method: string;
  payment_account_id: string;
  transaction_id: string;
  receipt_image: string | null;
  status: PurchaseStatus;
  admin_note: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  is_credited: boolean;
  created_at: string;
  updated_at: string;
}

export type RedemptionStatus = 'PENDING' | 'PROCESSING' | 'APPROVED' | 'REJECTED';

export interface RedemptionRequest {
  id: string;
  user: string;
  user_email: string;
  user_name: string;
  crypto: number;
  crypto_details: Cryptocurrency;
  usd_amount: string;
  crypto_amount: string;
  exchange_rate: string;
  payout_method: string;
  payout_details: string;
  user_note: string;
  status: RedemptionStatus;
  admin_note: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  is_deducted: boolean;
  created_at: string;
  updated_at: string;
}

export type TransactionType = 'PURCHASE' | 'REDEMPTION' | 'MANUAL_CREDIT' | 'MANUAL_DEBIT' | 'SYSTEM_ADJUSTMENT';

export interface TransactionLedger {
  id: string;
  user: string;
  user_email: string;
  user_name: string;
  crypto: number;
  crypto_details: Cryptocurrency;
  transaction_type: TransactionType;
  amount_crypto: string;
  amount_usd: string;
  balance_before: string;
  balance_after: string;
  reference_id: string;
  description: string;
  admin_note: string;
  created_by_admin_email: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  notification_type: 'PURCHASE' | 'REDEMPTION' | 'BALANCE' | 'SECURITY' | 'SYSTEM';
  is_read: boolean;
  link: string;
  created_at: string;
}

export interface PaymentSetting {
  id: string;
  method_name: string;
  account_id: string;
  account_name: string;
  bank_name: string;
  routing_number: string;
  instructions: string;
  qr_code_url: string;
  support_email: string;
  support_phone: string;
  is_active: boolean;
  order: number;
}

export interface WebsiteSetting {
  platform_name: string;
  tagline: string;
  min_purchase_usd: string;
  max_purchase_usd: string;
  purchase_processing_hours: number;
  redemption_processing_hours: number;
  announcement_banner: string;
  virtual_asset_disclaimer: string;
  contact_email: string;
  contact_phone: string;
  office_address: string;
  updated_at: string;
}

export interface AssetDistributionItem {
  symbol: string;
  name: string;
  price_usd: string;
  total_held: string;
  value_usd: number;
  color: string;
}

export interface AdminAnalytics {
  total_users: number;
  pending_purchases: number;
  approved_purchases: number;
  rejected_purchases: number;
  pending_redemptions: number;
  approved_redemptions: number;
  total_approved_volume_usd: number;
  volume_24h_usd: number;
  total_platform_virtual_usd: number;
  asset_distribution: AssetDistributionItem[];
}

export interface AdminActivityLog {
  id: string;
  admin_user: string;
  admin_email: string;
  admin_name: string;
  action: string;
  target_type: string;
  target_id: string;
  details: string;
  ip_address: string | null;
  created_at: string;
}
