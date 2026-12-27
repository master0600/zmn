import { json, publicContent } from './_shared.js';
export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ items: [] });
  const url = new URL(request.url), q = (url.searchParams.get('q') || '').trim().slice(0,80), type = url.searchParams.get('type'), genre = url.searchParams.get('genre');
  let sql = `${publicContent} WHERE c.status='published'`, args=[];
  if (type && ['movie','series','anime','trailer'].includes(type)) { sql += ' AND c.type=?'; args.push(type); }
  if (genre) { sql += ' AND c.genre LIKE ?'; args.push(`%${genre.slice(0,40)}%`); }
  if (q) { sql += ' AND (c.title LIKE ? OR c.title_en LIKE ? OR c.genre LIKE ?)'; args.push(`%${q}%`,`%${q}%`,`%${q}%`); }
  sql += ' ORDER BY c.featured DESC, c.created_at DESC LIMIT 100';
  const { results=[] } = await env.DB.prepare(sql).bind(...args).all();
  return json({ items: results });
}
