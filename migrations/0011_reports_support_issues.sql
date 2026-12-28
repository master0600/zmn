-- Migration: support general user issue reports and optional episode context
ALTER TABLE reports ADD COLUMN episode_id TEXT REFERENCES episodes(id) ON DELETE SET NULL;
ALTER TABLE reports ADD COLUMN issue_type TEXT NOT NULL DEFAULT 'other';
ALTER TABLE reports ADD COLUMN reporter_hash TEXT NOT NULL DEFAULT '';
ALTER TABLE reports ADD COLUMN page_path TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS reports_status_created_idx ON reports(status,created_at);
CREATE INDEX IF NOT EXISTS reports_reporter_created_idx ON reports(reporter_hash,created_at);
