import { json, fail, clean, requireUser, settingEnabled } from '../_shared.js';

export async function onRequestPost({ request, env }) {
  if (!await settingEnabled(env, 'allow_comments')) return fail('التعليقات مغلقة حالياً من الإدارة', 403);
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const commentId = clean(d.comment_id || '', 80);
  const kind = clean(d.kind || '', 10);
  if (!commentId || !['like', 'dislike'].includes(kind)) return fail('طلب غير صالح');
  const cm = await env.DB.prepare("SELECT id FROM comments WHERE id=? AND status='visible'").bind(commentId).first();
  if (!cm) return fail('التعليق غير موجود', 404);

  const existing = await env.DB.prepare('SELECT kind FROM comment_reactions WHERE comment_id=? AND user_id=?').bind(commentId, a.user.id).first();
  if (existing?.kind === kind) {
    await env.DB.prepare('DELETE FROM comment_reactions WHERE comment_id=? AND user_id=?').bind(commentId, a.user.id).run();
  } else {
    await env.DB.prepare(
      'INSERT INTO comment_reactions(comment_id,user_id,kind) VALUES(?,?,?) ON CONFLICT(comment_id,user_id) DO UPDATE SET kind=excluded.kind,created_at=CURRENT_TIMESTAMP'
    ).bind(commentId, a.user.id, kind).run();
  }
  const counts = await env.DB.prepare(
    `SELECT (SELECT COUNT(*) FROM comment_reactions WHERE comment_id=? AND kind='like') AS likes,
            (SELECT COUNT(*) FROM comment_reactions WHERE comment_id=? AND kind='dislike') AS dislikes`
  ).bind(commentId, commentId).first();
  const mine = existing?.kind === kind ? null : kind;
  return json({ ok: true, likes: counts?.likes || 0, dislikes: counts?.dislikes || 0, my_reaction: mine });
}
