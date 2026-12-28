import { json, fail, requireAdmin, clean } from '../../_shared.js';
import { ipFingerprint, normalizeIP } from '../../_ip.js';

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  const result = await env.DB.prepare('SELECT ip_hash,reason,created_at FROM ip_bans ORDER BY created_at DESC LIMIT 200').all();
  return json({ items: (result.results || []).map(x => ({ id: x.ip_hash, tag: x.ip_hash.slice(-8), reason: x.reason, created_at: x.created_at })) });
}

export async function onRequestPost({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let data;
  try { data = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const ip = normalizeIP(clean(data.ip, 64));
  const reason = clean(data.reason, 180);
  if (!ip) return fail('أدخل عنوان IPv4 أو IPv6 صحيحاً');
  if (!env.ADMIN_KEY) return fail('مفتاح الإدارة غير مضبوط', 503);

  const fingerprint = await ipFingerprint(ip, env.ADMIN_KEY);
  const currentIP = request.headers.get('CF-Connecting-IP') || '';
  if (currentIP && fingerprint === await ipFingerprint(currentIP, env.ADMIN_KEY)) return fail('لا يمكن حظر عنوان IP الحالي لتجنب قفل لوحة الإدارة');
  await env.DB.prepare(`INSERT INTO ip_bans(ip_hash,reason) VALUES(?,?)
    ON CONFLICT(ip_hash) DO UPDATE SET reason=excluded.reason,created_at=CURRENT_TIMESTAMP`).bind(fingerprint, reason).run();
  return json({ ok: true, id: fingerprint });
}

export async function onRequestDelete({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let data;
  try { data = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const fingerprint = clean(data.id, 64);
  if (!/^[a-f0-9]{64}$/i.test(fingerprint)) return fail('معرّف الحظر غير صالح');
  await env.DB.prepare('DELETE FROM ip_bans WHERE ip_hash=?').bind(fingerprint).run();
  return json({ ok: true });
}
