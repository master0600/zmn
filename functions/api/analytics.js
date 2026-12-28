import { json, fail, hash } from './_shared.js';

export async function onRequestPost({ request, env }) {
  let data;
  try { data = await request.json(); } catch { return fail('بيانات التحليلات غير صالحة'); }

  const visitorId = String(data.visitor_id || '').slice(0, 100);
  const sessionId = String(data.session_id || '').slice(0, 100);
  const pagePath = String(data.path || '').split('?')[0].slice(0, 180);
  if (!/^[a-zA-Z0-9_-]{12,100}$/.test(visitorId) || !/^[a-zA-Z0-9_-]{12,100}$/.test(sessionId)) return fail('معرّف الزيارة غير صالح');
  if (!pagePath.startsWith('/') || pagePath.startsWith('//') || /[\u0000-\u001f]/.test(pagePath)) return fail('مسار الصفحة غير صالح');

  const ua = request.headers.get('User-Agent') || '';
  const device = /mobile|android|iphone|ipad|ipod/i.test(ua) ? 'mobile' : 'desktop';
  const seconds = Math.max(0, Math.min(45, Math.floor(Number(data.seconds) || 0)));
  const visitorHash = await hash(visitorId);
  await env.DB.prepare(`INSERT INTO site_visits(session_id,visitor_hash,page_path,device_type,duration_seconds)
    VALUES(?,?,?,?,?)
    ON CONFLICT(session_id) DO UPDATE SET
      duration_seconds=MIN(site_visits.duration_seconds+excluded.duration_seconds,86400),
      last_seen=CURRENT_TIMESTAMP`).bind(sessionId, visitorHash, pagePath, device, seconds).run();
  return json({ ok: true });
}
