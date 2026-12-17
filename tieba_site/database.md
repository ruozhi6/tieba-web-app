# 数据库 / JSON 结构说明

本项目选择**路径 C：本地 JSON + mock 接口**。数据库文件为 `data/db.json`，服务端 `server.js` 每次请求读取、修改后写回；静态部署时同一份种子数据复制到 `js/qin-seed.js`，存在浏览器 `localStorage` 的 `qin_db_v1` 中。

## 1. 实体与关系

```
users 1 ──< comments >── 1 posts
categories 1 ──< posts
```

- `users`：登录账号（管理员 / 普通用户）。
- `categories`：6 个兴趣分类。
- `posts`：12 篇帖子，主数据，列表与详情都由它驱动。
- `comments`：10 条评论，关联 `posts.id` 与 `users.id`（种子评论的 `userId` 可省略，`author` 为展示名）。

主键均为自增整数 `id`；`posts.categoryId` 关联 `categories.id`；`comments.postId` 关联 `posts.id`。

## 2. 字段

### users

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | number | 主键 |
| username | string | 登录用户名，3—20 位字母 / 数字 / 下划线，唯一 |
| salt | string | 密码盐 |
| passwordHash | string | `sha256(password + salt)` |
| nickname | string | 展示昵称 |
| role | string | `admin` / `user` |
| avatar | string | 头像文字（取昵称首字） |
| bio | string | 个人简介 |
| createdAt | string | 注册日期，`YYYY-MM-DD` |

### categories

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | number | 主键 |
| name | string | 分类名 |
| slug | string | 英文标识 |
| color | string | 主题色 |
| icon | string | 分类图标文字 |
| desc | string | 分类描述 |

### posts

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | number | 主键 |
| title | string | 标题 |
| summary | string | 列表摘要 |
| content | string | 正文，空行分段 |
| categoryId | number | 所属分类 |
| author / authorId | string / number | 作者名 / 作者 id |
| avatar | string | 作者头像文字 |
| image | string | 本地封面路径，如 `images/post-city.jpg` |
| tags | string[] | 标签 |
| views / likes / commentsCount | number | 浏览 / 点赞 / 评论数 |
| featured | boolean | 是否首页精选 |
| status | string | `published` / `draft` |
| createdAt | string | 发布日期 |

### comments

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | number | 主键 |
| postId | number | 所属帖子 |
| userId | number | 评论用户 id（种子数据可省略） |
| author / avatar | string | 展示名 / 头像文字 |
| content | string | 评论内容，2—300 字 |
| createdAt | string | 评论时间 |

## 3. JSON 示例

```json
{
  "meta": { "name": "贴吧兴趣社区", "version": "1.0", "updatedAt": "2026-12-07" },
  "users": [
    {
      "id": 1, "username": "admin", "salt": "a1b2c3d4",
      "passwordHash": "……", "nickname": "管理员", "role": "admin",
      "avatar": "管", "bio": "负责贴吧内容与后台运营。", "createdAt": "2026-09-01"
    }
  ],
  "categories": [
    { "id": 2, "name": "摄影", "slug": "photo", "color": "#0984e3", "desc": "器材、后期与作品互评", "icon": "摄" }
  ],
  "posts": [
    {
      "id": 1, "title": "第一次用胶片拍城市夜景，附上全部参数和踩坑记录",
      "summary": "ISO 400、F2.8、曝光 8 秒，三脚架一定要稳……",
      "content": "第一段……\n\n第二段……", "categoryId": 2, "authorId": 2,
      "author": "林间有风", "avatar": "林", "image": "images/post-city.jpg",
      "tags": ["摄影", "城市", "胶片"], "views": 1240, "likes": 328,
      "commentsCount": 3, "featured": true, "status": "published", "createdAt": "2026-11-28"
    }
  ],
  "comments": [
    { "id": 1, "postId": 1, "author": "光圈开大", "avatar": "光", "content": "胶片夜景的高光真的难控……", "createdAt": "2026-11-28 21:10" }
  ]
}
```

## 4. 测试数据

- 用户：`admin`（管理员，`admin123`）、`qinziyan`（普通用户，`qin123456`）、`testuser`（普通用户，`test1234`）。
- 分类：游戏、摄影、旅行、数码、美食、读书，各 1—3 篇帖子。
- 帖子：12 篇，其中 3 篇 `featured: true`；`author` 为“秦梓焱”的 1 篇用于个人中心演示。
- 评论：10 条，分布在帖子 1—5。
- 种子数据中的 `passwordHash` 由 `sha256(password + salt)` 计算；不要手动改密码字段，注册接口会自动生成 salt。

## 5. 重建 / 重置

路径 C 没有 SQL 建表语句；JSON 文件本身就是数据库。

- 本地服务：恢复 `data/db.json` 为仓库版本，重启 `node server.js` 即可。
- 静态模式：浏览器控制台执行 `localStorage.removeItem("qin_db_v1")`，刷新页面会从 `js/qin-seed.js` 重新载入种子数据。
- 修改 `data/db.json` 后，需同步执行一次种子脚本（见 `README.md`）或手工复制到 `js/qin-seed.js`，否则静态模式与本地服务的数据不一致。

## 6. 为什么不使用真实数据库

课程允许路径 A（真实后端 + 数据库）、路径 B（BAAS）、路径 C（本地 JSON / mock）。本项目选择路径 C，重点是原生前端、接口契约、后台 CRUD 与数据驱动渲染；所有接口都走同一套 HTTP 路由，后续替换为 Express + SQLite 时，前端只改 `qin-api.js` 的 base URL 即可。
