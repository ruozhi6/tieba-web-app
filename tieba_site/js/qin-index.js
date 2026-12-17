/* 秦梓焱 / 24001010401 / 2026-12-07 — 首页逻辑 */
(function () {
  "use strict";
  var qin_home = { posts: [], categories: [], featured: [], slide: 0, timer: null };

  function qin_cat(id) { return qin_home.categories.find(function (c) { return c.id === id; }) || { name: "综合", color: "#3d5afe" }; }
  function qin_card(post) {
    var cat = qin_cat(post.categoryId);
    return '<article class="qin_card qin_fade">' +
      '<a href="detail.html?id=' + post.id + '" aria-label="' + qin_escape(post.title) + '">' +
        '<figure class="qin_card_media"><img src="' + qin_escape(post.image) + '" alt="' + qin_escape(post.title) + '">' +
          '<span class="qin_card_badge" style="background:' + qin_escape(cat.color) + 'e6">' + qin_escape(cat.name) + '</span></figure>' +
        '<div class="qin_card_body">' +
          '<h3 class="qin_card_title">' + qin_escape(post.title) + '</h3>' +
          '<p class="qin_card_desc">' + qin_escape(post.summary) + '</p>' +
          '<div class="qin_card_meta"><b>' + qin_escape(post.author) + '</b><span class="qin_meta_dot">' + qin_escape(qin_date(post.createdAt).slice(0, 10)) + '</span>' +
            '<span>♡ ' + (post.likes || 0) + '</span><span>' + (post.commentsCount || 0) + ' 回复</span></div>' +
        '</div>' +
      '</a></article>';
  }
  function qin_row(post) {
    var cat = qin_cat(post.categoryId);
    return '<article class="qin_row qin_fade">' +
      '<a class="qin_row_media" href="detail.html?id=' + post.id + '"><img src="' + qin_escape(post.image) + '" alt="' + qin_escape(post.title) + '"></a>' +
      '<div class="qin_row_body">' +
        '<div class="qin_row_top"><b>' + qin_escape(cat.name) + '</b><span>' + qin_escape(post.author) + '</span><span class="qin_meta_dot">' + qin_escape(qin_date(post.createdAt).slice(0, 10)) + '</span></div>' +
        '<h3 class="qin_row_title"><a href="detail.html?id=' + post.id + '">' + qin_escape(post.title) + '</a></h3>' +
        '<p class="qin_row_desc">' + qin_escape(post.summary) + '</p>' +
        '<div class="qin_row_meta"><span>♡ <b>' + (post.likes || 0) + '</b></span><span>浏览 <b>' + (post.views || 0) + '</b></span><span>回复 <b>' + (post.commentsCount || 0) + '</b></span></div>' +
      '</div></article>';
  }

  function qin_render_hero() {
    var host = document.getElementById("qin_hero_card");
    if (!host) return;
    if (!qin_home.featured.length) {
      host.innerHTML = '<div class="qin_empty"><strong>还没有精选帖子</strong>去后台发布一条吧。</div>';
      return;
    }
    var post = qin_home.featured[qin_home.slide % qin_home.featured.length];
    var cat = qin_cat(post.categoryId);
    host.innerHTML =
      '<a href="detail.html?id=' + post.id + '">' +
        '<img src="' + qin_escape(post.image) + '" alt="' + qin_escape(post.title) + '">' +
        '<div class="qin_hero_card_body"><span>' + qin_escape(cat.name) + ' · 今日精选</span><h3>' + qin_escape(post.title) + '</h3>' +
        '<p>' + qin_escape(post.summary.slice(0, 48)) + (post.summary.length > 48 ? "…" : "") + '</p>' +
        '<div class="qin_hero_dots">' + qin_home.featured.map(function (_, i) {
          return '<button class="qin_hero_dot' + (i === qin_home.slide % qin_home.featured.length ? " qin_is_active" : "") + '" type="button" data-qin-slide="' + i + '" aria-label="精选 ' + (i + 1) + '"></button>';
        }).join("") + '</div></div>' +
      '</a>';
    host.querySelectorAll("[data-qin-slide]").forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        qin_home.slide = Number(btn.getAttribute("data-qin-slide"));
        qin_render_hero();
      });
    });
  }
  function qin_start_slider() {
    if (qin_home.timer) clearInterval(qin_home.timer);
    qin_home.timer = setInterval(function () {
      if (document.hidden || qin_home.featured.length < 2) return;
      qin_home.slide = (qin_home.slide + 1) % qin_home.featured.length;
      qin_render_hero();
    }, 5200);
  }

  function qin_render_chips() {
    var host = document.getElementById("qin_home_chips");
    if (!host) return;
    host.innerHTML = '<button class="qin_chip qin_is_active" type="button" data-qin-cat="">全部</button>' +
      qin_home.categories.map(function (c) {
        return '<button class="qin_chip" type="button" data-qin-cat="' + c.id + '">' + qin_escape(c.name) + '</button>';
      }).join("");
    host.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-qin-cat]");
      if (!btn) return;
      host.querySelectorAll(".qin_chip").forEach(function (b) { b.classList.remove("qin_is_active"); });
      btn.classList.add("qin_is_active");
      qin_render_grid(btn.getAttribute("data-qin-cat"));
    });
  }
  function qin_render_grid(catId) {
    var host = document.getElementById("qin_home_grid");
    if (!host) return;
    var rows = qin_home.posts.filter(function (p) { return !catId || String(p.categoryId) === String(catId); }).slice(0, 6);
    host.innerHTML = rows.length ? rows.map(qin_card).join("") : '<div class="qin_empty"><strong>这个分类还没有帖子</strong>换一个分类看看。</div>';
  }

  function qin_count_up() {
    var host = document.getElementById("qin_hero_stats");
    if (!host) return;
    var targets = [["2,400 万", "兴趣吧"], ["86.4 万", "今日发帖"], ["1.2 亿", "月活跃吧友"]];
    host.innerHTML = targets.map(function (t) { return '<div><strong>' + t[0] + '</strong><span>' + t[1] + '</span></div>'; }).join("");
  }

  function qin_particles() {
    var canvas = document.getElementById("qin_hero_canvas");
    if (!canvas) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    var ctx = canvas.getContext("2d");
    var dots = [];
    var raf = 0;
    function resize() {
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots = [];
      var count = Math.max(22, Math.min(46, Math.round(canvas.clientWidth / 30)));
      for (var i = 0; i < count; i++) {
        dots.push({ x: Math.random() * canvas.clientWidth, y: Math.random() * canvas.clientHeight, vx: (Math.random() - .5) * .32, vy: (Math.random() - .5) * .32, r: Math.random() * 1.8 + .6 });
      }
    }
    function draw() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      dots.forEach(function (d) {
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(185,198,255,.62)"; ctx.fill();
      });
      for (var i = 0; i < dots.length; i++) for (var j = i + 1; j < dots.length; j++) {
        var dx = dots[i].x - dots[j].x, dy = dots[i].y - dots[j].y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          ctx.beginPath(); ctx.moveTo(dots[i].x, dots[i].y); ctx.lineTo(dots[j].x, dots[j].y);
          ctx.strokeStyle = "rgba(185,198,255," + (0.14 * (1 - dist / 130)).toFixed(3) + ")"; ctx.lineWidth = 1; ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    }
    function start() { cancelAnimationFrame(raf); resize(); draw(); }
    var resizeTimer = null;
    window.addEventListener("resize", function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(start, 180); });
    start();
  }

  async function qin_boot() {
    await qin_api.ready;
    try {
      var results = await Promise.all([
        qin_api.getPosts({ page: 1, size: 24 }),
        qin_api.getCategories(),
        qin_api.getPosts({ page: 1, size: 4, featured: true }),
      ]);
      qin_home.posts = results[0].list || [];
      qin_home.categories = results[1] || [];
      qin_home.featured = results[2].list || [];
      if (!qin_home.featured.length) qin_home.featured = qin_home.posts.slice(0, 3);
      qin_render_chips();
      qin_render_grid("");
      qin_render_hero();
      qin_start_slider();
      var latest = document.getElementById("qin_latest_list");
      if (latest) latest.innerHTML = qin_home.posts.slice(0, 4).map(qin_row).join("") || '<div class="qin_empty"><strong>暂时没有帖子</strong>去后台发布一条吧。</div>';
      qin_count_up();
      qin_particles();
    } catch (e) {
      qin_toast(e.message || "首页加载失败", true);
      var grid = document.getElementById("qin_home_grid");
      if (grid) grid.innerHTML = '<div class="qin_empty"><strong>内容加载失败</strong>' + qin_escape(e.message || "") + '</div>';
    }
  }
  qin_boot();
})();


