import { json, fail, requireAdmin, clean } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  const r = await env.DB.prepare(`SELECT r.id,r.issue_type,r.reason,r.page_path,r.status,r.created_at,
      u.username,c.title AS content_title,e.episode_number,e.title AS episode_title
    FROM reports r
    LEFT JOIN users u ON u.id=r.user_id
    LEFT JOIN content c ON c.id=r.content_id
    LEFT JOIN episodes e ON e.id=r.episode_id
    ORDER BY r.created_at DESC LIMIT 500`).all();
  return json({ items: r.results || [] });
}

export async function onRequestPatch({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const id = clean(d.id, 80), status = clean(d.status, 20);
  if (!id || !['open', 'resolved', 'ignored'].includes(status)) return fail('بيانات تحديث البلاغ غير صالحة');
  const result = await env.DB.prepare('UPDATE reports SET status=? WHERE id=?').bind(status, id).run();
  if (!result.meta?.changes) return fail('البلاغ غير موجود', 404);
  return json({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const result = await env.DB.prepare('DELETE FROM reports WHERE id=?').bind(clean(d.id, 80)).run();
  if (!result.meta?.changes) return fail('البلاغ غير موجود', 404);
  return json({ ok: true });
}
