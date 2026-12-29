import { json, fail, requireAdmin } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  const r = await env.DB.prepare('SELECT id,username,email,role,status,created_at,last_login FROM users ORDER BY created_at DESC LIMIT 500').all();
  const users = r.results || [];

  // Link every device session to its account so the admin accounts view shows the IPs used by each user.
  let sessions = [];
  try {
    sessions = (await env.DB.prepare(`SELECT session_id,ip,user_id,username,browser,os,device_type,country,duration_seconds,visit_count,last_seen
      FROM device_sessions WHERE ip<>'' OR ip IS NOT NULL ORDER BY last_seen DESC LIMIT 3000`).all()).results || [];
  } catch (error) {
    console.error('device_sessions read failed:', error);
  }
  const byUser = new Map();
  for (const s of sessions) {
    const keys = new Set();
    if (s.user_id) keys.add(String(s.user_id));
    if (s.username) keys.add(String(s.username).toLowerCase());
    for (const key of keys) {
      const list = byUser.get(key) || [];
      list.push(s);
      byUser.set(key, list);
    }
  }

  const items = users.map(u => {
    const rows = [...(byUser.get(String(u.id)) || [])];
    const nameKey = String(u.username || '').toLowerCase();
    if (nameKey) {
      const seen = new Set(rows.map(x => x.session_id || `${x.ip}|${x.last_seen}`));
      for (const s of byUser.get(nameKey) || []) {
        const k = s.session_id || `${s.ip}|${s.last_seen}`;
        if (!seen.has(k)) { rows.push(s); seen.add(k); }
      }
    }
    const byIp = new Map();
    for (const s of rows) {
      const ip = s.ip || '—';
      const a = byIp.get(ip) || {
        ip, country: s.country || '', browser: s.browser || '', os: s.os || '',
        device_type: s.device_type || '', last_seen: s.last_seen || '',
        duration_seconds: 0, visit_count: 0, devices: new Set()
      };
      a.duration_seconds += Number(s.duration_seconds) || 0;
      a.visit_count += Number(s.visit_count) || 0;
      a.devices.add([s.browser, s.os, s.device_type].filter(Boolean).join(' / '));
      if (s.last_seen && s.last_seen > a.last_seen) {
        a.last_seen = s.last_seen;
        a.country = s.country || a.country;
      }
      byIp.set(ip, a);
    }
    const ips = [...byIp.values()]
      .map(a => ({ ...a, devices: [...a.devices] }))
      .sort((a, b) => String(b.last_seen).localeCompare(String(a.last_seen)));
    return {
      ...u, ips, device_count: rows.length,
      total_duration: ips.reduce((n, x) => n + x.duration_seconds, 0),
      last_seen: ips[0]?.last_seen || ''
    };
  });
  return json({ items });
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
