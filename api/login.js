import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import config from './_lib/config.js';
import {
  signToken,
  setSessionCookie,
  loginGuardStatus,
  recordLoginFailure,
  clearLoginGuard,
} from './_lib/auth.js';
import { json, readJson } from './_lib/http.js';

/**
 * 登录接口。失败次数写入签名 Cookie，连续失败后短暂锁定；
 * 成功后清除失败计数，避免误伤正常管理员。
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return json(res, 405, { error: 'Method not allowed' });
  }

  const guarded = loginGuardStatus(req);
  if (guarded) {
    res.setHeader('Retry-After', String(guarded.retryAfter));
    return json(res, 429, { error: 'LOGIN_TOO_MANY' });
  }

  let body;
  try {
    body = await readJson(req);
  } catch {
    return json(res, 400, { error: 'Invalid request' });
  }

  const { username, password } = body;
  let passwordOk = false;
  if (username === config.auth.username && typeof password === 'string') {
    if (typeof config.auth.password === 'string' && config.auth.password) {
      const input = Buffer.from(password);
      const expected = Buffer.from(config.auth.password);
      passwordOk =
        input.length === expected.length &&
        crypto.timingSafeEqual(input, expected);
    } else if (config.auth.passwordHash) {
      passwordOk = bcrypt.compareSync(password, config.auth.passwordHash);
    }
  }

  if (!passwordOk) {
    const locked = recordLoginFailure(req, res);
    if (locked) {
      res.setHeader('Retry-After', String(locked.retryAfter));
      return json(res, 429, { error: 'LOGIN_TOO_MANY' });
    }
    return json(res, 401, { error: 'Invalid username or password' });
  }

  const token = await signToken(username);
  clearLoginGuard(res);
  setSessionCookie(res, token);
  return json(res, 200, { ok: true });
}
