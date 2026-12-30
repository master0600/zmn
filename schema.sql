PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE COLLATE NOCASE,
 email TEXT NOT NULL UNIQUE COLLATE NOCASE, password_hash TEXT NOT NULL,
 avatar TEXT DEFAULT '', role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','moderator','admin')),
 status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','banned')),
 created_at TEXT DEFAULT CURRENT_TIMESTAMP, last_login TEXT
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 expires_at INTEGER NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS content (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, title_en TEXT DEFAULT '', year INTEGER DEFAULT 2026,
 type TEXT NOT NULL CHECK(type IN ('movie','series','anime','trailer')),
 genre TEXT DEFAULT '', rating TEXT DEFAULT '', duration TEXT DEFAULT '',
 poster TEXT DEFAULT '', backdrop TEXT DEFAULT '', video_url TEXT DEFAULT '', servers TEXT NOT NULL DEFAULT '[]',
 video_kind TEXT NOT NULL DEFAULT 'trailer' CHECK(video_kind IN ('licensed','trailer','external')),
 description TEXT DEFAULT '', description_en TEXT DEFAULT '', featured INTEGER DEFAULT 0,
 status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('published','draft','hidden')), coming_soon INTEGER NOT NULL DEFAULT 0,
 views_count INTEGER NOT NULL DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS seasons (
 id TEXT PRIMARY KEY, content_id TEXT NOT NULL REFERENCES content(id) ON DELETE CASCADE,
 season_number INTEGER NOT NULL, title TEXT DEFAULT '', UNIQUE(content_id,season_number)
);
CREATE TABLE IF NOT EXISTS episodes (
 id TEXT PRIMARY KEY, season_id TEXT NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
 episode_number INTEGER NOT NULL, title TEXT NOT NULL, description TEXT DEFAULT '',
 duration TEXT DEFAULT '', video_url TEXT DEFAULT '', download_url TEXT DEFAULT '', servers TEXT NOT NULL DEFAULT '[]', video_width INTEGER NOT NULL DEFAULT 640, video_height INTEGER NOT NULL DEFAULT 360, video_kind TEXT DEFAULT 'licensed',
 UNIQUE(season_id,episode_number)
);
CREATE TABLE IF NOT EXISTS watchlist (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 content_id TEXT NOT NULL REFERENCES content(id) ON DELETE CASCADE,
 created_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(user_id,content_id)
);
CREATE TABLE IF NOT EXISTS watch_history (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 content_id TEXT NOT NULL REFERENCES content(id) ON DELETE CASCADE,
 progress_seconds INTEGER NOT NULL DEFAULT 0, duration_seconds INTEGER NOT NULL DEFAULT 0,
 updated_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(user_id,content_id)
);
CREATE TABLE IF NOT EXISTS ratings (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 content_id TEXT NOT NULL REFERENCES content(id) ON DELETE CASCADE,
 score INTEGER NOT NULL CHECK(score BETWEEN 1 AND 10), created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(user_id,content_id)
);
CREATE TABLE IF NOT EXISTS comments (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 content_id TEXT NOT NULL REFERENCES content(id) ON DELETE CASCADE,
 parent_id TEXT REFERENCES comments(id) ON DELETE CASCADE,
 body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 1500),
 status TEXT NOT NULL DEFAULT 'visible' CHECK(status IN ('visible','hidden')),
 created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS password_resets (
 code_hash TEXT PRIMARY KEY, token TEXT NOT NULL DEFAULT '',
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 expires_at INTEGER NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS site_settings (
 key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '', updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS comment_reactions (
 comment_id TEXT NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('like','dislike')),
 created_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(comment_id,user_id)
);
CREATE TABLE IF NOT EXISTS episode_ratings (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 episode_id TEXT NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
 score INTEGER NOT NULL CHECK(score BETWEEN 1 AND 10),
 created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(user_id,episode_id)
);
ALTER TABLE comments ADD COLUMN episode_id TEXT DEFAULT '';
CREATE TABLE IF NOT EXISTS views (
 id TEXT PRIMARY KEY, content_id TEXT NOT NULL REFERENCES content(id) ON DELETE CASCADE,
 visitor_hash TEXT NOT NULL, viewed_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS site_visits (
 session_id TEXT PRIMARY KEY, visitor_hash TEXT NOT NULL, page_path TEXT NOT NULL,
 device_type TEXT NOT NULL CHECK(device_type IN ('mobile','desktop')),
 started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, last_seen TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK(duration_seconds >= 0)
);
CREATE TABLE IF NOT EXISTS reports (
 id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
 comment_id TEXT REFERENCES comments(id) ON DELETE CASCADE,
 content_id TEXT REFERENCES content(id) ON DELETE CASCADE,
 episode_id TEXT REFERENCES episodes(id) ON DELETE SET NULL,
 issue_type TEXT NOT NULL DEFAULT 'other', reporter_hash TEXT NOT NULL DEFAULT '', page_path TEXT NOT NULL DEFAULT '',
 reason TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open', created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS ip_bans (
 ip_hash TEXT PRIMARY KEY, reason TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS site_categories (
 id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE,
 applies_to TEXT NOT NULL DEFAULT 'series,anime',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS content_categories (
 content_id TEXT NOT NULL REFERENCES content(id) ON DELETE CASCADE,
 category_id TEXT NOT NULL REFERENCES site_categories(id) ON DELETE CASCADE,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(content_id,category_id)
);
CREATE INDEX IF NOT EXISTS content_categories_category_idx ON content_categories(category_id,content_id);
CREATE INDEX IF NOT EXISTS content_categories_content_idx ON content_categories(content_id,category_id);
CREATE INDEX IF NOT EXISTS ip_bans_created_idx ON ip_bans(created_at);
CREATE INDEX IF NOT EXISTS site_categories_name_idx ON site_categories(name COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS content_type_idx ON content(type,status);
CREATE INDEX IF NOT EXISTS content_featured_idx ON content(featured,status);
CREATE INDEX IF NOT EXISTS comments_content_idx ON comments(content_id,status,created_at);
CREATE INDEX IF NOT EXISTS views_content_idx ON views(content_id,viewed_at);
CREATE INDEX IF NOT EXISTS site_visits_started_idx ON site_visits(started_at);
CREATE INDEX IF NOT EXISTS site_visits_page_idx ON site_visits(page_path,started_at);
CREATE INDEX IF NOT EXISTS site_visits_visitor_idx ON site_visits(visitor_hash,started_at);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS reports_status_created_idx ON reports(status,created_at);
CREATE INDEX IF NOT EXISTS reports_reporter_created_idx ON reports(reporter_hash,created_at);
