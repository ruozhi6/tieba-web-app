# 提示词记录

项目：贴吧兴趣社区 · 高级网页设计I 三级项目  
学生：秦梓焱 / 24001010401 / 24004班  
模型：deepseek-flash（DeepSeek Harness）  
说明：以下为三级项目开发过程中的 11 条提示词记录，按时间追加；更早的报告类提示词见仓库根目录 `an_prompt.md`。

## 2026-12-07 14:40 · deepseek-flash

**提示词**

> 这三份是官方《三级项目报告》模板、实验指导书和大作业要求。你现在的贴吧项目只有 2 个页面，达不到大作业的 8 页 + 接口 + 后台 + LLM。按大作业做完整网站。

**产出 / 修改**

确定采用路径 C（Node.js mock REST + JSON），在 `tieba_site/` 新建 8 个前台页面、4 个后台页面、`server.js`、`data/db.json` 与文档；保留原课堂练习站点。

## 2026-12-07 14:48 · deepseek-flash

**提示词**

> 先按官方指导书的信息架构，给出前台 8 页、后台 4 页、3 个实体和接口清单，目录全部用英文。

**产出 / 修改**

确定页面：`index / list / detail / login / register / profile / search / about`；后台：仪表盘、帖子、分类、用户；实体：users / categories / posts / comments；接口覆盖列表、详情、搜索、登录、注册、评论、后台 CRUD、统计与 AI 摘要。

## 2026-12-07 14:55 · deepseek-flash

**提示词**

> 生成 12 篇贴吧主题种子数据，6 个分类、3 个用户、10 条评论；密码用 sha256 + salt，不要存明文；图片用本地已有的 11 张素材。

**产出 / 修改**

生成 `data/db.json`（18KB）与 `js/qin-seed.js`；管理员 `admin / admin123`，普通用户 `qinziyan / qin123456`、`testuser / test1234`。

## 2026-12-07 15:02 · deepseek-flash

**提示词**

> 写 `server.js`，只用 Node 内置模块：静态托管 + REST 接口，统一返回 `{code,message,data}`；后台接口校验 token 和 admin 角色；列表、详情、搜索要分页。

**产出 / 修改**

实现 `/api/posts`、`/api/posts/detail`、`/api/posts/search`、`/api/auth/login`、`/api/auth/register`、`/api/comments`、`/api/admin/posts|categories|users`、`/api/admin/stats`、`/api/ai/summary`。

## 2026-12-07 15:10 · deepseek-flash

**提示词**

> 设计一套统一的贴吧风格 CSS：深蓝 Hero、橙色强调、圆角卡片、粘性导航；前后台共用，移动端要堆叠；类名统一 `qin_` 前缀，不用 float。

**产出 / 修改**

生成 `css/qin.css` 与 `css/qin-admin.css`；导航、Hero、卡片、列表、详情、登录注册、个人中心、后台表格与弹窗样式；断点 1100 / 900 / 720 / 420。

## 2026-12-07 15:18 · deepseek-flash

**提示词**

> 写首页：Hero 轮播 + Canvas 粒子 + 分类 Tab + 热门卡片 + 最新列表；数据从 API 取，轮播要自动切换、可点指示点。

**产出 / 修改**

`index.html` + `js/qin-index.js`；三种 JS 效果（轮播、Tab、卡片渲染）与 Canvas 粒子动画；首屏 6 张卡片、4 条最新帖子。

## 2026-12-07 15:28 · deepseek-flash

**提示词**

> 写列表页和详情页：列表支持分类、关键词、分页；详情用 URL `?id=` 取数据，显示正文、标签、收藏、评论、相关推荐，并加一个 AI 摘要按钮。

**产出 / 修改**

`list.html` / `js/qin-list.js`、`detail.html` / `js/qin-detail.js`；收藏和点赞用 localStorage；评论需要登录；AI 摘要调用 `/api/ai/summary`。

## 2026-12-07 15:38 · deepseek-flash

**提示词**

> 写登录、注册、个人中心、搜索、关于 5 个页面；登录注册做表单校验，登录态用 token 保持；个人中心显示收藏、我发布的、资料设置。

**产出 / 修改**

`login.html`、`register.html`、`profile.html`、`search.html`、`about.html` 及对应脚本；搜索历史写 localStorage；未登录访问个人中心自动跳登录。

## 2026-12-07 15:50 · deepseek-flash

**提示词**

> 写后台 4 页：仪表盘用 ECharts（柱状图 + 折线图），帖子 / 分类 / 用户三个实体都要增删改查、搜索、分页；全部接口要管理员 token，未登录跳登录页。

**产出 / 修改**

`admin/index.html`、`posts.html`、`categories.html`、`users.html` 与 `qin-admin*.js`；后台布局、弹窗表单、表格、分页、鉴权守卫；分类有帖子时禁止删除，用户不能删除自己。

## 2026-12-07 16:02 · deepseek-flash

**提示词**

> 加“静态部署回退”：GitHub Pages 上没有 `/api`，自动用 `qin-seed.js` + localStorage，和本地 API 保持同样的方法；登录、注册、后台 CRUD 也要能用。

**产出 / 修改**

`qin-api.js` 增加 `detectMode`、`localDb`、Web Crypto `sha256`、本地 token、本地 CRUD 与统计；在 8124 静态端口验证登录、仪表盘、列表数据。

## 2026-12-07 16:12 · deepseek-flash

**提示词**

> 补 README、agents、接口文档、数据库文档；按官方 3 页报告模板准备项目报告，截图要包含 8 个前台页面、后台、接口测试、Git 提交记录和 AI 使用。

**产出 / 修改**

生成 `README.md`、`agents.md`、`interface.md`、`database.md`、`prompt.md`、`package.json`、`video_script.md`；截图清单见项目报告。
