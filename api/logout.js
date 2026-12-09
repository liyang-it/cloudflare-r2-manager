import { verifyRequest, clearSessionCookie, revokeSession } from './_lib/auth.js';
import { json } from './_lib/http.js';

/** 退出登录：清除 Cookie 并把当前 jti 写入撤销列表，使已泄露 Token 立即失效。 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return json(res, 405, { error: 'Method not allowed' });
  }
  if (!(await verifyRequest(req))) {
    return json(res, 401, { error: 'Unauthorized' });
  }
  await revokeSession(req, res);
  clearSessionCookie(res);
  return json(res, 200, { ok: true });
}
