import { json, fail, requireUser } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  const r = await env.DB.prepare('SELECT c.*,h.progress_seconds,h.duration_seconds,h.updated_at AS watched_at FROM watch_history h JOIN content c ON c.id=h.content_id WHERE h.user_id=? AND c.status=\'published\' ORDER BY h.updated_at DESC LIMIT 30').bind(a.user.id).all();
  return json({ items: r.results || [] });
}

export async function onRequestPost({ request, env }) {
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const contentId = String(d.content_id || '');
  const progress = Math.max(0, Math.min(86400, Number(d.progress_seconds) || 0));
  const duration = Math.max(0, Math.min(86400, Number(d.duration_seconds) || 0));
  const c = await env.DB.prepare("SELECT id FROM content WHERE id=? AND status='published'").bind(contentId).first();
  if (!c) return fail('المحتوى غير موجود', 404);
  await env.DB.prepare('INSERT INTO watch_history(user_id,content_id,progress_seconds,duration_seconds,updated_at) VALUES(?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(user_id,content_id) DO UPDATE SET progress_seconds=excluded.progress_seconds,duration_seconds=excluded.duration_seconds,updated_at=CURRENT_TIMESTAMP').bind(a.user.id, contentId, progress, duration).run();
  return json({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  await env.DB.prepare('DELETE FROM watch_history WHERE user_id=? AND content_id=?').bind(a.user.id, String(d.content_id || '')).run();
  return json({ ok: true });
}
