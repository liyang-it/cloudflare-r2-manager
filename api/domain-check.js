import { getCustomDomains } from './_lib/domains.js';
import { checkDomains } from './_lib/domain-health.js';
import { resolveBucket } from './_lib/r2.js';
import { verifyRequest } from './_lib/auth.js';
import { json } from './_lib/http.js';

/** 域名检测入口：按当前桶配置返回各自定义域名的健康状态。 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return json(res, 405, { error: 'Method not allowed' });
  }
  if (!(await verifyRequest(req))) {
    return json(res, 401, { error: 'Unauthorized' });
  }

  try {
    const url = new URL(req.url, 'http://localhost');
    const bucket = resolveBucket(url.searchParams.get('bucket'));
    if (!bucket) {
      return json(res, 400, { error: 'INVALID_BUCKET' });
    }
    const results = await checkDomains(getCustomDomains(bucket));
    return json(res, 200, { results });
  } catch (err) {
    return json(res, 500, { error: err.message });
  }
}
