/**
 * 生成 PWA 所需的 192/512 PNG 图标（无第三方依赖，直接用 zlib 编码）。
 * 图案与 public/favicon.svg 一致：橙色圆角方块 + 白色云朵/箭头。
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ORANGE = [243, 128, 32, 255];
const WHITE = [255, 255, 255, 255];
const TRANSPARENT = [0, 0, 0, 0];

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(size, pixels) {
  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y += 1) {
    raw[y * (stride + 1)] = 0; // filter: none
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** 在 0..1 归一化坐标上判断像素是否属于白色云朵或箭头笔画。 */
function isWhiteGlyph(x, y) {
  const dist = (ax, ay, bx, by) => Math.hypot(x - ax, y - ay);
  const seg = (ax, ay, bx, by, w) => {
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
    return dist(ax + t * dx, ay + t * dy, x, y) <= w;
  };
  // 云朵弧：中心 (0.44, 0.5)、半径 0.17 的 C 形，右侧开口
  const r = 0.17;
  const cx = 0.44;
  const cy = 0.5;
  const angle = Math.atan2(y - cy, x - cx);
  const onArc = Math.abs(dist(cx, cy, x, y) - r) <= 0.038;
  // 开口朝向正右方 ±55°
  const a = Math.abs(angle);
  if (onArc && a > 0.95) return true;
  // 右向箭头，位于云朵开口内侧
  if (seg(0.36, 0.5, 0.66, 0.5, 0.036)) return true;
  if (seg(0.57, 0.41, 0.66, 0.5, 0.036)) return true;
  if (seg(0.57, 0.59, 0.66, 0.5, 0.036)) return true;
  return false;
}

function renderIcon(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const radius = size * 0.22;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      // 圆角矩形裁切
      const cx = Math.max(radius, Math.min(size - radius, x + 0.5));
      const cy = Math.max(radius, Math.min(size - radius, y + 0.5));
      const inside = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= radius;
      const idx = (y * size + x) * 4;
      const color = !inside
        ? TRANSPARENT
        : isWhiteGlyph((x + 0.5) / size, (y + 0.5) / size)
          ? WHITE
          : ORANGE;
      pixels[idx] = color[0];
      pixels[idx + 1] = color[1];
      pixels[idx + 2] = color[2];
      pixels[idx + 3] = color[3];
    }
  }
  return encodePng(size, pixels);
}

const outDir = path.resolve('public');
for (const size of [192, 512]) {
  fs.writeFileSync(path.join(outDir, `icon-${size}.png`), renderIcon(size));
}
console.log('PWA icons generated');
