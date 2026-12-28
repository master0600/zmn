import { json, requireUser } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  const uid = a.user.id;
  const [history, watchlist, ratings, comments, counts] = await Promise.all([
    env.DB.prepare(`SELECT c.id,c.title,c.title_en,c.type,c.year,c.poster,c.backdrop,h.progress_seconds,h.duration_seconds,h.updated_at AS watched_at
      FROM watch_history h JOIN content c ON c.id=h.content_id WHERE h.user_id=? ORDER BY h.updated_at DESC LIMIT 60`).bind(uid).all(),
    env.DB.prepare(`SELECT c.id,c.title,c.title_en,c.type,c.year,c.poster,c.backdrop,w.created_at AS saved_at
      FROM watchlist w JOIN content c ON c.id=w.content_id WHERE w.user_id=? ORDER BY w.created_at DESC LIMIT 100`).bind(uid).all(),
    env.DB.prepare(`SELECT c.id,c.title,c.type,c.year,c.poster,r.score,r.updated_at AS rated_at
      FROM ratings r JOIN content c ON c.id=r.content_id WHERE r.user_id=? ORDER BY r.updated_at DESC LIMIT 100`).bind(uid).all(),
    env.DB.prepare(`SELECT cm.id,cm.body,cm.created_at,cm.status,c.id AS content_id,c.title
      FROM comments cm JOIN content c ON c.id=cm.content_id WHERE cm.user_id=? ORDER BY cm.created_at DESC LIMIT 100`).bind(uid).all(),
    env.DB.prepare(`SELECT
      (SELECT COUNT(*) FROM watch_history WHERE user_id=?) AS watched,
      (SELECT COUNT(*) FROM watchlist WHERE user_id=?) AS saved,
      (SELECT COUNT(*) FROM ratings WHERE user_id=?) AS rated,
      (SELECT COUNT(*) FROM comments WHERE user_id=?) AS commented`).bind(uid, uid, uid, uid).first()
  ]);
  return json({
    user: a.user,
    counts: counts || { watched: 0, saved: 0, rated: 0, commented: 0 },
    history: history.results || [],
    watchlist: watchlist.results || [],
    ratings: ratings.results || [],
    comments: comments.results || []
  });
}
