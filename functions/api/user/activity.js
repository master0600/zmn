import { json, requireUser } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  const a = await requireUser(request, env);
  if (a.response) return a.response;
  const uid = a.user.id;
  const [history, watchlist, ratings, episodeRatings, comments, counts] = await Promise.all([
    env.DB.prepare(`SELECT c.id,c.title,c.title_en,c.type,c.year,c.poster,c.backdrop,h.progress_seconds,h.duration_seconds,h.updated_at AS watched_at
      FROM watch_history h JOIN content c ON c.id=h.content_id WHERE h.user_id=? AND c.status='published' ORDER BY h.updated_at DESC LIMIT 60`).bind(uid).all(),
    env.DB.prepare(`SELECT c.id,c.title,c.title_en,c.type,c.year,c.poster,c.backdrop,w.created_at AS saved_at
      FROM watchlist w JOIN content c ON c.id=w.content_id WHERE w.user_id=? ORDER BY w.created_at DESC LIMIT 100`).bind(uid).all(),
    env.DB.prepare(`SELECT c.id,c.title,c.type,c.year,c.poster,r.score,r.updated_at AS rated_at
      FROM ratings r JOIN content c ON c.id=r.content_id WHERE r.user_id=? ORDER BY r.updated_at DESC LIMIT 100`).bind(uid).all(),
    env.DB.prepare(`SELECT c.id,c.title,c.type,c.year,c.poster,e.id AS episode_id,e.episode_number,e.title AS episode_title,er.score,er.updated_at AS rated_at
      FROM episode_ratings er JOIN episodes e ON e.id=er.episode_id JOIN seasons s ON s.id=e.season_id JOIN content c ON c.id=s.content_id
      WHERE er.user_id=? ORDER BY er.updated_at DESC LIMIT 100`).bind(uid).all(),
    env.DB.prepare(`SELECT cm.id,cm.body,cm.created_at,cm.status,cm.episode_id,e.episode_number,e.title AS episode_title,c.id AS content_id,c.title
      FROM comments cm JOIN content c ON c.id=cm.content_id LEFT JOIN episodes e ON e.id=cm.episode_id
      WHERE cm.user_id=? ORDER BY cm.created_at DESC LIMIT 100`).bind(uid).all(),
    env.DB.prepare(`SELECT
      (SELECT COUNT(*) FROM watch_history WHERE user_id=?) AS watched,
      (SELECT COUNT(*) FROM watchlist WHERE user_id=?) AS saved,
      (SELECT COUNT(*) FROM ratings WHERE user_id=?) + (SELECT COUNT(*) FROM episode_ratings WHERE user_id=?) AS rated,
      (SELECT COUNT(*) FROM comments WHERE user_id=?) AS commented`).bind(uid, uid, uid, uid, uid).first()
  ]);
  return json({
    user: a.user,
    counts: counts || { watched: 0, saved: 0, rated: 0, commented: 0 },
    history: history.results || [],
    watchlist: watchlist.results || [],
    ratings: [...(ratings.results || []), ...(episodeRatings.results || [])].sort((x, y) => String(y.rated_at).localeCompare(String(x.rated_at))),
    comments: comments.results || []
  });
}
