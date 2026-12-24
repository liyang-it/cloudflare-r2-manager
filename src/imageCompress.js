/**
 * 浏览器本地图片压缩：基于 Canvas 编码，支持 JPEG / PNG / WebP / AVIF（浏览器支持时）。
 * 不上传原图到任何第三方服务；压缩失败或体积无收益时返回原文件。
 */
const SETTINGS_KEY = 'r2-image-compress';

export const DEFAULT_COMPRESS_SETTINGS = {
  enabled: false,
  format: 'image/webp', // auto 保持原格式；其余为指定输出格式
  quality: 0.82,
  maxDimension: 0, // 0 表示不缩放，否则限制最长边
};

const FORMAT_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

/** 读取压缩设置并做字段兜底。 */
export function loadCompressSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_COMPRESS_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      enabled: Boolean(parsed.enabled),
      format: typeof parsed.format === 'string' ? parsed.format : DEFAULT_COMPRESS_SETTINGS.format,
      quality: Number(parsed.quality) > 0 && Number(parsed.quality) <= 1
        ? Number(parsed.quality)
        : DEFAULT_COMPRESS_SETTINGS.quality,
      maxDimension: Number(parsed.maxDimension) >= 0 ? Number(parsed.maxDimension) : 0,
    };
  } catch {
    return { ...DEFAULT_COMPRESS_SETTINGS };
  }
}

/** 持久化压缩设置。 */
export function saveCompressSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // 隐私模式忽略存储失败。
  }
}

/** 检测浏览器是否支持指定 MIME 的 Canvas 编码。 */
function canEncode(mime) {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL(mime).startsWith(`data:${mime}`);
  } catch {
    return false;
  }
}

let supportCache = null;
/** 缓存各输出格式的可用性。 */
function getSupport() {
  if (!supportCache) {
    supportCache = {
      'image/jpeg': canEncode('image/jpeg'),
      'image/png': canEncode('image/png'),
      'image/webp': canEncode('image/webp'),
      'image/avif': canEncode('image/avif'),
    };
  }
  return supportCache;
}

/** 判断文件是否属于可压缩的图片类型（排除 SVG 矢量图）。 */
export function isCompressibleImage(file) {
  return Boolean(file && /^image\//.test(file.type || '') && file.type !== 'image/svg+xml');
}

/** 将 File 解码为 ImageBitmap，失败时回退到 Image 对象。 */
async function decodeImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file);
    } catch {
      // 回退到 <img> 解码。
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('decode failed'));
      el.src = url;
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Canvas 编码为 Blob。 */
function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob),
      mime,
      mime === 'image/png' ? undefined : quality
    );
  });
}

/**
 * 压缩单张图片。返回 { file, compressed, savedBytes } 或 null（表示继续使用原文件）。
 * 输出格式不支持、解码失败、或压缩后反而更大时均返回 null。
 */
export async function compressImage(file, settings = DEFAULT_COMPRESS_SETTINGS) {
  if (!isCompressibleImage(file)) return null;
  const support = getSupport();
  const targetMime = settings.format === 'auto'
    ? (support[file.type] ? file.type : 'image/webp')
    : settings.format;
  if (!support[targetMime]) return null;

  let source;
  try {
    source = await decodeImage(file);
  } catch {
    return null;
  }
  const width = source.width || source.naturalWidth;
  const height = source.height || source.naturalHeight;
  if (!width || !height) return null;

  let targetW = width;
  let targetH = height;
  if (settings.maxDimension > 0 && Math.max(width, height) > settings.maxDimension) {
    const ratio = settings.maxDimension / Math.max(width, height);
    targetW = Math.max(1, Math.round(width * ratio));
    targetH = Math.max(1, Math.round(height * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  // JPEG 无透明通道，先铺白底避免透明区域变黑。
  if (targetMime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.drawImage(source, 0, 0, targetW, targetH);
  if (typeof source.close === 'function') source.close();

  const blob = await canvasToBlob(canvas, targetMime, settings.quality);
  if (!blob || blob.size >= file.size) return null;

  const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
  const ext = FORMAT_EXT[targetMime] || 'img';
  const out = new File([blob], `${baseName}.${ext}`, {
    type: targetMime,
    lastModified: Date.now(),
  });
  return { file: out, savedBytes: file.size - out.size };
}
