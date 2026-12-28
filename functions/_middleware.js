import { ipFingerprint } from './_ip.js';

export async function onRequest({ request, env, next }) {
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip && env.DB && env.ADMIN_KEY) {
    try {
      const fingerprint = await ipFingerprint(ip, env.ADMIN_KEY);
      const banned = await env.DB.prepare('SELECT 1 FROM ip_bans WHERE ip_hash=?').bind(fingerprint).first();
      if (banned) {
        const api = new URL(request.url).pathname.startsWith('/api/');
        return new Response(api ? JSON.stringify({ error: 'تم حظر عنوان IP من الوصول إلى الموقع' }) : 'Access denied', {
          status: 403,
          headers: {
            'Content-Type': api ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store'
          }
        });
      }
    } catch (error) {
      console.error('IP ban check unavailable:', error);
    }
  }
  return next();
}
