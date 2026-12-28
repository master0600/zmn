import { json, fail, requireAdmin, clean, id } from '../../_shared.js';

export async function onRequestGet({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  const result = await env.DB.prepare('SELECT id,name,created_at FROM site_categories ORDER BY name COLLATE NOCASE LIMIT 200').all();
  return json({ items: result.results || [] });
}

export async function onRequestPost({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let data;
  try { data = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const name = clean(data.name, 40);
  if (!name || name.includes(',')) return fail('اكتب اسماً للتصنيف (حتى 40 حرفاً، من دون فاصلة)');
  try {
    await env.DB.prepare('INSERT INTO site_categories(id,name) VALUES(?,?)').bind(id(), name).run();
  } catch (error) {
    if (/unique|constraint/i.test(String(error?.message || error))) return fail('هذا التصنيف موجود مسبقاً', 409);
    throw error;
  }
  return json({ ok: true, name }, 201);
}

export async function onRequestDelete({ request, env }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let data;
  try { data = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const categoryId = clean(data.id, 80);
  if (!categoryId) return fail('معرّف التصنيف مطلوب');
  await env.DB.prepare('DELETE FROM site_categories WHERE id=?').bind(categoryId).run();
  return json({ ok: true });
}
