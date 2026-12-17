/* 秦梓焱 / 24001010401 / 2026-12-07 — 详情页逻辑 */
(function () {
  "use strict";
  var qin_postId = Number(qin_query("id"));
  var qin_data = null;

  function qin_store(key) {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return []; }
  }
  function qin_toggle(key, id) {
    var rows = qin_store(key);
    var idx = rows.indexOf(Number(id));
    if (idx >= 0) rows.splice(idx, 1); else rows.push(Number(id));
    localStorage.setItem(key, JSON.stringify(rows));
    return idx < 0;
  }
  function qin_has(key, id) { return qin_store(key).indexOf(Number(id)) >= 0; }

  function qin_render_comments(comments) {
    if (!comments.length) return '<div class="qin_empty">还没有评论，来聊第一句。</div>';
    return comments.map(function (c) {
      return '<div class="qin_comment"><span class="qin_avatar">' + qin_escape(c.avatar || c.author.slice(0, 1)) + '</span>' +
        '<div><strong>' + qin_escape(c.author) + '</strong><time>' + qin_escape(qin_date(c.createdAt)) + '</time><p>' + qin_escape(c.content) + '</p></div></div>';
    }).join("");
  }
  function qin_render_detail() {
    var host = document.getElementById("qin_detail_host");
    var post = qin_data.post, category = qin_data.category || { name: "综合" };
    document.title = post.title + " | 贴吧兴趣社区";
    var crumb = document.getElementById("qin_detail_crumb");
    if (crumb) crumb.textContent = post.title;
    var liked = qin_has("qin_likes", post.id);
    var faved = qin_has("qin_favs", post.id);
    var user = qin_user();
    host.innerHTML =
      '<div class="qin_detail_layout">' +
        '<article class="qin_article qin_fade">' +
          '<div class="qin_row_top"><b>' + qin_escape(category.name) + '</b><span>' + qin_escape(qin_date(post.createdAt).slice(0, 10)) + '</span><span>浏览 ' + (post.views || 0) + '</span></div>' +
          '<h1 class="qin_article_title">' + qin_escape(post.title) + '</h1>' +
          '<div class="qin_article_meta"><span>作者 <b>' + qin_escape(post.author) + '</b></span><span>回复 ' + (post.commentsCount || 0) + '</span><span>分类 <b>' + qin_escape(category.name) + '</b></span></div>' +
          '<figure class="qin_article_cover"><img src="' + qin_escape(post.image) + '" alt="' + qin_escape(post.title) + '"></figure>' +
          '<div class="qin_prose">' + String(post.content || "").split(/\n+/).filter(Boolean).map(function (p) { return '<p>' + qin_escape(p) + '</p>'; }).join("") + '</div>' +
          '<div class="qin_tags">' + (post.tags || []).map(function (t) { return '<span class="qin_tag">#' + qin_escape(t) + '</span>'; }).join("") + '</div>' +
          '<div class="qin_article_actions">' +
            '<button class="qin_btn qin_btn_ghost qin_btn_small" type="button" id="qin_like_btn">♡ ' + (liked ? "已赞" : "点赞") + ' ' + (Number(post.likes || 0) + (liked ? 1 : 0)) + '</button>' +
            '<button class="qin_btn qin_btn_ghost qin_btn_small" type="button" id="qin_fav_btn">' + (faved ? "★ 已收藏" : "☆ 收藏") + '</button>' +
            '<a class="qin_btn qin_btn_ghost qin_btn_small" href="list.html?category=' + post.categoryId + '">去 ' + qin_escape(category.name) + ' 分类</a>' +
          '</div>' +
          '<section class="qin_ai_box" aria-label="AI 摘要">' +
            '<strong>✦ AI 内容摘要 <small style="font-weight:600;color:#8a93a5">（大模型 / 本地回退）</small></strong>' +
            '<p id="qin_ai_text">点击下方按钮，让 AI 用 80—120 字概括这篇帖子。</p>' +
            '<button class="qin_btn qin_btn_primary qin_btn_small" type="button" id="qin_ai_btn">生成摘要</button>' +
            '<small id="qin_ai_source"></small>' +
          '</section>' +
          '<section class="qin_comments">' +
            '<h3>评论 <span id="qin_comment_count">' + (qin_data.comments.length || 0) + '</span></h3>' +
            '<div id="qin_comment_list">' + qin_render_comments(qin_data.comments) + '</div>' +
            (user
              ? '<form class="qin_comment_form" id="qin_comment_form"><label class="qin_sr_only" for="qin_comment_text">写评论</label><textarea class="qin_textarea" id="qin_comment_text" placeholder="说点什么，至少 2 个字…"></textarea><div><button class="qin_btn qin_btn_primary qin_btn_small" type="submit">发表评论</button></div></form>'
              : '<div class="qin_empty"><strong>登录后参与评论</strong><a class="qin_btn qin_btn_primary qin_btn_small" href="login.html?redirect=' + encodeURIComponent("detail.html?id=" + post.id) + '">去登录</a></div>') +
          '</section>' +
        '</article>' +
        '<aside class="qin_side">' +
          '<div class="qin_side_card"><h3>关于作者</h3><div class="qin_author"><span class="qin_avatar">' + qin_escape(post.avatar || post.author.slice(0, 1)) + '</span><div><strong>' + qin_escape(post.author) + '</strong><span>' + qin_escape(category.name) + '吧 · 活跃吧友</span></div></div></div>' +
          '<div class="qin_side_card"><h3>相关推荐</h3><div class="qin_related" id="qin_related"><div class="qin_loading">加载中…</div></div></div>' +
          '<div class="qin_side_card"><h3>项目说明</h3><p style="color:#6b7688;font-size:12px;line-height:1.8">帖子来自本地 JSON，详情通过 URL 参数 id 加载；AI 摘要在配置 LLM_API_KEY 时调用大模型，否则使用本地规则回退。</p></div>' +
        '</aside>' +
      '</div>';
    qin_bind();
  }
  function qin_bind() {
    var post = qin_data.post;
    var likeBtn = document.getElementById("qin_like_btn");
    if (likeBtn) likeBtn.addEventListener("click", function () {
      var liked = qin_toggle("qin_likes", post.id);
      likeBtn.textContent = "♡ " + (liked ? "已赞" : "点赞") + " " + (Number(post.likes || 0) + (liked ? 1 : 0));
      qin_toast(liked ? "已点赞" : "已取消点赞");
    });
    var favBtn = document.getElementById("qin_fav_btn");
    if (favBtn) favBtn.addEventListener("click", function () {
      var faved = qin_toggle("qin_favs", post.id);
      favBtn.textContent = faved ? "★ 已收藏" : "☆ 收藏";
      qin_toast(faved ? "已收藏，可在个人中心查看" : "已取消收藏");
    });
    var aiBtn = document.getElementById("qin_ai_btn");
    if (aiBtn) aiBtn.addEventListener("click", async function () {
      aiBtn.disabled = true; aiBtn.textContent = "生成中…";
      try {
        var res = await qin_api.aiSummary(post.id);
        document.getElementById("qin_ai_text").textContent = res.summary;
        document.getElementById("qin_ai_source").textContent = "来源：" + (res.source === "llm" ? "大模型 " + res.model : "本地回退规则（未配置 LLM_API_KEY）");
      } catch (e) { qin_toast(e.message || "摘要生成失败", true); }
      aiBtn.disabled = false; aiBtn.textContent = "重新生成";
    });
    var form = document.getElementById("qin_comment_form");
    if (form) form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var input = document.getElementById("qin_comment_text");
      var text = input.value.trim();
      if (text.length < 2) { qin_toast("评论至少 2 个字", true); return; }
      try {
        var comment = await qin_api.addComment(post.id, text);
        qin_data.comments.push(comment);
        document.getElementById("qin_comment_list").innerHTML = qin_render_comments(qin_data.comments);
        document.getElementById("qin_comment_count").textContent = qin_data.comments.length;
        input.value = ""; qin_toast("评论成功");
      } catch (e) { qin_toast(e.message || "评论失败", true); }
    });
  }
  async function qin_boot() {
    await qin_api.ready;
    if (!qin_postId) {
      document.getElementById("qin_detail_host").innerHTML = '<div class="qin_empty"><strong>缺少帖子编号</strong>请从列表页进入。</div>';
      return;
    }
    try {
      qin_data = await qin_api.getPost(qin_postId);
      qin_render_detail();
      var related = await qin_api.getPosts({ page: 1, size: 5, category: qin_data.post.categoryId });
      var rows = (related.list || []).filter(function (p) { return p.id !== qin_data.post.id; }).slice(0, 4);
      var host = document.getElementById("qin_related");
      if (host) host.innerHTML = rows.length ? rows.map(function (p) {
        return '<a href="detail.html?id=' + p.id + '"><img src="' + qin_escape(p.image) + '" alt="' + qin_escape(p.title) + '"><span>' + qin_escape(p.title) + '</span></a>';
      }).join("") : '<div class="qin_empty">暂无相关推荐</div>';
    } catch (e) {
      document.getElementById("qin_detail_host").innerHTML = '<div class="qin_empty"><strong>帖子加载失败</strong>' + qin_escape(e.message || "") + '</div>';
    }
  }
  qin_boot();
})();

