/*
 * 贴吧兴趣社区 · 三级项目 mock REST 服务
 * 学生：秦梓焱 / 24001010401 / 2026-12-07
 * 仅使用 Node.js 内置模块；JSON 文件作为数据库（路径 C）。
 */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { URL } = require("url");

const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, "data", "db.json");
const PORT = Number(process.env.PORT || 8123);
const sessions = new Map();

function loadDb() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
function saveDb(db) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), "utf8");
}
function hash(password, salt) {
  return crypto.createHash("sha256").update(String(password) + String(salt)).digest("hex");
}
function publicUser(user) {
  if (!user) return null;
  const { passwordHash, salt, ...rest } = user;
  return rest;
}
function nowIso() {
  return new Date().toISOString().slice(0, 10);
}
function sendJson(res, status, code, message, data) {
  const body = JSON.stringify({ code, message, data });
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
  });
  res.end(body);
}
function ok(res, data, message = "ok") {
  sendJson(res, 200, 0, message, data);
}
function fail(res, status, message) {
  sendJson(res, status, status, message, null);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2e6) {
        reject(new Error("请求体过大"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try { resolve(JSON.parse(body)); } catch (e) { reject(new Error("JSON 格式错误")); }
    });
    req.on("error", reject);
  });
}
function tokenOf(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}
function currentUser(req) {
  const token = tokenOf(req);
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expires < Date.now()) { sessions.delete(token); return null; }
  const db = loadDb();
  return db.users.find((u) => u.id === session.userId) || null;
}
function requireUser(req, res) {
  const user = currentUser(req);
  if (!user) { fail(res, 401, "请先登录"); return null; }
  return user;
}
function requireAdmin(req, res) {
  const user = requireUser(req, res);
  if (!user) return null;
  if (user.role !== "admin") { fail(res, 403, "需要管理员权限"); return null; }
  return user;
}
function pageParams(url, defaultSize = 6) {
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const size = Math.min(50, Math.max(1, parseInt(url.searchParams.get("size") || String(defaultSize), 10) || defaultSize));
  return { page, size };
}
function publicPost(post) {
  return { ...post };
}

function apiPosts(url, res) {
  const db = loadDb();
  const { page, size } = pageParams(url, 6);
  const category = url.searchParams.get("category");
  const featured = url.searchParams.get("featured");
  let rows = db.posts.filter((p) => p.status !== "draft");
  if (category) rows = rows.filter((p) => String(p.categoryId) === String(category));
  if (featured === "1") rows = rows.filter((p) => p.featured);
  rows.sort((a, b) => Number(b.featured) - Number(a.featured) || String(b.createdAt).localeCompare(String(a.createdAt)));
  const total = rows.length;
  const start = (page - 1) * size;
  ok(res, { total, page, size, list: rows.slice(start, start + size).map(publicPost) });
}
function apiSearch(url, res) {
  const db = loadDb();
  const { page, size } = pageParams(url, 6);
  const kw = (url.searchParams.get("kw") || "").trim().toLowerCase();
  let rows = db.posts.filter((p) => p.status !== "draft");
  if (kw) {
    rows = rows.filter((p) =>
      [p.title, p.summary, p.content, p.author, ...(p.tags || [])].join(" ").toLowerCase().includes(kw)
    );
  }
  rows.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const total = rows.length;
  const start = (page - 1) * size;
  ok(res, { total, page, size, kw, list: rows.slice(start, start + size).map(publicPost) });
}
function apiDetail(url, res) {
  const db = loadDb();
  const id = Number(url.searchParams.get("id"));
  const post = db.posts.find((p) => p.id === id);
  if (!post) return fail(res, 404, "帖子不存在");
  post.views = Number(post.views || 0) + 1;
  saveDb(db);
  const category = db.categories.find((c) => c.id === post.categoryId);
  const comments = db.comments.filter((c) => c.postId === id);
  ok(res, { post, category, comments });
}

