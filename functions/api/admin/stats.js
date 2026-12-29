import { json, requireAdmin } from '../_shared.js';

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;

  const optionalAnalytics = promise => promise.catch(error => { console.error('Site analytics table is not ready:', error); return null; });
  const [content, users, comments, views, top, recent, uniqueVisitors, analytics, pages, topRatedMovies, topRatings, topViews, topComments, topHours] = await Promise.all([
    env.DB.prepare("SELECT COUNT(*) total, SUM(CASE WHEN type='movie' THEN 1 ELSE 0 END) movies, SUM(CASE WHEN type IN ('series','anime') THEN 1 ELSE 0 END) series FROM content").first(),
    env.DB.prepare("SELECT COUNT(*) total, SUM(CASE WHEN status='active' THEN 1 ELSE 0 END) active FROM users").first(),
    env.DB.prepare('SELECT COUNT(*) total FROM comments').first(),
    env.DB.prepare('SELECT COUNT(*) total FROM views').first(),
    env.DB.prepare('SELECT id,title,views_count FROM content ORDER BY views_count DESC LIMIT 5').all(),
    env.DB.prepare("SELECT COUNT(*) total FROM views WHERE viewed_at>=datetime('now','-7 days')").first(),
    env.DB.prepare('SELECT COUNT(DISTINCT visitor_hash) total FROM views').first(),
    optionalAnalytics(env.DB.prepare(`SELECT COUNT(*) page_views,
      COUNT(DISTINCT CASE WHEN started_at>=datetime('now','start of day') THEN visitor_hash END) visitors_today,
      COUNT(DISTINCT CASE WHEN started_at>=datetime('now','-1 day') THEN visitor_hash END) visitors_24h,
      COUNT(DISTINCT CASE WHEN started_at>=datetime('now','-30 days') THEN visitor_hash END) visitors_30d,
      COALESCE(ROUND(AVG(duration_seconds)),0) avg_stay_seconds,
      COALESCE(SUM(CASE WHEN device_type='mobile' THEN 1 ELSE 0 END),0) mobile_sessions,
      COALESCE(SUM(CASE WHEN device_type='desktop' THEN 1 ELSE 0 END),0) desktop_sessions,
      COALESCE(SUM(CASE WHEN started_at>=datetime('now','start of day') THEN 1 ELSE 0 END),0) page_views_today
      FROM site_visits`).first()),
    optionalAnalytics(env.DB.prepare(`SELECT page_path,COUNT(*) visits,COALESCE(ROUND(AVG(duration_seconds)),0) avg_stay_seconds
      FROM site_visits WHERE started_at>=datetime('now','start of day')
      GROUP BY page_path ORDER BY visits DESC LIMIT 10`).all()),
    env.DB.prepare(`SELECT c.id,c.title,c.type,
      ROUND(COALESCE((SELECT AVG(er.score) FROM episode_ratings er JOIN episodes e ON e.id=er.episode_id JOIN seasons s ON s.id=e.season_id WHERE s.content_id=c.id),
                     (SELECT AVG(r.score) FROM ratings r WHERE r.content_id=c.id)),0),1) average_rating,
      MAX((SELECT COUNT(*) FROM episode_ratings er JOIN episodes e ON e.id=er.episode_id JOIN seasons s ON s.id=e.season_id WHERE s.content_id=c.id),
          (SELECT COUNT(*) FROM ratings r WHERE r.content_id=c.id)) ratings_count
      FROM content c WHERE c.status='published' AND c.type<>'trailer'
      GROUP BY c.id HAVING ratings_count>0
      ORDER BY average_rating DESC,ratings_count DESC,c.views_count DESC,c.title COLLATE NOCASE LIMIT 10`).all(),
    env.DB.prepare(`SELECT u.id,u.username,COUNT(*) score FROM users u
      JOIN (SELECT user_id FROM ratings UNION ALL SELECT user_id FROM episode_ratings) r ON r.user_id=u.id
      WHERE u.status='active' GROUP BY u.id ORDER BY score DESC,u.username COLLATE NOCASE LIMIT 10`).all(),
    env.DB.prepare(`SELECT u.id,u.username,COUNT(*) score FROM users u
      JOIN watch_history h ON h.user_id=u.id WHERE u.status='active'
      GROUP BY u.id ORDER BY score DESC,u.username COLLATE NOCASE LIMIT 10`).all(),
    env.DB.prepare(`SELECT u.id,u.username,COUNT(*) score FROM users u
      JOIN comments c ON c.user_id=u.id WHERE u.status='active'
      GROUP BY u.id ORDER BY score DESC,u.username COLLATE NOCASE LIMIT 10`).all(),
    env.DB.prepare(`SELECT u.id,u.username,ROUND(COALESCE(SUM(h.progress_seconds),0)/3600.0,1) score FROM users u
      JOIN watch_history h ON h.user_id=u.id WHERE u.status='active'
      GROUP BY u.id ORDER BY score DESC,u.username COLLATE NOCASE LIMIT 10`).all()
  ]);

  const totalDevices = Number(analytics?.mobile_sessions || 0) + Number(analytics?.desktop_sessions || 0);
  return json({
    content, users, comments: comments?.total || 0, views: views?.total || 0,
    views_week: recent?.total || 0, unique_visitors: uniqueVisitors?.total || 0,
    top: top.results || [],
    analytics_ready: Boolean(analytics),
    analytics: {
      ...(analytics || {}),
      mobile_percent: totalDevices ? Math.round(Number(analytics.mobile_sessions || 0) / totalDevices * 100) : 0,
      desktop_percent: totalDevices ? Math.round(Number(analytics.desktop_sessions || 0) / totalDevices * 100) : 0
    },
    pages: pages?.results || [],
    top_rated_movies: topRatedMovies.results || [],
    top_rated: topRatedMovies.results || [],
    user_rankings: {
      ratings: topRatings.results || [], views: topViews.results || [],
      comments: topComments.results || [], hours: topHours.results || []
    }
  });
}
