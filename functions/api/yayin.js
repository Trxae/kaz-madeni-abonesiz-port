import {yayin} from '../_lib/yayin.js';
import {jsonResponse} from '../_lib/kick.js';
export async function onRequestGet({env}) {
  return jsonResponse(await yayin(env));
}
