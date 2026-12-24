/**
 * 分享链接工具：二维码（qrcode-generator）、Markdown、HTML 格式。
 * 二维码以 data:image/svg+xml 形式输出，可直接作为 <img> 的 src 显示或下载。
 */
import qrcode from 'qrcode-generator';

/** 生成二维码 data URL（SVG）；失败时返回空串。 */
export function qrDataUrl(text, cellSize = 4) {
  try {
    const qr = qrcode(0, 'M');
    qr.addData(String(text));
    qr.make();
    const svg = qr.createSvgTag({ cellSize, margin: 2, scalable: true });
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  } catch {
    return '';
  }
}

/** HTML 文本转义，避免链接或文件名破坏标签结构。 */
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 生成 Markdown 链接：[文件名](URL)。 */
export function markdownLink(name, url) {
  const safeName = String(name).replace(/[\[\]]/g, '\\$&');
  return `[${safeName}](${url})`;
}

/** 生成 HTML 链接：<a href="URL">文件名</a>。 */
export function htmlLink(name, url) {
  return `<a href="${escapeHtml(url)}">${escapeHtml(name)}</a>`;
}
