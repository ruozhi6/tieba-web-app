# 高级网页设计 · 课堂实践

秦梓焱的《高级网页设计》课程实践页面集合，纯原生 HTML + CSS + JavaScript；18-4 / 18-6 / 18-7 用到的第三方库（ECharts、mermaid、three.js）均已下载到本地 `cdn/` 目录，页面用相对路径引入。

## 目录

| 页面 | 内容 |
| --- | --- |
| `index.html` | 首页导航（27 个实践页面） |
| `2-1.html` / `2-2.html` | HTML 元素、超链接与图片 |
| `3-1.html` / `3-2.html` | 表单、CSS 选择器 |
| `4-1 css2.html` | CSS 进阶选择器 |
| `6-1.html` / `6-2.html` | Flex 布局 |
| `8-1 css3选择器.html` | CSS3 选择器 |
| `10-1.html` ~ `10-3.html` | 动画、幻灯片、媒体查询 |
| `15-2.html` | JavaScript 程序结构 |
| `tieba.html` | 贴吧网页元素练习 |
| `17-1.html` | 展示 JSON（格式化高亮、键值表格、校验工具） |
| `17-2.html` | fetch 获取跨域接口数据（dog.ceo） |
| `17-3.html` / `17-3-detail.html` | dummyjson 商品列表与详情 |
| `18-1.html` | canvas 粒子文字动画（文字「秦梓焱」，可改写） |
| `18-2.html` | canvas 绘制电商系统全站架构图（悬停说明 / 导出 PNG） |
| `18-3.html` | SVG 绘制知识库智能客服系统架构图（科研方向，可下载 SVG） |
| `18-4.html` | ECharts 两个图：渐变柱状图 + 双 Y 轴折线图（`cdn/echarts.min.js`） |
| `18-6.html` | mermaid 智能客服流程图 + ER 图（`cdn/mermaid.min.js`，可下载 SVG） |
| `18-7.html` | three.js 两个 3D 图表：柱状图 + 散点图（`cdn/three.min.js`） |
| `an_prompt.md` | 提示词执行日志 |

## 本地预览

双击 `index.html` 即可；涉及接口的页面建议用本地服务器打开：

```bash
python -m http.server 8000
# 然后访问 http://127.0.0.1:8000/
```

## 约定

- 所有 CSS 类名、ID、JavaScript 变量均以 `an_` 开头
- 新增页面必须加入 `index.html` 导航
- 第三方库必须下载到项目内（如 `cdn/echarts.min.js`），页面用相对路径引入，不直接引用外网地址
