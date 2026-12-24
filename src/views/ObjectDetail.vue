<template>
  <div class="detail-page">
    <header class="topbar">
      <div class="topbar-left">
        <img class="topbar-icon" src="/favicon.ico" alt="" />
        <span class="topbar-title">{{ t('appName') }}</span>
        <span class="topbar-divider"></span>
        <span class="topbar-sub">{{ t('console') }}</span>
      </div>
      <div class="topbar-right">
        <button v-if="installPrompt" class="topbar-btn" @click="promptInstall" :title="t('installApp')">
          <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
          </svg>
        </button>
        <button class="topbar-btn" @click="toggleTheme" :title="t('toggleTheme')" :aria-label="t('toggleTheme')">
          <svg v-if="theme === 'light'" viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          </svg>
          <svg v-else viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
        </button>
        <button class="topbar-btn" @click="toggleDensity" :title="t('toggleDensity')" :aria-label="t('toggleDensity')">
          <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M4 6h16M4 12h16M4 18h16" /><path v-if="density === 'comfortable'" d="M4 9h16M4 15h16" opacity=".45" />
          </svg>
        </button>
        <select class="topbar-btn lang-select" v-model="locale" @change="setLocale(locale)" :title="t('language')" :aria-label="t('language')">
          <option v-for="item in AVAILABLE_LOCALES" :key="item.code" :value="item.code">{{ item.label }}</option>
        </select>
        <button class="topbar-btn" @click="goHome">{{ t('backToList') }}</button>
      </div>
    </header>

    <main class="detail-main">
      <div class="detail-header">
        <div class="detail-title-row">
          <div>
            <div class="breadcrumb-line">
              <a href="#" @click.prevent="goHome">{{ bucket }}</a>
              <span> / </span>
              <span>{{ key }}</span>
            </div>
            <h1>{{ fileName }} <button class="copy-btn" @click="copyText(key)" :title="t('copyKey')" :aria-label="t('copyKey')">⧉</button></h1>
          </div>
          <div class="detail-actions">
            <button class="btn" @click="handleDownload">
              <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
              {{ t('download') }}
            </button>
            <button class="btn btn-danger" @click="handleDelete">
              <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>
              {{ t('delete') }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="error" class="alert-error">
        <span class="alert-icon">!</span>
        <span>{{ error }}</span>
        <button class="alert-retry" @click="loadDetail">{{ t('retry') }}</button>
      </div>
      <div v-if="loading" class="detail-loading">{{ t('loading') }}</div>

      <template v-else-if="detail">
        <section class="panel">
          <h2 class="panel-title">{{ t('objectInfo') }}</h2>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">{{ t('created') }}</span>
              <span class="info-value">{{ formatTime(detail.lastModified) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">{{ t('type') }}</span>
              <span class="info-value">{{ detail.contentType }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">{{ t('storageClass') }}</span>
              <span class="info-value">{{ detail.storageClass }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">{{ t('size') }}</span>
              <span class="info-value">{{ formatSize(detail.size) }}</span>
            </div>
          </div>
        </section>

        <section class="panel">
          <h2 class="panel-title">{{ t('accessLinks') }}</h2>

          <div class="link-section">
            <h3 class="link-section-title">{{ t('customDomainSection') }}</h3>
            <template v-if="customUrls.length">
              <div v-for="item in customUrls" :key="item.url" class="info-row link-row">
                <span class="link-tag">{{ t('linkTagCustomDomain') }}</span>
                <div class="url-value">
                  <a :href="item.url" target="_blank" rel="noopener">{{ item.url }}</a>
                  <button class="copy-btn" @click="openQrDialog(item.url)" :title="t('shareQr')" :aria-label="t('shareQr')">▣</button>
                  <button class="copy-btn" @click="copyText(markdownLink(fileName, item.url))" :title="t('copyMarkdown')" :aria-label="t('copyMarkdown')">MD</button>
                  <button class="copy-btn" @click="copyText(htmlLink(fileName, item.url))" :title="t('copyHtml')" :aria-label="t('copyHtml')">HTML</button>
                  <button class="copy-btn" @click="copyText(item.url)" :title="t('copyUrl')" :aria-label="t('copyUrl')">⧉</button>
                </div>
              </div>
            </template>
            <div v-else class="info-row">
              <span class="empty-meta">{{ t('noAccessLinks') }}</span>
            </div>
          </div>

          <div class="link-section">
            <h3 class="link-section-title">{{ t('s3Section') }}</h3>
            <div class="link-hint">{{ t('s3LinkHint') }}</div>
            <div v-if="s3Url" class="info-row link-row">
              <span class="link-tag">{{ t('linkTagS3') }}</span>
              <div class="url-value">
                <a :href="s3Url" target="_blank" rel="noopener">{{ s3Url }}</a>
                <button class="copy-btn" @click="openQrDialog(s3Url)" :title="t('shareQr')" :aria-label="t('shareQr')">▣</button>
                <button class="copy-btn" @click="copyText(markdownLink(fileName, s3Url))" :title="t('copyMarkdown')" :aria-label="t('copyMarkdown')">MD</button>
                <button class="copy-btn" @click="copyText(htmlLink(fileName, s3Url))" :title="t('copyHtml')" :aria-label="t('copyHtml')">HTML</button>
                <button class="copy-btn" @click="copyText(s3Url)" :title="t('copyUrl')" :aria-label="t('copyUrl')">⧉</button>
              </div>
            </div>
            <div v-else class="info-row">
              <span class="empty-meta">{{ s3Error || t('loading') }}</span>
            </div>
          </div>
        </section>

        <section v-if="previewType !== 'none'" class="panel">
          <h2 class="panel-title">{{ t('objectPreview') }}</h2>
          <div v-if="previewType === 'image' && previewUrl && !previewFailed" class="preview-box">
            <img :src="previewUrl" :alt="fileName" @error="previewFailed = true" />
          </div>
          <div v-else-if="previewType === 'audio' && mediaUrl && !previewFailed" class="preview-box">
            <audio :src="mediaUrl" controls preload="metadata" @error="previewFailed = true"></audio>
          </div>
          <div v-else-if="previewType === 'video' && mediaUrl && !previewFailed" class="preview-box">
            <video :src="mediaUrl" controls preload="metadata" @error="previewFailed = true"></video>
          </div>
          <div v-else-if="previewType === 'pdf' && mediaUrl && !previewFailed" class="preview-box preview-pdf">
            <iframe :src="mediaUrl" :title="fileName" @error="previewFailed = true"></iframe>
          </div>
          <div v-else-if="previewType === 'text' && previewText !== null && !previewFailed" class="text-preview">
            <div class="text-preview-head">
              <span class="text-lang">{{ previewLanguage }}</span>
              <button v-if="previewLanguage === 'json'" class="btn" @click="prettyJson = !prettyJson">
                {{ prettyJson ? t('rawJson') : t('formatJson') }}
              </button>
              <button class="btn" @click="copyText(displayPreviewText)">{{ t('copyContent') }}</button>
            </div>
            <pre class="code-preview"><code>{{ displayPreviewText }}</code></pre>
          </div>
          <div v-else-if="previewFailed" class="no-preview">
            <p>{{ t('previewFailed') }}</p>
            <button class="btn" @click="retryPreview">{{ t('retry') }}</button>
          </div>
          <div v-else class="no-preview">{{ t('loading') }}</div>
        </section>
      </template>
    </main>
  </div>
</template>

<script setup>
import { computed, h, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { t, locale, toggleLocale, setLocale, AVAILABLE_LOCALES } from '../i18n';
import { theme, density, toggleTheme, toggleDensity } from '../prefs';
import { installPrompt, promptInstall } from '../pwa';
import { apiError } from '../errors';
import { formatDateTime } from '../format';
import { dialog, message } from '../ui';
import { qrDataUrl, markdownLink, htmlLink } from '../share';

const route = useRoute();
const router = useRouter();

const bucket = ref(route.query.bucket || '');
const key = ref(route.query.key || '');
const detail = ref(null);
const previewType = ref('none');
const previewUrl = ref('');
const previewText = ref(null);
const previewLanguage = ref('');
const prettyJson = ref(false);
const mediaUrl = ref('');
const s3Url = ref('');
const s3Error = ref('');
const previewFailed = ref(false);
const loading = ref(false);
const error = ref('');

const fileName = computed(() => key.value.split('/').pop() || key.value);
const encodedKey = computed(() => key.value.split('/').map(encodeURIComponent).join('/'));
const displayPreviewText = computed(() => {
  const raw = previewText.value ?? '';
  if (prettyJson.value && previewLanguage.value === 'json') {
    try {
      return JSON.stringify(JSON.parse(raw), null, 2);
    } catch {
      return raw;
    }
  }
  return raw;
});
const customUrls = computed(() => {
  const domains = detail.value?.customDomains || [];
  return domains.map((domain) => ({
    domain,
    url: `${domain.replace(/\/+$/, '')}/${encodedKey.value}`,
  }));
});

const TEXT_EXTS = new Set([
  'txt', 'text', 'md', 'markdown', 'json', 'jsonc', 'js', 'mjs', 'cjs', 'ts', 'tsx',
  'jsx', 'vue', 'html', 'htm', 'css', 'scss', 'less', 'py', 'java', 'go', 'rs', 'c',
  'cpp', 'h', 'hpp', 'cs', 'php', 'rb', 'sh', 'bash', 'zsh', 'yml', 'yaml', 'toml',
  'ini', 'xml', 'sql', 'csv', 'log', 'env', 'properties', 'dockerfile', 'gitignore',
]);

const IMAGE_EXTS = new Set([
  'jpg', 'jpeg', 'jfif', 'pjpeg', 'pjp', 'png', 'apng', 'gif', 'webp', 'bmp',
  'avif', 'svg', 'ico', 'heic', 'heif',
]);

const AUDIO_EXTS = new Set([
  'mp3', 'wav', 'ogg', 'oga', 'm4a', 'aac', 'flac', 'opus', 'weba', 'aif', 'aiff', 'mka',
]);

const VIDEO_EXTS = new Set([
  'mp4', 'webm', 'mov', 'm4v', 'mkv', 'avi', 'ogv', 'mpg', 'mpeg', '3gp', '3g2',
]);

const MEDIA_MIME_BY_EXT = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  oga: 'audio/ogg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  flac: 'audio/flac',
  opus: 'audio/opus',
  weba: 'audio/webm',
  aif: 'audio/aiff',
  aiff: 'audio/aiff',
  mka: 'audio/x-matroska',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  m4v: 'video/x-m4v',
  mkv: 'video/x-matroska',
  avi: 'video/x-msvideo',
  ogv: 'video/ogg',
  mpg: 'video/mpeg',
  mpeg: 'video/mpeg',
  '3gp': 'video/3gpp',
  '3g2': 'video/3gpp2',
};

/** 根据对象 Content-Type 与扩展名推断媒体 MIME。 */
function getMediaContentType() {
  if (previewType.value === 'pdf') return 'application/pdf';
  const stored = detail.value?.contentType || '';
  if (stored.startsWith('audio/') || stored.startsWith('video/')) return stored;
  const ext = key.value.split('.').pop()?.toLowerCase();
  return MEDIA_MIME_BY_EXT[ext];
}

/** 判断对象应采用哪种预览方式。 */
function detectPreviewType(key, contentType) {
  const type = typeof contentType === 'string' ? contentType.toLowerCase() : '';
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('audio/')) return 'audio';
  if (type.startsWith('video/')) return 'video';
  if (type.includes('pdf')) return 'pdf';

  const ext = key?.split('.').pop()?.toLowerCase();
  if (IMAGE_EXTS.has(ext)) return 'image';
  if (AUDIO_EXTS.has(ext)) return 'audio';
  if (VIDEO_EXTS.has(ext)) return 'video';
  if (ext === 'pdf') return 'pdf';
  if (TEXT_EXTS.has(ext)) return 'text';
  if (/^(text\/|application\/(json|xml|javascript|x-javascript|yaml|toml|x-sh|x-yaml))/.test(type)) {
    return 'text';
  }
  return 'none';
}

/** 把字节数格式化为可读体积。 */
function formatSize(bytes) {
  if (bytes === undefined || bytes === null) return '-';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`;
}

/** 按当前语言格式化修改时间。 */
function formatTime(value) {
  return formatDateTime(value, locale.value);
}

/** 为音视频/PDF 预览请求内联预签名 URL。 */
async function loadMediaUrl() {
  const res = await fetch('/api/presign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bucket: bucket.value,
      key: key.value,
      operation: 'get',
      responseContentType: getMediaContentType(),
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(apiError(json.error, 'downloadSignFailed'));
  mediaUrl.value = json.url;
}

/** 请求文本/代码/JSON 预览内容。 */
async function loadTextPreview() {
  const params = new URLSearchParams({ bucket: bucket.value, key: key.value });
  const res = await fetch(`/api/preview?${params.toString()}`);
  const payload = await res.json();
  if (!res.ok) throw new Error(apiError(payload.error, 'previewFailed'));
  previewText.value = payload.text || '';
  prettyJson.value = false;
  const ext = key.value.split('.').pop()?.toLowerCase();
  previewLanguage.value = ext === 'jsonc' ? 'json' : ext || 'text';
}

/** 请求 1 小时有效的 S3 预签名直链。 */
async function loadS3Url() {
  const res = await fetch('/api/presign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bucket: bucket.value,
      key: key.value,
      operation: 'get',
      disposition: 'inline',
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(apiError(json.error, 'downloadSignFailed'));
  s3Url.value = json.url;
}

/** 加载对象详情并按类型初始化预览。 */
async function loadDetail() {
  loading.value = true;
  error.value = '';
  try {
    const params = new URLSearchParams({ bucket: bucket.value, key: key.value });
    const res = await fetch(`/api/objects?${params.toString()}`);
    const json = await res.json();
    if (!res.ok) throw new Error(apiError(json.error, 'loadDetailFailed'));
    detail.value = json;
    previewType.value = detectPreviewType(key.value, json.contentType);
    previewFailed.value = false;
    previewUrl.value = '';
    previewText.value = null;
    previewLanguage.value = '';
    mediaUrl.value = '';
    s3Url.value = '';
    s3Error.value = '';
    try {
      await loadS3Url();
    } catch (e) {
      s3Error.value = e.message;
    }
    if (previewType.value === 'image') {
      // 图片直接走预签名 URL，避开 Serverless 响应体限制。
      previewUrl.value = s3Url.value;
      if (!previewUrl.value) previewFailed.value = true;
    } else if (['audio', 'video', 'pdf'].includes(previewType.value)) {
      try {
        await loadMediaUrl();
      } catch {
        previewFailed.value = true;
      }
    } else if (previewType.value === 'text') {
      try {
        await loadTextPreview();
      } catch {
        previewFailed.value = true;
      }
    }
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}

/** 预览失败后按类型重新签名或重新加载。 */
async function retryPreview() {
  previewFailed.value = false;
  try {
    if (previewType.value === 'image') {
      await loadS3Url();
      previewUrl.value = s3Url.value;
      if (!previewUrl.value) previewFailed.value = true;
    } else if (previewType.value === 'text') {
      await loadTextPreview();
    } else {
      await loadMediaUrl();
    }
  } catch {
    previewFailed.value = true;
  }
}

/** 复制文本到剪贴板并给出反馈。 */
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const input = document.createElement('textarea');
      input.value = text;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    message.success(t('copied'));
  } catch {
    message.error(t('copyFailed'));
  }
}

/** 弹窗展示链接二维码。 */
function openQrDialog(url) {
  const dataUrl = qrDataUrl(url);
  dialog.create({
    title: t('shareQr'),
    content: () =>
      h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' } }, [
        dataUrl
          ? h('img', {
              src: dataUrl,
              alt: t('shareQr'),
              style: { width: '220px', height: '220px', background: '#fff', padding: '8px', borderRadius: '10px', border: '1px solid #e2e8f0' },
            })
          : h('div', { style: { color: '#dc2626' } }, t('qrTitle')),
        h('div', { style: { fontSize: '11px', color: '#94a3b8', wordBreak: 'break-all', textAlign: 'center' } }, url),
      ]),
    positiveText: t('qrClose'),
    showIcon: false,
  });
}

/** 通过隐藏链接触发浏览器下载。 */
function triggerDownload(url) {
  const link = document.createElement('a');
  link.href = url;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/** 请求下载预签名 URL 并触发下载。 */
async function handleDownload() {
  try {
    const res = await fetch('/api/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bucket: bucket.value,
        key: key.value,
        operation: 'get',
        disposition: 'attachment',
      }),
    });
    if (!res.ok) throw new Error(t('downloadSignFailed'));
    const { url } = await res.json();
    triggerDownload(url);
  } catch (e) {
    message.error(e.message);
  }
}

/** 二次确认后删除当前对象并返回首页。 */
function handleDelete() {
  const d = dialog.warning({
    title: t('deleteConfirmTitle'),
    content: t('confirmDelete', { count: 1 }),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: async () => {
      d.negativeButtonProps = { disabled: true };
      d.loading = true;
      const loadingMsg = message.loading(t('deleting'), { duration: 0 });
      try {
        const res = await fetch('/api/objects', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bucket: bucket.value, keys: [key.value] }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(apiError(json.error, 'deleteFailed'));
        loadingMsg.destroy();
        d.destroy();
        message.success(t('deleteSuccess'));
        goHome();
      } catch (e) {
        loadingMsg.destroy();
        d.loading = false;
        d.negativeButtonProps = { disabled: false };
        message.error(e.message);
      }
    },
  });
}

/** 返回首页。 */
function goHome() {
  router.push({
    path: '/',
    query: { bucket: bucket.value, prefix: route.query.prefix || '' },
  });
}

onMounted(loadDetail);
</script>

<style scoped>
.detail-page { min-height: 100vh; background: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
.topbar { height: 64px; background: linear-gradient(135deg,#1e293b,#0f172a); display: flex; align-items: center; justify-content: space-between; padding: 0 32px; box-shadow: 0 2px 8px rgba(15,23,42,.15); }
.topbar-left, .topbar-right { display: flex; align-items: center; gap: 12px; }
.topbar-icon { width: 30px; height: 30px; object-fit: contain; }
.topbar-title { color: #fff; font-size: 17px; font-weight: 700; }
.topbar-divider { width: 1px; height: 18px; background: #475569; }
.topbar-sub { color: #94a3b8; font-size: 13px; }
.topbar-btn { display: inline-flex; align-items: center; gap: 7px; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.12); color: #e2e8f0; padding: 8px 13px; border-radius: 8px; font-size: 13px; cursor: pointer; }
.topbar-btn:hover { background: rgba(255,255,255,.12); }
.lang-select { padding: 8px 6px; }
.lang-select option { background: #fff; color: #334155; }
.btn-icon { width: 16px; height: 16px; }

.detail-main { max-width: 1180px; margin: 0 auto; padding: 28px 24px 48px; }
.detail-header { margin-bottom: 22px; }
.detail-title-row { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
.breadcrumb-line { font-size: 13px; color: #64748b; margin-bottom: 8px; }
.breadcrumb-line a { color: #f38020; cursor: pointer; text-decoration: none; }
.detail-header h1 { margin: 0; font-size: 22px; color: #0f172a; font-weight: 700; word-break: break-all; }
.copy-btn { background: none; border: none; color: #94a3b8; cursor: pointer; font-size: 12px; padding: 2px 6px; white-space: nowrap; }
.copy-btn:hover { color: #f38020; }
.copy-btn:focus-visible,
.breadcrumb-line a:focus-visible,
.btn:focus-visible {
  outline: 2px solid #f38020;
  outline-offset: 2px;
}
.detail-actions { display: flex; gap: 10px; flex-shrink: 0; }
.btn { display: inline-flex; align-items: center; gap: 7px; padding: 9px 15px; border: 1px solid #e2e8f0; background: #fff; color: #334155; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; }
.btn:hover { background: #f8fafc; }
.btn-danger { border-color: #fecaca; color: #dc2626; }
.btn-danger:hover { background: #fef2f2; }

.alert-error { display: flex; align-items: center; gap: 10px; background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; padding: 11px 14px; border-radius: 10px; font-size: 13px; margin-bottom: 18px; }
.alert-icon { width: 18px; height: 18px; border-radius: 50%; background: #dc2626; color: #fff; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.alert-retry { margin-left: auto; border: none; background: none; color: #b91c1c; font-size: 12px; font-weight: 600; cursor: pointer; text-decoration: underline; white-space: nowrap; }
.detail-loading { text-align: center; color: #64748b; padding: 48px 0; }

.panel { background: #fff; border: 1px solid #eef2f7; border-radius: 14px; box-shadow: 0 4px 14px rgba(15,23,42,.05); margin-bottom: 18px; overflow: hidden; }
.panel-title { margin: 0; padding: 15px 20px; background: #f8fafc; border-bottom: 1px solid #f1f5f9; font-size: 13px; font-weight: 600; color: #475569; }
.info-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; }
.info-item { padding: 18px 20px; border-right: 1px solid #f1f5f9; }
.info-item:last-child { border-right: none; }
.info-label { display: block; font-size: 12px; color: #94a3b8; margin-bottom: 6px; }
.info-value { display: block; font-size: 14px; color: #0f172a; font-weight: 500; word-break: break-all; }
.info-row { display: flex; align-items: center; gap: 20px; padding: 16px 20px; border-bottom: 1px solid #f8fafc; }
.info-row:last-child { border-bottom: none; }
.info-row .info-label { width: 120px; flex-shrink: 0; margin: 0; }
.url-value { display: flex; align-items: center; gap: 8px; min-width: 0; }
.url-value a { color: #f38020; text-decoration: none; word-break: break-all; }
.url-value a:hover { text-decoration: underline; }
.link-section { border-bottom: 1px solid #f1f5f9; }
.link-section:last-child { border-bottom: none; }
.link-section-title { margin: 0; padding: 14px 20px 4px; font-size: 12px; font-weight: 700; color: #475569; }
.link-hint { padding: 0 20px 4px; font-size: 11px; color: #94a3b8; }
.link-row { align-items: center; }
.link-tag { flex-shrink: 0; font-size: 11px; color: #94a3b8; }
.empty-meta { color: #94a3b8; }
.preview-box { padding: 20px; text-align: center; background: #fafafa; }
.preview-box img { max-width: 100%; max-height: 480px; border-radius: 8px; box-shadow: 0 4px 14px rgba(15,23,42,.1); }
.preview-box audio { width: 100%; max-width: 640px; }
.preview-box video { max-width: 100%; max-height: 480px; border-radius: 8px; background: #0f172a; }
.preview-pdf iframe { width: 100%; height: 620px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; }
.text-preview { background: #0f172a; }
.text-preview-head { display: flex; align-items: center; gap: 10px; padding: 10px 16px; background: #1e293b; }
.text-lang { color: #94a3b8; font-size: 12px; font-weight: 600; margin-right: auto; text-transform: uppercase; }
.text-preview-head .btn { padding: 6px 10px; font-size: 12px; }
.code-preview { margin: 0; padding: 18px 20px; max-height: 520px; overflow: auto; color: #e2e8f0; background: #0f172a; font-size: 12.5px; line-height: 1.65; tab-size: 2; }
.code-preview code { font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', monospace; white-space: pre; }
.no-preview { padding: 28px 20px; color: #94a3b8; font-size: 14px; }

@media (max-width: 760px) {
  .topbar { padding: 0 16px; height: 56px; }
  .topbar-title { font-size: 16px; }
  .topbar-sub, .topbar-divider { display: none; }
  .detail-main { padding: 20px 14px 40px; }
  .info-grid { grid-template-columns: repeat(2, 1fr); }
  .info-item:nth-child(2) { border-right: none; }
  .detail-title-row { flex-direction: column; align-items: flex-start; }
  .detail-actions { width: 100%; }
  .detail-actions .btn { flex: 1; }
  .info-row { flex-direction: column; align-items: flex-start; gap: 6px; }
  .info-row .info-label { width: auto; }
  .detail-header h1 { font-size: 18px; }
  .preview-pdf iframe { height: 70vh; }
}
</style>
