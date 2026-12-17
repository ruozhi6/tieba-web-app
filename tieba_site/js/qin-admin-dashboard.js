/* 秦梓焱 / 24001010401 / 2026-12-07 — 仪表盘 */
(async function () {
  "use strict";
  await qin_admin_ready;
  var charts = [];
  try {
    var data = await qin_api.adminStats();
    var t = data.totals;
    var catMap = {};
    (data.categoryStats || []).forEach(function (c) { catMap[c.id] = c.name; });
    document.getElementById("qin_dash_stats").innerHTML =
      '<div class="qin_stat"><span>已发布帖子</span><strong>' + t.published + '</strong><small>共 ' + t.posts + ' 条内容</small></div>' +
      '<div class="qin_stat"><span>注册用户</span><strong>' + t.users + '</strong><small>含 1 个管理员</small></div>' +
      '<div class="qin_stat"><span>评论总数</span><strong>' + t.comments + '</strong><small>详情页讨论</small></div>' +
      '<div class="qin_stat"><span>累计浏览</span><strong>' + t.views.toLocaleString() + '</strong><small>列表 / 详情接口累计</small></div>';
    document.getElementById("qin_dash_top").innerHTML = (data.topPosts || []).map(function (p, i) {
      return '<tr><td>' + (i + 1) + '</td><td><a href="../detail.html?id=' + p.id + '" style="color:#3d5afe">' + qin_escape(p.title) + '</a></td><td>' + p.views + '</td><td>' + p.likes + '</td></tr>';
    }).join("") || '<tr><td colspan="4">暂无数据</td></tr>';
    document.getElementById("qin_dash_recent").innerHTML = (data.recent || []).map(function (p) {
      return '<tr><td>' + qin_escape(p.title) + '</td><td>' + qin_escape(p.author) + '</td><td>' + qin_escape(catMap[p.categoryId] || String(p.categoryId)) + '</td><td><span class="qin_badge ' + (p.status === "draft" ? "qin_badge_gray" : "qin_badge_green") + '">' + (p.status === "draft" ? "草稿" : "已发布") + '</span></td><td>' + qin_escape(qin_date(p.createdAt).slice(0, 10)) + '</td></tr>';
    }).join("") || '<tr><td colspan="5">暂无数据</td></tr>';
    if (window.echarts) {
      var catChart = echarts.init(document.getElementById("qin_chart_cat"));
      catChart.setOption({
        tooltip: { trigger: "axis" },
        grid: { left: 36, right: 16, top: 20, bottom: 46 },
        xAxis: { type: "category", data: data.categoryStats.map(function (c) { return c.name; }), axisLabel: { color: "#6b7688", fontSize: 10 } },
        yAxis: { type: "value", minInterval: 1, splitLine: { lineStyle: { color: "#eef1f7" } }, axisLabel: { color: "#98a1b1", fontSize: 10 } },
        series: [{ type: "bar", barWidth: 24, data: data.categoryStats.map(function (c, i) { return { value: c.count, itemStyle: { color: c.color || "#3d5afe", borderRadius: [6, 6, 0, 0] } }; }) }],
      });
      charts.push(catChart);
      var monthChart = echarts.init(document.getElementById("qin_chart_month"));
      monthChart.setOption({
        tooltip: { trigger: "axis" },
        grid: { left: 30, right: 16, top: 20, bottom: 36 },
        xAxis: { type: "category", data: data.months.map(function (m) { return m.month.slice(5) + "月"; }), axisLabel: { color: "#6b7688", fontSize: 10 } },
        yAxis: { type: "value", minInterval: 1, splitLine: { lineStyle: { color: "#eef1f7" } }, axisLabel: { color: "#98a1b1", fontSize: 10 } },
        series: [{ type: "line", smooth: true, symbolSize: 7, data: data.months.map(function (m) { return m.count; }), lineStyle: { color: "#3d5afe", width: 3 }, itemStyle: { color: "#3d5afe" }, areaStyle: { color: "rgba(61,90,254,.08)" } }],
      });
      charts.push(monthChart);
      window.addEventListener("resize", function () { charts.forEach(function (c) { c.resize(); }); });
    }
  } catch (e) {
    qin_toast(e.message || "仪表盘加载失败", true);
  }
})();
