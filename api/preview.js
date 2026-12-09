import { GetObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { s3, resolveBucket } from './_lib/r2.js';
import { verifyRequest } from './_lib/auth.js';
import { json } from './_lib/http.js';

/**
 * 文本/代码/JSON 预览接口。
 * 图片预览已改为预签名直链，避免 Vercel 响应体限制；本接口只返回小体积文本。
 * 文本以 JSON 包装返回，不会出现 HTML 注入；响应头仍保留 nosniff 与 sandbox。
 */
const MAX_TEXT_BYTES = 2 * 1024 * 1024;

const MIME_BY_EXT = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  bmp: 'image/bmp',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
};

const TEXT_EXTS = new Set([
  'txt', 'text', 'md', 'markdown', 'json', 'jsonc', 'js', 'mjs', 'cjs', 'ts', 'tsx',
  'jsx', 'vue', 'html', 'htm', 'css', 'scss', 'less', 'py', 'java', 'go', 'rs', 'c',
  'cpp', 'h', 'hpp', 'cs', 'php', 'rb', 'sh', 'bash', 'zsh', 'yml', 'yaml', 'toml',
  'ini', 'xml', 'sql', 'csv', 'log', 'env', 'properties', 'dockerfile', 'gitignore',
]);

/** 按扩展名或 Content-Type 判断是否为图片。 */
function isImage(key, contentType) {
  const ext = key.split('.').pop()?.toLowerCase();
  if (MIME_BY_EXT[ext]) return true;
  return typeof contentType === 'string' && contentType.startsWith('image/');
}

/** 按扩展名或 Content-Type 判断是否为可预览文本/代码/JSON。 */
function isText(key, contentType) {
  const ext = key.split('.').pop()?.toLowerCase();
  if (TEXT_EXTS.has(ext)) return true;
  return /^(text\/|application\/(json|xml|javascript|x-javascript|yaml|toml|x-sh|x-yaml))/i.test(
    contentType || ''
  );
}

/** 文本预览入口：返回 JSON 包装内容，并保留小图二进制兼容分支。 */
export default async function handler(req, res) {
  if (!(await verifyRequest(req))) {
    return json(res, 401, { error: 'Unauthorized' });
  }
  if (req.method !== 'GET') {
    return json(res, 405, { error: 'Method not allowed' });
  }

  const url = new URL(req.url, 'http://localhost');
  const bucket = resolveBucket(url.searchParams.get('bucket'));
  if (!bucket) return json(res, 400, { error: 'INVALID_BUCKET' });
  const key = url.searchParams.get('key');
  if (!key) return json(res, 400, { error: 'key is required' });

  try {
    const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    const contentType = head.ContentType || '';
    const ext = key.split('.').pop()?.toLowerCase();
    const text = isText(key, contentType);
    const image = !text && isImage(key, contentType);

    if (!text && !image) {
      return json(res, 415, { error: 'PREVIEW_NOT_SUPPORTED' });
    }
    if (head.ContentLength > MAX_TEXT_BYTES) {
      return json(res, 413, { error: 'PREVIEW_TOO_LARGE' });
    }

    const out = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const chunks = [];
    for await (const chunk of out.Body) chunks.push(chunk);
    const body = Buffer.concat(chunks);

    res.setHeader('Cache-Control', 'private, max-age=300');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; style-src 'unsafe-inline'; sandbox"
    );

    if (image) {
      res.statusCode = 200;
      res.setHeader('Content-Type', MIME_BY_EXT[ext] || contentType);
      res.setHeader('Content-Length', String(body.length));
      res.setHeader('Content-Disposition', 'inline');
      res.end(body);
      return;
    }

    // 二进制内容可能伪装成 .txt，出现 NUL 字节时拒绝预览。
    if (body.subarray(0, Math.min(body.length, 8192)).includes(0)) {
      return json(res, 415, { error: 'PREVIEW_NOT_SUPPORTED' });
    }
    return json(res, 200, {
      key,
      size: body.length,
      contentType: contentType || 'text/plain',
      text: body.toString('utf8'),
    });
  } catch (err) {
    const notFound = err?.name === 'NotFound' || err?.$metadata?.httpStatusCode === 404;
    return json(res, notFound ? 404 : 500, {
      error: notFound ? 'OBJECT_NOT_FOUND' : err.message,
    });
  }
}
