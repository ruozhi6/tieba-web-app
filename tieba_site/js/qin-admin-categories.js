/* 秦梓焱 / 24001010401 / 2026-12-07 — 后台分类管理 */
(async function () {
  "use strict";
  await qin_admin_ready;
  var body = document.getElementById("qin_cat_body");
  var modal = document.getElementById("qin_cat_modal");
  var rows = [];

  function qin_render() {
    body.innerHTML = rows.map(function (c) {
      return '<tr><td>' + c.id + '</td><td><span class="qin_badge" style="background:' + qin_escape(c.color) + '22;color:' + qin_escape(c.color) + '">' + qin_escape(c.icon || c.name.slice(0, 1)) + '</span></td>' +
        '<td>' + qin_escape(c.name) + '</td><td>' + qin_escape(c.slug || "") + '</td><td><span style="display:inline-block;width:22px;height:14px;border-radius:4px;background:' + qin_escape(c.color) + '"></span> ' + qin_escape(c.color) + '</td>' +
        '<td>' + qin_escape(c.desc || "") + '</td><td>' + (c.count || 0) + '</td>' +
        '<td><button class="qin_btn qin_btn_ghost qin_btn_small" type="button" data-qin-edit="' + c.id + '">编辑</button> <button class="qin_btn qin_btn_danger qin_btn_small" type="button" data-qin-del="' + c.id + '">删除</button></td></tr>';
    }).join("") || '<tr><td colspan="8">暂无分类</td></tr>';
    body.querySelectorAll("[data-qin-edit]").forEach(function (btn) {
      btn.addEventListener("click", function () { var c = rows.find(function (x) { return x.id === Number(btn.getAttribute("data-qin-edit")); }); if (c) qin_open(c); });
    });
    body.querySelectorAll("[data-qin-del]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        if (!confirm("确定删除这个分类吗？")) return;
        try { await qin_api.adminDeleteCategory(Number(btn.getAttribute("data-qin-del"))); qin_toast("已删除"); qin_load(); }
        catch (e) { qin_toast(e.message || "删除失败", true); }
      });
    });
  }
  async function qin_load() {
    body.innerHTML = '<tr><td colspan="8">加载中…</td></tr>';
    try { rows = await qin_api.adminCategories(); qin_render(); }
    catch (e) { body.innerHTML = '<tr><td colspan="8">加载失败：' + qin_escape(e.message || "") + '</td></tr>'; }
  }
  function qin_open(c) {
    document.getElementById("qin_cat_modal_title").textContent = c ? "编辑分类" : "新增分类";
    document.getElementById("qin_cat_id").value = c ? c.id : "";
    document.getElementById("qin_cat_name").value = c ? c.name : "";
    document.getElementById("qin_cat_slug").value = c ? c.slug || "" : "";
    document.getElementById("qin_cat_color").value = c ? c.color || "#3d5afe" : "#3d5afe";
    document.getElementById("qin_cat_desc").value = c ? c.desc || "" : "";
    modal.classList.add("qin_is_open"); document.getElementById("qin_cat_name").focus();
  }
  function qin_close() { modal.classList.remove("qin_is_open"); }
  document.getElementById("qin_cat_add").addEventListener("click", function () { qin_open(null); });
  document.getElementById("qin_cat_cancel").addEventListener("click", qin_close);
  modal.addEventListener("click", function (e) { if (e.target === modal) qin_close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") qin_close(); });
  document.getElementById("qin_cat_form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var id = Number(document.getElementById("qin_cat_id").value) || 0;
    var payload = { id: id, name: document.getElementById("qin_cat_name").value.trim(), slug: document.getElementById("qin_cat_slug").value.trim(), color: document.getElementById("qin_cat_color").value, desc: document.getElementById("qin_cat_desc").value.trim() };
    if (!payload.name) { qin_toast("请填写分类名称", true); return; }
    try { await qin_api.adminSaveCategory(payload); qin_close(); qin_toast(id ? "已保存" : "已新增"); qin_load(); }
    catch (err) { qin_toast(err.message || "保存失败", true); }
  });
  qin_load();
})();
