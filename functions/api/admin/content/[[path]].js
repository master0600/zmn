import { json, requireAdmin } from '../../_shared.js';

export async function onRequestDelete({ request, env, params }) {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  const cid = decodeURIComponent(params.path || '');
  if (!cid) return json({ error: 'معرّف المحتوى مطلوب' }, 400);
  await env.DB.prepare('DELETE FROM content WHERE id=?').bind(cid).run();
  return json({ ok: true });
}
