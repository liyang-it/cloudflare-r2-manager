/** 按当前语言统一格式化时间，空值与非法日期返回占位符。 */
export function formatDateTime(value, locale) {
  if (!value) return '-';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  const intl = { zh: 'zh-CN', zh_TW: 'zh-TW', en: 'en-US', ja: 'ja-JP' }[locale] || 'zh-CN';
  return date.toLocaleString(intl, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
