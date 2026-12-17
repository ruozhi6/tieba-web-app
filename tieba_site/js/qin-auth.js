/* 秦梓焱 / 24001010401 / 2026-12-07 — 登录 / 注册逻辑 */
(function () {
  "use strict";
  function qin_set_error(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text || "";
  }
  function qin_redirect_target() {
    var target = qin_query("redirect") || "index.html";
    if (/^https?:\/\//i.test(target)) return "index.html";
    return target;
  }
  function qin_go(target) {
    qin_toast("登录成功，正在跳转…");
    setTimeout(function () { location.href = target; }, 420);
  }

  function qin_login() {
    var form = document.getElementById("qin_login_form");
    if (!form) return;
    var userInput = document.getElementById("qin_login_username");
    var passInput = document.getElementById("qin_login_password");
    var toggle = document.getElementById("qin_login_toggle");
    if (toggle) toggle.addEventListener("click", function () {
      var isPass = passInput.type === "password";
      passInput.type = isPass ? "text" : "password";
      toggle.textContent = isPass ? "隐藏" : "显示";
    });
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var username = userInput.value.trim(), password = passInput.value;
      qin_set_error("qin_login_username_err", ""); qin_set_error("qin_login_password_err", "");
      var ok = true;
      if (!username) { qin_set_error("qin_login_username_err", "请输入用户名"); ok = false; }
      if (!password) { qin_set_error("qin_login_password_err", "请输入密码"); ok = false; }
      else if (password.length < 6) { qin_set_error("qin_login_password_err", "密码至少 6 位"); ok = false; }
      if (!ok) return;
      var btn = document.getElementById("qin_login_submit");
      btn.disabled = true; btn.textContent = "登录中…";
      try {
        await qin_api.login(username, password);
        qin_go(qin_redirect_target());
      } catch (e) {
        qin_set_error("qin_login_password_err", e.message || "登录失败");
        qin_toast(e.message || "登录失败", true);
        btn.disabled = false; btn.textContent = "登录";
      }
    });
  }

  function qin_register() {
    var form = document.getElementById("qin_register_form");
    if (!form) return;
    var username = document.getElementById("qin_reg_username");
    var nickname = document.getElementById("qin_reg_nickname");
    var password = document.getElementById("qin_reg_password");
    var confirm = document.getElementById("qin_reg_confirm");
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      ["qin_reg_username_err", "qin_reg_nickname_err", "qin_reg_password_err", "qin_reg_confirm_err"].forEach(function (id) { qin_set_error(id, ""); });
      var ok = true;
      if (!/^[A-Za-z0-9_]{3,20}$/.test(username.value.trim())) { qin_set_error("qin_reg_username_err", "用户名为 3—20 位字母、数字或下划线"); ok = false; }
      if (nickname.value.trim().length > 20) { qin_set_error("qin_reg_nickname_err", "昵称最多 20 个字符"); ok = false; }
      if (password.value.length < 6) { qin_set_error("qin_reg_password_err", "密码至少 6 位"); ok = false; }
      if (confirm.value !== password.value) { qin_set_error("qin_reg_confirm_err", "两次输入的密码不一致"); ok = false; }
      if (!ok) return;
      var btn = document.getElementById("qin_register_submit");
      btn.disabled = true; btn.textContent = "注册中…";
      try {
        await qin_api.register({ username: username.value.trim(), nickname: nickname.value.trim(), password: password.value });
        qin_toast("注册成功");
        setTimeout(function () { location.href = "profile.html"; }, 420);
      } catch (e) {
        qin_set_error("qin_reg_username_err", e.message || "注册失败");
        qin_toast(e.message || "注册失败", true);
        btn.disabled = false; btn.textContent = "注册并登录";
      }
    });
  }

  async function qin_boot() {
    await qin_api.ready;
    qin_login();
    qin_register();
  }
  qin_boot().catch(function (e) { qin_toast(e.message || "页面初始化失败", true); });
})();