async function apiLogin(req, res) {
  const body = await readBody(req);
  const db = loadDb();
  const user = db.users.find((u) => u.username === String(body.username || "").trim());
  if (!user || hash(body.password || "", user.salt) !== user.passwordHash) {
    return fail(res, 401, "用户名或密码错误");
  }
  const token = crypto.randomBytes(24).toString("hex");
  sessions.set(token, { userId: user.id, expires: Date.now() + 2 * 60 * 60 * 1000 });
  ok(res, { token, user: publicUser(user) });
}
async function apiRegister(req, res) {
  const body = await readBody(req);
  const username = String(body.username || "").trim();
  const password = String(body.password || "");
  const nickname = String(body.nickname || "").trim() || username;
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return fail(res, 400, "用户名需为 3-20 位字母、数字或下划线");
  if (password.length < 6) return fail(res, 400, "密码至少 6 位");
  const db = loadDb();
  if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    return fail(res, 409, "用户名已存在");
  }
  const salt = crypto.randomBytes(8).toString("hex");
  const user = {
    id: Math.max(0, ...db.users.map((u) => u.id)) + 1,
    username, salt, passwordHash: hash(password, salt), nickname,
    role: "user", avatar: nickname.slice(0, 1) || "吧", bio: "这个人很懒，还没有写简介。",
    createdAt: nowIso(),
  };
  db.users.push(user);
  saveDb(db);
  const token = crypto.randomBytes(24).toString("hex");
  sessions.set(token, { userId: user.id, expires: Date.now() + 2 * 60 * 60 * 1000 });
  ok(res, { token, user: publicUser(user) }, "注册成功");
}
function apiMe(req, res) {
  const user = requireUser(req, res);
  if (user) ok(res, { user: publicUser(user) });
}
async function apiProfile(req, res) {
  const user = requireUser(req, res);
  if (!user) return;
  const body = await readBody(req);
  const db = loadDb();
  const row = db.users.find((u) => u.id === user.id);
  if (body.nickname) row.nickname = String(body.nickname).trim().slice(0, 20);
  if (body.bio !== undefined) row.bio = String(body.bio).slice(0, 120);
  saveDb(db);
  ok(res, { user: publicUser(row) }, "资料已更新");
}
async function apiComment(req, res) {
  const user = requireUser(req, res);
  if (!user) return;
  const body = await readBody(req);
  const db = loadDb();
  const post = db.posts.find((p) => p.id === Number(body.postId));
  if (!post) return fail(res, 404, "帖子不存在");
  const content = String(body.content || "").trim();
  if (content.length < 2) return fail(res, 400, "评论至少 2 个字");
  const comment = { id: Math.max(0, ...db.comments.map((c) => c.id)) + 1, postId: post.id, userId: user.id, author: user.nickname, avatar: user.avatar, content: content.slice(0, 300), createdAt: new Date().toISOString().slice(0, 16).replace("T", " ") };
  db.comments.push(comment);
  post.commentsCount = Number(post.commentsCount || 0) + 1;
  saveDb(db);
  ok(res, { comment }, "评论成功");
}

function apiStats(req, res) {
  const user = requireAdmin(req, res);
  if (!user) return;
  const db = loadDb();
  const published = db.posts.filter((p) => p.status !== "draft");
  const categoryStats = db.categories.map((c) => ({
    id: c.id, name: c.name, color: c.color,
    count: published.filter((p) => p.categoryId === c.id).length,
  }));
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    const key = d.toISOString().slice(0, 7);
    months.push({ month: key, count: published.filter((p) => String(p.createdAt).startsWith(key)).length });
  }
  const topPosts = [...published].sort((a, b) => b.views - a.views).slice(0, 5)
    .map((p) => ({ id: p.id, title: p.title, views: p.views, likes: p.likes }));
  ok(res, {
    totals: {
      posts: db.posts.length, published: published.length, users: db.users.length,
      categories: db.categories.length, comments: db.comments.length,
      views: published.reduce((s, p) => s + Number(p.views || 0), 0),
    },
    categoryStats, months, topPosts,
    recent: [...published].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 5),
  });
}

