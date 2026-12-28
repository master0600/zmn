import { json, requireAdmin } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  const r = await env.DB.prepare(`SELECT pr.token, pr.expires_at, pr.created_at, u.username, u.email
    FROM password_resets pr JOIN users u ON u.id=pr.user_id
    WHERE pr.expires_at>? ORDER BY pr.created_at DESC LIMIT 100`).bind(Math.floor(Date.now() / 1000)).all();
  return json({ items: r.results || [] });
}
