/**
 * 全局外观偏好：深色模式与显示密度。
 * 通过 document.documentElement 的 data-theme / data-density 属性驱动 CSS 变量，
 * 在应用挂载前初始化以避免闪烁，并持久化到 localStorage。
 */
import { ref } from 'vue';

const THEME_KEY = 'r2-theme';
const DENSITY_KEY = 'r2-density';

export const theme = ref('dark');
export const density = ref('comfortable');

function read(key, allowed, fallback) {
  try {
    const value = localStorage.getItem(key);
    if (allowed.includes(value)) return value;
  } catch {
    // 忽略存储不可用。
  }
  return fallback;
}

/** 把当前主题与密度同步到根元素。 */
export function applyPrefs() {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme.value;
  document.documentElement.dataset.density = density.value;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme.value === 'dark' ? '#0f172a' : '#f38020';
}

/** 启动时读取并应用偏好，应在 main.js 挂载前调用。 */
export function initPrefs() {
  // 默认夜间模式；用户手动切过的主题会保存在 localStorage，优先沿用。
  theme.value = read(THEME_KEY, ['light', 'dark'], 'dark');
  density.value = read(DENSITY_KEY, ['comfortable', 'compact'], 'comfortable');
  applyPrefs();
}

/** 切换深/浅色主题并持久化。 */
export function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light';
  try {
    localStorage.setItem(THEME_KEY, theme.value);
  } catch {}
  applyPrefs();
}

/** 设置显示密度并持久化。 */
export function setDensity(value) {
  if (!['comfortable', 'compact'].includes(value)) return;
  density.value = value;
  try {
    localStorage.setItem(DENSITY_KEY, value);
  } catch {}
  applyPrefs();
}

/** 切换舒适/紧凑密度。 */
export function toggleDensity() {
  setDensity(density.value === 'comfortable' ? 'compact' : 'comfortable');
}
