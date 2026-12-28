-- Link reusable categories to any selected content type.
ALTER TABLE site_categories ADD COLUMN applies_to TEXT NOT NULL DEFAULT 'series,anime';
CREATE TABLE IF NOT EXISTS content_categories (
  content_id TEXT NOT NULL REFERENCES content(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL REFERENCES site_categories(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(content_id, category_id)
);
INSERT OR IGNORE INTO content_categories(content_id,category_id)
SELECT c.id,sc.id
FROM content c JOIN site_categories sc
  ON INSTR(',' || LOWER(REPLACE(c.genre,' ','')) || ',', ',' || LOWER(REPLACE(sc.name,' ','')) || ',')>0
WHERE INSTR(',' || sc.applies_to || ',', ',' || c.type || ',')>0;
CREATE INDEX IF NOT EXISTS content_categories_category_idx ON content_categories(category_id,content_id);
CREATE INDEX IF NOT EXISTS content_categories_content_idx ON content_categories(content_id,category_id);
