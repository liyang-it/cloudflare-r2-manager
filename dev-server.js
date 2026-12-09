import http from 'node:http';
import os from 'node:os';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const API_ROUTES = ['login', 'logout', 'me', 'buckets', 'objects', 'presign', 'preview', 'domain-check'];

/** 把请求 Cookie 头解析为键值对象。 */
function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

/** 获取本机局域网 IPv4 地址，便于手机访问开发服务。 */
function getLanAddresses() {
  const nets = os.networkInterfaces();
  const result = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) result.push(net.address);
    }
  }
  return result;
}

let vite;

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  // 与 vercel.json 保持一致，本地开发也能复现生产安全策略（HTTP 下 HSTS 由浏览器忽略）
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; img-src 'self' data: blob: https:; media-src 'self' blob: https:; frame-src https:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' https:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'"
  );

  const path = new URL(req.url, 'http://localhost').pathname;
  const match = path.match(/^\/api\/([^/]+)$/);
  if (match && API_ROUTES.includes(match[1])) {
    req.cookies = parseCookies(req.headers.cookie);
    try {
      const mod = await import(`./api/${match[1]}.js?t=${Date.now()}`);
      await mod.default(req, res);
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }
  vite.middlewares(req, res);
});

vite = await createViteServer({
  server: {
    middlewareMode: true,
    hmr: { server },
  },
  appType: 'spa',
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`R2 Manager running:`);
  console.log(`  Local:   http://localhost:${PORT}`);
  for (const ip of getLanAddresses()) {
    console.log(`  Network: http://${ip}:${PORT}`);
  }
});
