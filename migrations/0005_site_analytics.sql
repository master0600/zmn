-- Anonymous page/session analytics. Visitor identifiers are hashed server-side.
CREATE TABLE IF NOT EXISTS site_visits (
  session_id TEXT PRIMARY KEY,
  visitor_hash TEXT NOT NULL,
  page_path TEXT NOT NULL,
  device_type TEXT NOT NULL CHECK(device_type IN ('mobile','desktop')),
  started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK(duration_seconds >= 0)
);
CREATE INDEX IF NOT EXISTS site_visits_started_idx ON site_visits(started_at);
CREATE INDEX IF NOT EXISTS site_visits_page_idx ON site_visits(page_path,started_at);
CREATE INDEX IF NOT EXISTS site_visits_visitor_idx ON site_visits(visitor_hash,started_at);
