/*
 * 秦梓焱 / 24001010401 / 2026-12-07
 * 前端 API 适配层：本地 Node 服务走 /api，GitHub Pages / file:// 走本地 mock。
 */
(function () {
  "use strict";

  var LS_TOKEN = "qin_token";
  var LS_USER = "qin_user";
  var LS_DB = "qin_db_v1";
  var mode = "local";
  var localDb = null;

  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; }
  }
  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 忽略隐私模式写入失败 */ }
  }
  function clone(value) { return JSON.parse(JSON.stringify(value)); }

  function getStoredUser() { return readJson(LS_USER); }
  function setSession(token, user) {
    if (token) localStorage.setItem(LS_TOKEN, token); else localStorage.removeItem(LS_TOKEN);
    if (user) writeJson(LS_USER, user); else localStorage.removeItem(LS_USER);
  }
  function token() { return localStorage.getItem(LS_TOKEN) || ""; }
  function clearSession() { setSession("", null); }

  async function detectMode() {
    if (location.protocol === "file:") return "local";
    try {
      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 900);
      var res = await fetch("/api/health", { cache: "no-store", signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        var json = await res.json();
        if (json && json.code === 0) return "server";
      }
    } catch (e) { /* 静态部署，回退 mock */ }
    return "local";
  }

  async function sha256(text) {
    if (!window.crypto || !window.crypto.subtle) throw new Error("当前环境不支持 Web Crypto，请用本地服务器访问");
    var data = new TextEncoder().encode(text);
    var buf = await window.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  }
  function randomToken(prefix) {
    var bytes = new Uint8Array(16);
    (window.crypto || { getRandomValues: function (a) { for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256); return a; } }).getRandomValues(bytes);
    return (prefix || "local") + "-" + Array.from(bytes).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  }

  async function loadLocalDb() {
    var saved = localStorage.getItem(LS_DB);
    if (saved) {
      try { localDb = JSON.parse(saved); return; } catch (e) { /* 重新加载种子 */ }
    }
    if (!window.QIN_SEED) throw new Error("缺少 data/db.json 种子数据");
    localDb = clone(window.QIN_SEED);
    writeJson(LS_DB, localDb);
  }
  function saveLocalDb() { writeJson(LS_DB, localDb); }

  async function request(path, options) {
    options = options || {};
    var headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    if (token()) headers.Authorization = "Bearer " + token();
    var res = await fetch(path, {
      method: options.method || "GET",
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    var json = null;
    try { json = await res.json(); } catch (e) { /* 非 JSON */ }
    if (!res.ok || !json || json.code !== 0) {
      if (res.status === 401) clearSession();
      throw new Error((json && json.message) || ("请求失败：" + res.status));
    }
    return json.data;
  }

  /* ---------- 本地 mock 实现 ---------- */
  function localCategories() {
    return localDb.categories.map(function (c) {
      return Object.assign({}, c, { count: localDb.posts.filter(function (p) { return p.categoryId === c.id && p.status !== "draft"; }).length });
    });
  }
  function localList(params) {
    var page = Math.max(1, Number(params.page) || 1);
    var size = Math.min(50, Math.max(1, Number(params.size) || 6));
    var rows = localDb.posts.filter(function (p) { return p.status !== "draft"; });
    if (params.category) rows = rows.filter(function (p) { return String(p.categoryId) === String(params.category); });
    if (params.featured) rows = rows.filter(function (p) { return p.featured; });
    if (params.kw) {
      var kw = String(params.kw).toLowerCase();
      rows = rows.filter(function (p) {
        return [p.title, p.summary, p.content, p.author].concat(p.tags || []).join(" ").toLowerCase().indexOf(kw) >= 0;
      });
    }
    rows.sort(function (a, b) { return Number(b.featured) - Number(a.featured) || String(b.createdAt).localeCompare(String(a.createdAt)); });
    var total = rows.length;
    var start = (page - 1) * size;
    return { total: total, page: page, size: size, list: clone(rows.slice(start, start + size)) };
  }
  function requireLocalUser() {
    var user = getStoredUser();
    if (!user) throw new Error("请先登录");
    return user;
  }
  function requireLocalAdmin() {
    var user = requireLocalUser();
    if (user.role !== "admin") throw new Error("需要管理员权限");
    return user;
  }
  function localAiSummary(post) {
    return "这篇帖子围绕「" + ((post.tags && post.tags[0]) || "兴趣社区") + "」展开：" + post.summary + " 作者给出了可执行的步骤与个人经验，适合" + ((post.tags && post.tags.join("、")) || "同好") + "收藏后慢慢看。";
  }

  /* ---------- 对外 API ---------- */
  var api = {
    ready: null,
    mode: function () { return mode; },
    getUser: getStoredUser,
    logout: clearSession,

    getPosts: async function (params) {
      await api.ready; params = params || {};
      if (mode === "server") {
        var q = new URLSearchParams();
        if (params.page) q.set("page", params.page);
        if (params.size) q.set("size", params.size);
        if (params.category) q.set("category", params.category);
        if (params.featured) q.set("featured", "1");
        return request("/api/posts?" + q.toString());
      }
      return localList(params);
    },
    getPost: async function (id) {
      await api.ready;
      if (mode === "server") return request("/api/posts/detail?id=" + encodeURIComponent(id));
      var post = localDb.posts.find(function (p) { return p.id === Number(id); });
      if (!post) throw new Error("帖子不存在");
      post.views = Number(post.views || 0) + 1;
      saveLocalDb();
      return {
        post: clone(post),
        category: clone(localDb.categories.find(function (c) { return c.id === post.categoryId; }) || null),
        comments: clone(localDb.comments.filter(function (c) { return c.postId === post.id; })),
      };
    },
    searchPosts: async function (kw, page, size) {
      await api.ready;
      if (mode === "server") {
        return request("/api/posts/search?kw=" + encodeURIComponent(kw || "") + "&page=" + (page || 1) + "&size=" + (size || 6));
      }
      return localList({ kw: kw, page: page, size: size });
    },
    getCategories: async function () {
      await api.ready;
      if (mode === "server") return request("/api/categories");
      return localCategories();
    },
    getComments: async function (postId) {
      await api.ready;
      if (mode === "server") return request("/api/comments?postId=" + encodeURIComponent(postId));
      return clone(localDb.comments.filter(function (c) { return c.postId === Number(postId); }));
    },
    addComment: async function (postId, content) {
      await api.ready;
      if (mode === "server") {
        var data = await request("/api/comments", { method: "POST", body: { postId: postId, content: content } });
        return data.comment;
      }
      var user = requireLocalUser();
      var post = localDb.posts.find(function (p) { return p.id === Number(postId); });
      if (!post) throw new Error("帖子不存在");
      if (!content || content.trim().length < 2) throw new Error("评论至少 2 个字");
      var comment = {
        id: Math.max.apply(null, [0].concat(localDb.comments.map(function (c) { return c.id; }))) + 1,
        postId: post.id, userId: user.id, author: user.nickname,
        avatar: user.avatar || user.nickname.slice(0, 1),
        content: content.trim().slice(0, 300),
        createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      };
      localDb.comments.push(comment);
      post.commentsCount = Number(post.commentsCount || 0) + 1;
      saveLocalDb();
      return clone(comment);
    },

    login: async function (username, password) {
      await api.ready;
      if (mode === "server") {
        var data = await request("/api/auth/login", { method: "POST", body: { username: username, password: password } });
        setSession(data.token, data.user);
        return data.user;
      }
      var user = localDb.users.find(function (u) { return u.username.toLowerCase() === String(username).trim().toLowerCase(); });
      if (!user) throw new Error("用户名或密码错误");
      var hashed = await sha256(String(password) + user.salt);
      if (hashed !== user.passwordHash) throw new Error("用户名或密码错误");
      var pub = clone(user); delete pub.passwordHash; delete pub.salt;
      setSession(randomToken("local"), pub);
      return pub;
    },
    register: async function (payload) {
      await api.ready;
      if (mode === "server") {
        var data = await request("/api/auth/register", { method: "POST", body: payload });
        setSession(data.token, data.user);
        return data.user;
      }
      var username = String(payload.username || "").trim();
      if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) throw new Error("用户名需为 3-20 位字母、数字或下划线");
      if (String(payload.password || "").length < 6) throw new Error("密码至少 6 位");
      if (localDb.users.some(function (u) { return u.username.toLowerCase() === username.toLowerCase(); })) throw new Error("用户名已存在");
      var salt = randomToken("salt");
      var user = {
        id: Math.max.apply(null, [0].concat(localDb.users.map(function (u) { return u.id; }))) + 1,
        username: username, salt: salt, passwordHash: await sha256(String(payload.password) + salt),
        nickname: String(payload.nickname || username).trim().slice(0, 20) || username,
        role: "user", avatar: String(payload.nickname || username).slice(0, 1) || "吧",
        bio: "这个人很懒，还没有写简介。", createdAt: new Date().toISOString().slice(0, 10),
      };
      localDb.users.push(user);
      saveLocalDb();
      var pub = clone(user); delete pub.passwordHash; delete pub.salt;
      setSession(randomToken("local"), pub);
      return pub;
    },
    me: async function () {
      await api.ready;
      if (mode === "server") {
        var data = await request("/api/auth/me");
        writeJson(LS_USER, data.user);
        return data.user;
      }
      var user = getStoredUser();
      if (!user) throw new Error("请先登录");
      return user;
    },
    updateProfile: async function (payload) {
      await api.ready;
      if (mode === "server") {
        var data = await request("/api/auth/profile", { method: "PUT", body: payload });
        writeJson(LS_USER, data.user);
        return data.user;
      }
      var user = requireLocalUser();
      var row = localDb.users.find(function (u) { return u.id === user.id; });
      if (payload.nickname) row.nickname = String(payload.nickname).trim().slice(0, 20);
      if (payload.bio !== undefined) row.bio = String(payload.bio).slice(0, 120);
      saveLocalDb();
      var pub = clone(row); delete pub.passwordHash; delete pub.salt;
      writeJson(LS_USER, pub);
      return pub;
    },

    aiSummary: async function (postId) {
      await api.ready;
      if (mode === "server") return request("/api/ai/summary", { method: "POST", body: { postId: postId } });
      var post = localDb.posts.find(function (p) { return p.id === Number(postId); });
      if (!post) throw new Error("帖子不存在");
      return { summary: localAiSummary(post), source: "local", model: "local-rule" };
    },

    adminStats: async function () {
      await api.ready;
      if (mode === "server") return request("/api/admin/stats");
      requireLocalAdmin();
      var published = localDb.posts.filter(function (p) { return p.status !== "draft"; });
      var months = [];
      for (var i = 5; i >= 0; i--) {
        var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
        var key = d.toISOString().slice(0, 7);
        months.push({ month: key, count: published.filter(function (p) { return String(p.createdAt).indexOf(key) === 0; }).length });
      }
      return {
        totals: {
          posts: localDb.posts.length, published: published.length, users: localDb.users.length,
          categories: localDb.categories.length, comments: localDb.comments.length,
          views: published.reduce(function (s, p) { return s + Number(p.views || 0); }, 0),
        },
        categoryStats: localDb.categories.map(function (c) {
          return { id: c.id, name: c.name, color: c.color, count: published.filter(function (p) { return p.categoryId === c.id; }).length };
        }),
        months: months,
        topPosts: clone(published.slice().sort(function (a, b) { return b.views - a.views; }).slice(0, 5)).map(function (p) { return { id: p.id, title: p.title, views: p.views, likes: p.likes }; }),
        recent: clone(published.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); }).slice(0, 5)),
      };
    },
    adminPosts: async function (kw, page, size) {
      await api.ready;
      if (mode === "server") return request("/api/admin/posts?kw=" + encodeURIComponent(kw || "") + "&page=" + (page || 1) + "&size=" + (size || 8));
      requireLocalAdmin();
      var rows = localDb.posts.slice().filter(function (p) {
        return !kw || (p.title + p.author + (p.tags || []).join(" ")).toLowerCase().indexOf(String(kw).toLowerCase()) >= 0;
      }).sort(function (a, b) { return b.id - a.id; });
      var total = rows.length; page = Math.max(1, page || 1); size = size || 8;
      return { total: total, page: page, size: size, list: clone(rows.slice((page - 1) * size, (page - 1) * size + size)) };
    },
    adminSavePost: async function (post) {
      await api.ready;
      if (mode === "server") {
        var url = "/api/admin/posts" + (post.id ? "?id=" + post.id : "");
        return request(url, { method: post.id ? "PUT" : "POST", body: post });
      }
      requireLocalAdmin();
      var fields = {
        title: String(post.title || "").trim(), summary: String(post.summary || "").trim(),
        content: String(post.content || "").trim(), categoryId: Number(post.categoryId),
        author: String(post.author || "管理员").trim(), image: String(post.image || "images/post-city.jpg"),
        tags: Array.isArray(post.tags) ? post.tags.slice(0, 6) : String(post.tags || "").split(/[,，]/).filter(Boolean),
        featured: Boolean(post.featured), status: post.status === "draft" ? "draft" : "published",
      };
      if (!fields.title || !fields.summary || !fields.content || !localDb.categories.some(function (c) { return c.id === fields.categoryId; })) throw new Error("标题、摘要、正文和分类不能为空");
      if (post.id) {
        var row = localDb.posts.find(function (p) { return p.id === Number(post.id); });
        if (!row) throw new Error("帖子不存在");
        Object.assign(row, fields); saveLocalDb(); return clone(row);
      }
      var created = Object.assign({ id: Math.max.apply(null, [0].concat(localDb.posts.map(function (p) { return p.id; }))) + 1 }, fields, {
        authorId: 1, avatar: "管", views: 0, likes: 0, commentsCount: 0,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      localDb.posts.unshift(created); saveLocalDb(); return clone(created);
    },
    adminDeletePost: async function (id) {
      await api.ready;
      if (mode === "server") return request("/api/admin/posts?id=" + id, { method: "DELETE" });
      requireLocalAdmin();
      localDb.posts = localDb.posts.filter(function (p) { return p.id !== Number(id); });
      localDb.comments = localDb.comments.filter(function (c) { return c.postId !== Number(id); });
      saveLocalDb();
    },
    adminCategories: async function () {
      await api.ready;
      if (mode === "server") return request("/api/admin/categories");
      requireLocalAdmin();
      return localCategories();
    },
    adminSaveCategory: async function (category) {
      await api.ready;
      if (mode === "server") {
        var url = "/api/admin/categories" + (category.id ? "?id=" + category.id : "");
        return request(url, { method: category.id ? "PUT" : "POST", body: category });
      }
      requireLocalAdmin();
      var name = String(category.name || "").trim();
      if (!name) throw new Error("分类名称不能为空");
      if (category.id) {
        var row = localDb.categories.find(function (c) { return c.id === Number(category.id); });
        if (!row) throw new Error("分类不存在");
        row.name = name; row.desc = String(category.desc || row.desc); row.color = String(category.color || row.color);
        saveLocalDb(); return clone(row);
      }
      var created = {
        id: Math.max.apply(null, [0].concat(localDb.categories.map(function (c) { return c.id; }))) + 1,
        name: name, slug: String(category.slug || "cat" + Date.now()).replace(/[^a-z0-9]/gi, "").toLowerCase(),
        color: String(category.color || "#3d5afe"), desc: String(category.desc || ""), icon: name.slice(0, 1),
      };
      localDb.categories.push(created); saveLocalDb(); return clone(created);
    },
    adminDeleteCategory: async function (id) {
      await api.ready;
      if (mode === "server") return request("/api/admin/categories?id=" + id, { method: "DELETE" });
      requireLocalAdmin();
      if (localDb.posts.some(function (p) { return p.categoryId === Number(id); })) throw new Error("该分类下还有帖子，不能删除");
      localDb.categories = localDb.categories.filter(function (c) { return c.id !== Number(id); });
      saveLocalDb();
    },
    adminUsers: async function (kw, page, size) {
      await api.ready;
      if (mode === "server") return request("/api/admin/users?kw=" + encodeURIComponent(kw || "") + "&page=" + (page || 1) + "&size=" + (size || 8));
      requireLocalAdmin();
      var rows = localDb.users.filter(function (u) {
        return !kw || (u.username + u.nickname).toLowerCase().indexOf(String(kw).toLowerCase()) >= 0;
      }).map(function (u) { var p = clone(u); delete p.passwordHash; delete p.salt; return p; });
      var total = rows.length; page = Math.max(1, page || 1); size = size || 8;
      return { total: total, page: page, size: size, list: rows.slice((page - 1) * size, (page - 1) * size + size) };
    },
    adminSaveUser: async function (user) {
      await api.ready;
      if (mode === "server") return request("/api/admin/users" + (user.id ? "?id=" + user.id : ""), { method: user.id ? "PUT" : "POST", body: user });
      requireLocalAdmin();
      if (!user.id) {
        var username = String(user.username || "").trim();
        if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) throw new Error("用户名需为 3-20 位字母、数字或下划线");
        if (String(user.password || "").length < 6) throw new Error("初始密码至少 6 位");
        if (localDb.users.some(function (u) { return u.username.toLowerCase() === username.toLowerCase(); })) throw new Error("用户名已存在");
        var salt = randomToken("salt");
        var created = {
          id: Math.max.apply(null, [0].concat(localDb.users.map(function (u) { return u.id; }))) + 1,
          username: username, salt: salt, passwordHash: await sha256(String(user.password) + salt),
          nickname: String(user.nickname || username).trim().slice(0, 20) || username,
          role: user.role === "admin" ? "admin" : "user",
          avatar: String(user.nickname || username).slice(0, 1) || "吧",
          bio: String(user.bio || "这个人很懒，还没有写简介。").slice(0, 120),
          createdAt: new Date().toISOString().slice(0, 10),
        };
        localDb.users.push(created); saveLocalDb();
        var pubNew = clone(created); delete pubNew.passwordHash; delete pubNew.salt; return pubNew;
      }
      var row = localDb.users.find(function (u) { return u.id === Number(user.id); });
      if (!row) throw new Error("用户不存在");
      if (user.nickname) row.nickname = String(user.nickname).slice(0, 20);
      if (user.bio !== undefined) row.bio = String(user.bio).slice(0, 120);
      if (user.role && ["user", "admin"].indexOf(user.role) >= 0) row.role = user.role;
      saveLocalDb();
      var pub = clone(row); delete pub.passwordHash; delete pub.salt; return pub;
    },
    adminDeleteUser: async function (id) {
      await api.ready;
      if (mode === "server") return request("/api/admin/users?id=" + id, { method: "DELETE" });
      var admin = requireLocalAdmin();
      if (admin.id === Number(id)) throw new Error("不能删除当前登录账号");
      var row = localDb.users.find(function (u) { return u.id === Number(id); });
      if (!row) throw new Error("用户不存在");
      if (row.role === "admin" && localDb.users.filter(function (u) { return u.role === "admin"; }).length <= 1) throw new Error("至少保留一个管理员");
      localDb.users = localDb.users.filter(function (u) { return u.id !== Number(id); });
      saveLocalDb();
    },
  };

  api.ready = (async function () {
    mode = await detectMode();
    if (mode === "local") await loadLocalDb();
    return api;
  })();
  window.qin_api = api;
})();
