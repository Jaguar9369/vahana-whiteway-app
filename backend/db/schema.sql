-- ============================================================================
-- Vahana Whiteway Farmer Producer Company — Production PostgreSQL Schema
-- Designed for 50,000+ concurrent B2C dairy subscription households
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users & Authentication
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(15) NOT NULL UNIQUE,
  password_hash TEXT,
  email VARCHAR(160),
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  avatar_url TEXT,
  referral_code VARCHAR(24) NOT NULL UNIQUE,
  referred_by_code VARCHAR(24),
  preferred_theme VARCHAR(40) NOT NULL DEFAULT 'vahana-royal',
  receipt_prefs JSONB NOT NULL DEFAULT '{"daily": true, "invoices": true, "wallet": true}'::jsonb,
  last_auth_method VARCHAR(20) NOT NULL DEFAULT 'otp',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS otp_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone VARCHAR(15) NOT NULL,
  code_hash TEXT NOT NULL,
  purpose VARCHAR(20) NOT NULL CHECK (purpose IN ('login', 'signup', 'verify')),
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  attempts SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_otp_phone_active ON otp_codes (phone, expires_at DESC) WHERE consumed_at IS NULL;

-- 2. Delivery Hubs & Customer Addresses
CREATE TABLE IF NOT EXISTS addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  hub_id VARCHAR(40) NOT NULL,
  hub_name VARCHAR(80) NOT NULL,
  address_line TEXT NOT NULL,
  drop_preference VARCHAR(60) NOT NULL DEFAULT 'Leave in Insulated Bag',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  is_default BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_addresses_user ON addresses (user_id);
CREATE INDEX IF NOT EXISTS idx_addresses_hub ON addresses (hub_id);

-- 3. Dairy Product Catalog & Pack Variants
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(60) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(40) NOT NULL,
  tag VARCHAR(60),
  origin VARCHAR(120),
  fat_snf VARCHAR(80),
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  default_frequency VARCHAR(30) NOT NULL DEFAULT 'daily',
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS product_variants (
  id VARCHAR(80) PRIMARY KEY,
  product_id VARCHAR(60) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  pack_code VARCHAR(30) NOT NULL,
  label VARCHAR(40) NOT NULL,
  mrp_inr INTEGER NOT NULL CHECK (mrp_inr > 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 4. Monthly & Annual Subscriptions (1 row per active plan)
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  address_id UUID REFERENCES addresses(id) ON DELETE SET NULL,
  product_id VARCHAR(60) NOT NULL REFERENCES products(id),
  variant_id VARCHAR(80) NOT NULL,
  qty SMALLINT NOT NULL DEFAULT 1 CHECK (qty BETWEEN 1 AND 20),
  term VARCHAR(20) NOT NULL CHECK (term IN ('monthly', 'annual')),
  frequency VARCHAR(20) NOT NULL CHECK (frequency IN ('daily', 'alternate', 'weekdays', 'weekends', 'monthly-once', 'custom')),
  custom_days SMALLINT[] DEFAULT ARRAY[0,1,2,3,4,5,6],
  locked_unit_price INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'cancelled')),
  delivery_pref VARCHAR(60) NOT NULL DEFAULT 'Leave in Insulated Bag',
  start_date DATE NOT NULL,
  valid_until DATE,
  razorpay_subscription_id VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_subs_user_status ON subscriptions (user_id, status);

-- 5. Calendar Overrides (Exceptions Only — Keeps DB Tiny at 100k+ Users)
CREATE TABLE IF NOT EXISTS subscription_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  delivery_date DATE NOT NULL,
  override_type VARCHAR(20) NOT NULL CHECK (override_type IN ('skip', 'qty_change')),
  override_qty SMALLINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (subscription_id, delivery_date)
);
CREATE INDEX IF NOT EXISTS idx_overrides_date ON subscription_overrides (delivery_date);

CREATE TABLE IF NOT EXISTS vacation_pauses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date >= start_date)
);
CREATE INDEX IF NOT EXISTS idx_vacation_user_dates ON vacation_pauses (user_id, start_date, end_date);

-- 6. Nightly 10:00 PM Cutoff Materialized Dispatch Manifest
CREATE TABLE IF NOT EXISTS daily_deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_date DATE NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  hub_id VARCHAR(40) NOT NULL,
  address_snapshot TEXT NOT NULL,
  drop_preference VARCHAR(60) NOT NULL,
  items_json JSONB NOT NULL,
  total_amount_inr INTEGER NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'out_for_delivery', 'delivered', 'failed')),
  batch_code VARCHAR(40),
  proof_photo_url TEXT,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (delivery_date, user_id)
);
CREATE INDEX IF NOT EXISTS idx_deliveries_dispatch ON daily_deliveries (delivery_date, hub_id, status);

-- 7. Prepaid Wallet & Immutable Double-Entry Ledger
CREATE TABLE IF NOT EXISTS wallet_accounts (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  balance_inr INTEGER NOT NULL DEFAULT 0,
  autopay_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  autopay_mandate_id VARCHAR(80),
  low_balance_threshold INTEGER NOT NULL DEFAULT 300,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wallet_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entry_type VARCHAR(10) NOT NULL CHECK (entry_type IN ('credit', 'debit')),
  amount_inr INTEGER NOT NULL CHECK (amount_inr > 0),
  balance_after_inr INTEGER NOT NULL,
  title VARCHAR(180) NOT NULL,
  idempotency_key VARCHAR(120) UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ledger_user_time ON wallet_ledger (user_id, created_at DESC);

-- 8. Payment Orders (Razorpay / UPI Autopay)
CREATE TABLE IF NOT EXISTS payment_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(30) NOT NULL DEFAULT 'razorpay',
  provider_order_id VARCHAR(100) UNIQUE,
  provider_payment_id VARCHAR(100) UNIQUE,
  purpose VARCHAR(40) NOT NULL CHECK (purpose IN ('wallet_recharge', 'subscription_checkout', 'one_time_order')),
  amount_inr INTEGER NOT NULL,
  bonus_inr INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'paid', 'failed', 'refunded')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMPTZ
);

-- 9. Daily Morning Batch Lab Purity Certificates
CREATE TABLE IF NOT EXISTS lab_batch_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_date DATE NOT NULL,
  milk_type VARCHAR(40) NOT NULL,
  batch_code VARCHAR(40) NOT NULL UNIQUE,
  collection_hub VARCHAR(120) NOT NULL,
  chilled_temp_c NUMERIC(4,1) NOT NULL,
  tests_passed VARCHAR(40) NOT NULL,
  metrics_json JSONB NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_lab_date_type ON lab_batch_reports (report_date DESC, milk_type);

-- 10. Digital Email Receipt Log
CREATE TABLE IF NOT EXISTS email_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_email VARCHAR(160) NOT NULL,
  receipt_type VARCHAR(30) NOT NULL CHECK (receipt_type IN ('daily_delivery', 'subscription_invoice', 'wallet_recharge')),
  subject VARCHAR(200) NOT NULL,
  amount_inr INTEGER NOT NULL,
  provider_message_id VARCHAR(120),
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
