/** 把配置里的自定义域名（字符串或对象）规范化为当前桶可用的 URL 列表。 */
import config from './config.js';

/** 按桶解析配置中的自定义域名，统一去掉结尾斜杠。 */
export function getCustomDomains(bucket) {
  const raw = config.r2?.customDomains ?? config.r2?.customDomain ?? [];
  const entries = Array.isArray(raw) ? raw : [raw];
  return entries
    .map((entry) => {
      if (typeof entry === 'string') return { bucket: '', url: entry.trim() };
      if (entry && typeof entry === 'object') {
        return {
          bucket: typeof entry.bucket === 'string' ? entry.bucket : '',
          url: String(entry.url || entry.domain || '').trim(),
        };
      }
      return { bucket: '', url: '' };
    })
    .filter((item) => item.url && (!item.bucket || item.bucket === bucket))
    .map((item) => item.url.replace(/\/+$/, ''));
}
