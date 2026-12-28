import { json } from './_shared.js';

export async function onRequestGet({ env }) {
  const result = await env.DB.prepare('SELECT id,name FROM site_categories ORDER BY name COLLATE NOCASE LIMIT 200').all();
  return json({ items: result.results || [] });
}
