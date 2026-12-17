/* 秦梓焱 / 24001010401 / 2026-12-07 — 后台帖子管理 */
(async function () {
  "use strict";
  await qin_admin_ready;
  var state = { page: 1, size: 8, kw: "", categories: [], list: [], total: 0 };
  var body = document.getElementById("qin_posts_body");
  var pager = document.getElementById("qin_posts_pager");
  var modal = document.getElementById("qin_post_modal");

  function qin_cat_name(id) {
    var c = state.categories.find(function (x) { return x.id === id; });
    return c ? c.name : "未分类";
  }
  function qin_render() {
    body.innerHTML = state.list.map(function (p) {
      return '<tr><td>' + p.id + '</td><td><img src="../' + qin_escape(p.image) + '" alt=""></td>' +
        '<td><a href="../detail.html?id=' + p.id + '" style="color:#3d5afe">' + qin_escape(p.title) + '</a></td>' +
        '<td>' + qin_escape(qin_cat_name(p.categoryId)) + '</td><td>' + qin_escape(p.author) + '</td>' +
        '<td><span class="qin_badge ' + (p.status === "draft" ? "qin_badge_gray" : "qin_badge_green") + '">' + (p.status === "draft" ? "草稿" : "已发布") + '</span></td>' +
        '<td>' + (p.views || 0) + '</td><td>' + qin_escape(qin_date(p.createdAt).slice(0, 10)) + '</td>' +
        '<td><button class="qin_btn qin_btn_ghost qin_btn_small" type="button" data-qin-edit="' + p.id + '">编辑</button> <button class="qin_btn qin_btn_danger qin_btn_small" type="button" data-qin-del="' + p.id + '">删除</button></td></tr>';
    }).join("") || '<tr><td colspan="9">没有找到帖子</td></tr>';
    var pages = Math.max(1, Math.ceil(state.total / state.size));
    pager.innerHTML = '<button class="qin_page_btn" type="button" data-qin-page="' + (state.page - 1) + '"' + (state.page <= 1 ? " disabled" : "") + '>上一页</button>' +
      Array.from({ length: pages }, function (_, i) { var n = i + 1; return '<button class="qin_page_btn' + (n === state.page ? " qin_is_active" : "") + '" type="button" data-qin-page="' + n + '">' + n + '</button>'; }).join("") +
      '<button class="qin_page_btn" type="button" data-qin-page="' + (state.page + 1) + '"' + (state.page >= pages ? " disabled" : "") + '>下一页</button>';
    pager.querySelectorAll("[data-qin-page]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var n = Number(btn.getAttribute("data-qin-page"));
        if (n < 1 || n > pages) return;
        state.page = n; qin_load();
      });
    });
    body.querySelectorAll("[data-qin-edit]").forEach(function (btn) {
      btn.addEventListener("click", function () { var p = state.list.find(function (x) { return x.id === Number(btn.getAttribute("data-qin-edit")); }); if (p) qin_open(p); });
    });
    body.querySelectorAll("[data-qin-del]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        var id = Number(btn.getAttribute("data-qin-del"));
        if (!confirm("确定删除这条帖子吗？相关评论也会一起删除。")) return;
        try { await qin_api.adminDeletePost(id); qin_toast("已删除"); qin_load(); }
        catch (e) { qin_toast(e.message || "删除失败", true); }
      });
    });
  }
  async function qin_load() {
    body.innerHTML = '<tr><td colspan="9">加载中…</td></tr>';
    try {
      var data = await qin_api.adminPosts(state.kw, state.page, state.size);
      state.list = data.list || []; state.total = data.total || 0;
      qin_render();
    } catch (e) { body.innerHTML = '<tr><td colspan="9">加载失败：' + qin_escape(e.message || "") + '</td></tr>'; }
  }
  function qin_open(post) {
    document.getElementById("qin_post_modal_title").textContent = post ? "编辑帖子" : "新增帖子";
    document.getElementById("qin_post_id").value = post ? post.id : "";
    document.getElementById("qin_post_title").value = post ? post.title : "";
    document.getElementById("qin_post_author").value = post ? post.author : (qin_api.getUser() || {}).nickname || "管理员";
    document.getElementById("qin_post_category").value = post ? post.categoryId : (state.categories[0] || {}).id;
    document.getElementById("qin_post_image").value = post ? post.image : "images/cover-game.jpg";
    document.getElementById("qin_post_tags").value = post ? (post.tags || []).join(", ") : "";
    document.getElementById("qin_post_summary").value = post ? post.summary : "";
    document.getElementById("qin_post_content").value = post ? post.content : "";
    document.getElementById("qin_post_status").value = post ? post.status : "published";
    document.getElementById("qin_post_featured").checked = post ? Boolean(post.featured) : false;
    modal.classList.add("qin_is_open");
    document.getElementById("qin_post_title").focus();
  }
  function qin_close() { modal.classList.remove("qin_is_open"); }

  document.getElementById("qin_post_cancel").addEventListener("click", qin_close);
  modal.addEventListener("click", function (e) { if (e.target === modal) qin_close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") qin_close(); });
  document.getElementById("qin_posts_add").addEventListener("click", function () { qin_open(null); });
  document.getElementById("qin_posts_search").addEventListener("click", function () { state.kw = document.getElementById("qin_posts_kw").value.trim(); state.page = 1; qin_load(); });
  document.getElementById("qin_posts_kw").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); document.getElementById("qin_posts_search").click(); } });
  document.getElementById("qin_post_form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var id = Number(document.getElementById("qin_post_id").value) || 0;
    var payload = {
      id: id, title: document.getElementById("qin_post_title").value.trim(),
      categoryId: Number(document.getElementById("qin_post_category").value),
      author: document.getElementById("qin_post_author").value.trim(),
      image: document.getElementById("qin_post_image").value,
      tags: document.getElementById("qin_post_tags").value.split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean),
      summary: document.getElementById("qin_post_summary").value.trim(),
      content: document.getElementById("qin_post_content").value.trim(),
      status: document.getElementById("qin_post_status").value,
      featured: document.getElementById("qin_post_featured").checked,
    };
    if (!payload.title || !payload.summary || !payload.content) { qin_toast("标题、摘要、正文不能为空", true); return; }
    try { await qin_api.adminSavePost(payload); qin_close(); qin_toast(id ? "已保存" : "已新增"); qin_load(); }
    catch (err) { qin_toast(err.message || "保存失败", true); }
  });

  try {
    state.categories = await qin_api.adminCategories();
    document.getElementById("qin_post_category").innerHTML = state.categories.map(function (c) { return '<option value="' + c.id + '">' + qin_escape(c.name) + '</option>'; }).join("");
    await qin_load();
  } catch (e) { qin_toast(e.message || "加载失败", true); }
})();
