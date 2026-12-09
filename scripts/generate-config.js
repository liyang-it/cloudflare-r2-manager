import fs from 'node:fs';

const root = process.cwd();
const configPath = new URL('../config.json', import.meta.url);
const examplePath = new URL('../config.example.json', import.meta.url);

if (process.env.APP_CONFIG) {
  try {
    const parsed = JSON.parse(process.env.APP_CONFIG);
    if (!parsed.auth || !parsed.r2) {
      throw new Error('APP_CONFIG must contain auth and r2 sections');
    }
    fs.writeFileSync(configPath, process.env.APP_CONFIG, 'utf8');
    console.log('[config] Generated config.json from APP_CONFIG');
  } catch (err) {
    console.error('[config] Invalid APP_CONFIG:', err.message);
    process.exit(1);
  }
} else if (!fs.existsSync(configPath)) {
  fs.copyFileSync(examplePath, configPath);
  console.log('[config] Created config.json from example - please fill in your own values');
}
