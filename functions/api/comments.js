import { json, fail, id, clean, requireUser } from './_shared.js';

export async function onRequestGet({ request, env }) {
  const cid = new URL(request.url).searchParams.get('content_id') || '';
  const r = await env.DB.prepare("SELECT cm.id,cm.body,cm.parent_id,cm.created_at,u.username,u.avatar FROM comments cm JOIN users u ON u.id=cm.user_id WHERE cm.content_id=? AND cm.status='visible' ORDER BY cm.created_at DESC LIMIT 100").bind(cid).all();
  return json({ items: r.results || [] });
}

export async function onRequestPost({ request, env }) {
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const body = clean(d.body, 1500), cid = clean(d.content_id, 80), parent = clean(d.parent_id, 80) || null;
  if (!body) return fail('لا يمكن إرسال تعليق فارغ');
  const c = await env.DB.prepare("SELECT id FROM content WHERE id=? AND status='published'").bind(cid).first();
  if (!c) return fail('المحتوى غير موجود', 404);
  if (parent) {
    const p = await env.DB.prepare("SELECT id FROM comments WHERE id=? AND content_id=? AND status='visible'").bind(parent, cid).first();
    if (!p) return fail('التعليق الأصلي غير موجود', 404);
  }
  await env.DB.prepare('INSERT INTO comments(id,user_id,content_id,parent_id,body) VALUES(?,?,?,?,?)').bind(id(), a.user.id, cid, parent, body).run();
  return json({ ok: true }, 201);
}
