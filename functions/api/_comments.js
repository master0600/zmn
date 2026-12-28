export async function commentsFor(env, { contentId, episodeId, userId }) {
  const byEpisode = Boolean(episodeId);
  const sql = `SELECT cm.id,cm.body,cm.parent_id,cm.created_at,cm.status,cm.content_id,cm.episode_id,u.id AS user_id,u.username,u.avatar,
    (SELECT COUNT(*) FROM comment_reactions cr WHERE cr.comment_id=cm.id AND cr.kind='like') AS likes,
    (SELECT COUNT(*) FROM comment_reactions cr WHERE cr.comment_id=cm.id AND cr.kind='dislike') AS dislikes,
    ${userId ? `(SELECT cr.kind FROM comment_reactions cr WHERE cr.comment_id=cm.id AND cr.user_id=?) AS my_reaction` : `'' AS my_reaction`}
    FROM comments cm JOIN users u ON u.id=cm.user_id
    WHERE cm.status='visible' AND ${byEpisode ? 'cm.episode_id=?' : 'cm.content_id=? AND (cm.episode_id IS NULL OR cm.episode_id=\'\')'}
    ORDER BY cm.created_at DESC LIMIT 100`;
  const stmt = env.DB.prepare(sql);
  const r = await (userId ? stmt.bind(userId, byEpisode ? episodeId : contentId) : stmt.bind(byEpisode ? episodeId : contentId)).all();
  return r.results || [];
}
