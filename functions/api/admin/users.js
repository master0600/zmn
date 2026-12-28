import { json, fail, requireAdmin } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  const r = await env.DB.prepare('SELECT id,username,email,role,status,created_at,last_login FROM users ORDER BY created_at DESC LIMIT 500').all();
  return json({ items: r.results || [] });
}

export async function onRequestPatch({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const role = ['user', 'moderator', 'admin'].includes(d.role) ? d.role : null;
  const status = ['active', 'banned'].includes(d.status) ? d.status : null;
  if (!role && !status) return fail('لا توجد بيانات صالحة للتحديث');
  if (role) await env.DB.prepare('UPDATE users SET role=? WHERE id=?').bind(role, String(d.id)).run();
  if (status) {
    await env.DB.prepare('UPDATE users SET status=? WHERE id=?').bind(status, String(d.id)).run();
    if (status === 'banned') await env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(String(d.id)).run();
  }
  return json({ ok: true });
}
