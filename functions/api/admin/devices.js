import { json, clean, requireAdmin } from '../../_shared.js';

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;

  const q = clean(new URL(request.url).searchParams.get('q'), 80).toLowerCase();
  let rows = [], bans = [], totals = null, ready = false;
  try {
    const [sessions, banned, agg] = await Promise.all([
      env.DB.prepare('SELECT * FROM device_sessions ORDER BY last_seen DESC LIMIT 300').all(),
      env.DB.prepare('SELECT ip_hash,reason,created_at FROM ip_bans').all(),
      env.DB.prepare(`SELECT COUNT(*) total_sessions,
        COUNT(DISTINCT ip) total_ips,
        COUNT(DISTINCT user_id) logged_in_users,
        COALESCE(SUM(duration_seconds),0) total_seconds,
        COALESCE(SUM(visit_count),0) total_page_views,
        SUM(CASE WHEN device_type='mobile' OR device_type='tablet' THEN 1 ELSE 0 END) mobile_sessions,
        SUM(CASE WHEN device_type='desktop' THEN 1 ELSE 0 END) desktop_sessions
        FROM device_sessions`).first()
    ]);
    rows = sessions.results || [];
    bans = banned.results || [];
    totals = agg;
    ready = true;
  } catch (error) {
    console.error('device_sessions read failed:', error);
    return json({ ready: false, items: [], summary: null, hint: 'طبّق migrations/0009_device_sessions.sql على قاعدة بيانات D1 لتفعيل سجل الأجهزة.' });
  }

  const banMap = new Map(bans.map(b => [b.ip_hash, b]));
  const items = rows.map(r => {
    let pages = [];
    try { const parsed = JSON.parse(r.pages || '[]'); if (Array.isArray(parsed)) pages = parsed; } catch {}
    return {
      ...r,
      pages,
      ip_hash_short: r.ip_hash ? r.ip_hash.slice(-8) : '',
      banned: Boolean(r.ip_hash && banMap.has(r.ip_hash)),
      ban_reason: r.ip_hash ? (banMap.get(r.ip_hash)?.reason || '') : ''
    };
  }).filter(x => !q || `${x.ip} ${x.username} ${x.user_email} ${x.browser} ${x.os} ${x.device_type} ${x.country} ${x.page_path}`.toLowerCase().includes(q));

  // Per-IP aggregation (accounts, sessions, total usage duration, devices).
  const byIP = new Map();
  for (const r of rows) {
    const key = r.ip || r.ip_hash || r.session_id;
    const a = byIP.get(key) || { ip: r.ip, ip_hash: r.ip_hash, sessions: 0, duration_seconds: 0, page_views: 0, accounts: new Set(), devices: new Set(), first_seen: r.started_at, last_seen: r.last_seen, banned: r.banned };
    a.sessions += 1;
    a.duration_seconds += Number(r.duration_seconds) || 0;
    a.page_views += Number(r.visit_count) || 0;
    if (r.username) a.accounts.add(r.username);
    a.devices.add([r.browser, r.os, r.device_type].filter(Boolean).join(' / '));
    if (r.started_at && (!a.first_seen || r.started_at < a.first_seen)) a.first_seen = r.started_at;
    if (r.last_seen && (!a.last_seen || r.last_seen > a.last_seen)) a.last_seen = r.last_seen;
    a.banned = a.banned || r.banned;
    byIP.set(key, a);
  }
  const ips = [...byIP.values()].map(a => ({ ...a, accounts: [...a.accounts], devices: [...a.devices] }))
    .sort((a, b) => String(b.last_seen).localeCompare(String(a.last_seen))).slice(0, 100);

  return json({ ready: true, items, ips, summary: totals, banned_count: bans.length });
}
