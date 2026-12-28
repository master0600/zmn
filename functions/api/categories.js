import { json } from './_shared.js';

export async function onRequestGet({ env }) {
  const result = await env.DB.prepare(`SELECT sc.id,sc.name,sc.applies_to,
      COUNT(c.id) AS content_count,
      COALESCE(SUM(CASE WHEN c.type='movie' THEN 1 ELSE 0 END),0) AS movies_count,
      COALESCE(SUM(CASE WHEN c.type='series' THEN 1 ELSE 0 END),0) AS series_count,
      COALESCE(SUM(CASE WHEN c.type='anime' THEN 1 ELSE 0 END),0) AS anime_count
    FROM site_categories sc
    LEFT JOIN content_categories cc ON cc.category_id=sc.id
    LEFT JOIN content c ON c.id=cc.content_id AND c.status='published'
    GROUP BY sc.id
    ORDER BY sc.name COLLATE NOCASE LIMIT 200`).all();
  return json({ items: result.results || [] });
}
