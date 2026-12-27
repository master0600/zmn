export async function onRequestGet({env}) {
  if (!env.DB) return Response.json({items:[]});
  const {results=[]}=await env.DB.prepare('SELECT * FROM content ORDER BY created_at DESC').all();
  return Response.json({items:results.map(x=>({...x,year:Number(x.year)}))}, {headers:{'Cache-Control':'public, max-age=60'}});
}
