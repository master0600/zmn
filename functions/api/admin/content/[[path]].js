const json=(d,s=200)=>Response.json(d,{status:s});
export async function onRequestDelete({request,env,params}){if(!env.ADMIN_KEY||request.headers.get('x-admin-key')!==env.ADMIN_KEY)return json({error:'Unauthorized'},401);const id=decodeURIComponent(params.path||'');if(!id)return json({error:'Missing id'},400);await env.DB.prepare('DELETE FROM content WHERE id=?').run(id);return json({ok:true})}
