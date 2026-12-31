CREATE TABLE IF NOT EXISTS shipsite_pay_orders (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  mode TEXT NOT NULL,
  project_id TEXT NOT NULL,
  tier_id TEXT NOT NULL,
  period TEXT NOT NULL,
  amount_usd REAL NOT NULL,
  amount_minor INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'pending',
  user_sub TEXT,
  user_email TEXT,
  session_id TEXT,
  subscription_id TEXT,
  payment_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_shipsite_pay_orders_session
  ON shipsite_pay_orders (session_id);
CREATE INDEX IF NOT EXISTS idx_shipsite_pay_orders_sub
  ON shipsite_pay_orders (subscription_id);
CREATE INDEX IF NOT EXISTS idx_shipsite_pay_orders_user
  ON shipsite_pay_orders (user_sub, user_email);

CREATE TABLE IF NOT EXISTS shipsite_entitlements (
  order_id TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  user_sub TEXT,
  user_email TEXT,
  plan_key TEXT NOT NULL,
  tier TEXT NOT NULL,
  mode TEXT NOT NULL,
  provider TEXT NOT NULL,
  subscription_id TEXT,
  current_period_end TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_shipsite_entitlements_subject
  ON shipsite_entitlements (subject);
CREATE INDEX IF NOT EXISTS idx_shipsite_entitlements_sub
  ON shipsite_entitlements (subscription_id);
