import {jsonResponse} from '../_lib/kick.js';
export function onRequestGet({data}) {
  return jsonResponse({ok:true,live:data.durum.live});
}
