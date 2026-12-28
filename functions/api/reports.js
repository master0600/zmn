import { json, fail, clean, id, currentUser } from './_shared.js';
import { ipFingerprint } from '../_ip.js';

const ISSUE_TYPES = ['playback', 'embed', 'account', 'technical', 'other'];

export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return fail('بيانات البلاغ غير صالحة'); }

  const issueType = ISSUE_TYPES.includes(d.issue_type) ? d.issue_type : 'other';
  const reason = clean(d.message || '', 1500);
  let contentId = clean(d.content_id, 80) || null;
  let episodeId = clean(d.episode_id, 80) || null;
  const pagePath = clean(d.page_path, 180);
  if (!reason) return fail('اكتب وصفاً مختصراً للمشكلة');

  if (episodeId) {
    const episode = await env.DB.prepare('SELECT s.content_id FROM episodes e JOIN seasons s ON s.id=e.season_id WHERE e.id=?').bind(episodeId).first();
    if (!episode) return fail('الحلقة غير موجودة', 404);
    if (contentId && contentId !== episode.content_id) return fail('الحلقة لا تتبع العمل المحدد', 400);
    contentId = episode.content_id;
  }
  if (contentId) {
    const content = await env.DB.prepare('SELECT id FROM content WHERE id=?').bind(contentId).first();
    if (!content) return fail('العمل غير موجود', 404);
  }

  const user = await currentUser(request, env);
  const ip = request.headers.get('CF-Connecting-IP');
  let reporterHash = '';
  if (ip && env.ADMIN_KEY) {
    try { reporterHash = await ipFingerprint(ip, env.ADMIN_KEY); } catch {}
  }
  if (!user && !reporterHash) return fail('تعذر التحقق من طلب البلاغ؛ حاول مرة أخرى', 503);

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString().replace('T', ' ').slice(0, 19);
  const rate = user
    ? await env.DB.prepare("SELECT COUNT(*) AS total FROM reports WHERE user_id=? AND created_at>=?").bind(user.id, since).first()
    : await env.DB.prepare("SELECT COUNT(*) AS total FROM reports WHERE reporter_hash=? AND created_at>=?").bind(reporterHash, since).first();
  if (Number(rate?.total || 0) >= 5) return fail('وصلت للحد المؤقت للبلاغات؛ حاول بعد ساعة', 429);

  await env.DB.prepare('INSERT INTO reports(id,user_id,content_id,episode_id,issue_type,reporter_hash,page_path,reason,status) VALUES(?,?,?,?,?,?,?,?,?)')
    .bind(id(), user?.id || null, contentId, episodeId, issueType, reporterHash, pagePath, reason, 'open').run();
  return json({ ok: true, message: 'وصل بلاغك، شكرًا لمساعدتنا في تحسين زَمَن.' }, 201);
}
