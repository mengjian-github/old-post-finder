CREATE TABLE IF NOT EXISTS shipsite_usage_counters (
  user_email TEXT NOT NULL,
  kind TEXT NOT NULL,
  period_key TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_email, kind, period_key)
);
