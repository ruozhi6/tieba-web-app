/* 秦梓焱 / 24001010401 / 2026-12-07 — 个人中心逻辑 */
(function () {
  "use strict";
  var qin_profile = { user: null, posts: [], categories: [], tab: "favorites" };

  function qin_cat(id) { return qin_profile.categories.find(function (c) { return c.id === id; }) || { name: "综合", color: "#3d5afe" }; }
  function qin_fav_ids() { try { return JSON.parse(localStorage.getItem("qin_favs") || "[]"); } catch (e) { return []; } }
  function qin_card(post) {
    var cat = qin_cat(post.categoryId);
    return '<article class="qin_card qin_fade"><a href="detail.html?id=' + post.id + '">' +
      '<figure class="qin_card_media"><img src="' + qin_escape(post.image) + '" alt="' + qin_escape(post.title) + '"><span class="qin_card_badge" style="background:' + qin_escape(cat.color) + 'e6">' + qin_escape(cat.name) + '</span></figure>' +
      '<div class="qin_card_body"><h3 class="qin_card_title">' + qin_escape(post.title) + '</h3><p class="qin_card_desc">' + qin_escape(post.summary) + '</p>' +
      '<div class="qin_card_meta"><b>' + qin_escape(post.author) + '</b><span>♡ ' + (post.likes || 0) + '</span><span>' + (post.commentsCount || 0) + ' 回复</span></div></div></a></article>';
  }
  function qin_render_head() {
    var user = qin_profile.user;
    var myPosts = qin_profile.posts.filter(function (p) { return p.author === user.nickname; });
    var host = document.getElementById("qin_profile_head");
    host.innerHTML =
      '<span class="qin_avatar">' + qin_escape(user.avatar || user.nickname.slice(0, 1)) + '</span>' +
      '<div><h1>' + qin_escape(user.nickname) + '</h1><p>' + qin_escape(user.bio || "这个人很懒，还没有写简介。") + '</p>' +
        '<p style="margin-top:4px;font-size:11px">@' + qin_escape(user.username) + ' · ' + qin_escape(user.role === "admin" ? "管理员" : "普通吧友") + '</p></div>' +
      '<div class="qin_profile_stats"><div><strong>' + qin_fav_ids().length + '</strong><span>我的收藏</span></div>' +
        '<div><strong>' + myPosts.length + '</strong><span>我发布的</span></div>' +
        '<div><strong>' + myPosts.reduce(function (s, p) { return s + Number(p.likes || 0); }, 0) + '</strong><span>获赞</span></div></div>';
  }
  function qin_render_favorites() {
    var ids = qin_fav_ids();
    var rows = qin_profile.posts.filter(function (p) { return ids.indexOf(p.id) >= 0; });
    return rows.length ? '<div class="qin_grid">' + rows.map(qin_card).join("") + '</div>' :
      '<div class="qin_empty"><strong>还没有收藏</strong>去 <a href="list.html" style="color:#3d5afe;font-weight:700">热门吧</a> 逛逛，点一下“收藏”。</div>';
  }
  function qin_render_posts() {
    var rows = qin_profile.posts.filter(function (p) { return p.author === qin_profile.user.nickname; });
    return rows.length ? '<div class="qin_list">' + rows.map(function (post) {
      var cat = qin_cat(post.categoryId);
      return '<article class="qin_row qin_fade"><a class="qin_row_media" href="detail.html?id=' + post.id + '"><img src="' + qin_escape(post.image) + '" alt="' + qin_escape(post.title) + '"></a>' +
        '<div class="qin_row_body"><div class="qin_row_top"><b>' + qin_escape(cat.name) + '</b><span>' + qin_escape(qin_date(post.createdAt).slice(0, 10)) + '</span></div>' +
        '<h3 class="qin_row_title"><a href="detail.html?id=' + post.id + '">' + qin_escape(post.title) + '</a></h3>' +
        '<p class="qin_row_desc">' + qin_escape(post.summary) + '</p></div></article>';
    }).join("") + '</div>' : '<div class="qin_empty"><strong>还没有发布帖子</strong>管理员可以在后台发布，普通用户可以在详情页参与评论与收藏。</div>';
  }
  function qin_render_settings() {
    var u = qin_profile.user;
    return '<form class="qin_article" id="qin_settings_form" style="max-width:640px" novalidate>' +
      '<h2 style="font-size:19px;margin-bottom:14px">资料设置</h2>' +
      '<div class="qin_field"><label for="qin_settings_nickname">昵称</label><input class="qin_input" id="qin_settings_nickname" value="' + qin_escape(u.nickname) + '" maxlength="20"></div>' +
      '<div class="qin_field"><label for="qin_settings_bio">个人简介</label><textarea class="qin_textarea" id="qin_settings_bio" maxlength="120" style="min-height:100px">' + qin_escape(u.bio || "") + '</textarea></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="qin_btn qin_btn_primary" type="submit">保存资料</button><button class="qin_btn qin_btn_ghost" type="button" id="qin_settings_logout">退出登录</button></div></form>';
  }
  function qin_render() {
    qin_render_head();
    var host = document.getElementById("qin_profile_content");
    host.innerHTML = qin_profile.tab === "favorites" ? qin_render_favorites() : qin_profile.tab === "posts" ? qin_render_posts() : qin_render_settings();
    if (qin_profile.tab === "settings") {
      var form = document.getElementById("qin_settings_form");
      form.addEventListener("submit", async function (event) {
        event.preventDefault();
        try {
          var updated = await qin_api.updateProfile({
            nickname: document.getElementById("qin_settings_nickname").value.trim(),
            bio: document.getElementById("qin_settings_bio").value.trim(),
          });
          qin_profile.user = updated;
          qin_render();
          qin_toast("资料已更新");
        } catch (e) { qin_toast(e.message || "保存失败", true); }
      });
      document.getElementById("qin_settings_logout").addEventListener("click", function () { qin_logout(); });
    }
  }
  async function qin_boot() {
    await qin_api.ready;
    if (!qin_require_login("profile.html")) return;
    try { qin_profile.user = await qin_api.me(); }
    catch (e) { qin_logout(); return; }
    var results = await Promise.all([qin_api.getPosts({ page: 1, size: 50 }), qin_api.getCategories()]);
    qin_profile.posts = results[0].list || [];
    qin_profile.categories = results[1] || [];
    document.querySelectorAll("[data-qin-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-qin-tab]").forEach(function (b) { b.classList.remove("qin_is_active"); });
        btn.classList.add("qin_is_active");
        qin_profile.tab = btn.getAttribute("data-qin-tab");
        qin_render();
      });
    });
    qin_render();
  }
  qin_boot().catch(function (e) { qin_toast(e.message || "加载失败", true); });
})();


