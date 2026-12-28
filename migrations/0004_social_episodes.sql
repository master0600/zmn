-- Migration: social links, comment likes/dislikes, per-episode ratings & comments
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS comment_reactions (
  comment_id TEXT NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK(kind IN ('like','dislike')),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(comment_id,user_id)
);

CREATE TABLE IF NOT EXISTS episode_ratings (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  episode_id TEXT NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK(score BETWEEN 1 AND 10),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(user_id,episode_id)
);

ALTER TABLE comments ADD COLUMN episode_id TEXT DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_comments_episode ON comments(episode_id,status);
CREATE INDEX IF NOT EXISTS idx_comment_reactions_comment ON comment_reactions(comment_id);
CREATE INDEX IF NOT EXISTS idx_episode_ratings_episode ON episode_ratings(episode_id);
