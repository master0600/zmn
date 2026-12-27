import { json, fail, publicContent } from '../_shared.js';
export async function onRequestGet({ params, env }) {
  const item = await env.DB.prepare(`${publicContent} WHERE c.id=? AND c.status='published'`).bind(params.id).first();
  if (!item) return fail('المحتوى غير موجود',404);
  let seasons=[];
  if (item.type==='series' || item.type==='anime') {
    const s=await env.DB.prepare('SELECT * FROM seasons WHERE content_id=? ORDER BY season_number').bind(params.id).all();
    seasons=await Promise.all((s.results||[]).map(async season=>({ ...season, episodes:(await env.DB.prepare('SELECT id,episode_number,title,description,duration,video_url,video_kind FROM episodes WHERE season_id=? ORDER BY episode_number').bind(season.id).all()).results||[] })));
  }
  return json({ item, seasons });
}
