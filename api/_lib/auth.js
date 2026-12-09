import { SignJWT, jwtVerify } from 'jose';
import crypto from 'node:crypto';
import config from './config.js';

/**
 * 会话与登录防护。
 * - JWT 使用 HttpOnly Cookie 承载，附带 jti，退出时写入撤销列表 Cookie，实现服务端可感知的撤销。
 * - 登录失败计数同样写入签名 Cookie：Serverless 无状态环境下无需数据库即可跨实例限流。
 * 所有辅助 Cookie 均带 HMAC 签名，客户端篡改会导致校验失败。
 */
const secret = new TextEncoder().encode(config.auth.sessionSecret);
const cookieKey = crypto.createHash('sha256').update(config.auth.sessionSecret).digest();
const COOKIE_NAME = 'r2_session';
const GUARD_COOKIE = 'r2_guard';
const REVOKED_COOKIE = 'r2_revoked';
const MAX_AGE = 60 * 60 * 24 * 7;
const GUARD_MAX_AGE = 15 * 60;
const MAX_FAILS = 5;
const LOCK_MS = 60 * 1000;
const MAX_REVOKED = 32;

/** 生产环境为会话 Cookie 追加 Secure 标记。 */
function secureFlag() {
  return process.env.NODE_ENV === 'production' ? '; Secure' : '';
}

/** 追加 Set-Cookie 头，并兼容已有单个或多个 Cookie 值。 */
function appendSetCookie(res, value) {
  const existing = res.getHeader?.('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', value);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, value]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), value]);
  }
}

/** 从请求 Cookie 头中读取指定名称的值。 */
function getCookie(req, name) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}

/** 用服务端密钥对 Cookie 载荷做 HMAC 签名，生成防篡改字符串。 */
function signValue(value) {
  const payload = Buffer.from(JSON.stringify(value)).toString('base64url');
  const signature = crypto.createHmac('sha256', cookieKey).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

/** 校验 HMAC 签名并解析签名 Cookie；篡改或格式错误返回 null。 */
function readSigned(value) {
  if (typeof value !== 'string') return null;
  const [payload, signature] = value.split('.');
  if (!payload || !signature) return null;
  const expected = crypto.createHmac('sha256', cookieKey).update(payload).digest('base64url');
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

/** 签发 7 天有效的 JWT，附带唯一 jti 以支持退出撤销。 */
export async function signToken(username) {
  return new SignJWT({ sub: username, jti: crypto.randomUUID() })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}

/** 校验 JWT 签名、有效期与账号，失败返回 null。 */
async function verifyToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload.sub === config.auth.username ? payload : null;
  } catch {
    return null;
  }
}

/** 从请求 Cookie 中读取会话 Token。 */
function getToken(req) {
  return getCookie(req, COOKIE_NAME);
}

/** 读取并解析已撤销会话的 jti 列表。 */
function getRevoked(req) {
  const value = readSigned(getCookie(req, REVOKED_COOKIE));
  if (!Array.isArray(value)) return [];
  const now = Math.floor(Date.now() / 1000);
  return value.filter((item) => item && typeof item.jti === 'string' && item.exp > now).slice(-MAX_REVOKED);
}

/** 供所有受保护接口使用：校验签名、账号与撤销列表。 */
export async function verifyRequest(req) {
  const payload = await verifyToken(getToken(req));
  if (!payload) return false;
  return !getRevoked(req).some((item) => item.jti === payload.jti);
}

/** 生成 Cookie 的 Max-Age、SameSite、Path 与 Secure 属性。 */
function cookieFlags(maxAge, sameSite = 'Lax') {
  return `HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=${sameSite}${secureFlag()}`;
}

/** 写入 HttpOnly 会话 Cookie。 */
export function setSessionCookie(res, token) {
  appendSetCookie(res, `${COOKIE_NAME}=${token}; ${cookieFlags(MAX_AGE)}`);
}

/** 清除会话 Cookie。 */
export function clearSessionCookie(res) {
  appendSetCookie(res, `${COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax${secureFlag()}`);
}

/** 退出登录时把当前 jti 写入撤销列表，已泄露的 Token 也会被拒绝。 */
export async function revokeSession(req, res) {
  const payload = await verifyToken(getToken(req));
  if (!payload?.jti) return;
  const revoked = getRevoked(req);
  revoked.push({ jti: payload.jti, exp: payload.exp || Math.floor(Date.now() / 1000) + MAX_AGE });
  appendSetCookie(
    res,
    `${REVOKED_COOKIE}=${signValue(revoked.slice(-MAX_REVOKED))}; ${cookieFlags(MAX_AGE, 'Strict')}`
  );
}

/** 读取并解析登录失败计数。 */
function getGuard(req) {
  const value = readSigned(getCookie(req, GUARD_COOKIE));
  if (!value || typeof value.fails !== 'number') return { fails: 0, firstAt: 0, lockedUntil: 0 };
  return {
    fails: Number.isFinite(value.fails) ? value.fails : 0,
    firstAt: Number(value.firstAt) || 0,
    lockedUntil: Number(value.lockedUntil) || 0,
  };
}

/** 返回锁定状态；未锁定时返回 null。 */
export function loginGuardStatus(req) {
  const state = getGuard(req);
  const now = Date.now();
  if (state.lockedUntil > now) {
    return { locked: true, retryAfter: Math.ceil((state.lockedUntil - now) / 1000) };
  }
  return null;
}

/** 记录一次登录失败，达到阈值后锁定并写入签名 Cookie。 */
export function recordLoginFailure(req, res) {
  const state = getGuard(req);
  const now = Date.now();
  if (state.lockedUntil && state.lockedUntil <= now) {
    state.fails = 0;
    state.firstAt = 0;
    state.lockedUntil = 0;
  }
  if (!state.firstAt || now - state.firstAt > GUARD_MAX_AGE * 1000) {
    state.firstAt = now;
    state.fails = 0;
  }
  state.fails += 1;
  if (state.fails >= MAX_FAILS) state.lockedUntil = now + LOCK_MS;
  appendSetCookie(
    res,
    `${GUARD_COOKIE}=${signValue(state)}; ${cookieFlags(GUARD_MAX_AGE, 'Strict')}`
  );
  return state.lockedUntil > now
    ? { locked: true, retryAfter: Math.ceil((state.lockedUntil - now) / 1000) }
    : null;
}

/** 登录成功后清除失败计数 Cookie。 */
export function clearLoginGuard(res) {
  appendSetCookie(res, `${GUARD_COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict${secureFlag()}`);
}
