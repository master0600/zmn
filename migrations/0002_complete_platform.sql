-- Run once against the existing ZMN D1 database before deploying the new version.
PRAGMA foreign_keys=OFF;
DROP INDEX IF EXISTS content_type_idx;
ALTER TABLE content RENAME TO content_legacy;
CREATE TABLE content (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, title_en TEXT DEFAULT '', year INTEGER DEFAULT 2026,
 type TEXT NOT NULL CHECK(type IN ('movie','series','anime','trailer')),
 genre TEXT DEFAULT '', rating TEXT DEFAULT '', duration TEXT DEFAULT '',
 poster TEXT DEFAULT '', backdrop TEXT DEFAULT '', video_url TEXT DEFAULT '',
 video_kind TEXT NOT NULL DEFAULT 'trailer' CHECK(video_kind IN ('licensed','trailer','external')),
 description TEXT DEFAULT '', description_en TEXT DEFAULT '', featured INTEGER DEFAULT 0,
 status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('published','draft','hidden')),
 views_count INTEGER NOT NULL DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO content(id,title,title_en,year,type,genre,rating,duration,poster,backdrop,video_url,video_kind,description,description_en,featured,status,views_count,created_at,updated_at)
SELECT id,title,COALESCE(title_en,''),COALESCE(year,2026),type,COALESCE(genre,''),COALESCE(rating,''),COALESCE(duration,''),COALESCE(poster,''),COALESCE(backdrop,''),COALESCE(video_url,''),'trailer',COALESCE(description,''),COALESCE(description_en,''),0,'published',0,COALESCE(created_at,CURRENT_TIMESTAMP),COALESCE(created_at,CURRENT_TIMESTAMP) FROM content_legacy;
DROP TABLE content_legacy;
CREATE INDEX IF NOT EXISTS content_type_idx ON content(type,status);
CREATE INDEX IF NOT EXISTS content_featured_idx ON content(featured,status);
PRAGMA foreign_keys=ON;
