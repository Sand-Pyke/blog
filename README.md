# Supti 个人博客

本地开发使用 Node.js 24、npm、Docker Desktop（Linux 容器）和 Chrome。当前机器已初始化。

## 启动

在 E:\Desktop\blog 打开 PowerShell。先启动 Docker Desktop，再运行 `npm run dev`。开发服务会先检查并启动数据库。浏览器打开 http://127.0.0.1:3210 ，后台地址为 http://127.0.0.1:3210/admin 。正在运行时无需重复启动。

管理密码是本地 .env 文件中 ADMIN_PASSWORD 等号右侧的内容。请勿分享这个文件。登录有效期为一天，退出后当前会话失效。更换密码后重启开发服务，旧会话在退出或到期前仍有效。

## 内容管理

- 后台内容库点选已有条目编辑。站点条目可更换昵称、标语、首页背景和个人简介。
- 文章使用 Markdown，预览后勾选公开发布再保存。未勾选的内容只在后台显示。友链需打开申请条目并勾选公开发布，评论需单独审核。
- 相册、封面、首页背景和歌单支持链接及本机上传。单文件最大 25 MB，支持 JPG、PNG、WebP、MP3 和 WAV。上传完成即产生公开文件，草稿不会隐藏文件本身。删除条目不会删除文件。
- 右下角播放器内置两段合成乐曲。点击猫咪图标开关 Live2D 黑猫，需要 WebGL。Ctrl+K 搜索公开文章。
- 浏览次数按上海日期记录首页及文章打开次数，含本机测试，未按访客去重。

## 数据与维护

PostgreSQL 16 仅映射本机 55321 端口，使用 supti-blog 项目的持久卷。停止开发服务器后可运行 `docker compose stop`。不要删除数据卷。
后台 JSON 导出包含条目、评论和浏览记录。另行备份 public/uploads、.env 和数据库。JSON 不含媒体文件或登录会话。

重新安装依赖使用 `npm ci`。保留现有 .env 后运行 `npm run setup` 同步 Prisma 结构、生成客户端、补齐角色资源和乐曲。仅在缺少 profile 时创建空白站点资料。全新环境需在 .env 设置随机 ADMIN_PASSWORD、POSTGRES_PASSWORD 及 DATABASE_URL（postgresql://blog:数据库密码@127.0.0.1:55321/blog）。
类型检查运行 `npm run check`，构建运行 `npm run build`。开发服务运行期间可用 `node --env-file=.env scripts/smoke.mjs` 测试，测试会短暂发布临时文章并清理。

角色资源来自 live2d-widget 与 live2d-widget-model-hijiki，仅用于当前本地预览。公开发布前需复核模型、运行库与媒体授权，配置正式域名、会话安全、上传存储和访问频率限制。

