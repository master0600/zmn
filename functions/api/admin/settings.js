import { json, fail, requireAdmin, clean } from '../_shared.js';

const KEYS = ['tiktok', 'youtube', 'telegram', 'brand_color', 'accent_color', 'site_title', 'site_tagline', 'footer_text', 'show_series', 'show_genres', 'show_continue', 'show_watchlist', 'allow_comments', 'allow_ratings', 'download_gate_enabled', 'download_gate_channel', 'download_gate_url'];
const URL_KEYS = new Set(['tiktok', 'youtube', 'telegram', 'download_gate_url']);
const GATE_CHANNELS = new Set(['', 'telegram', 'youtube', 'tiktok']);
const COLOR_KEYS = new Set(['brand_color', 'accent_color']);
const TEXT_LIMITS = { site_title: 80, site_tagline: 240, footer_text: 180 };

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
    if (!Object.prototype.hasOwnProperty.call(d, k)) continue;
    const v = clean(d[k] || '', TEXT_LIMITS[k] || 500);
    if (URL_KEYS.has(k) && v && !/^https:\/\//i.test(v)) return fail('يجب أن يبدأ كل رابط بـ HTTPS');
    if (COLOR_KEYS.has(k) && v && !/^#[0-9a-f]{6}$/i.test(v)) return fail('صيغة اللون غير صالحة');
    if ((k.startsWith('show_') || k.startsWith('allow_') || k === 'download_gate_enabled') && !['0', '1'].includes(v)) return fail('قيمة الخيار غير صالحة');
    if (k === 'download_gate_channel' && !GATE_CHANNELS.has(v)) return fail('قناة بوابة التحميل غير صالحة');
    values[k] = v;
  }
  if (!Object.keys(values).length) return fail('لم يتم إرسال إعدادات للحفظ');
  await env.DB.batch(Object.entries(values).map(([k, value]) => env.DB.prepare(
    'INSERT INTO site_settings(key,value,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=CURRENT_TIMESTAMP'
  ).bind(k, value)));
  return json({ ok: true, ...values });
}
