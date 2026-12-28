import { json, fail, requireAdmin } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  const r = await env.DB.prepare('SELECT cm.id,cm.body,cm.status,cm.created_at,cm.episode_id,u.username,c.title,c.id content_id,e.episode_number,e.title AS episode_title FROM comments cm JOIN users u ON u.id=cm.user_id JOIN content c ON c.id=cm.content_id LEFT JOIN episodes e ON e.id=cm.episode_id ORDER BY cm.created_at DESC LIMIT 500').all();
  return json({ items: r.results || [] });
}

export async function onRequestPatch({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  if (!['visible', 'hidden'].includes(d.status)) return fail('الحالة غير صالحة');
  await env.DB.prepare('UPDATE comments SET status=? WHERE id=?').bind(d.status, String(d.id)).run();
  return json({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  await env.DB.prepare('DELETE FROM comments WHERE id=?').bind(String(d.id)).run();
  return json({ ok: true });
}
