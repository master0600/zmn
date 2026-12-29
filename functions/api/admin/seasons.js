import { json, fail, requireAdmin, clean, id } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  const cid = new URL(request.url).searchParams.get('content_id') || '';
  const r = await env.DB.prepare('SELECT * FROM seasons WHERE content_id=? ORDER BY season_number').bind(cid).all();
  return json({ items: r.results || [] });
}

export async function onRequestPost({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const cid = clean(d.content_id, 80), n = Math.max(1, Math.min(100, Number(d.season_number) || 1)), title = clean(d.title, 180);
  const c = await env.DB.prepare("SELECT id FROM content WHERE id=? AND type IN ('series','anime')").bind(cid).first();
  if (!c) return fail('العمل غير موجود أو ليس مسلسلاً/أنمياً', 404);
  const seasonId = id();
  try {
    await env.DB.prepare('INSERT INTO seasons(id,content_id,season_number,title) VALUES(?,?,?,?)').bind(seasonId, cid, n, title).run();
  } catch { return fail('يوجد موسم بنفس الرقم لهذا العمل', 409); }
  return json({ ok: true, id: seasonId, season_number: n });
}

export async function onRequestPatch({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const seasonId = clean(d.id, 80), n = Number(d.season_number), title = clean(d.title, 180);
  if (!seasonId || !Number.isInteger(n) || n < 1 || n > 100) return fail('رقم الموسم غير صالح');
  const current = await env.DB.prepare('SELECT id FROM seasons WHERE id=?').bind(seasonId).first();
  if (!current) return fail('الموسم غير موجود', 404);
  try {
    await env.DB.prepare('UPDATE seasons SET season_number=?,title=? WHERE id=?').bind(n, title, seasonId).run();
  } catch { return fail('يوجد موسم بنفس الرقم لهذا العمل', 409); }
  return json({ ok: true, id: seasonId, season_number: n });
}

export async function onRequestDelete({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const seasonId = clean(d.id, 80);
  const current = await env.DB.prepare('SELECT id FROM seasons WHERE id=?').bind(seasonId).first();
  if (!current) return fail('الموسم غير موجود', 404);
  const count = await env.DB.prepare('SELECT COUNT(*) AS total FROM episodes WHERE season_id=?').bind(seasonId).first();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM comments WHERE episode_id IN (SELECT id FROM episodes WHERE season_id=?)').bind(seasonId),
    env.DB.prepare('DELETE FROM seasons WHERE id=?').bind(seasonId)
  ]);
  return json({ ok: true, deleted_episodes: Number(count?.total || 0) });
}
