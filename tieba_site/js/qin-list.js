/* 秦梓焱 / 24001010401 / 2026-12-07 — 列表页逻辑 */
(function () {
  "use strict";
  var qin_state = { category: qin_query("category"), kw: qin_query("kw"), page: Number(qin_query("page")) || 1, size: 6, categories: [] };

  function qin_cat(id) { return qin_state.categories.find(function (c) { return c.id === id; }) || { name: "综合", color: "#3d5afe" }; }
  function qin_rows(data) {
    return (data.list || []).map(function (post) {
      var cat = qin_cat(post.categoryId);
      return '<article class="qin_row qin_fade">' +
        '<a class="qin_row_media" href="detail.html?id=' + post.id + '"><img src="' + qin_escape(post.image) + '" alt="' + qin_escape(post.title) + '"></a>' +
        '<div class="qin_row_body">' +
          '<div class="qin_row_top"><b>' + qin_escape(cat.name) + '</b><span>' + qin_escape(post.author) + '</span><span class="qin_meta_dot">' + qin_escape(qin_date(post.createdAt).slice(0, 10)) + '</span></div>' +
          '<h2 class="qin_row_title"><a href="detail.html?id=' + post.id + '">' + qin_escape(post.title) + '</a></h2>' +
          '<p class="qin_row_desc">' + qin_escape(post.summary) + '</p>' +
          '<div class="qin_row_meta"><span>♡ <b>' + (post.likes || 0) + '</b></span><span>浏览 <b>' + (post.views || 0) + '</b></span><span>回复 <b>' + (post.commentsCount || 0) + '</b></span></div>' +
        '</div></article>';
    }).join("");
  }
  function qin_render_cats() {
    var host = document.getElementById("qin_cat_list");
    if (!host) return;
    host.innerHTML = '<a class="qin_cat_item' + (!qin_state.category ? " qin_is_active" : "") + '" href="list.html"><em style="background:#3d5afe">全</em><span>全部分类</span><b>' + qin_state.categories.reduce(function (s, c) { return s + Number(c.count || 0); }, 0) + '</b></a>' +
      qin_state.categories.map(function (c) {
        return '<a class="qin_cat_item' + (String(qin_state.category) === String(c.id) ? " qin_is_active" : "") + '" href="list.html?category=' + c.id + '"><em style="background:' + qin_escape(c.color) + '">' + qin_escape(c.icon || c.name.slice(0, 1)) + '</em><span>' + qin_escape(c.name) + '</span><b>' + (c.count || 0) + '</b></a>';
      }).join("");
  }
  function qin_render_pager(total) {
    var host = document.getElementById("qin_pager");
    if (!host) return;
    var pages = Math.max(1, Math.ceil(total / qin_state.size));
    var html = '<button class="qin_page_btn" type="button" data-qin-page="' + (qin_state.page - 1) + '"' + (qin_state.page <= 1 ? " disabled" : "") + '>上一页</button>';
    for (var i = 1; i <= pages; i++) html += '<button class="qin_page_btn' + (i === qin_state.page ? " qin_is_active" : "") + '" type="button" data-qin-page="' + i + '">' + i + '</button>';
    html += '<button class="qin_page_btn" type="button" data-qin-page="' + (qin_state.page + 1) + '"' + (qin_state.page >= pages ? " disabled" : "") + '>下一页</button>';
    host.innerHTML = html;
    host.querySelectorAll("[data-qin-page]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = Number(btn.getAttribute("data-qin-page"));
        if (next < 1 || next > pages) return;
        qin_state.page = next;
        qin_sync_url();
        qin_load();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }
  function qin_sync_url() {
    var q = new URLSearchParams();
    if (qin_state.category) q.set("category", qin_state.category);
    if (qin_state.kw) q.set("kw", qin_state.kw);
    if (qin_state.page > 1) q.set("page", qin_state.page);
    history.replaceState(null, "", "list.html" + (q.toString() ? "?" + q.toString() : ""));
  }
  async function qin_load() {
    var host = document.getElementById("qin_list_rows");
    if (!host) return;
    host.innerHTML = '<div class="qin_loading">正在加载帖子…</div>';
    try {
      var data;
      if (qin_state.kw) {
        var found = await qin_api.searchPosts(qin_state.kw, qin_state.page, qin_state.size);
        data = found;
        if (qin_state.category) data.list = (data.list || []).filter(function (p) { return String(p.categoryId) === String(qin_state.category); });
      } else {
        data = await qin_api.getPosts({ page: qin_state.page, size: qin_state.size, category: qin_state.category });
      }
      host.innerHTML = (data.list || []).length ? qin_rows(data) : '<div class="qin_empty"><strong>没有找到相关帖子</strong>换个关键词或分类试试。</div>';
      qin_render_pager(data.total || 0);
    } catch (e) {
      host.innerHTML = '<div class="qin_empty"><strong>加载失败</strong>' + qin_escape(e.message || "") + '</div>';
    }
  }
  async function qin_boot() {
    await qin_api.ready;
    qin_state.categories = await qin_api.getCategories();
    qin_render_cats();
    var input = document.getElementById("qin_list_kw");
    if (input) input.value = qin_state.kw;
    var form = document.getElementById("qin_list_filter");
    if (form) form.addEventListener("submit", function (event) {
      event.preventDefault();
      qin_state.kw = input.value.trim();
      qin_state.page = 1;
      qin_sync_url();
      qin_load();
    });
    var reset = document.getElementById("qin_list_reset");
    if (reset) reset.addEventListener("click", function () { location.href = "list.html"; });
    qin_load();
  }
  qin_boot().catch(function (e) { qin_toast(e.message || "加载失败", true); });
})();


