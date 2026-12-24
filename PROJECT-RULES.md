# 项目约束文档

接手开发者请先阅读。本文件只记录**架构决策、硬性约定、代码地图和当前基线**；运行/部署说明看 `README.md`，当前未完成事项看 `AUDIT-REPORT.md`。

## 背景与关键决策

- 本项目**刻意使用 Vue 3 + Vite，而不是 React / Next.js**。早期曾用 Next.js，后因使用者不熟悉 React 而重写为 Vue，不要改回 React 技术栈。
- 后端是 **Vercel Serverless Functions**，放在 `api/`：`api/` 根目录下的每个 `.js` 导出 default handler，`api/_lib/` 只放内部工具；本地由 `dev-server.js` 以 Vite 中间件模式同时提供页面与 `/api/*`。
- 配置统一由 `api/_lib/config.js` 读取：`APP_CONFIG` 环境变量优先（本地/线上均可），否则读根目录 `config.json`（已被 `.gitignore` 排除），再回退脱敏模板 `config.example.json`；前端不接触密钥。
- 上传/下载**必须走预签名 URL**（`api/presign.js`），浏览器直连 R2，避免 Serverless 请求体大小与函数超时限制。页面里的图片和缩略图也走预签名直链；`/api/preview` 当前自限 2 MB，只用于文本/代码/JSON，代码里仍保留小图二进制兼容分支，但前端已不再调用它取图。
- 存储桶由 R2 API 动态列出，页面支持创建/删除及 CORS/生命周期配置；模板配置里**不再有**固定桶数组，代码仅在旧配置存在 `buckets` / `bucket` 时作为白名单兼容。登录 / 退出 / `me` 不带 `bucket`；对象相关 API、`domain-check`、桶的 CORS / 生命周期子操作带 `bucket` 并经 `resolveBucket()` 校验；桶列表 / 创建 / 删除用 `name`。
- 除 `/api/login` 外所有 API 必须鉴权：JWT + HttpOnly Cookie（`api/_lib/auth.js`），前端路由守卫在 `src/router.js`。登录失败 5 次锁定 60 秒；退出时把 `jti` 写入签名 Cookie 撤销列表。
- 搜索与排序在服务端完成：`api/objects.js` 分页最多扫描 5000 个对象（**不保证覆盖整个桶**），命中按 `offset` / `limit` 分页返回，默认每页 200 条；`hasMore` 驱动前端「加载更多」，`scanTruncated` 提示扫描窗口未覆盖全桶；前端防抖 350ms 调用。
- 上传任务元数据持久化在 `localStorage`（`src/uploadStore.js`），刷新后用 `ListParts` 校准分片；浏览器无法序列化 `File`，必须让用户重新选择原文件。这是平台限制，不要试图绕过。
- 分片阈值与分片大小均为 5 MB（S3 兼容接口对非末片的最小要求），因此 5~10 MB 文件也能分片续传；任务元数据记录 `partSize`，历史按 10 MB 切片的任务恢复时沿用旧尺寸，避免拼接错位。
- 文件夹重命名上限 10000 个对象，后端按 5 并发分批复制、每 1000 个对象批量删除；前端展示「正在处理」与最终处理数量，避免大目录操作时用户误以为卡死。
- 对象预览：图片/音视频/PDF 用预签名直链；文本/代码/JSON 由 `/api/preview` 返回 JSON 包装（2 MB 上限），前端以 `<pre>` 纯文本渲染，禁止 HTML 注入。
- 首页目录支持「列表 / 大图标」两种视图，`viewMode` 保存在 `localStorage`（`r2-view-mode`）；两种视图共用同一份 `filteredFolders` / `filteredObjects`、缩略图、选择与操作函数，新增目录交互时须同步两套渲染。
- 外观偏好集中在 `src/prefs.js`：深/浅色主题（`r2-theme`）与显示密度（`r2-density`），通过 `document.documentElement` 的 `data-theme` / `data-density` 驱动 `src/theme.css` 的全局覆盖，在 `main.js` 挂载前初始化避免闪烁。新增页面组件时须确认深色模式覆盖。
- 文案支持 4 种语言：`zh` / `zh_TW` / `en` / `ja`，统一在 `src/i18n.js` 维护，切换语言通过 `setLocale()` 并持久化到 `r2_locale`；`format.js` 按语言选择 Intl 区域。新增文案须四语同步。
- 上传上限 1 TiB：分片大小按 `computePartSize()` 动态计算，确保不超过 S3 的 10000 片与单片 5 GiB 限制；`api/presign.js` 的 `listParts` 按 `PartNumberMarker` 翻页取全部分片。每批最多 20 个文件、并发 4 个，显示实时上传速度。每个文件上传成功后经 `scheduleListRefresh()` 防抖刷新当前目录，避免整批未完成时列表不更新。
- 缩略图性能：`v-thumb` 指令 + IntersectionObserver 懒加载，仅对视口附近的图片请求预签名 URL 并下载原图；`generateThumbnail()` 用 `createImageBitmap` 缩放到 200px 后转 WebP/JPEG 缓存到 `thumbCache`（按 size + lastModified 命中），并发上限 3，超过 50 MB 的图片回退文件图标，SVG 直接用预签名 URL。切勿改回一次性为整页所有图片拉取原始预签名直链。
- 本地图片压缩在 `src/imageCompress.js`（Canvas 编码，支持 JPEG/PNG/WebP/AVIF，浏览器不支持时回退），设置持久化在 `r2-image-compress`；压缩任务的断点续传按原文件信息匹配（`src/uploadStore.js`），恢复时重新压缩。
- 分享链接工具在 `src/share.js`（`qrcode-generator` 生成 SVG 二维码 + Markdown/HTML 链接），首页访问链接弹窗与详情页均提供二维码/Markdown/HTML 复制。
- PWA：`public/manifest.webmanifest` + `public/sw.js`（仅缓存静态外壳，API 不缓存），`src/pwa.js` 在仅生产环境注册 SW 并监听安装提示；图标由 `scripts/generate-icons.js` 生成。

