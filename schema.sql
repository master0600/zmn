CREATE TABLE IF NOT EXISTS content (
 id TEXT PRIMARY KEY,
 title TEXT NOT NULL,
 title_en TEXT DEFAULT '',
 year INTEGER DEFAULT 2026,
 type TEXT NOT NULL CHECK(type IN ('movie','series')),
 genre TEXT DEFAULT '', rating TEXT DEFAULT '', duration TEXT DEFAULT '',
 poster TEXT DEFAULT '', backdrop TEXT DEFAULT '', video_url TEXT DEFAULT '',
 description TEXT DEFAULT '', description_en TEXT DEFAULT '',
 created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS content_type_idx ON content(type);
