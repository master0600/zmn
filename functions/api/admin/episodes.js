import { json, fail, requireAdmin, clean, id, ensureServersSchema, parseServers, normalizeServers } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  await ensureServersSchema(env);
  const sid = new URL(request.url).searchParams.get('season_id') || '';
  const r = await env.DB.prepare('SELECT * FROM episodes WHERE season_id=? ORDER BY episode_number').bind(sid).all();
  return json({ items: (r.results || []).map(row => ({ ...row, servers: parseServers(row.servers) })) });
}

function validateServers(d) {
  const url = clean(d.video_url, 2000);
  if (url && !/^https:\/\//i.test(url)) return { error: 'يجب أن يبدأ رابط المشاهدة بـ HTTPS' };
  const result = normalizeServers(d.servers, url);
  if (result.error) return result;
  const primary = result.servers.find(s => s.primary) || result.servers[0];
  return { url: primary ? primary.url : '', serversJson: JSON.stringify(result.servers) };
}

export async function onRequestPost({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const sid = clean(d.season_id, 80), n = Math.max(1, Math.min(1000, Number(d.episode_number) || 1)), title = clean(d.title, 180), downloadUrl = clean(d.download_url, 2000), videoWidth = Number(d.video_width) || 640, videoHeight = Number(d.video_height) || 360;
  if (!title) return fail('عنوان الحلقة مطلوب');
  if (!Number.isInteger(videoWidth) || !Number.isInteger(videoHeight) || videoWidth < 1 || videoWidth > 8192 || videoHeight < 1 || videoHeight > 8192) return fail('أبعاد المشغل غير صالحة');
  if (downloadUrl && !/^https:\/\//i.test(downloadUrl)) return fail('يجب أن يبدأ رابط التحميل بـ HTTPS');
  const sv = validateServers(d);
  if (sv.error) return fail(sv.error);
  await ensureServersSchema(env);
  const s = await env.DB.prepare('SELECT id FROM seasons WHERE id=?').bind(sid).first();
  if (!s) return fail('الموسم غير موجود', 404);
  const episodeId = id();
  try {
    await env.DB.prepare('INSERT INTO episodes(id,season_id,episode_number,title,description,duration,video_url,download_url,servers,video_width,video_height,video_kind) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(episodeId, sid, n, title, clean(d.description, 2000), clean(d.duration, 30), sv.url, downloadUrl, sv.serversJson, videoWidth, videoHeight, ['licensed', 'trailer', 'external'].includes(d.video_kind) ? d.video_kind : 'licensed').run();
  } catch { return fail('توجد حلقة بنفس الرقم في هذا الموسم', 409); }
  return json({ ok: true, id: episodeId });
}

export async function onRequestPatch({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const episodeId = clean(d.id, 80), sid = clean(d.season_id, 80), n = Number(d.episode_number), title = clean(d.title, 180), downloadUrl = clean(d.download_url, 2000), videoWidth = Number(d.video_width) || 640, videoHeight = Number(d.video_height) || 360;
  if (!episodeId || !Number.isInteger(n) || n < 1 || n > 1000) return fail('رقم الحلقة غير صالح');
  if (!title) return fail('عنوان الحلقة مطلوب');
  if (!Number.isInteger(videoWidth) || !Number.isInteger(videoHeight) || videoWidth < 1 || videoWidth > 8192 || videoHeight < 1 || videoHeight > 8192) return fail('أبعاد المشغل غير صالحة');
  if (downloadUrl && !/^https:\/\//i.test(downloadUrl)) return fail('يجب أن يبدأ رابط التحميل بـ HTTPS');
  const sv = validateServers(d);
  if (sv.error) return fail(sv.error);
  await ensureServersSchema(env);
  const [episode, season] = await Promise.all([
    env.DB.prepare('SELECT id FROM episodes WHERE id=?').bind(episodeId).first(),
    env.DB.prepare('SELECT id FROM seasons WHERE id=?').bind(sid).first()
  ]);
  if (!episode) return fail('الحلقة غير موجودة', 404);
  if (!season) return fail('الموسم غير موجود', 404);
  try {
    await env.DB.prepare('UPDATE episodes SET season_id=?,episode_number=?,title=?,description=?,duration=?,video_url=?,download_url=?,servers=?,video_width=?,video_height=?,video_kind=? WHERE id=?').bind(sid, n, title, clean(d.description, 2000), clean(d.duration, 30), sv.url, downloadUrl, sv.serversJson, videoWidth, videoHeight, ['licensed', 'trailer', 'external'].includes(d.video_kind) ? d.video_kind : 'licensed', episodeId).run();
  } catch { return fail('توجد حلقة بنفس الرقم في هذا الموسم', 409); }
  return json({ ok: true, id: episodeId });
}

export async function onRequestDelete({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const episodeId = clean(d.id, 80);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM comments WHERE episode_id=?').bind(episodeId),
    env.DB.prepare('DELETE FROM episodes WHERE id=?').bind(episodeId)
  ]);
  return json({ ok: true });
}
