/*
 * 秦梓焱 / 24001010401 / 2026-12-07
 * 公共布局、导航、页脚、提示与通用工具。
 */
(function () {
  "use strict";

  function qin_escape(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function qin_date(value) {
    if (!value) return "";
    return String(value).replace("T", " ").slice(0, 16);
  }
  function qin_query(name) {
    return new URLSearchParams(location.search).get(name) || "";
  }
  function qin_user() {
    try { return JSON.parse(localStorage.getItem("qin_user") || "null"); } catch (e) { return null; }
  }
  function qin_is_here(file) {
    var path = location.pathname.replace(/\\/g, "/");
    if (file === "index.html") return path === "/" || path.endsWith("/index.html") || path.endsWith("/tieba_site/");
    return path.endsWith("/" + file);
  }

  function qin_render_header() {
    var host = document.getElementById("qin_header");
    if (!host) return;
    var user = qin_user();
    var auth = user
      ? '<a class="qin_user_link" href="profile.html"><span class="qin_avatar">' + qin_escape(user.avatar || user.nickname.slice(0, 1)) + '</span><span>' + qin_escape(user.nickname) + '</span></a>' +
        (user.role === "admin" ? '<a class="qin_btn qin_btn_ghost qin_btn_small" href="admin/index.html">后台</a>' : "") +
        '<button class="qin_logout" type="button" data-qin-logout>退出</button>'
      : '<a class="qin_btn qin_btn_ghost qin_btn_small" href="login.html">登录</a><a class="qin_btn qin_btn_primary qin_btn_small" href="register.html">注册</a>';
    host.innerHTML =
      '<header class="qin_header" id="qin_header_bar">' +
        '<div class="qin_header_inner">' +
          '<a class="qin_brand" href="index.html" aria-label="贴吧兴趣社区首页">' +
            '<span class="qin_brand_mark">贴</span>' +
            '<span class="qin_brand_text"><strong>贴吧兴趣社区</strong><small>TIEBA · INTEREST LAB</small></span>' +
          '</a>' +
          '<nav class="qin_nav" aria-label="主导航">' +
            '<a class="qin_nav_link' + (qin_is_here("index.html") ? " qin_is_active" : "") + '" href="index.html">首页</a>' +
            '<a class="qin_nav_link' + (qin_is_here("list.html") ? " qin_is_active" : "") + '" href="list.html">热门吧</a>' +
            '<a class="qin_nav_link' + (qin_is_here("search.html") ? " qin_is_active" : "") + '" href="search.html">搜索</a>' +
            '<a class="qin_nav_link' + (qin_is_here("about.html") ? " qin_is_active" : "") + '" href="about.html">关于</a>' +
          '</nav>' +
          '<form class="qin_header_search" action="search.html" method="get" role="search">' +
            '<input name="kw" type="search" placeholder="搜索帖子、吧友或标签" aria-label="搜索帖子">' +
            '<button type="submit" aria-label="搜索">⌕</button>' +
          '</form>' +
          '<div class="qin_auth">' + auth + '</div>' +
        '</div>' +
      '</header>';
  }

  function qin_render_footer() {
    var host = document.getElementById("qin_footer");
    if (!host) return;
    host.innerHTML =
      '<footer class="qin_footer">' +
        '<div class="qin_wrap">' +
          '<div class="qin_footer_inner">' +
            '<div><strong>贴吧兴趣社区</strong><p>一个用原生 HTML5、CSS3 与 JavaScript 完成的贴吧主题兴趣社区。内容由本地 JSON 驱动，图片与脚本全部本地化。</p></div>' +
            '<div><div class="qin_footer_links">' +
              '<a href="index.html">首页</a><a href="list.html">热门吧</a><a href="search.html">搜索</a><a href="about.html">关于</a><a href="login.html">登录</a>' +
            '</div><p>秦梓焱 · 24001010401 · 24004班</p></div>' +
          '</div>' +
          '<div class="qin_footer_bottom"><span>© 2026 贴吧兴趣社区 · 高级网页设计I 三级项目</span><span>HTML5 / CSS3 / JavaScript / Node.js mock API</span></div>' +
        '</div>' +
      '</footer>';
  }

  function qin_toast(message, isError) {
    var el = document.querySelector(".qin_toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "qin_toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.toggle("qin_toast_error", Boolean(isError));
    el.classList.add("qin_show");
    clearTimeout(el._qin_timer);
    el._qin_timer = setTimeout(function () { el.classList.remove("qin_show"); }, 2600);
  }

  function qin_require_login(redirect) {
    if (qin_user()) return true;
    var next = redirect || (location.pathname.split("/").pop() || "index.html") + location.search;
    location.href = "login.html?redirect=" + encodeURIComponent(next);
    return false;
  }

  function qin_logout() {
    if (window.qin_api) window.qin_api.logout();
    else {
      localStorage.removeItem("qin_token");
      localStorage.removeItem("qin_user");
    }
    if (/\/admin\//.test(location.pathname)) location.href = "../login.html";
    else location.href = "index.html";
  }

  qin_render_header();
  qin_render_footer();

  var headerBar = document.getElementById("qin_header_bar");
  window.addEventListener("scroll", function () {
    if (headerBar) headerBar.classList.toggle("qin_is_scrolled", window.scrollY > 8);
  }, { passive: true });

  document.addEventListener("click", function (event) {
    var logoutBtn = event.target.closest("[data-qin-logout]");
    if (logoutBtn) { event.preventDefault(); qin_logout(); }
  });

  window.qin_escape = qin_escape;
  window.qin_date = qin_date;
  window.qin_query = qin_query;
  window.qin_user = qin_user;
  window.qin_toast = qin_toast;
  window.qin_require_login = qin_require_login;
  window.qin_logout = qin_logout;
})();