## 硬性约定

1. 页面风格与 Cloudflare 官方一致，主色 Cloudflare 橙 `#f38020`（深 `#ea580c`），不要改成蓝色或其它色系。
2. 浏览器标签图标使用 `public/favicon.svg`，`favicon.ico` 作为后备，`index.html` 同时引用；登录页品牌位目前仍用 `favicon.ico`。
3. 界面文案统一放 `src/i18n.js`，默认中文、支持中英文切换；组件里不要写死用户可见文案。已知例外：三个页面的语言切换按钮标签仍写死为 `English` / `中文`，后续应补 i18n key。
4. `config.example.json` 只能放脱敏占位符；真实密钥只在 `config.json` / `APP_CONFIG`，绝不能提交。生产环境 `api/_lib/config.js` 目前只拒绝占位符 `sessionSecret` 和弱明文密码 `123456`；R2 凭据占位符不会自动拦截，必须由部署者自行替换。
5. 修改完成后执行 `npm run build`，确认构建通过再交付；当前仓库没有测试用例与 CI。
6. 新增 API 分支也要鉴权；涉及对象时校验 `bucket`，返回可映射的稳定错误码，由前端 `apiError()` 本地化，不要把原始英文错误抛给前端。

## 设计规范

- **主色**：`#f38020` / `#ea580c`，用于主按钮、链接、选中态、聚焦描边、loading。
- **辅助色**：深色背景 `#0f172a`~`#1e293b`；浅色 `#f8fafc` / `#f3f4f6`；文字 slate 系列。
- **危险操作**：`#dc2626`。
- **圆角/阴影**：管理页卡片 `14px`、按钮 `8px`，阴影 `0 4px 14px rgba(15,23,42,.05)`；登录页按独立视觉稿使用 `10px` 圆角。
- **字体**：系统字体栈 `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`。
- 样式位置：管理页 `src/style.css`；登录页 `src/views/Login.vue` 的 `<style scoped>`；全局 loading 遮罩 `index.html` 内联 `<style>`。
- 移动端弹窗按 `#app` 宽度计算（见 `App.vue` 的 `syncAppBounds` / `ResizeObserver`），因此 `src/ui.js` 全局关闭 naive-ui 的 `blockScroll`，否则按 `#app` 定位的弹窗会抖动。

## 当前基线

- 登录页：Cloudflare 风格分栏布局，含失败限流与统一本地化错误提示。
- 首页：多桶切换/创建/删除、CORS 与生命周期配置、目录浏览/分页、全桶搜索/排序（支持分页加载）、预签名上传/下载、批量 ZIP、复制/移动/重命名、拖拽上传与可恢复上传队列。
- 详情页：图片/音视频/PDF 预览，文本/代码/JSON 预览（JSON 可格式化），预签名链接。
- 全局：中英文切换、移动端适配、键盘与读屏语义、统一安全响应头（`vercel.json` 与 `dev-server.js` 一致）。
- 质量：Node 20.19+，AWS SDK 3.1183.0，Vite 8.4.1；最近一次验证 `npm audit` 0 漏洞。当前仓库没有 `test/`、`.github/` 与 `.nvmrc`，质量基线以构建与依赖审计为准。

## 代码地图

```
.
├── api/                       # Serverless Functions
│   ├── _lib/
│   │   ├── auth.js            # JWT、会话撤销、登录限流
│   │   ├── config.js          # APP_CONFIG / config.json 读取与生产校验
│   │   ├── domain-health.js   # 域名探测与错误分类
│   │   ├── domains.js         # 按桶解析自定义域名
│   │   ├── http.js            # JSON 响应与请求体解析
│   │   └── r2.js              # S3Client、桶名校验与白名单
│   ├── buckets.js             # 桶列表/创建/删除、CORS 与生命周期
│   ├── domain-check.js        # 域名检测入口
│   ├── login.js / logout.js / me.js
│   ├── objects.js             # 列表/详情/搜索排序/建目录/删除/复制移动/重命名
│   ├── presign.js             # 上传/下载/分片预签名与 ListParts
│   └── preview.js             # 文本/代码/JSON 预览
├── scripts/
│   ├── check-node.js          # Node 版本预检
│   └── generate-config.js     # 有 APP_CONFIG 时写 config.json，否则缺失时复制模板
├── src/
│   ├── views/                 # Home.vue / Login.vue / ObjectDetail.vue
│   ├── errors.js              # 错误码 → i18n key
│   ├── format.js              # 日期格式化
│   ├── i18n.js                # 中英文文案
│   ├── main.js / router.js / App.vue / style.css
│   ├── ui.js                  # naive-ui 离散 API 与主题
│   └── uploadStore.js         # 上传任务本地持久化
├── public/                    # favicon.svg / favicon.ico
├── docs/screenshots/          # README 中的项目预览图
├── dev-server.js              # 本地开发服务器
├── index.html
├── vite.config.js / vercel.json
├── package.json / package-lock.json
├── .gitignore
├── config.example.json        # 脱敏模板
├── README.md                  # 项目说明与运行、开发、部署
├── AUDIT-REPORT.md            # 当前功能与交互问题
└── PROJECT-RULES.md           # 本文件
```

## 维护方式

本文件只记录稳定的架构决策、硬性约定和代码地图，**不需要每次改动都更新**。只有架构、配置结构或硬性规则变化时同步修改。已知未完成事项统一写在 `AUDIT-REPORT.md`，完成后从报告中删除即可。
