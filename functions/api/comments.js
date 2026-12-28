import { json, fail, id, clean, currentUser, requireUser, settingEnabled } from './_shared.js';
import { commentsFor } from './_comments.js';

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const episodeId = clean(url.searchParams.get('episode_id') || '', 80);
  const contentId = clean(url.searchParams.get('content_id') || '', 80);
  if (!episodeId && !contentId) return json({ items: [] });
  const user = await currentUser(request, env);
  const items = await commentsFor(env, { contentId, episodeId, userId: user?.id || null });
  return json({ items });
}

export async function onRequestPost({ request, env }) {
  if (!await settingEnabled(env, 'allow_comments')) return fail('التعليقات مغلقة حالياً من الإدارة', 403);
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const body = clean(d.body, 1500);
  const episodeId = clean(d.episode_id || '', 80);
  let cid = clean(d.content_id || '', 80);
  const parent = clean(d.parent_id, 80) || null;
  if (!body) return fail('لا يمكن إرسال تعليق فارغ');

  if (episodeId) {
    const ep = await env.DB.prepare('SELECT e.id, s.content_id FROM episodes e JOIN seasons s ON s.id=e.season_id WHERE e.id=?').bind(episodeId).first();
    if (!ep) return fail('الحلقة غير موجودة', 404);
    cid = ep.content_id;
  }
  const c = await env.DB.prepare("SELECT id FROM content WHERE id=? AND status='published'").bind(cid).first();
  if (!c) return fail('المحتوى غير موجود', 404);
  if (parent) {
    const p = await env.DB.prepare("SELECT id FROM comments WHERE id=? AND status='visible'").bind(parent).first();
    if (!p) return fail('التعليق الأصلي غير موجود', 404);
  }
  await env.DB.prepare('INSERT INTO comments(id,user_id,content_id,episode_id,parent_id,body) VALUES(?,?,?,?,?,?)')
    .bind(id(), a.user.id, cid, episodeId || '', parent, body).run();
  const items = await commentsFor(env, { contentId: cid, episodeId, userId: a.user.id });
  return json({ ok: true, items }, 201);
}
