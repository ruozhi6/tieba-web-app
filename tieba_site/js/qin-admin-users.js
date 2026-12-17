/* 秦梓焱 / 24001010401 / 2026-12-07 — 后台用户管理 */
(async function () {
  "use strict";
  var admin = await qin_admin_ready;
  var state = { page: 1, size: 8, kw: "", total: 0, list: [] };
  var body = document.getElementById("qin_users_body");
  var pager = document.getElementById("qin_users_pager");
  var modal = document.getElementById("qin_user_modal");

  function qin_render() {
    body.innerHTML = state.list.map(function (u) {
      return '<tr><td>' + u.id + '</td><td><span class="qin_avatar" style="width:30px;height:30px;font-size:11px">' + qin_escape(u.avatar || u.nickname.slice(0, 1)) + '</span></td>' +
        '<td>' + qin_escape(u.username) + '</td><td>' + qin_escape(u.nickname) + '</td>' +
        '<td><span class="qin_badge ' + (u.role === "admin" ? "" : "qin_badge_gray") + '">' + (u.role === "admin" ? "管理员" : "普通用户") + '</span></td>' +
        '<td>' + qin_escape(u.bio || "") + '</td><td>' + qin_escape(u.createdAt || "") + '</td>' +
        '<td><button class="qin_btn qin_btn_ghost qin_btn_small" type="button" data-qin-edit="' + u.id + '">编辑</button> <button class="qin_btn qin_btn_danger qin_btn_small" type="button" data-qin-del="' + u.id + '">删除</button></td></tr>';
    }).join("") || '<tr><td colspan="8">没有找到用户</td></tr>';
    var pages = Math.max(1, Math.ceil(state.total / state.size));
    pager.innerHTML = '<button class="qin_page_btn" type="button" data-qin-page="' + (state.page - 1) + '"' + (state.page <= 1 ? " disabled" : "") + '>上一页</button>' +
      Array.from({ length: pages }, function (_, i) { var n = i + 1; return '<button class="qin_page_btn' + (n === state.page ? " qin_is_active" : "") + '" type="button" data-qin-page="' + n + '">' + n + '</button>'; }).join("") +
      '<button class="qin_page_btn" type="button" data-qin-page="' + (state.page + 1) + '"' + (state.page >= pages ? " disabled" : "") + '>下一页</button>';
    pager.querySelectorAll("[data-qin-page]").forEach(function (btn) {
      btn.addEventListener("click", function () { var n = Number(btn.getAttribute("data-qin-page")); if (n < 1 || n > pages) return; state.page = n; qin_load(); });
    });
    body.querySelectorAll("[data-qin-edit]").forEach(function (btn) {
      btn.addEventListener("click", function () { var u = state.list.find(function (x) { return x.id === Number(btn.getAttribute("data-qin-edit")); }); if (u) qin_open(u); });
    });
    body.querySelectorAll("[data-qin-del]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        if (!confirm("确定删除这个用户吗？")) return;
        try { await qin_api.adminDeleteUser(Number(btn.getAttribute("data-qin-del"))); qin_toast("已删除"); qin_load(); }
        catch (e) { qin_toast(e.message || "删除失败", true); }
      });
    });
  }
  async function qin_load() {
    body.innerHTML = '<tr><td colspan="8">加载中…</td></tr>';
    try {
      var data = await qin_api.adminUsers(state.kw, state.page, state.size);
      state.list = data.list || []; state.total = data.total || 0; qin_render();
    } catch (e) { body.innerHTML = '<tr><td colspan="8">加载失败：' + qin_escape(e.message || "") + '</td></tr>'; }
  }
  function qin_open(u) {
    var isNew = !u;
    document.getElementById("qin_user_modal_title").textContent = isNew ? "新增用户" : "编辑用户";
    document.getElementById("qin_user_id").value = isNew ? "" : u.id;
    var uname = document.getElementById("qin_user_username");
    var pass = document.getElementById("qin_user_password");
    uname.value = isNew ? "" : u.username;
    uname.readOnly = !isNew;
    uname.style.background = isNew ? "#fff" : "#f4f6fb";
    pass.value = "";
    pass.placeholder = isNew ? "至少 6 位" : "编辑时不需要填写";
    document.getElementById("qin_user_nickname").value = isNew ? "" : u.nickname;
    document.getElementById("qin_user_role").value = isNew ? "user" : u.role;
    document.getElementById("qin_user_bio").value = isNew ? "" : (u.bio || "");
    modal.classList.add("qin_is_open");
  }
  function qin_close() { modal.classList.remove("qin_is_open"); }
  document.getElementById("qin_users_add").addEventListener("click", function () { qin_open(null); });
  document.getElementById("qin_user_cancel").addEventListener("click", qin_close);
  modal.addEventListener("click", function (e) { if (e.target === modal) qin_close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") qin_close(); });
  document.getElementById("qin_users_search").addEventListener("click", function () { state.kw = document.getElementById("qin_users_kw").value.trim(); state.page = 1; qin_load(); });
  document.getElementById("qin_users_kw").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); document.getElementById("qin_users_search").click(); } });
  document.getElementById("qin_user_form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var id = Number(document.getElementById("qin_user_id").value) || 0;
    var payload = {
      id: id,
      username: document.getElementById("qin_user_username").value.trim(),
      password: document.getElementById("qin_user_password").value,
      nickname: document.getElementById("qin_user_nickname").value.trim(),
      role: document.getElementById("qin_user_role").value,
      bio: document.getElementById("qin_user_bio").value.trim(),
    };
    try { await qin_api.adminSaveUser(payload); qin_close(); qin_toast("已保存"); qin_load(); }
    catch (err) { qin_toast(err.message || "保存失败", true); }
  });
  qin_load();
})();
