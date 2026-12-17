# agents.md — 贴吧兴趣社区项目规则

秦梓焱 / 24001010401 / 24004班

## 1. 命名约定

- CSS 类名、ID、JavaScript 变量 / 函数、数据字段统一使用 `qin_` 前缀（秦的拼音），例如 `qin_card`、`qin_api`、`qin_escape`。
- 文件与目录全部使用英文小写 + 连字符，不使用中文文件名。
- 页面文件：`index.html`、`list.html`、`detail.html`、`login.html`、`register.html`、`profile.html`、`search.html`、`about.html`。
- 后台文件：`admin/index.html`、`admin/posts.html`、`admin/categories.html`、`admin/users.html`。
- 接口路径使用小写复数资源名：`/api/posts`、`/api/categories`、`/api/admin/users`。

## 2. 目录约定

- `css/`：共享样式；`qin.css` 为前后台共用，`qin-admin.css` 为后台布局。
- `js/`：每页一个脚本，公共能力放 `qin-common.js`，数据请求放 `qin-api.js`。
- `images/`：本地图片；不使用带文字的截图充当页面配图。
- `cdn/`：第三方库本地文件（仅 `echarts.min.js`）。
- `data/`：路径 C 的 JSON 数据库。
- `admin/`：后台页面，单独计算页面数。

## 3. 代码风格

- 使用原生 HTML5 / CSS3 / ES6+；禁止 Vue、React、jQuery、Bootstrap、UI 组件库与 CSS 框架。
- 禁止任何通过 CDN 在线引入的资源；图片、图标、字体、ECharts 全部本地。
- 布局使用 Flex / Grid，不使用 float 与 table 布局；必要时才使用 `position`。
- 每个 HTML / CSS / JS 文件头部写：秦梓焱 / 24001010401 / 日期。
- CSS 变量集中在 `:root`；组件按“块 + 元素”命名；媒体查询统一放文件末尾。
- JS 使用 `"use strict"`；事件通过 `addEventListener` 绑定；避免行内 `onclick`。
- 接口统一返回 `{ code, message, data }`；`code: 0` 成功，401 未登录，403 无权限，404 不存在。
- 图片写 `alt`；表单写 `label`；装饰元素加 `aria-hidden`；当前导航加 `aria-current`。
- 每次向 AI 提问后追加到根目录 `prompt.md`，不覆盖历史记录。

## 4. 数据与安全

- 密码使用 `sha256(password + salt)` 存储；不保存明文。
- 登录成功返回 token，前端放 `localStorage`，请求头带 `Authorization: Bearer <token>`。
- 后台全部 `/api/admin/*` 接口校验管理员角色；未登录返回 401，普通用户返回 403。
- 删除分类前检查是否有关联帖子；删除用户时不能删除当前登录账号，至少保留一个管理员。
- LLM 的 API Key 只从环境变量读取，不写入前端、不提交到仓库。

## 5. 双模式

- 本地 `node server.js`：使用真实 HTTP mock 接口。
- GitHub Pages / `file://`：`qin-api.js` 检测 `/api/health` 失败后，使用 `qin-seed.js` + `localStorage`，接口契约与本地保持一致。
- 修改种子数据后，需同步 `data/db.json` 与 `js/qin-seed.js`。
