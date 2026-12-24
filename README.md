# Cloudflare R2 Manager

一个给 Cloudflare R2 用的网页文件管理器。说白了，就是把 R2 当网盘用：进目录、传文件、下载、搜文件名、批量改、在线看文件，都在一个网页里完成。

技术栈是 Vue 3 + Vite 前端、Node.js Serverless Functions 后端，部署到 Vercel，不用数据库。

## 预览图

登录页面：

![登录页面](docs/screenshots/login.png)

首页列表：

![首页列表](docs/screenshots/home.png)

文件详情（截图里的签名链接和域名已经打码）：

![文件详情](docs/screenshots/detail.png)

## 我为什么做这个

Cloudflare 控制台当然能管 R2，账户、账单、权限这些也只能在控制台做。但真拿它当日常文件工具，用起来有点别扭：找一个文件得一层层点，下载多个文件只能一个个来，上传稍微大点就失败，传一半断了又得重来，代码文件也看不了内容。

所以做了这个小工具。它只开放一个带密码的页面，别人不用登录你的 Cloudflare 账号；API Token 给多大权限，他在这个页面上就能做多少事。现在还是单管理员用，没做多用户和角色。

它不是要替代控制台。账户、账单、权限、审计这些，还是去 Cloudflare 控制台。

## 功能一览

### 存储桶

- 桶列表直接读 R2，可创建、删除、切换，并显示每个桶的对象数量。
- 桶的 CORS 规则与生命周期规则能在页面里直接增删改，不用每次都回控制台。
- 自定义域名可生成访问链接，并提供域名健康检测：区分正常、公开桶根路径不可列出对象、404、超时、证书错误、DNS 失败、连接被拒等情况。
- 一键跳转到 Cloudflare 控制台对应的桶。

### 文件与目录

- 目录浏览、分页、面包屑导航、一键返回上级。
- 文件夹可新建、重命名、删除（删除前校验目录是否为空）。
- 文件可重命名、复制、移动、删除；勾选多个文件后批量复制、移动、删除，目标位置有同名文件时会先确认。
- 列表视图与大图标视图可切换（选择会记住），行、卡片、文件名都能直接点击进入文件详情。
- 按名称、大小、修改时间排序，支持升序 / 降序。

### 上传

- 拖拽或点选上传，单次最多 20 个文件、同时上传 4 个，实时显示每个文件的进度与速度。
- 大文件走分片上传，单文件最高 1 TiB，分片大小按文件大小自动适配（最多 10000 片、单片不超过 5 GiB）。控制台上传超过 300 MB 就不好使了。
- 暂停、继续、取消、重试都有；刷新页面后重新选原文件可接着传，已传的分片不会浪费。
- 上传前可在浏览器本地压缩图片（JPEG / PNG / WebP / AVIF），可调质量、最大边长与输出格式，压缩任务同样支持断点续传。
- 单个文件传完就刷新当前目录，不用等整批结束；同名文件上传前会询问是否覆盖。

### 下载与分享

- 单个文件直接下载；勾选多个文件打包成 ZIP 下载，最多 100 个文件、500 MB。
- 每个文件提供 1 小时有效的 S3 直链，以及自定义域名访问链接，能复制、能打开，也能临时发给别人。
- 访问链接支持二维码展示，以及 Markdown / HTML 分享格式一键复制。

### 搜索与预览

- 桶内搜索，文件名或路径里有关键词就能搜到（最多扫描 5000 个对象），结果支持继续加载。
- 在线预览：图片（JPG / PNG / GIF / WebP / BMP / AVIF / SVG / ICO / HEIC 等）、音频（MP3 / WAV / OGG / M4A / AAC / FLAC / Opus 等）、视频（MP4 / WebM / MOV / MKV / AVI 等）、PDF，以及文本、代码与 JSON（JSON 可一键格式化，文本可复制）。
- 图片列表缩略图懒加载并在本地缩放缓存，滚动到附近才加载，图片多也不卡。

### 界面与体验

- 默认夜间模式，可一键切回浅色；显示密度可选舒适 / 紧凑；列表与大图标视图切换，偏好自动保存。
- 界面支持简体中文 / 繁體中文 / English / 日本語。
- 支持 PWA，可在浏览器「安装到桌面」当作独立应用使用。
- 手机上也能用，按钮加了键盘和读屏需要的语义。
- 报错按当前语言显示成友好提示，不会把后端原始英文错误直接甩给用户。

### 账号与安全

- 单管理员账号密码登录，连续输错 5 次锁 60 秒，退出后当前会话立刻失效。
- 不保存 Cloudflare 账号密码，页面能做什么由 API Token 权限决定；暂不支持多用户和角色。

## 本地跑起来

### 1. 装依赖

需要 Node **20.19+**（建议 22 LTS），还要有一个能读写 R2 的 API Token。

