import { json, fail, hash, requireUser } from './_shared.js';

export async function onRequestPost({ request, env }) {
  const auth = await requireUser(request, env);
  if (auth.response) return auth.response;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const cid = String(d.content_id || '').slice(0, 80);
  if (!cid) return fail('معرّف المحتوى مطلوب');
  const c = await env.DB.prepare("SELECT id FROM content WHERE id=? AND status='published'").bind(cid).first();
  if (!c) return fail('المحتوى غير موجود', 404);
  const visitor = String(d.visitor_id || auth.user.id).slice(0, 100);
  if (!/^[a-zA-Z0-9_-]{12,100}$/.test(visitor)) return fail('معرّف الزائر غير صالح');
  const visitorHash = await hash(visitor);
  const seen = await env.DB.prepare("SELECT id FROM views WHERE content_id=? AND visitor_hash=? AND viewed_at>datetime('now','-12 hours') LIMIT 1").bind(cid, visitorHash).first();
  if (!seen) {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO views(id,content_id,visitor_hash) VALUES(?,?,?)').bind(crypto.randomUUID(), cid, visitorHash),
      env.DB.prepare('UPDATE content SET views_count=views_count+1 WHERE id=?').bind(cid)
    ]);
  }
  return json({ ok: true, counted: !seen });
}
