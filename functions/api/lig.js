import {jsonResponse} from '../_lib/kick.js';
export async function onRequestGet({env,data}) {
  const snapshot=await env.KAZ_LIG.get('lig',{type:'json',cacheTtl:300});
  return jsonResponse({live:data.durum.live,snapshot});
}