function adminPostList(req, url, res) {
  const user = requireAdmin(req, res);
  if (!user) return;
  const db = loadDb();
  const { page, size } = pageParams(url, 8);
  const kw = (url.searchParams.get("kw") || "").trim().toLowerCase();
  let rows = [...db.posts];
  if (kw) rows = rows.filter((p) => (p.title + p.author + (p.tags || []).join(" ")).toLowerCase().includes(kw));
  rows.sort((a, b) => b.id - a.id);
  const total = rows.length;
  const start = (page - 1) * size;
  ok(res, { total, page, size, list: rows.slice(start, start + size) });
}
async function adminPostSave(req, res, id) {
  const admin = requireAdmin(req, res);
  if (!admin) return;
  const body = await readBody(req);
  const db = loadDb();
  const fields = {
    title: String(body.title || "").trim(),
    summary: String(body.summary || "").trim(),
    content: String(body.content || "").trim(),
    categoryId: Number(body.categoryId),
    author: String(body.author || admin.nickname).trim(),
    image: String(body.image || "images/post-city.jpg"),
    tags: Array.isArray(body.tags) ? body.tags.slice(0, 6) : String(body.tags || "").split(/[,，]/).filter(Boolean),
    featured: Boolean(body.featured),
    status: body.status === "draft" ? "draft" : "published",
  };
  if (!fields.title || !fields.summary || !fields.content || !db.categories.some((c) => c.id === fields.categoryId)) {
    return fail(res, 400, "标题、摘要、正文和分类不能为空");
  }
  if (id) {
    const row = db.posts.find((p) => p.id === id);
    if (!row) return fail(res, 404, "帖子不存在");
    Object.assign(row, fields);
    saveDb(db);
    return ok(res, { post: row }, "已保存");
  }
  const row = {
    id: Math.max(0, ...db.posts.map((p) => p.id)) + 1,
    ...fields, authorId: admin.id, avatar: admin.avatar,
    views: 0, likes: 0, commentsCount: 0, createdAt: nowIso(),
  };
  db.posts.unshift(row);
  saveDb(db);
  ok(res, { post: row }, "已新增");
}
function adminPostDelete(req, res, id) {
  const admin = requireAdmin(req, res);
  if (!admin) return;
  const db = loadDb();
  const idx = db.posts.findIndex((p) => p.id === id);
  if (idx < 0) return fail(res, 404, "帖子不存在");
  db.posts.splice(idx, 1);
  db.comments = db.comments.filter((c) => c.postId !== id);
  saveDb(db);
  ok(res, null, "已删除");
}

function adminCategories(req, res) {
  const admin = requireAdmin(req, res);
  if (!admin) return;
  const db = loadDb();
  ok(res, db.categories.map((c) => ({ ...c, count: db.posts.filter((p) => p.categoryId === c.id).length })));
}
async function adminCategorySave(req, res, id) {
  const admin = requireAdmin(req, res);
  if (!admin) return;
  const body = await readBody(req);
  const db = loadDb();
  const name = String(body.name || "").trim();
  if (!name) return fail(res, 400, "分类名称不能为空");
  if (id) {
    const row = db.categories.find((c) => c.id === id);
    if (!row) return fail(res, 404, "分类不存在");
    row.name = name;
    row.desc = String(body.desc || row.desc);
    row.color = String(body.color || row.color);
    saveDb(db);
    return ok(res, { category: row }, "已保存");
  }
  const slug = String(body.slug || "cat" + Date.now()).replace(/[^a-z0-9]/gi, "").toLowerCase() || "cat" + Date.now();
  const row = { id: Math.max(0, ...db.categories.map((c) => c.id)) + 1, name, slug, color: String(body.color || "#3d5afe"), desc: String(body.desc || ""), icon: name.slice(0, 1) };
  db.categories.push(row);
  saveDb(db);
  ok(res, { category: row }, "已新增");
}
function adminCategoryDelete(req, res, id) {
  const admin = requireAdmin(req, res);
  if (!admin) return;
  const db = loadDb();
  if (db.posts.some((p) => p.categoryId === id)) return fail(res, 400, "该分类下还有帖子，不能删除");
  const idx = db.categories.findIndex((c) => c.id === id);
  if (idx < 0) return fail(res, 404, "分类不存在");
  db.categories.splice(idx, 1);
  saveDb(db);
  ok(res, null, "已删除");
}

