import { json, fail, hash, randomToken, clean, passwordHash } from '../_shared.js';

const getToken = (request) => new URL(request.url).searchParams.get('token') || '';

export async function onRequestPost({ request, env }) {
  try {
    let d;
    try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
    const identifier = clean(d.login || d.email || '', 160);
    if (!identifier) return fail('البريد الإلكتروني أو اسم المستخدم مطلوب');
    const user = await env.DB.prepare('SELECT id, username, email FROM users WHERE email=? COLLATE NOCASE OR username=? COLLATE NOCASE').bind(identifier, identifier).first();
    if (!user) return json({ ok: true, message: 'إذا كان الحساب موجوداً، سيتم إرسال رابط الاستعادة' });
    const token = randomToken(), expires = Math.floor(Date.now() / 1000) + 60 * 60 * 24;
    await env.DB.batch([
      env.DB.prepare('DELETE FROM password_resets WHERE user_id=?').bind(user.id),
      env.DB.prepare('INSERT INTO password_resets(code_hash,token,user_id,expires_at) VALUES(?,?,?,?)').bind(await hash(token), token, user.id, expires)
    ]);
    return json({ ok: true, message: 'إذا كان الحساب موجوداً، سيتم إرسال رابط الاستعادة' });
  } catch (error) {
    console.error('Password recovery request failed:', error);
    return fail('خدمة الاستعادة غير جاهزة في قاعدة البيانات. طبّق ترحيلات D1 قبل إعادة المحاولة.', 503);
  }
}

export async function onRequestGet({ request, env }) {
  try {
    const token = getToken(request);
    if (!token) return fail('أدخل رمز الاستعادة', 400);
    const tokenHash = await hash(token);
    const row = await env.DB.prepare('SELECT user_id, expires_at FROM password_resets WHERE code_hash=?').bind(tokenHash).first();
    if (!row) return fail('الرمز غير صالح أو مستخدم', 404);
    if (Math.floor(Date.now() / 1000) > row.expires_at) {
      await env.DB.prepare('DELETE FROM password_resets WHERE code_hash=?').bind(tokenHash).run();
      return fail('انتهت صلاحية الرمز؛ اطلب رمزاً جديداً', 410);
    }
    return json({ valid: true });
  } catch (error) {
    console.error('Password recovery verification failed:', error);
    return fail('خدمة الاستعادة غير جاهزة في قاعدة البيانات. طبّق ترحيلات D1 قبل إعادة المحاولة.', 503);
  }
}

export async function onRequestPut({ request, env }) {
  try {
    const token = getToken(request);
    if (!token) return fail('أدخل رمز الاستعادة', 400);
    let d;
    try { d = await request.json(); } catch { return fail('بيانات الطلب غير صالحة'); }
    const password = String(d.password || '');
    if (password.length < 10 || password.length > 128) return fail('كلمة المرور يجب أن لا تقل عن 10 أحرف');
    const tokenHash = await hash(token);
    const row = await env.DB.prepare('SELECT user_id, expires_at FROM password_resets WHERE code_hash=?').bind(tokenHash).first();
    if (!row) return fail('الرمز غير صالح أو مستخدم', 404);
    if (Math.floor(Date.now() / 1000) > row.expires_at) {
      await env.DB.prepare('DELETE FROM password_resets WHERE code_hash=?').bind(tokenHash).run();
      return fail('انتهت صلاحية الرمز؛ اطلب رمزاً جديداً', 410);
    }
    const pHash = await passwordHash(password);
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET password_hash=? WHERE id=?').bind(pHash, row.user_id),
      env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(row.user_id),
      env.DB.prepare('DELETE FROM password_resets WHERE user_id=?').bind(row.user_id)
    ]);
    return json({ ok: true, message: 'تم تحديث كلمة المرور بنجاح' });
  } catch (error) {
    console.error('Password recovery update failed:', error);
    return fail('تعذّر تحديث كلمة المرور بسبب إعداد قاعدة البيانات. طبّق ترحيلات D1 ثم أعد المحاولة.', 503);
  }
}
