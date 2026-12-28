import { json, fail, requireAdmin, clean } from '../_shared.js';

const KEYS = ['tiktok', 'youtube', 'telegram'];

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  const r = await env.DB.prepare('SELECT key,value FROM site_settings').all();
  const map = Object.fromEntries((r.results || []).map(x => [x.key, x.value]));
  return json(Object.fromEntries(KEYS.map(k => [k, map[k] || ''])));
}

export async function onRequestPost({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const values = {};
  for (const k of KEYS) {
    const v = clean(d[k] || '', 500);
    if (v && !/^https:\/\//i.test(v)) return fail('يجب أن يبدأ كل رابط بـ HTTPS');
    values[k] = v;
  }
  await env.DB.batch(KEYS.map(k => env.DB.prepare(
    'INSERT INTO site_settings(key,value,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=CURRENT_TIMESTAMP'
  ).bind(k, values[k])));
  return json({ ok: true, ...values });
}
