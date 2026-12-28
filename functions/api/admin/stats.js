import { json, requireAdmin } from '../_shared.js';
export async function onRequestGet({request,env}) { const denied=requireAdmin(request,env);if(denied)return denied;const [content,users,comments,views,top,recent,uniqueVisitors]=await Promise.all([
 env.DB.prepare('SELECT COUNT(*) total, SUM(CASE WHEN type=\'movie\' THEN 1 ELSE 0 END) movies, SUM(CASE WHEN type IN (\'series\',\'anime\') THEN 1 ELSE 0 END) series FROM content').first(),
 env.DB.prepare('SELECT COUNT(*) total, SUM(CASE WHEN status=\'active\' THEN 1 ELSE 0 END) active FROM users').first(),
 env.DB.prepare('SELECT COUNT(*) total FROM comments').first(),
 env.DB.prepare('SELECT COUNT(*) total FROM views').first(),
 env.DB.prepare('SELECT id,title,views_count FROM content ORDER BY views_count DESC LIMIT 5').all(),
 env.DB.prepare("SELECT COUNT(*) total FROM views WHERE viewed_at>=datetime('now','-7 days')").first(),
 env.DB.prepare('SELECT COUNT(DISTINCT visitor_hash) as unique FROM views').first()
]);return json({content,users,comments:comments?.total||0,views:views?.total||0,views_week:recent?.total||0,unique_visitors:uniqueVisitors?.unique||0,top:top.results||[]}); }
