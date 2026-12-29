-- Per-device / per-IP visit registry (readable only through authenticated admin endpoints).
-- Stores the visitor's IP and full session details requested by the site owner.
CREATE TABLE IF NOT EXISTS device_sessions (
  session_id TEXT PRIMARY KEY,
  ip TEXT NOT NULL DEFAULT '',
  ip_hash TEXT NOT NULL DEFAULT '',
  visitor_hash TEXT NOT NULL,
  user_id TEXT,
  username TEXT NOT NULL DEFAULT '',
  user_email TEXT NOT NULL DEFAULT '',
  user_role TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  browser TEXT NOT NULL DEFAULT '',
  os TEXT NOT NULL DEFAULT '',
  device_type TEXT NOT NULL DEFAULT 'desktop',
  language TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  screen TEXT NOT NULL DEFAULT '',
  referer TEXT NOT NULL DEFAULT '',
  page_path TEXT NOT NULL DEFAULT '/',
  pages TEXT NOT NULL DEFAULT '[]',
  visit_count INTEGER NOT NULL DEFAULT 1,
  duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK(duration_seconds >= 0),
  started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS device_sessions_ip_idx ON device_sessions(ip,last_seen);
CREATE INDEX IF NOT EXISTS device_sessions_ip_hash_idx ON device_sessions(ip_hash,last_seen);
CREATE INDEX IF NOT EXISTS device_sessions_user_idx ON device_sessions(user_id,last_seen);
CREATE INDEX IF NOT EXISTS device_sessions_last_seen_idx ON device_sessions(last_seen);
