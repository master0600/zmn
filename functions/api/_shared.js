export const json = (data, status = 200, extra = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...extra } });
export const fail = (message, status = 400) => json({ error: message }, status);
export const id = () => crypto.randomUUID();
export const clean = (v, max = 500) => String(v ?? '').trim().slice(0, max);
export const hash = async (value) => {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, '0')).join('');
};
export const randomToken = (n = 32) => {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
};
export const PBKDF2_ITERATIONS = 10000;
export async function passwordHash(password, salt = randomToken(16)) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' }, key, 256);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${salt}$${btoa(String.fromCharCode(...new Uint8Array(bits)))}`;
}
export async function verifyPassword(password, stored) {
  const [scheme, iterations, salt, expected] = String(stored || '').split('$');
  if (scheme !== 'pbkdf2' || !salt || !expected) return false;
  const n = Number(iterations);
  if (!Number.isInteger(n) || n < 1000 || n > 500000) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: n, hash: 'SHA-256' }, key, 256);
  const actual = btoa(String.fromCharCode(...new Uint8Array(bits)));
  return actual === expected;
}
export function cookie(name, value, maxAge) { return `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`; }
export async function currentUser(request, env) {
  const token = (request.headers.get('Cookie') || '').split(';').map(x=>x.trim()).find(x=>x.startsWith('zmn_session='))?.slice(12);
  if (!token) return null;
  const tokenHash = await hash(token);
  const row = await env.DB.prepare(`SELECT u.id,u.username,u.email,u.avatar,u.role,u.status FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.status='active'`).bind(tokenHash, Math.floor(Date.now()/1000)).first();
  return row || null;
}
export async function requireUser(request, env) { const user = await currentUser(request, env); return user ? { user } : { response: fail('تسجيل الدخول مطلوب', 401) }; }
export async function settingEnabled(env, key) { const row = await env.DB.prepare('SELECT value FROM site_settings WHERE key=?').bind(key).first(); return row?.value !== '0'; }
function adminKeyFromRequest(request) {
  const encoded = request.headers.get('x-admin-key-utf8');
  if (encoded === null) return request.headers.get('x-admin-key');
  try {
    const base64 = encoded.replaceAll('-', '+').replaceAll('_', '/');
    const binary = atob(base64 + '='.repeat((4 - base64.length % 4) % 4));
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch { return null; }
}
export function isAdmin(request, env) { return Boolean(env.ADMIN_KEY && adminKeyFromRequest(request) === env.ADMIN_KEY); }
export function requireAdmin(request, env) { return isAdmin(request, env) ? null : fail('غير مصرح', 401); }
export const publicContent = `SELECT c.*,
  CASE WHEN c.type IN ('series','anime') THEN
    COALESCE((SELECT ROUND(AVG(er.score),1) FROM episode_ratings er JOIN episodes e ON e.id=er.episode_id JOIN seasons s ON s.id=e.season_id WHERE s.content_id=c.id),
             (SELECT ROUND(AVG(score),1) FROM ratings r WHERE r.content_id=c.id), 0)
  ELSE COALESCE((SELECT ROUND(AVG(score),1) FROM ratings r WHERE r.content_id=c.id),0) END AS average_rating,
  CASE WHEN c.type IN ('series','anime') THEN
    COALESCE((SELECT COUNT(*) FROM episode_ratings er JOIN episodes e ON e.id=er.episode_id JOIN seasons s ON s.id=e.season_id WHERE s.content_id=c.id),
             (SELECT COUNT(*) FROM ratings r WHERE r.content_id=c.id), 0)
  ELSE (SELECT COUNT(*) FROM ratings r WHERE r.content_id=c.id) END AS ratings_count,
  (SELECT COUNT(*) FROM comments cm WHERE cm.content_id=c.id AND (cm.episode_id IS NULL OR cm.episode_id='') AND cm.status='visible') AS comments_count
  FROM content c`;
