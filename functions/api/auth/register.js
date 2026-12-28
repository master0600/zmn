import { json, fail, id, clean, passwordHash, randomToken, hash, cookie } from '../_shared.js';

export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
  const username = clean(d.username, 24), email = clean(d.email, 160).toLowerCase(), password = String(d.password || '');
  if (!/^[\p{L}\p{N}_]{3,24}$/u.test(username)) return fail('اسم المستخدم يجب أن يكون من 3 إلى 24 حرفاً أو رقماً أو شرطة سفلية');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('يرجى إدخال بريد إلكتروني صحيح');
  if (password.length < 10 || password.length > 128) return fail('كلمة المرور يجب أن لا تقل عن 10 أحرف');
  const exists = await env.DB.prepare('SELECT id FROM users WHERE username=? COLLATE NOCASE OR email=? COLLATE NOCASE').bind(username, email).first();
  if (exists) return fail('اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل', 409);
  const userId = id(), pHash = await passwordHash(password);
  await env.DB.prepare('INSERT INTO users(id,username,email,password_hash) VALUES(?,?,?,?)').bind(userId, username, email, pHash).run();
  const token = randomToken(), expires = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;
  await env.DB.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(await hash(token), userId, expires).run();
  return json({ ok: true, user: { id: userId, username, email, role: 'user' } }, 201, { 'Set-Cookie': cookie('zmn_session', token, 60 * 60 * 24 * 30) });
}
