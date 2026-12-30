import { json, fail, publicContent, currentUser, ensureServersSchema, parseServers } from '../_shared.js';
import { commentsFor } from '../_comments.js';

export async function onRequestGet({ request, params, env }) {
  await ensureServersSchema(env);
  const ep = await env.DB.prepare(
    'SELECT e.*, s.id AS season_id, s.season_number, s.title AS season_title, s.content_id FROM episodes e JOIN seasons s ON s.id=e.season_id WHERE e.id=?'
  ).bind(params.id).first();
  if (!ep) return fail('الحلقة غير موجودة', 404);
  const content = await env.DB.prepare(`${publicContent} WHERE c.id=? AND c.status='published'`).bind(ep.content_id).first();
  if (!content) return fail('العمل غير موجود', 404);
  if (content.coming_soon) return fail('هذا العمل سيعرض قريباً', 403);
  const user = await currentUser(request, env);
  const siblings = (await env.DB.prepare(
    'SELECT id,episode_number,title,duration FROM episodes WHERE season_id=? ORDER BY episode_number'
  ).bind(ep.season_id).all()).results || [];
  const idx = siblings.findIndex(x => x.id === ep.id);
  const safeSiblings = siblings.map(x => ({ id: x.id, episode_number: x.episode_number, title: x.title, duration: x.duration }));
  const rating = await env.DB.prepare('SELECT ROUND(AVG(score),1) AS average, COUNT(*) AS count FROM episode_ratings WHERE episode_id=?').bind(ep.id).first();
  const myRating = user ? await env.DB.prepare('SELECT score FROM episode_ratings WHERE episode_id=? AND user_id=?').bind(ep.id, user.id).first() : null;
  const comments = await commentsFor(env, { episodeId: ep.id, userId: user?.id || null });
  const { video_url, video_kind, servers: _contentServers, ...safeContent } = content;
  return json({
    episode: {
      id: ep.id, episode_number: ep.episode_number, title: ep.title, description: ep.description,
      duration: ep.duration, season_id: ep.season_id, season_number: ep.season_number,
      season_title: ep.season_title, content_id: ep.content_id,
      video_url: user ? ep.video_url : null, download_url: user ? ep.download_url : null,
      servers: user ? parseServers(ep.servers) : [],
      video_width: ep.video_width || 640, video_height: ep.video_height || 360, video_kind: ep.video_kind
    },
    content: safeContent,
    siblings: safeSiblings,
    prev: idx > 0 ? safeSiblings[idx - 1] : null,
    next: idx >= 0 && idx < safeSiblings.length - 1 ? safeSiblings[idx + 1] : null,
    canWatch: Boolean(user),
    rating: { average: rating?.average || 0, count: rating?.count || 0, my_score: myRating?.score || 0 },
    comments
  });
}
