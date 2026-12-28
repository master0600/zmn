import { json, fail, clean, currentUser, requireUser, settingEnabled } from './_shared.js';

async function seriesAverage(env, cid, userId) {
  const item = await env.DB.prepare('SELECT id,type FROM content WHERE id=?').bind(cid).first();
  if (item && (item.type === 'series' || item.type === 'anime')) {
    const ep = await env.DB.prepare(
      'SELECT ROUND(AVG(er.score),1) AS average, COUNT(*) AS count FROM episode_ratings er JOIN episodes e ON e.id=er.episode_id JOIN seasons s ON s.id=e.season_id WHERE s.content_id=?'
    ).bind(cid).first();
    if (ep && Number(ep.count) > 0) return ep;
  }
  return env.DB.prepare('SELECT ROUND(AVG(score),1) AS average, COUNT(*) AS count FROM ratings WHERE content_id=?').bind(cid).first();
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const episodeId = clean(url.searchParams.get('episode_id') || '', 80);
  const cid = clean(url.searchParams.get('content_id') || '', 80);
  const user = await currentUser(request, env);
  if (episodeId) {
    const r = await env.DB.prepare('SELECT ROUND(AVG(score),1) AS average, COUNT(*) AS count FROM episode_ratings WHERE episode_id=?').bind(episodeId).first();
    const mine = user ? await env.DB.prepare('SELECT score FROM episode_ratings WHERE episode_id=? AND user_id=?').bind(episodeId, user.id).first() : null;
    return json({ average: r?.average || 0, count: r?.count || 0, my_score: mine?.score || 0 });
  }
  if (!cid) return json({ average: 0, count: 0, my_score: 0 });
  const r = await seriesAverage(env, cid, user?.id);
  const mine = user ? await env.DB.prepare('SELECT score FROM ratings WHERE content_id=? AND user_id=?').bind(cid, user.id).first() : null;
  return json({ average: r?.average || 0, count: r?.count || 0, my_score: mine?.score || 0 });
}

export async function onRequestPost({ request, env }) {
  if (!await settingEnabled(env, 'allow_ratings')) return fail('التقييمات مغلقة حالياً من الإدارة', 403);
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const score = Number(d.score);
  const episodeId = clean(d.episode_id || '', 80);
  let cid = clean(d.content_id || '', 80);
  if (!Number.isInteger(score) || score < 1 || score > 10) return fail('التقييم يجب أن يكون رقماً بين 1 و 10');

  if (episodeId) {
    const ep = await env.DB.prepare('SELECT e.id, s.content_id FROM episodes e JOIN seasons s ON s.id=e.season_id WHERE e.id=?').bind(episodeId).first();
    if (!ep) return fail('الحلقة غير موجودة', 404);
    cid = ep.content_id;
    await env.DB.prepare(
      'INSERT INTO episode_ratings(user_id,episode_id,score) VALUES(?,?,?) ON CONFLICT(user_id,episode_id) DO UPDATE SET score=excluded.score,updated_at=CURRENT_TIMESTAMP'
    ).bind(a.user.id, episodeId, score).run();
    const er = await env.DB.prepare('SELECT ROUND(AVG(score),1) AS average, COUNT(*) AS count FROM episode_ratings WHERE episode_id=?').bind(episodeId).first();
    const series = await seriesAverage(env, cid, a.user.id);
    return json({ ok: true, average: er?.average || 0, count: er?.count || 0, series_average: series?.average || 0, series_count: series?.count || 0 });
  }

  const c = await env.DB.prepare("SELECT id FROM content WHERE id=? AND status='published'").bind(cid).first();
  if (!c) return fail('المحتوى غير موجود', 404);
  await env.DB.prepare(
    'INSERT INTO ratings(user_id,content_id,score) VALUES(?,?,?) ON CONFLICT(user_id,content_id) DO UPDATE SET score=excluded.score,updated_at=CURRENT_TIMESTAMP'
  ).bind(a.user.id, cid, score).run();
  const r = await env.DB.prepare('SELECT ROUND(AVG(score),1) AS average, COUNT(*) AS count FROM ratings WHERE content_id=?').bind(cid).first();
  return json({ ok: true, average: r?.average || 0, count: r?.count || 0 });
}
