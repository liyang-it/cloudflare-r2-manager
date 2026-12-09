import { verifyRequest } from './_lib/auth.js';
import { json } from './_lib/http.js';

/** 鉴权探针：前端路由守卫用它判断会话是否仍然有效。 */
export default async function handler(req, res) {
  if (!(await verifyRequest(req))) {
    return json(res, 401, { error: 'Unauthorized' });
  }
  return json(res, 200, { ok: true });
}
