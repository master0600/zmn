import { json, fail, requireAdmin, clean, id } from '../../_shared.js';

const ALLOWED_TYPES = ['movie', 'series', 'anime'];

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  const result = await env.DB.prepare(`SELECT id,name,applies_to,created_at
    FROM site_categories ORDER BY name COLLATE NOCASE LIMIT 200`).all();
  return json({ items: result.results || [] });
}

export async function onRequestPost({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let data;
  try { data = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const name = clean(data.name, 40);
  const requestedTypes = Array.isArray(data.applies_to) ? data.applies_to : ['series', 'anime'];
  const appliesTo = ALLOWED_TYPES.filter(type => requestedTypes.includes(type));
  if (!name || name.includes(',')) return fail('اكتب اسماً للتصنيف (حتى 40 حرفاً، من دون فاصلة)');
  if (!appliesTo.length) return fail('اختر نوع محتوى واحداً على الأقل');
  try {
    await env.DB.prepare('INSERT INTO site_categories(id,name,applies_to) VALUES(?,?,?)')
      .bind(id(), name, appliesTo.join(',')).run();
  } catch (error) {
    if (/unique|constraint/i.test(String(error?.message || error))) return fail('هذا التصنيف موجود مسبقاً', 409);
    throw error;
  }
  return json({ ok: true, name, applies_to: appliesTo }, 201);
}

export async function onRequestDelete({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let data;
  try { data = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const categoryId = clean(data.id, 80);
  if (!categoryId) return fail('معرّف التصنيف مطلوب');
  await env.DB.batch([
    env.DB.prepare('DELETE FROM content_categories WHERE category_id=?').bind(categoryId),
    env.DB.prepare('DELETE FROM site_categories WHERE id=?').bind(categoryId)
  ]);
  return json({ ok: true });
}
