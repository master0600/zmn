import { json, fail, requireAdmin } from '../../_shared.js';
export async function onRequestDelete({request,env,params}) { const denied=requireAdmin(request,env);if(denied)return denied;const id=decodeURIComponent(params.id||'');if(!id)return fail('المعرف مطلوب');await env.DB.prepare('DELETE FROM content WHERE id=?').bind(id).run();return json({ok:true}); }
