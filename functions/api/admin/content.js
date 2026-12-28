import { json, fail, requireAdmin, clean, id } from '../_shared.js';
const fields = ['id', 'title', 'title_en', 'year', 'type', 'genre', 'rating', 'duration', 'poster', 'backdrop', 'video_url', 'video_kind', 'description', 'description_en', 'featured', 'status'];

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  const r = await env.DB.prepare('SELECT * FROM content ORDER BY updated_at DESC,created_at DESC').all();
  return json({ items: r.results || [] });
}

export async function onRequestPost({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const data = {
    id: clean(d.id, 80) || id(),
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
    status: ['published', 'draft', 'hidden'].includes(d.status) ? d.status : 'published'
  };
  if (!data.title) return fail('عنوان العمل مطلوب');
  if (data.video_url && !/^https:\/\//i.test(data.video_url)) return fail('يجب أن يبدأ رابط الفيديو بـ HTTPS');
  if (data.poster && !/^https:\/\//i.test(data.poster)) return fail('يجب أن يبدأ رابط الملصق بـ HTTPS');
  if (data.backdrop && !/^https:\/\//i.test(data.backdrop)) return fail('يجب أن تبدأ صورة الخلفية بـ HTTPS');
  const vals = fields.map(k => data[k]);
  await env.DB.prepare(`INSERT INTO content(${fields.join(',')}) VALUES(${fields.map(() => '?').join(',')}) ON CONFLICT(id) DO UPDATE SET ${fields.slice(1).map(k => `${k}=excluded.${k}`).join(',')},updated_at=CURRENT_TIMESTAMP`).bind(...vals).run();
  return json({ ok: true, id: data.id });
}
