import { json, fail, requireUser } from './_shared.js';

export async function onRequestPost({ request, env }) {
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const score = Number(d.score), cid = String(d.content_id || '');
  if (!Number.isInteger(score) || score < 1 || score > 10) return fail('التقييم يجب أن يكون رقماً بين 1 و 10');
  const c = await env.DB.prepare("SELECT id FROM content WHERE id=? AND status='published'").bind(cid).first();
  if (!c) return fail('المحتوى غير موجود', 404);
  await env.DB.prepare('INSERT INTO ratings(user_id,content_id,score) VALUES(?,?,?) ON CONFLICT(user_id,content_id) DO UPDATE SET score=excluded.score,updated_at=CURRENT_TIMESTAMP').bind(a.user.id, cid, score).run();
  return json({ ok: true });
}

export async function onRequestGet({ request, env }) {
  const cid = new URL(request.url).searchParams.get('content_id') || '';
  const r = await env.DB.prepare('SELECT ROUND(AVG(score),1) average,COUNT(*) count FROM ratings WHERE content_id=?').bind(cid).first();
  return json(r || { average: 0, count: 0 });
}
