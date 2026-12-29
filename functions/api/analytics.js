import { json, fail, hash, clean, currentUser } from './_shared.js';
import { normalizeIP, ipFingerprint } from '../_ip.js';

function parseUA(ua) {
  const s = String(ua || '').slice(0, 500);
  const browser = /Edg(?:e|A|iOS)?\//i.test(s) ? 'Edge'
    : /OPR\/|Opera/i.test(s) ? 'Opera'
    : /SamsungBrowser/i.test(s) ? 'Samsung Internet'
    : /UCBrowser/i.test(s) ? 'UC Browser'
    : /Firefox\//i.test(s) ? 'Firefox'
    : /Chrome\//i.test(s) ? 'Chrome'
    : /Version\/.*Safari\//i.test(s) ? 'Safari'
    : /MSIE|Trident\//i.test(s) ? 'Internet Explorer'
    : s ? 'Other' : '';
  const os = /Windows NT 10/i.test(s) ? 'Windows 10/11'
    : /Windows/i.test(s) ? 'Windows'
    : /Android/i.test(s) ? 'Android'
    : /iPhone|iPad|iPod/i.test(s) ? 'iOS'
    : /Mac OS X|Macintosh/i.test(s) ? 'macOS'
    : /Linux/i.test(s) ? 'Linux'
    : /CrOS/i.test(s) ? 'ChromeOS'
    : s ? 'Other' : '';
  const deviceType = /iPad|Tablet|PlayBook|Silk/i.test(s) ? 'tablet'
    : /Mobile|Android|iPhone|iPod/i.test(s) ? 'mobile'
    : /SmartTV|TV|Chromecast/i.test(s) ? 'tv' : 'desktop';
  return { browser, os, deviceType };
}

export async function onRequestPost({ request, env }) {
  let data;
  try { data = await request.json(); } catch { return fail('بيانات التحليلات غير صالحة'); }

  const visitorId = String(data.visitor_id || '').slice(0, 100);
  const sessionId = String(data.session_id || '').slice(0, 100);
  const pagePath = String(data.path || '').split('?')[0].slice(0, 180);
  if (!/^[a-zA-Z0-9_-]{12,100}$/.test(visitorId) || !/^[a-zA-Z0-9_-]{12,100}$/.test(sessionId)) return fail('معرّف الزيارة غير صالح');
  if (!pagePath.startsWith('/') || pagePath.startsWith('//') || /[\u0000-\u001f]/.test(pagePath)) return fail('مسار الصفحة غير صالح');

  const ua = request.headers.get('User-Agent') || '';
  const { browser, os, deviceType } = parseUA(ua);
  const analyticsDevice = deviceType === 'mobile' ? 'mobile' : 'desktop';
  const seconds = Math.max(0, Math.min(45, Math.floor(Number(data.seconds) || 0)));
  const visitorHash = await hash(visitorId);

  const rawIP = request.headers.get('CF-Connecting-IP')
    || String(request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  const ip = normalizeIP(rawIP);
  let ipHash = '';
  try { if (ip && env.ADMIN_KEY) ipHash = await ipFingerprint(ip, env.ADMIN_KEY); } catch {}

  let user = null;
  try { user = await currentUser(request, env); } catch {}

  try {
    await env.DB.prepare(`INSERT INTO site_visits(session_id,visitor_hash,page_path,device_type,duration_seconds)
      VALUES(?,?,?,?,?)
      ON CONFLICT(session_id) DO UPDATE SET
        duration_seconds=MIN(site_visits.duration_seconds+excluded.duration_seconds,86400),
        last_seen=CURRENT_TIMESTAMP`).bind(sessionId, visitorHash, pagePath, analyticsDevice, seconds).run();
  } catch (error) {
    console.error('site_visits write failed:', error);
  }

  let deviceLogged = false;
  try {
    const prev = await env.DB.prepare('SELECT pages,page_path,user_id,username,user_email,user_role,ip,ip_hash,user_agent,language,country,screen,referer FROM device_sessions WHERE session_id=?').bind(sessionId).first();
    let pages = [];
    if (prev?.pages) { try { const parsed = JSON.parse(prev.pages); if (Array.isArray(parsed)) pages = parsed.filter(x => typeof x === 'string'); } catch {} }
    if (!pages.includes(pagePath)) pages = [...pages, pagePath].slice(-25);
    const lang = clean(data.lang, 40) || clean(request.headers.get('Accept-Language'), 40) || prev?.language || '';
    const country = clean(request.headers.get('CF-IPCountry'), 8).toUpperCase() || prev?.country || '';
    const screen = clean(data.screen, 24) || prev?.screen || '';
    const referer = clean(data.referer, 300) || clean(request.headers.get('Referer'), 300) || prev?.referer || '';
    await env.DB.prepare(`INSERT INTO device_sessions(
        session_id,ip,ip_hash,visitor_hash,user_id,username,user_email,user_role,
        user_agent,browser,os,device_type,language,country,screen,referer,page_path,
        pages,visit_count,duration_seconds)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(session_id) DO UPDATE SET
        ip=excluded.ip, ip_hash=excluded.ip_hash,
        user_id=COALESCE(NULLIF(excluded.user_id,''),device_sessions.user_id),
        username=COALESCE(NULLIF(excluded.username,''),device_sessions.username),
        user_email=COALESCE(NULLIF(excluded.user_email,''),device_sessions.user_email),
        user_role=COALESCE(NULLIF(excluded.user_role,''),device_sessions.user_role),
        user_agent=COALESCE(NULLIF(excluded.user_agent,''),device_sessions.user_agent),
        browser=COALESCE(NULLIF(excluded.browser,''),device_sessions.browser),
        os=COALESCE(NULLIF(excluded.os,''),device_sessions.os),
        device_type=excluded.device_type,
        language=excluded.language, country=excluded.country,
        screen=excluded.screen, referer=excluded.referer,
        page_path=excluded.page_path, pages=excluded.pages,
        visit_count=CASE WHEN device_sessions.page_path<>excluded.page_path THEN device_sessions.visit_count+1 ELSE device_sessions.visit_count END,
        duration_seconds=MIN(device_sessions.duration_seconds+excluded.duration_seconds,86400),
        last_seen=CURRENT_TIMESTAMP`)
      .bind(sessionId, ip, ipHash, visitorHash,
        user?.id || prev?.user_id || '', user?.username || prev?.username || '',
        user?.email || prev?.user_email || '', user?.role || prev?.user_role || '',
        ua || prev?.user_agent || '', browser, os, deviceType,
        lang, country, screen, referer, pagePath,
        JSON.stringify(pages), 1, seconds).run();
    deviceLogged = true;
  } catch (error) {
    console.error('device_sessions write failed (apply migrations/0009_device_sessions.sql):', error);
  }

  return json({ ok: true, device_logged: deviceLogged });
}
