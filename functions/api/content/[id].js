import { json, fail, publicContent, currentUser, ensureServersSchema, parseServers } from '../_shared.js';

export async function onRequestGet({ request, params, env }) {
  await ensureServersSchema(env);
  const item = await env.DB.prepare(`${publicContent} WHERE c.id=? AND c.status='published'`).bind(params.id).first();
  if (!item) return fail('المحتوى غير موجود', 404);
  const user = await currentUser(request, env);
  const { video_url, servers, ...safe } = item;
  if (user) {
    safe.video_url = video_url;
    safe.servers = parseServers(servers);
  }
  let seasons = [];
  if (item.coming_soon) {
    // الأعمال القادمة تعرض وصفها فقط حتى موعد الإطلاق
    seasons = [];
  } else if (item.type === 'series' || item.type === 'anime') {
    const s = await env.DB.prepare('SELECT * FROM seasons WHERE content_id=? ORDER BY season_number').bind(params.id).all();
    seasons = await Promise.all((s.results || []).map(async season => {
      const eps = (await env.DB.prepare('SELECT id,episode_number,title,description,duration,video_url,download_url,servers,video_width,video_height,video_kind,(SELECT 1 FROM episodes e2 WHERE e2.season_id=e.season_id AND e2.episode_number=e.episode_number AND e2.video_url<>\'\' LIMIT 1) AS has_video FROM episodes e WHERE season_id=? ORDER BY episode_number').bind(season.id).all()).results || [];
      return {
        ...season,
        episodes: eps.map(ep => user ? { ...ep, servers: parseServers(ep.servers) } : { ...ep, video_url: null, download_url: null, servers: [] })
      };
    }));
  }
  const related = ((await env.DB.prepare(`${publicContent} WHERE c.status='published' AND c.type<>'trailer' AND c.id<>? ORDER BY (CASE WHEN c.type=? THEN 1 ELSE 0 END) DESC, c.created_at DESC LIMIT 8`).bind(item.id, item.type).all()).results || []).map(({ video_url, servers, ...rest }) => rest);
  return json({ item: safe, seasons, related, canWatch: Boolean(user) });
}
