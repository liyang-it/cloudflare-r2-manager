<template>
  <div class="login-page">
    <div class="login-bg-decor decor-1"></div>
    <div class="login-bg-decor decor-2"></div>

    <div class="login-shell">
      <div class="login-brand">
        <div class="brand-icon">
          <img src="/favicon.ico" alt="Cloudflare" />
        </div>
        <h1>{{ t('appName') }}</h1>
        <p>{{ t('loginSubtitle') }}</p>
        <div class="brand-features">
          <div class="feature"><span class="tick">✓</span> {{ t('feature1') }}</div>
          <div class="feature"><span class="tick">✓</span> {{ t('feature2') }}</div>
          <div class="feature"><span class="tick">✓</span> {{ t('feature3') }}</div>
        </div>
      </div>

      <div class="login-panel">
        <div class="panel-header">
          <h2>{{ t('signIn') }}</h2>
          <p>{{ t('signInHint') }}</p>
        </div>

        <div v-if="error" class="login-error">
          <span class="error-icon">!</span>
          <span>{{ error }}</span>
        </div>

        <form @submit.prevent="submit">
          <div class="field">
            <label for="username">{{ t('username') }}</label>
            <div class="input-wrap">
              <svg viewBox="0 0 24 24" class="field-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <input
                id="username"
                v-model="username"
                type="text"
                autocomplete="username"
                :placeholder="t('usernamePlaceholder')"
                required
              />
            </div>
          </div>

          <div class="field">
            <label for="password">{{ t('password') }}</label>
            <div class="input-wrap">
              <svg viewBox="0 0 24 24" class="field-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                id="password"
                v-model="password"
                type="password"
                autocomplete="current-password"
                :placeholder="t('passwordPlaceholder')"
                required
              />
            </div>
          </div>

          <button class="submit-btn" type="submit" :disabled="loading">
            <svg v-if="loading" class="spin" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" opacity=".3" />
              <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
            </svg>
            {{ loading ? t('signingIn') : t('signIn') }}
          </button>
        </form>

        <div class="panel-footer">
          <span>{{ t('poweredBy') }}</span>
          <div class="login-prefs">
            <button type="button" class="lang-link" @click="toggleTheme" :title="t('toggleTheme')" :aria-label="t('toggleTheme')">
              {{ theme === 'light' ? '☾' : '☀' }}
            </button>
            <select class="lang-link lang-select" v-model="locale" @change="setLocale(locale)" :title="t('language')" :aria-label="t('language')">
              <option v-for="item in AVAILABLE_LOCALES" :key="item.code" :value="item.code">{{ item.label }}</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { t, locale, setLocale, AVAILABLE_LOCALES } from '../i18n';
import { theme, toggleTheme } from '../prefs';
import { apiError } from '../errors';

const username = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);
const router = useRouter();

/** 提交登录表单，成功后跳转到首页。 */
async function submit() {
  loading.value = true;
  error.value = '';
  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: username.value,
        password: password.value,
      }),
    });
    if (res.ok) {
      await router.push('/');
    } else {
      const data = await res.json();
      error.value = data.error === 'Invalid username or password'
        ? t('invalidCredentials')
        : apiError(data.error, 'loginFailed');
    }
  } catch {
    error.value = t('networkError');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: linear-gradient(135deg, #f8fafc 0%, #eef2f7 100%);
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}

.login-bg-decor {
  position: absolute;
  border-radius: 50%;
  filter: blur(2px);
  pointer-events: none;
}
.decor-1 {
  width: 480px;
  height: 480px;
  top: -200px;
  left: -160px;
  background: radial-gradient(circle, rgba(243, 128, 32, .10) 0%, rgba(243, 128, 32, 0) 70%);
}
.decor-2 {
  width: 560px;
  height: 560px;
  bottom: -260px;
  right: -180px;
  background: radial-gradient(circle, rgba(37, 99, 235, .10) 0%, rgba(37, 99, 235, 0) 70%);
}

.login-shell {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 860px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(15, 23, 42, .10), 0 1px 3px rgba(15, 23, 42, .06);
  overflow: hidden;
}

.login-brand {
  padding: 56px 44px;
  background: linear-gradient(160deg, #1e293b 0%, #0f172a 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.brand-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 28px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, .25);
}
.brand-icon img {
  width: 34px;
  height: 34px;
  object-fit: contain;
}

.login-brand h1 {
  margin: 0 0 12px;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -.02em;
}
.login-brand > p {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: #94a3b8;
}

.brand-features {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.feature {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  color: #cbd5e1;
}
.tick {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(243, 128, 32, .18);
  color: #f38020;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.login-panel {
  padding: 56px 48px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.panel-header h2 {
  margin: 0 0 6px;
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
}
.panel-header p {
  margin: 0 0 32px;
  font-size: 14px;
  color: #64748b;
}

.login-error {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  padding: 11px 14px;
  border-radius: 10px;
  font-size: 13px;
  margin-bottom: 22px;
}
.error-icon {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #dc2626;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.field { margin-bottom: 20px; }
.field label {
  display: block;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
}
.input-wrap { position: relative; }
.field-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  color: #94a3b8;
  pointer-events: none;
}
.input-wrap input {
  width: 100%;
  padding: 13px 14px 13px 44px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  color: #0f172a;
  outline: none;
  transition: border-color .2s, box-shadow .2s;
  background: #fff;
}
.input-wrap input::placeholder { color: #a8b3c4; }
.input-wrap input:focus {
  border-color: #f38020;
  box-shadow: 0 0 0 3px rgba(243, 128, 32, .12);
}

.submit-btn {
  width: 100%;
  margin-top: 8px;
  padding: 14px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #f38020 0%, #ea580c 100%);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: transform .15s, box-shadow .15s, opacity .15s;
  box-shadow: 0 6px 16px rgba(243, 128, 32, .28);
}
.submit-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 8px 22px rgba(243, 128, 32, .36);
}
.submit-btn:disabled { opacity: .7; cursor: not-allowed; }
.spin { width: 18px; height: 18px; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.panel-footer {
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #94a3b8;
}
.lang-link {
  border: none;
  background: none;
  color: #f38020;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
}
.lang-link:hover { text-decoration: underline; }
.login-prefs { display: flex; align-items: center; gap: 12px; }
.lang-select { border: none; outline: none; cursor: pointer; }
.lang-select option { background: #fff; color: #334155; }

@media (max-width: 720px) {
  .login-shell { grid-template-columns: 1fr; max-width: 400px; }
  .login-brand { padding: 36px 32px; }
  .login-brand h1 { font-size: 24px; }
  .brand-features { margin-top: 24px; }
  .login-panel { padding: 36px 32px; }
}
</style>
