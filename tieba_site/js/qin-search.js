/* 秦梓焱 / 24001010401 / 2026-12-07 — 搜索页逻辑 */
(function () {
  "use strict";
  var qin_search = { kw: qin_query("kw"), page: Number(qin_query("page")) || 1, size: 9, categories: [], total: 0 };

  function qin_history() { try { return JSON.parse(localStorage.getItem("qin_search_history") || "[]"); } catch (e) { return []; } }
  function qin_save_history(kw) {
    var rows = qin_history().filter(function (x) { return x !== kw; });
    rows.unshift(kw);
    localStorage.setItem("qin_search_history", JSON.stringify(rows.slice(0, 8)));
  }
  function qin_cat(id) { return qin_search.categories.find(function (c) { return c.id === id; }) || { name: "综合", color: "#3d5afe" }; }
  function qin_card(post) {
    var cat = qin_cat(post.categoryId);
    return '<article class="qin_card qin_fade"><a href="detail.html?id=' + post.id + '">' +
      '<figure class="qin_card_media"><img src="' + qin_escape(post.image) + '" alt="' + qin_escape(post.title) + '"><span class="qin_card_badge" style="background:' + qin_escape(cat.color) + 'e6">' + qin_escape(cat.name) + '</span></figure>' +
      '<div class="qin_card_body"><h3 class="qin_card_title">' + qin_escape(post.title) + '</h3><p class="qin_card_desc">' + qin_escape(post.summary) + '</p>' +
      '<div class="qin_card_meta"><b>' + qin_escape(post.author) + '</b><span>♡ ' + (post.likes || 0) + '</span><span>' + (post.commentsCount || 0) + ' 回复</span></div></div></a></article>';
  }
  function qin_render_history() {
    var host = document.getElementById("qin_search_history");
    if (!host) return;
    var rows = qin_history();
    var keywords = ["摄影", "胶片", "旅行", "flex", "一人食", "版式"];
    host.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px"><h3 style="margin:0">搜索历史</h3><button class="qin_btn qin_btn_ghost qin_btn_small" type="button" id="qin_clear_history">清空</button></div>' +
      (rows.length ? '<div class="qin_chips" style="margin:0">' + rows.map(function (kw) { return '<button class="qin_chip" type="button" data-qin-kw="' + qin_escape(kw) + '">' + qin_escape(kw) + '</button>'; }).join("") + '</div>' :
        '<p style="color:#98a1b1;font-size:12px">还没有搜索记录，试试下面的热门关键词。</p>') +
      '<div style="margin-top:10px"><span style="color:#98a1b1;font-size:11px;margin-right:6px">热门：</span>' + keywords.map(function (kw) { return '<button class="qin_chip" type="button" data-qin-kw="' + kw + '" style="margin:3px 4px 0 0">' + kw + '</button>'; }).join("") + '</div>';
    host.querySelectorAll("[data-qin-kw]").forEach(function (btn) {
      btn.addEventListener("click", function () { qin_do_search(btn.getAttribute("data-qin-kw"), 1); });
    });
    var clear = document.getElementById("qin_clear_history");
    if (clear) clear.addEventListener("click", function () { localStorage.removeItem("qin_search_history"); qin_render_history(); });
  }
  function qin_pager() {
    var host = document.getElementById("qin_search_pager");
    if (!host) return;
    var pages = Math.max(1, Math.ceil(qin_search.total / qin_search.size));
    var html = '<button class="qin_page_btn" type="button" data-qin-page="' + (qin_search.page - 1) + '"' + (qin_search.page <= 1 ? " disabled" : "") + '>上一页</button>';
    for (var i = 1; i <= pages; i++) html += '<button class="qin_page_btn' + (i === qin_search.page ? " qin_is_active" : "") + '" type="button" data-qin-page="' + i + '">' + i + '</button>';
    html += '<button class="qin_page_btn" type="button" data-qin-page="' + (qin_search.page + 1) + '"' + (qin_search.page >= pages ? " disabled" : "") + '>下一页</button>';
    host.innerHTML = html;
    host.querySelectorAll("[data-qin-page]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = Number(btn.getAttribute("data-qin-page"));
        if (next < 1 || next > pages) return;
        qin_do_search(qin_search.kw, next);
      });
    });
  }
  async function qin_do_search(kw, page) {
    qin_search.kw = (kw || "").trim();
    qin_search.page = page || 1;
    var input = document.getElementById("qin_search_kw");
    if (input) input.value = qin_search.kw;
    var host = document.getElementById("qin_search_results");
    if (!qin_search.kw) {
      host.innerHTML = '<div class="qin_empty"><strong>输入一个关键词</strong>搜索标题、作者、标签或正文。</div>';
      qin_search.total = 0; qin_pager(); return;
    }
    qin_save_history(qin_search.kw);
    qin_render_history();
    var q = new URLSearchParams(); q.set("kw", qin_search.kw); if (qin_search.page > 1) q.set("page", qin_search.page);
    history.replaceState(null, "", "search.html?" + q.toString());
    host.innerHTML = '<div class="qin_loading" style="grid-column:1/-1">正在搜索…</div>';
    try {
      var data = await qin_api.searchPosts(qin_search.kw, qin_search.page, qin_search.size);
      qin_search.total = data.total || 0;
      host.innerHTML = (data.list || []).length ? data.list.map(qin_card).join("") : '<div class="qin_empty" style="grid-column:1/-1"><strong>没有找到“' + qin_escape(qin_search.kw) + '”</strong>换一个关键词试试。</div>';
      qin_pager();
    } catch (e) {
      host.innerHTML = '<div class="qin_empty" style="grid-column:1/-1"><strong>搜索失败</strong>' + qin_escape(e.message || "") + '</div>';
    }
  }
  async function qin_boot() {
    await qin_api.ready;
    qin_search.categories = await qin_api.getCategories();
    qin_render_history();
    var form = document.getElementById("qin_search_form");
    var input = document.getElementById("qin_search_kw");
    if (input) input.value = qin_search.kw;
    form.addEventListener("submit", function (event) { event.preventDefault(); qin_do_search(input.value, 1); });
    if (qin_search.kw) qin_do_search(qin_search.kw, qin_search.page);
  }
  qin_boot().catch(function (e) { qin_toast(e.message || "加载失败", true); });
})();


