CREATE TABLE IF NOT EXISTS shipsite_templates (
  id TEXT PRIMARY KEY,
  user_email TEXT NOT NULL,
  user_sub TEXT,
  name TEXT NOT NULL,
  account TEXT NOT NULL DEFAULT '',
  keywords TEXT NOT NULL DEFAULT '',
  exact_phrase TEXT NOT NULL DEFAULT '',
  excluded_words TEXT NOT NULL DEFAULT '',
  since TEXT NOT NULL DEFAULT '',
  until TEXT NOT NULL DEFAULT '',
  min_faves INTEGER NOT NULL DEFAULT 0,
  min_retweets INTEGER NOT NULL DEFAULT 0,
  media TEXT NOT NULL DEFAULT '',
  replies TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_shipsite_templates_user
  ON shipsite_templates (user_email, created_at);
