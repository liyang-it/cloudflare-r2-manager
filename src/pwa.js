/**
 * PWA 安装提示与 Service Worker 注册。
 * 仅在生产环境注册 SW，避免开发时缓存干扰热更新。
 */
import { ref } from 'vue';
import { t } from './i18n';

export const installPrompt = ref(null);
export const swRegistered = ref(false);

/** 监听浏览器安装提示事件，供界面提供「安装到桌面」入口。 */
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt.value = e;
  });
  window.addEventListener('appinstalled', () => {
    installPrompt.value = null;
  });
}

/** 触发浏览器安装流程。 */
export async function promptInstall() {
  const prompt = installPrompt.value;
  if (!prompt) return false;
  prompt.prompt();
  const { outcome } = await prompt.userChoice;
  installPrompt.value = null;
  return outcome === 'accepted';
}

/** 注册 Service Worker（仅生产环境）。 */
export function registerSw() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('/sw.js').then(() => {
    swRegistered.value = true;
  }).catch(() => {
    // 注册失败不影响正常使用。
  });
}

/** 供界面读取的安装按钮标题。 */
export function installLabel() {
  return t('installApp');
}
