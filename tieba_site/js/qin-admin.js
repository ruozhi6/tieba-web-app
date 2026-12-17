/* 秦梓焱 / 24001010401 / 2026-12-07 — 后台公共外壳与管理员守卫 */
(function () {
  "use strict";

  function qin_page() {
    var path = location.pathname.replace(/\\/g, "/");
    if (path.endsWith("/posts.html")) return "posts";
    if (path.endsWith("/categories.html")) return "categories";
    if (path.endsWith("/users.html")) return "users";
    return "dashboard";
  }
  function qin_sidebar() {
    var page = qin_page();
    var items = [
      ["dashboard", "index.html", "仪", "仪表盘"],
      ["posts", "posts.html", "帖", "帖子管理"],
      ["categories", "categories.html", "类", "分类管理"],
      ["users", "users.html", "人", "用户管理"],
    ];
    var host = document.getElementById("qin_admin_side");
    if (!host) return;
    host.innerHTML = '<a class="qin_admin_brand" href="index.html"><span class="qin_brand_mark">贴</span><span><strong>贴吧后台</strong><small>ADMIN CONSOLE</small></span></a>' +
      '<nav class="qin_admin_nav" aria-label="后台导航">' + items.map(function (it) {
        return '<a class="qin_admin_link' + (page === it[0] ? " qin_is_active" : "") + '" href="' + it[1] + '"><b>' + it[2] + '</b>' + it[3] + '</a>';
      }).join("") + '</nav>' +
      '<div class="qin_admin_side_foot">秦梓焱 · 24001010401<br>高级网页设计I 三级项目<br><a href="../index.html" style="color:#8fa0bd">← 返回前台</a></div>';
  }
  function qin_top(user, title) {
    var host = document.getElementById("qin_admin_top");
    if (!host) return;
    host.innerHTML = '<div><h1>' + title + '</h1><p>贴吧兴趣社区 · 后台管理</p></div>' +
      '<div class="qin_admin_user"><a href="../index.html" class="qin_btn qin_btn_ghost qin_btn_small">前台</a><span class="qin_avatar">' + qin_escape(user.avatar || user.nickname.slice(0, 1)) + '</span><span>' + qin_escape(user.nickname) + '</span><button class="qin_logout" type="button" data-qin-logout>退出</button></div>';
  }

  window.qin_admin_ready = (async function () {
    await qin_api.ready;
    qin_sidebar();
    try {
      var user = await qin_api.me();
      if (!user || user.role !== "admin") {
        qin_toast("需要管理员权限", true);
        setTimeout(function () { location.href = "../login.html?redirect=" + encodeURIComponent(location.pathname.split("/").slice(-2).join("/")); }, 500);
        throw new Error("forbidden");
      }
      var titles = { dashboard: "仪表盘", posts: "帖子管理", categories: "分类管理", users: "用户管理" };
      qin_top(user, titles[qin_page()]);
      return user;
    } catch (e) {
      if (e.message !== "forbidden") {
        qin_toast("请先登录管理员账号", true);
        setTimeout(function () { location.href = "../login.html?redirect=" + encodeURIComponent(location.pathname.split("/").slice(-2).join("/")); }, 500);
      }
      throw e;
    }
  })();
})();

