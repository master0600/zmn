import { json, publicContent, ensureServersSchema } from './_shared.js';

const TYPES = ['movie', 'series', 'anime', 'trailer'];
const SORTS = {
  latest: 'c.featured DESC, c.created_at DESC, c.title ASC',
  popular: 'c.views_count DESC, c.created_at DESC',
  rating: 'average_rating DESC, ratings_count DESC, c.views_count DESC, c.created_at DESC',
  title: 'c.title COLLATE NOCASE ASC',
  year: 'c.year DESC, c.title ASC'
};

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ items: [], total: 0 });
  await ensureServersSchema(env);
  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim().slice(0, 80);
  const types = (url.searchParams.get('type') || '').split(',').map(s => s.trim()).filter(t => TYPES.includes(t));
  const genre = (url.searchParams.get('genre') || '').trim().slice(0, 40);
  const categoryId = (url.searchParams.get('category_id') || '').trim().slice(0, 80);
  const year = Number(url.searchParams.get('year')) || 0;
  const requestedSort = url.searchParams.get('sort');
  const sort = Object.hasOwn(SORTS, requestedSort) ? requestedSort : 'latest';
  const limit = Math.max(1, Math.min(100, Number(url.searchParams.get('limit')) || 60));
  const offset = Math.max(0, Math.min(1000, Number(url.searchParams.get('offset')) || 0));

  let where = `c.status='published'`;
  const args = [];
  if (types.length) {
    where += ` AND c.type IN (${types.map(() => '?').join(',')})`;
    args.push(...types);
  } else {
    where += ` AND c.type<>'trailer'`;
  }
  if (genre) { where += ' AND c.genre LIKE ?'; args.push(`%${genre}%`); }
  if (categoryId) {
    where += ' AND EXISTS (SELECT 1 FROM content_categories cc WHERE cc.content_id=c.id AND cc.category_id=?)';
    args.push(categoryId);
  }
  if (year >= 1888 && year <= 2100) { where += ' AND c.year=?'; args.push(year); }
  if (q) {
    where += ' AND (c.title LIKE ? OR c.title_en LIKE ? OR c.genre LIKE ? OR c.description LIKE ?)';
    args.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }

  const [rows, count] = await Promise.all([
    env.DB.prepare(`${publicContent} WHERE ${where} ORDER BY ${SORTS[sort]} LIMIT ? OFFSET ?`).bind(...args, limit, offset).all(),
    env.DB.prepare(`SELECT COUNT(*) AS total FROM content c WHERE ${where}`).bind(...args).first()
  ]);
  const items = (rows.results || []).map(({ video_url, servers, ...rest }) => rest);
  return json({ items, total: count?.total || 0, limit, offset });
}
