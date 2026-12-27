import { json, hash, cookie } from '../_shared.js';
export async function onRequestPost({ request, env }) {
 const token=(request.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('zmn_session='))?.slice(12);
 if(token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await hash(token)).run();
 return json({ok:true},200,{'Set-Cookie':cookie('zmn_session','',0)});
}