function adminUsers(req, url, res) {
  const admin = requireAdmin(req, res);
  if (!admin) return;
  const db = loadDb();
  const { page, size } = pageParams(url, 8);
  const kw = (url.searchParams.get("kw") || "").trim().toLowerCase();
  let rows = db.users.map(publicUser);
  if (kw) rows = rows.filter((u) => (u.username + u.nickname).toLowerCase().includes(kw));
  rows.sort((a, b) => a.id - b.id);
  const total = rows.length;
  const start = (page - 1) * size;
  ok(res, { total, page, size, list: rows.slice(start, start + size) });
}
async function adminUserSave(req, res, id) {
  const admin = requireAdmin(req, res);
  if (!admin) return;
  const body = await readBody(req);
  const db = loadDb();
  if (!id) {
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return fail(res, 400, "用户名需为 3-20 位字母、数字或下划线");
    if (password.length < 6) return fail(res, 400, "初始密码至少 6 位");
    if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) return fail(res, 409, "用户名已存在");
    const salt = crypto.randomBytes(8).toString("hex");
    const created = {
      id: Math.max(0, ...db.users.map((u) => u.id)) + 1,
      username, salt, passwordHash: hash(password, salt),
      nickname: String(body.nickname || username).trim().slice(0, 20) || username,
      role: body.role === "admin" ? "admin" : "user",
      avatar: String(body.nickname || username).slice(0, 1),
      bio: String(body.bio || "这个人很懒，还没有写简介。").slice(0, 120),
      createdAt: nowIso(),
    };
    db.users.push(created);
    saveDb(db);
    return ok(res, { user: publicUser(created) }, "已新增");
  }
  const row = db.users.find((u) => u.id === id);
  if (!row) return fail(res, 404, "用户不存在");
  if (body.nickname) row.nickname = String(body.nickname).slice(0, 20);
  if (body.bio !== undefined) row.bio = String(body.bio).slice(0, 120);
  if (body.role && ["user", "admin"].includes(body.role)) row.role = body.role;
  saveDb(db);
  ok(res, { user: publicUser(row) }, "已保存");
}
function adminUserDelete(req, res, id, admin) {
  if (admin.id === id) return fail(res, 400, "不能删除当前登录账号");
  const db = loadDb();
  const row = db.users.find((u) => u.id === id);
  if (!row) return fail(res, 404, "用户不存在");
  if (row.role === "admin" && db.users.filter((u) => u.role === "admin").length <= 1) {
    return fail(res, 400, "至少保留一个管理员");
  }
  db.users = db.users.filter((u) => u.id !== id);
  saveDb(db);
  ok(res, null, "已删除");
}

async function apiAiSummary(req, res) {
  const body = await readBody(req);
  const db = loadDb();
  const post = db.posts.find((p) => p.id === Number(body.postId));
  if (!post) return fail(res, 404, "帖子不存在");
  const fallback = `这篇帖子围绕「${post.tags?.[0] || "兴趣社区"}」展开：${post.summary} 作者给出了可执行的步骤与个人经验，适合${post.tags?.join("、") || "同好"}收藏后慢慢看。`;
  const key = process.env.LLM_API_KEY;
  if (!key) return ok(res, { summary: fallback, source: "local", model: "local-rule" });
  try {
    const base = process.env.LLM_BASE_URL || "https://api.deepseek.com";
    const model = process.env.LLM_MODEL || "deepseek-chat";
    const r = await fetch(base.replace(/\/$/, "") + "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: "你是贴吧社区的内容编辑。用 80-120 字中文概括帖子，指出核心信息与适合的读者，不要编造事实。" },
          { role: "user", content: post.title + "\n" + post.content },
        ],
        temperature: 0.4,
      }),
    });
    const data = await r.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("空响应");
    ok(res, { summary: text, source: "llm", model });
  } catch (e) {
    ok(res, { summary: fallback, source: "local-fallback", model: "local-rule", error: String(e.message || e) });
  }
}