```bash
npm install
```

### 2. 准备配置

别直接改模板，先复制一份出来：

```bash
# macOS / Linux
cp config.example.json config.json
```

```powershell
# Windows PowerShell
Copy-Item config.example.json config.json
```

`config.json` 已经被 `.gitignore` 排除，不会提交到 GitHub，填自己的东西就行。字段怎么填看下一节。

本地启动默认读 `config.json`；如果系统里设了 `APP_CONFIG`，会优先读环境变量。

### 3. 启动

```bash
npm run dev
```

然后打开 `http://localhost:3000`。注意端口是 **3000**，不是 Vite 默认的 5173。服务监听 `0.0.0.0`，手机连同一个 WiFi 也能通过终端打印的 `http://192.168.x.x:3000` 访问，记得放行防火墙的 3000 端口。

## 配置说明

`config.json` 是普通 JSON，**不能写注释**。别提交它。

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `auth.username` | 是 | 登录账号 |
| `auth.passwordHash` | 是 | 密码的 bcrypt 哈希。生成：`node -e "console.log(require('bcryptjs').hashSync('你的强密码', 12))"` |
| `auth.sessionSecret` | 是 | JWT 签名密钥，32 字节随机十六进制。生成：`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`。生成一次就固定下来，改了所有人都得重新登录 |
| `r2.accountId` | 是 | Cloudflare 账户 ID，R2 概览页能看到 |
| `r2.accessKeyId` | 是 | S3 客户端的 Access Key ID |
| `r2.secretAccessKey` | 是 | S3 客户端的 Secret Access Key |
| `r2.endpoint` | 否 | 留空就自动用 `https://<accountId>.r2.cloudflarestorage.com` |
| `r2.customDomains` | 否 | 详情页显示的访问链接域名，可以混用字符串和 `{ "bucket": "...", "url": "..." }` |

Cloudflare 创建 Token 后，只填「为 S3 客户端使用以下凭据」里的**访问密钥 ID**和**机密访问密钥**。`cfat_` 开头的那个 Cloudflare API Token 这里用不上。端点 URL 里那串十六进制就是 `accountId`。

Token 权限至少要有：对象读写、列出桶、创建/删除桶。如果还想在页面里改 CORS 和生命周期，要再加「编辑存储桶配置」权限。改完 `config.json` 要重启 `npm run dev`。

## 部署到 Vercel

1. 导入仓库，框架预设选 **Vite**，构建命令和输出目录按 `vercel.json` 来。
2. 加一个环境变量 `APP_CONFIG`，内容就是整份配置 JSON，别写注释：

   ```json
   {
     "auth": {
       "username": "admin",
       "passwordHash": "替换为 bcrypt 哈希",
       "sessionSecret": "替换为 32 字节随机十六进制字符串"
     },
     "r2": {
       "accountId": "REPLACE_WITH_CLOUDFLARE_ACCOUNT_ID",
       "accessKeyId": "REPLACE_WITH_R2_ACCESS_KEY_ID",
       "secretAccessKey": "REPLACE_WITH_R2_SECRET_ACCESS_KEY",
       "endpoint": "",
       "customDomains": ["https://your-domain.example.com"]
     }
   }
   ```

   Vercel 里填的时候大概长这样，图里的配置值已经脱敏：

   ![Vercel 环境变量配置](docs/screenshots/vercel-env.png)

   环境变量名必须是 `APP_CONFIG`，Value 直接粘贴整份 JSON。下面的 `Environments` 一般选 `Production and Preview`，这样正式环境和预览环境都能用。

3. 直接部署。`api/` 会被 Vercel 识别成 Serverless Functions，`/` 是 Vue 静态页面。`vercel.json` 里已经配了 SPA 回退，刷新 `/detail`、`/login` 这类前端路由不会 404。以后改 `APP_CONFIG` 要重新部署。

## CORS 这个坑

上传、下载、ZIP 打包都是浏览器直接请求 R2，所以桶的 CORS 必须放行当前页面地址。不然账号密码都对，上传也会失败。

最省事的办法是在页面里点桶菜单 ⚙ →「CORS 规则」直接配。Token 没有改桶配置的权限时，再去 Cloudflare Dashboard → R2 → 对应 Bucket → Settings → CORS 手动加。允许 `GET` / `PUT`，`AllowedHeaders` 填 `*`。

`AllowedOrigins` 要和浏览器地址完全一样，协议和端口都算：本地是 `http://localhost:3000`，手机访问还要加 `http://192.168.x.x:3000`，线上填 Vercel 域名或自己的域名。保存后硬刷新页面再试上传。

## 构建

```bash
npm run build
```

产物在 `dist/`。

## 其他文档

- `PROJECT-RULES.md`：架构决策、代码地图、UI 约定
