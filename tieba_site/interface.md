# 接口文档

统一响应：

```json
{ "code": 0, "message": "ok", "data": {} }
```

失败时 `code` 为 HTTP 状态码，`message` 为中文说明，`data` 为 `null`。需要登录的接口请求头带 `Authorization: Bearer <token>`。管理员接口未登录返回 401，非管理员返回 403。

## 1. 接口总览

| 接口 | 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- | --- |
| 健康检查 | GET | `/api/health` | 前端判断服务 / 静态模式 | 无 |
| 帖子列表 | GET | `/api/posts?page=1&size=6&category=2&featured=1` | 分页、分类、精选 | 无 |
| 帖子详情 | GET | `/api/posts/detail?id=1` | 按 id 返回详情并累加浏览 | 无 |
| 搜索 | GET | `/api/posts/search?kw=摄影&page=1&size=9` | 标题 / 摘要 / 正文 / 标签搜索 | 无 |
| 分类列表 | GET | `/api/categories` | 分类及帖子数量 | 无 |
| 评论列表 | GET | `/api/comments?postId=1` | 某帖评论 | 无 |
| 登录 | POST | `/api/auth/login` | 返回 token 与用户 | 无 |
| 注册 | POST | `/api/auth/register` | 用户名唯一性、密码哈希 | 无 |
| 当前用户 | GET | `/api/auth/me` | 返回登录用户 | 用户 |
| 修改资料 | PUT | `/api/auth/profile` | 昵称 / 简介 | 用户 |
| 发表评论 | POST | `/api/comments` | 新增评论 | 用户 |
| AI 摘要 | POST | `/api/ai/summary` | 大模型或本地回退 | 无 |
| 统计 | GET | `/api/admin/stats` | 仪表盘数据 | 管理员 |
| 帖子管理 | GET / POST / PUT / DELETE | `/api/admin/posts` | 搜索、分页、增删改 | 管理员 |
| 分类管理 | GET / POST / PUT / DELETE | `/api/admin/categories` | 增删改查 | 管理员 |
| 用户管理 | GET / POST / PUT / DELETE | `/api/admin/users` | 搜索、分页、增删改 | 管理员 |

## 2. 列表

`GET /api/posts?page=1&size=6&category=2`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 2,
    "page": 1,
    "size": 6,
    "list": [
      {
        "id": 1,
        "title": "第一次用胶片拍城市夜景，附上全部参数和踩坑记录",
        "summary": "ISO 400、F2.8、曝光 8 秒，三脚架一定要稳……",
        "categoryId": 2,
        "author": "林间有风",
        "image": "images/post-city.jpg",
        "tags": ["摄影", "城市", "胶片"],
        "views": 1240,
        "likes": 328,
        "commentsCount": 3,
        "featured": true,
        "createdAt": "2026-11-28"
      }
    ]
  }
}
```

## 3. 详情

`GET /api/posts/detail?id=1`

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "post": {
      "id": 1,
      "title": "第一次用胶片拍城市夜景，附上全部参数和踩坑记录",
      "content": "第一段……\n\n第二段……",
      "views": 1241
    },
    "category": { "id": 2, "name": "摄影", "slug": "photo", "color": "#0984e3" },
    "comments": [
      { "id": 1, "postId": 1, "author": "光圈开大", "content": "胶片夜景的高光真的难控……", "createdAt": "2026-11-28 21:10" }
    ]
  }
}
```

详情页通过 `location.search` 读取 `id`，再调用该接口；相关推荐调用列表接口的 `category` 参数。

## 4. 搜索

`GET /api/posts/search?kw=摄影&page=1&size=9`

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 2,
    "page": 1,
    "size": 9,
    "kw": "摄影",
    "list": [{ "id": 1, "title": "第一次用胶片拍城市夜景……" }]
  }
}
```

## 5. 登录 / 注册

`POST /api/auth/login`

```json
{ "username": "qinziyan", "password": "qin123456" }
```

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "token": "b1f3…",
    "user": { "id": 2, "username": "qinziyan", "nickname": "秦梓焱", "role": "user", "avatar": "秦" }
  }
}
```

`POST /api/auth/register`

```json
{ "username": "newuser", "nickname": "新吧友", "password": "abc123456" }
```

用户名规则：3—20 位字母、数字或下划线；密码至少 6 位；用户名不区分大小写唯一。后端用 `sha256(password + salt)` 保存密码。

## 6. 评论

`POST /api/comments`（需要用户 token）

```json
{ "postId": 1, "content": "这组参数很实用。" }
```

成功后写入 `data/comments`，并让对应帖子的 `commentsCount` 加 1。

## 7. 后台

`GET /api/admin/posts?kw=摄影&page=1&size=8`（管理员）

`POST /api/admin/posts`

```json
{
  "title": "新帖子",
  "summary": "摘要",
  "content": "第一段\n\n第二段",
  "categoryId": 2,
  "author": "管理员",
  "image": "images/post-city.jpg",
  "tags": ["摄影", "演示"],
  "featured": false,
  "status": "published"
}
```

`PUT /api/admin/posts?id=13` 修改，`DELETE /api/admin/posts?id=13` 删除（同时删除评论）。

`/api/admin/categories`：GET 列表、POST 新增、PUT `?id=` 修改、DELETE `?id=` 删除；分类下存在帖子时拒绝删除。

`/api/admin/users`：GET 列表、POST 新增（需 `username`、`password`）、PUT `?id=` 修改昵称 / 角色 / 简介、DELETE `?id=` 删除；不能删除当前登录账号，至少保留一个管理员。

## 8. 统计与 AI

`GET /api/admin/stats` 返回：

```json
{
  "totals": { "posts": 12, "published": 12, "users": 3, "categories": 6, "comments": 10, "views": 11187 },
  "categoryStats": [{ "id": 1, "name": "游戏", "color": "#6c5ce7", "count": 1 }],
  "months": [{ "month": "2026-07", "count": 0 }],
  "topPosts": [{ "id": 3, "title": "2000 元价位耳机横评……", "views": 1580, "likes": 412 }],
  "recent": [{ "id": 1, "title": "第一次用胶片拍城市夜景……", "author": "林间有风", "categoryId": 2 }]
}
```

`POST /api/ai/summary`

```json
{ "postId": 1 }
```

```json
{ "code": 0, "message": "ok", "data": { "summary": "这篇帖子围绕「摄影」展开：……", "source": "local", "model": "local-rule" } }
```

配置 `LLM_API_KEY` 后调用 OpenAI 兼容 `/chat/completions`，成功时 `source` 为 `llm`，失败回退 `local-fallback`，接口不会因模型异常而失败。

## 9. 静态回退

`js/qin-api.js` 先请求 `/api/health`；在 GitHub Pages / `file://` 下失败，改用 `qin-seed.js` + `localStorage` 实现同名方法。接口契约与本地 API 一致，方便同一套页面在两种环境运行。
