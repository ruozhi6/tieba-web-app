# 高级网页设计 · 课堂实践

秦梓焱的《高级网页设计》课程实践页面集合，纯原生 HTML + CSS + JavaScript；18-4 / 18-6 / 18-7 / 19-1 用到的第三方库（ECharts、mermaid、three.js、SheetJS）均已下载到本地 `cdn/` 目录，页面用相对路径引入。

## 在线预览

- 两个综合项目总览：https://ruozhi6.github.io/tieba-web-app/projects.html
- 课堂实践首页：https://ruozhi6.github.io/tieba-web-app/
- GitHub 仓库：https://github.com/ruozhi6/tieba-web-app

## 两个综合项目

| 端 | 页面 | 内容 |
| --- | --- | --- |
| WEB 端 | `tieba.html` | 贴吧 Web 首页：顶部导航、上图下文热门吧卡片、左图右文热帖列表 |
| APP 端 | `图像解决方案/tieba_nav.html` | 贴吧移动端下导航：4 枚字体图标 + 1 枚内联 SVG 发布按钮 |

## 目录

| 页面 | 内容 |
| --- | --- |
| `index.html` | 首页导航（37 个实践页面） |
| `projects.html` | 两个综合项目总览（WEB 端 + APP 端） |
| `2-1.html` / `2-2.html` | HTML 元素、超链接与图片 |
| `3-1.html` / `3-2.html` | 表单、CSS 选择器 |
| `4-1 css2.html` | CSS 进阶选择器 |
| `6-1.html` / `6-2.html` | Flex 布局 |
| `8-1 css3选择器.html` | CSS3 选择器 |
| `10-1.html` ~ `10-3.html` | 动画、幻灯片、媒体查询 |
| `15-2.html` | JavaScript 程序结构 |
| `图像解决方案/tieba_nav.html` | 贴吧 App 端下导航（字体图标 + SVG） |
| `17-1.html` | 展示 JSON（格式化高亮、键值表格、校验工具） |
| `17-2.html` | fetch 获取跨域接口数据（dog.ceo） |
| `17-3.html` / `17-3-detail.html` | dummyjson 商品列表与详情 |
| `18-1.html` | canvas 粒子文字动画（文字「秦梓焱」，可改写） |
| `18-2.html` | canvas 绘制电商系统全站架构图（悬停说明 / 导出 PNG） |
| `18-3.html` | SVG 绘制知识库智能客服系统架构图（科研方向，可下载 SVG） |
| `18-4.html` | ECharts 两个图：渐变柱状图 + 双 Y 轴折线图（`cdn/echarts.min.js`） |
| `18-6.html` | mermaid 智能客服流程图 + ER 图（`cdn/mermaid.min.js`，可下载 SVG） |
| `18-7.html` | three.js 两个 3D 图表：柱状图 + 散点图（`cdn/three.min.js`） |
| `19-1.html` | 商业评论：上传 Excel → 大模型（或本地规则）逐条判好评/中评/差评 → 饼图 + 精选评论 + 固定格式 JSON |
| `an_review_data_1.xlsx` ~ `_3` | 3 份模拟评论数据，各 20 条（智能手表 / 奶茶外卖 / 山居民宿） |
| `an_review_template.xlsx` | 可下载的 Excel 模板（含填写说明与数据校验） |
| `an_prompt.md` | 提示词执行日志 |

## 19-1 的配套文件

| 文件 | 作用 |
| --- | --- |
| `19-1.html` | 上传、预览、评价、饼图、精选评论、JSON 展示页 |
| `an_review_core.js` | 前后端共用：Excel 行映射、规则引擎分类、精选价值分、JSON 汇总 |
| `server.js` | 零依赖 Node 服务：静态托管 + `POST /api/evaluate` 调大模型；未配置密钥时返回 501，页面自动退回本地规则引擎 |
| `cdn/xlsx.full.min.js` | 浏览器端解析 xlsx / xls / csv |

## 本地预览

双击 `index.html` 即可；涉及接口的页面建议用本地服务器打开：

```bash
python -m http.server 8000
# 然后访问 http://127.0.0.1:8000/
```

19-1 要用真正的大模型评价，请在项目根目录配置密钥后启动自带服务（Node 18+，无需安装依赖）：

```bash
# Windows PowerShell
$env:LLM_API_KEY = "sk-xxxxxx"
node server.js
# 打开 http://127.0.0.1:8123/19-1.html
```

`LLM_BASE_URL`（默认 `https://api.deepseek.com`）、`LLM_MODEL`（默认 `deepseek-chat`）可按需覆盖，只要是 OpenAI 兼容的 `/chat/completions` 接口都能接。没有密钥时页面使用 `an_review_core.js` 里的本地规则引擎演示，饼图、精选评论、JSON 结构完全一致。

## 三级项目（大作业）

- 站点入口：`tieba_site/index.html`（8 个前台页面 + 4 个后台页面）
- 在线预览：https://ruozhi6.github.io/tieba-web-app/tieba_site/
- 后台入口：https://ruozhi6.github.io/tieba-web-app/tieba_site/admin/
- 项目报告：`24001010401-秦梓焱-三级项目报告.docx`
- 项目说明与接口 / 数据文档：`tieba_site/README.md`、`interface.md`、`database.md`、`agents.md`、`prompt.md`

## 约定

- 课堂练习页面的 CSS 类名、ID、JavaScript 变量以 `an_` 开头
- 三级项目 `tieba_site/` 按指导书使用 `qin_` 前缀（秦的拼音），文件与目录全部英文
- 新增页面必须加入 `index.html` 导航
- 第三方库必须下载到项目内（如 `cdn/echarts.min.js`），页面用相对路径引入，不直接引用外网地址
