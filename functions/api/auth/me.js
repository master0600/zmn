import { json, currentUser } from '../_shared.js';
export async function onRequestGet({ request, env }) { return json({user:await currentUser(request,env)}); }
