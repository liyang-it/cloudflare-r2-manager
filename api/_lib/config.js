import fs from 'node:fs';

/**
 * 运行时配置：优先使用 APP_CONFIG（Vercel/生产环境注入），
 * 本地开发回退读取根目录 config.json（已被 .gitignore 排除）。
 */
let config;
if (process.env.APP_CONFIG) {
  config = JSON.parse(process.env.APP_CONFIG);
} else {
  // 测试/CI 环境可能没有 config.json，回退到脱敏模板即可完成纯函数测试。
  const candidates = ['../../config.json', '../../config.example.json'];
  const loaded = candidates
    .map((path) => {
      try {
        return JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
      } catch {
        return null;
      }
    })
    .find(Boolean);
  if (!loaded) throw new Error('Missing configuration: set APP_CONFIG or create config.json');
  config = loaded;
}

const secret = String(config.auth?.sessionSecret || '');
const placeholderSecret = /REPLACE|CHANGE_ME|GENERATE_/i.test(secret) || secret.length < 32;
if (placeholderSecret && process.env.NODE_ENV === 'production') {
  throw new Error('auth.sessionSecret must be a random string of at least 32 characters');
}
if (config.auth?.password === '123456' && process.env.NODE_ENV === 'production') {
  throw new Error('auth.password is too weak for production; use passwordHash instead');
}

export default config;
