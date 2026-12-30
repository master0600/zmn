import { json, fail, requireAdmin, clean, id, ensureServersSchema, parseServers, normalizeServers } from '../_shared.js';
const fields = ['id', 'title', 'title_en', 'year', 'type', 'genre', 'rating', 'duration', 'poster', 'backdrop', 'video_url', 'servers', 'video_kind', 'description', 'description_en', 'featured', 'status', 'coming_soon'];

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  await ensureServersSchema(env);
  const r = await env.DB.prepare(`SELECT c.*,cc.category_id
    FROM content c LEFT JOIN content_categories cc ON cc.content_id=c.id
    ORDER BY c.updated_at DESC,c.created_at DESC`).all();
  const items = new Map();
  for (const row of r.results || []) {
    const { category_id: categoryId, ...item } = row;
    if (!items.has(item.id)) items.set(item.id, { ...item, servers: parseServers(item.servers), category_ids: [] });
    if (categoryId) items.get(item.id).category_ids.push(categoryId);
  }
  return json({ items: [...items.values()] });
}

export async function onRequestPost({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const data = {
    id: d.create ? id() : (clean(d.id, 80) || id()),
    title: clean(d.title, 180),
    title_en: clean(d.title_en, 180),
    year: Math.max(1888, Math.min(2100, Number(d.year) || new Date().getFullYear())),
    type: ['movie', 'series', 'anime', 'trailer'].includes(d.type) ? d.type : 'movie',
    genre: clean(d.genre, 160),
    rating: clean(d.rating, 20),
    duration: clean(d.duration, 30),
    poster: clean(d.poster, 1000),
    backdrop: clean(d.backdrop, 1000),
    video_url: clean(d.video_url, 2000),
    video_kind: ['licensed', 'trailer', 'external'].includes(d.video_kind) ? d.video_kind : 'trailer',
    description: clean(d.description, 5000),
    description_en: clean(d.description_en, 5000),
    featured: d.featured ? 1 : 0,
    status: ['published', 'draft', 'hidden'].includes(d.status) ? d.status : 'published',
    coming_soon: d.coming_soon ? 1 : 0
  };
  const hasCategorySelection = Array.isArray(d.category_ids);
  const categoryIds = [...new Set((hasCategorySelection ? d.category_ids : []).map(x => clean(x, 80)).filter(Boolean))].slice(0, 40);
  if (!data.title) return fail('عنوان العمل مطلوب');
  if (data.video_url && !/^https:\/\//i.test(data.video_url)) return fail('يجب أن يبدأ رابط الفيديو بـ HTTPS');
  const sv = normalizeServers(d.servers, data.video_url);
  if (sv.error) return fail(sv.error);
  data.servers = JSON.stringify(sv.servers);
  data.video_url = (sv.servers.find(s => s.primary) || sv.servers[0])?.url || '';
  await ensureServersSchema(env);
  if (data.poster && !/^https:\/\//i.test(data.poster)) return fail('يجب أن يبدأ رابط الملصق بـ HTTPS');
  if (data.backdrop && !/^https:\/\//i.test(data.backdrop)) return fail('يجب أن تبدأ صورة الخلفية بـ HTTPS');

  let categoryRows = [];
  if (categoryIds.length) {
    const placeholders = categoryIds.map(() => '?').join(',');
    const result = await env.DB.prepare(`SELECT id,applies_to FROM site_categories WHERE id IN (${placeholders})`).bind(...categoryIds).all();
    categoryRows = result.results || [];
    if (categoryRows.length !== categoryIds.length) return fail('أحد التصنيفات المحددة لم يعد موجوداً', 409);
    if (categoryRows.some(row => !String(row.applies_to || '').split(',').includes(data.type))) {
      return fail('هذا التصنيف غير مخصص لنوع المحتوى المحدد', 400);
    }
  }

  const vals = fields.map(k => data[k]);
  const statements = [env.DB.prepare(`INSERT INTO content(${fields.join(',')}) VALUES(${fields.map(() => '?').join(',')})
    ON CONFLICT(id) DO UPDATE SET ${fields.slice(1).map(k => `${k}=excluded.${k}`).join(',')},updated_at=CURRENT_TIMESTAMP`).bind(...vals)];
  if (hasCategorySelection) {
    statements.push(env.DB.prepare('DELETE FROM content_categories WHERE content_id=?').bind(data.id));
    statements.push(...categoryIds.map(categoryId => env.DB.prepare('INSERT INTO content_categories(content_id,category_id) VALUES(?,?)').bind(data.id, categoryId)));
  }
  await env.DB.batch(statements);
  return json({ ok: true, id: data.id, category_ids: categoryRows.map(row => row.id) });
}
