import { json, fail, requireUser } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  const r = await env.DB.prepare('SELECT c.* FROM watchlist w JOIN content c ON c.id=w.content_id WHERE w.user_id=? AND c.status=\'published\' ORDER BY w.created_at DESC').bind(a.user.id).all();
  return json({ items: r.results || [] });
}

export async function onRequestPost({ request, env }) {
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const c = await env.DB.prepare("SELECT id FROM content WHERE id=? AND status='published'").bind(String(d.content_id || '')).first();
  if (!c) return fail('المحتوى غير موجود', 404);
  await env.DB.prepare('INSERT OR IGNORE INTO watchlist(user_id,content_id) VALUES(?,?)').bind(a.user.id, c.id).run();
  return json({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  await env.DB.prepare('DELETE FROM watchlist WHERE user_id=? AND content_id=?').bind(a.user.id, String(d.content_id || '')).run();
  return json({ ok: true });
}
