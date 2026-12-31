CREATE TABLE IF NOT EXISTS shipsite_usage_events (
  user_email TEXT NOT NULL,
  kind TEXT NOT NULL,
  request_id TEXT NOT NULL,
  row_count INTEGER NOT NULL DEFAULT 0,
  exported INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_email, kind, request_id)
);
