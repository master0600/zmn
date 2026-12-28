import { json, fail, verifyPassword, randomToken, hash, cookie } from '../_shared.js';

export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const login = String(d.login || '').trim().slice(0, 160), password = String(d.password || '');
  const user = await env.DB.prepare('SELECT * FROM users WHERE (email=? COLLATE NOCASE OR username=? COLLATE NOCASE) AND status=\'active\'').bind(login, login).first();
  if (!user) return fail('اسم المستخدم أو كلمة المرور غير صحيحة', 401);
  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) return fail('اسم المستخدم أو كلمة المرور غير صحيحة', 401);
  const token = randomToken(), expires = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;
  await env.DB.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(await hash(token), user.id, expires).run();
  await env.DB.prepare('UPDATE users SET last_login=CURRENT_TIMESTAMP WHERE id=?').bind(user.id).run();
  return json({ ok: true, user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar, role: user.role } }, 200, { 'Set-Cookie': cookie('zmn_session', token, 60 * 60 * 24 * 30) });
}