function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === "/" || rel === "") rel = "/index.html";
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.normalize(path.join(ROOT, rel));
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end("Forbidden"); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); res.end("404 Not Found"); return; }
    const ext = path.extname(file).toLowerCase();
    const types = {
      ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
      ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
      ".svg": "image/svg+xml", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2",
      ".ico": "image/x-icon", ".mp4": "video/mp4",
    };
    res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;
  try {
    if (pathname === "/api/health") return ok(res, { service: "tieba-mock-api", time: new Date().toISOString() });
    if (pathname === "/api/posts" && req.method === "GET") return apiPosts(url, res);
    if (pathname === "/api/posts/detail" && req.method === "GET") return apiDetail(url, res);
    if (pathname === "/api/posts/search" && req.method === "GET") return apiSearch(url, res);
    if (pathname === "/api/categories" && req.method === "GET") {
      const db = loadDb();
      return ok(res, db.categories.map((c) => ({ ...c, count: db.posts.filter((p) => p.categoryId === c.id && p.status !== "draft").length })));
    }
    if (pathname === "/api/comments" && req.method === "GET") {
      const db = loadDb();
      const postId = Number(url.searchParams.get("postId"));
      return ok(res, db.comments.filter((c) => c.postId === postId));
    }
    if (pathname === "/api/auth/login" && req.method === "POST") return await apiLogin(req, res);
    if (pathname === "/api/auth/register" && req.method === "POST") return await apiRegister(req, res);
    if (pathname === "/api/auth/me" && req.method === "GET") return apiMe(req, res);
    if (pathname === "/api/auth/profile" && req.method === "PUT") return await apiProfile(req, res);
    if (pathname === "/api/comments" && req.method === "POST") return await apiComment(req, res);
    if (pathname === "/api/ai/summary" && req.method === "POST") return await apiAiSummary(req, res);
    if (pathname === "/api/admin/stats" && req.method === "GET") return apiStats(req, res);

    if (pathname === "/api/admin/posts" && req.method === "GET") return adminPostList(req, url, res);
    if (pathname === "/api/admin/posts" && req.method === "POST") return await adminPostSave(req, res, 0);
    if (pathname === "/api/admin/posts" && req.method === "PUT") return await adminPostSave(req, res, Number(url.searchParams.get("id")));
    if (pathname === "/api/admin/posts" && req.method === "DELETE") return adminPostDelete(req, res, Number(url.searchParams.get("id")));

    if (pathname === "/api/admin/categories" && req.method === "GET") return adminCategories(req, res);
    if (pathname === "/api/admin/categories" && req.method === "POST") return await adminCategorySave(req, res, 0);
    if (pathname === "/api/admin/categories" && req.method === "PUT") return await adminCategorySave(req, res, Number(url.searchParams.get("id")));
    if (pathname === "/api/admin/categories" && req.method === "DELETE") return adminCategoryDelete(req, res, Number(url.searchParams.get("id")));

    if (pathname === "/api/admin/users" && req.method === "GET") return adminUsers(req, url, res);
    if (pathname === "/api/admin/users" && req.method === "POST") return await adminUserSave(req, res, 0);
    if (pathname === "/api/admin/users" && req.method === "PUT") return await adminUserSave(req, res, Number(url.searchParams.get("id")));
    if (pathname === "/api/admin/users" && req.method === "DELETE") {
      const admin = requireAdmin(req, res);
      if (admin) return adminUserDelete(req, res, Number(url.searchParams.get("id")), admin);
      return;
    }
    if (pathname.startsWith("/api/")) return fail(res, 404, "接口不存在");
    return serveStatic(req, res, pathname);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) fail(res, 500, err.message || "服务器错误");
  }
});

server.listen(PORT, () => {
  console.log(`贴吧兴趣社区已启动：http://127.0.0.1:${PORT}/`);
  console.log(`后台入口：http://127.0.0.1:${PORT}/admin/`);
  console.log(`演示账号：admin / admin123（管理员），qinziyan / qin123456（普通用户）`);
});
