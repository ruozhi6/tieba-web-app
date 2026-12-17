# 贴吧兴趣社区 · 高级网页设计I 三级项目

秦梓焱 / 24001010401 / 24004班

一个以百度贴吧为原型的 PC 端兴趣社区，前台 8 页 + 后台 4 页。原生 HTML5、CSS3、JavaScript（ES6+）实现，不依赖 Vue / React / jQuery / Bootstrap；图片、字体、ECharts 全部本地化，不使用 CDN。

## 在线预览

- GitHub Pages：https://ruozhi6.github.io/tieba-web-app/tieba_site/
- 后台入口：https://ruozhi6.github.io/tieba-web-app/tieba_site/admin/
- GitHub 仓库：https://github.com/ruozhi6/tieba-web-app
- 项目报告：`../24001010401-秦梓焱-三级项目报告.docx`

> GitHub Pages 是静态托管，`/api` 不可用时前端会自动回退到浏览器 localStorage mock；本地 `node server.js` 则走真实 HTTP mock 接口。

## 页面清单

| 页面 | 说明 |
| --- | --- |
| `index.html` | 首页：Hero、Canvas 粒子、精选轮播、分类筛选、卡片网格、最新列表 |
| `list.html` | 列表页：侧栏分类、关键词过滤、分页 |
| `detail.html` | 详情页：URL `?id=` 传参、正文、AI 摘要、收藏、评论、相关推荐 |
| `login.html` | 登录：表单校验、token 保持、演示账号 |
| `register.html` | 注册：用户名 / 昵称 / 密码校验、自动登录 |
| `profile.html` | 个人中心：我的收藏、我发布的、资料设置、退出 |
| `search.html` | 搜索：搜索历史、热门关键词、结果分页 |
| `about.html` | 项目说明：架构、页面清单、AI 使用、发布地址 |
| `admin/index.html` | 仪表盘：4 个统计卡片、ECharts 柱状图 / 折线图、Top 5、最近发布 |
| `admin/posts.html` | 帖子管理：搜索、分页、新增、编辑、删除 |
| `admin/categories.html` | 分类管理：搜索、新增、编辑、删除（有关联帖子时禁止删除） |
| `admin/users.html` | 用户管理：搜索、分页、新增、编辑角色 / 简介、删除 |

## 技术架构

- 前端：原生 HTML5 + CSS3 + ES6；CSS 变量、Flex / Grid、媒体查询、`:focus-visible`、`prefers-reduced-motion`。
- JS 效果：Hero 轮播、分类 Tab、关键词过滤、搜索历史、本地收藏、表单校验、分页、后台 CRUD、滚动导航、Canvas 粒子。
- 动画：transition 卡片反馈、animation（加载 / 轮播指示点）、Canvas 粒子。
- 后端：`server.js`，Node.js 内置 `http` / `fs` / `crypto`，JSON 文件作为数据库（路径 C）。
- 接口：统一 `{ code, message, data }` 响应，RESTful 风格，详见 `interface.md`。
- 数据：`data/db.json`（12 篇帖子、6 个分类、3 个用户、10 条评论），结构见 `database.md`。
- 后台：4 个页面、3 个实体（帖子 / 分类 / 用户）增删改查、搜索、分页；全部管理接口校验管理员 token。
- 图表：本地 `cdn/echarts.min.js`，仪表盘数据来自 `/api/admin/stats`，未写死。
- LLM：`POST /api/ai/summary`，配置 `LLM_API_KEY` 时调用 OpenAI 兼容接口，未配置时使用本地规则回退；详情页有按钮与来源提示。
- 静态回退：`js/qin-api.js` 检测 `/api/health`，失败时用 `js/qin-seed.js` + localStorage；GitHub Pages 演示可用。

## 本地运行

要求 Node.js 18+（使用内置 `fetch` 时）与一个浏览器。

```bash
cd tieba_site
node server.js
# 打开 http://127.0.0.1:8123/
```

Windows PowerShell：

```powershell
$env:PORT = "8123"
node server.js
```

可选 LLM 配置：

```powershell
$env:LLM_API_KEY = "sk-..."
$env:LLM_BASE_URL = "https://api.deepseek.com"
$env:LLM_MODEL = "deepseek-chat"
node server.js
```

没有密钥时详情页的 AI 摘要使用本地规则，返回 `source: "local"` 或 `local-fallback"`。

## 演示账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员 | `admin` | `admin123` |
| 普通用户 | `qinziyan` | `qin123456` |
| 普通用户 | `testuser` | `test1234` |

管理员登录后右上角出现“后台”，或直接访问 `/admin/`。密码使用 `sha256(password + salt)` 存储，前端登录后把 token 放进 `localStorage`。

## 目录结构

```
tieba_site/
├─ index.html ... about.html        8 个前台页面
├─ admin/                           4 个后台页面
├─ css/qin.css, css/qin-admin.css   样式
├─ js/qin-api.js                    服务 / 静态双模式 API 层
├─ js/qin-common.js                 头部、页脚、提示、工具
├─ js/qin-admin-*.js                后台各页逻辑
├─ images/                          本地图片（11 张）
├─ cdn/echarts.min.js               本地 ECharts
├─ data/db.json                     JSON 数据库
├─ server.js                        Node.js mock REST 服务
├─ interface.md                     接口文档
├─ database.md                      数据库 / JSON 结构说明
├─ prompt.md                        提示词记录（11 条）
├─ agents.md                        项目规则
└─ README.md
```

## 发布

仓库已推送至 GitHub，Pages 从 `main` 分支根目录发布。站点入口为 `tieba_site/index.html`；静态模式下登录、注册、收藏、评论、后台 CRUD 都能在同源 localStorage 中演示。

## 已知限制

- 路径 C（JSON / mock）是课程允许但不推荐的方案；本项目的重点是前端架构、交互与接口契约，不依赖真实数据库。
- 未配置 `LLM_API_KEY` 时，AI 摘要使用本地规则回退，不是真实大模型输出。
- 只做了 Edge（Chromium）实测；Chrome / Firefox 未安装，按标准属性核对。
- 未录制演示视频；本项目提供 `video_script.md` 录制脚本，需本人出镜或语音录制 MP4。
