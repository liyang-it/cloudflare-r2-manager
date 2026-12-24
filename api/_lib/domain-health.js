/**
 * 自定义域名健康探测。
 * 使用 HEAD → GET Range 回退降低流量；8 秒超时并把网络异常分类，便于前端展示具体原因。
 */
const TIMEOUT_MS = 8000;

/** 带 8 秒超时的 fetch 包装，避免域名探测长时间挂起。 */
async function requestWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, {
      redirect: 'manual',
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

/** 把网络异常分类为 timeout、certificate、dns、refused 或 network。 */
function classifyError(err) {
  if (err?.name === 'AbortError') return 'timeout';
  const code = String(err?.cause?.code || err?.code || '');
  if (code.includes('CERT') || code.includes('TLS') || code.includes('SSL')) {
    return 'certificate';
  }
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') return 'dns';
  if (code === 'ECONNREFUSED') return 'refused';
  return 'network';
}

/** 并发探测域名可用性，返回状态、跳转位置与错误分类。 */
export async function checkDomains(domains) {
  return Promise.all(
    domains.map(async (domain) => {
      const target = `${domain.replace(/\/+$/, '')}/`;
      try {
        let response = await requestWithTimeout(target, { method: 'HEAD' });
        if (response.status === 405 || response.status === 501) {
          response = await requestWithTimeout(target, {
            method: 'GET',
            headers: { Range: 'bytes=0-0' },
          });
        }
        const status = response.status;
        const location = response.headers.get('location') || '';
        let level = 'error';
        if (status >= 200 && status < 400) level = 'ok';
        // 公开桶根路径通常不允许列出对象，403 说明域名与证书可达，属于预期结果。
        else if (status === 403) level = 'ok';
        else if (status >= 400 && status < 500) level = 'warn';

        return {
          domain,
          url: target,
          status,
          ok: level === 'ok',
          level,
          error: '',
          location,
        };
      } catch (err) {
        return {
          domain,
          url: target,
          status: 0,
          ok: false,
          level: 'error',
          error: classifyError(err),
          location: '',
        };
      }
    })
  );
}
