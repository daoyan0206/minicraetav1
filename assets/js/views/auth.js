import { el, $, toast } from "../dom.js";
import { go } from "../router.js";
import { state, save } from "../state.js";

/* ====== Splash ====== */
export function renderSplash() {
  const root = $("#app-root");
  root.classList.add("no-tabbar");
  root.innerHTML = "";
  const v = el("section", { class: "view view-splash" },
    el("div", { class: "glow-bg" }),
    el("div", { class: "logo-mark" }, el("span", {}, "C")),
    el("h1", {}, "CREATA"),
    el("p", { class: "tagline" }, "Build your own world. Play together."),
    el("div", { class: "splash-progress" }),
  );
  root.appendChild(v);

  const t = setTimeout(() => {
    if (state.authed) go("#/home");
    else go("#/login");
  }, 1600);
  return () => clearTimeout(t);
}

/* ====== Login ====== */
export function renderLogin() {
  const root = $("#app-root");
  root.classList.add("no-tabbar");
  root.innerHTML = "";

  const errBox = el("div", { class: "field-error" });
  const accInput = el("input", { class: "input", placeholder: "手机号 / 邮箱 / 用户名", autocomplete: "username" });
  const pwdInput = el("input", { class: "input", type: "password", placeholder: "请输入密码", autocomplete: "current-password" });
  const togglePwd = el("button", { type: "button", class: "input-affix" }, "显示");
  togglePwd.onclick = () => {
    const showing = pwdInput.type === "text";
    pwdInput.type = showing ? "password" : "text";
    togglePwd.textContent = showing ? "显示" : "隐藏";
  };
  const agreeBox = el("input", { type: "checkbox" });
  agreeBox.checked = !!state.agreed;

  function submit() {
    errBox.textContent = "";
    const acc = accInput.value.trim();
    const pwd = pwdInput.value;
    if (!acc) return (errBox.textContent = "请输入账号");
    if (pwd.length < 6) return (errBox.textContent = "密码长度至少 6 位");
    if (!agreeBox.checked) return (errBox.textContent = "请先同意《用户协议》和《隐私政策》");
    state.agreed = true;
    state.authed = true;
    state.account = acc;
    save();
    toast("登录成功，欢迎回来！");
    setTimeout(() => go("#/home"), 380);
  }

  const v = el("section", { class: "view view-auth" },
    el("div", { class: "auth-header" },
      el("h1", {}, "Welcome back"),
      el("p", {}, "登录以同步你的形象、作品和好友。"),
    ),
    el("div", { class: "auth-form" },
      el("div", { class: "field" },
        el("label", {}, "账号"),
        accInput,
      ),
      el("div", { class: "field" },
        el("label", {}, "密码"),
        el("div", { class: "input-group" }, pwdInput, togglePwd),
      ),
      errBox,
      el("a", { class: "auth-link", href: "#/reset" }, "忘记密码？"),
      el("label", { style: "display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-muted)" },
        agreeBox,
        el("span", { html: "我已阅读并同意 <a href=\"javascript:void(0)\" style=\"color:var(--mint-2);text-decoration:none;font-weight:700\">用户协议</a> 与 <a href=\"javascript:void(0)\" style=\"color:var(--mint-2);text-decoration:none;font-weight:700\">隐私政策</a>" }),
      ),
    ),
    el("div", { class: "auth-actions" },
      el("button", { class: "btn btn-primary btn-block btn-lg", onclick: submit }, "登录"),
      el("button", { class: "btn btn-ghost btn-block", onclick: () => go("#/register") }, "创建新账号"),
    ),
    el("div", { class: "auth-meta" }, "未来已来，欢迎进入 CREATA"),
  );
  root.appendChild(v);
}

/* ====== Register ====== */
export function renderRegister() {
  const root = $("#app-root");
  root.classList.add("no-tabbar");
  root.innerHTML = "";

  const errBox = el("div", { class: "field-error" });
  const phone = el("input", { class: "input", placeholder: "手机号", inputmode: "numeric" });
  const code = el("input", { class: "input", placeholder: "短信验证码", inputmode: "numeric", maxlength: 6 });
  const sendBtn = el("button", { type: "button", class: "input-affix" }, "获取验证码");
  let timer = 0, ti = null;
  sendBtn.onclick = () => {
    if (timer > 0) return;
    if (!/^1\d{10}$/.test(phone.value.trim())) {
      errBox.textContent = "请输入有效的 11 位手机号";
      return;
    }
    errBox.textContent = "";
    timer = 60;
    sendBtn.textContent = `${timer}s`;
    sendBtn.classList.add("is-disabled");
    toast("验证码已发送（演示：123456）");
    ti = setInterval(() => {
      timer--;
      if (timer <= 0) {
        clearInterval(ti);
        sendBtn.textContent = "获取验证码";
        sendBtn.classList.remove("is-disabled");
      } else {
        sendBtn.textContent = `${timer}s`;
      }
    }, 1000);
  };
  const pwd = el("input", { class: "input", type: "password", placeholder: "设置密码（≥ 6 位）" });
  const agreeBox = el("input", { type: "checkbox" });

  function submit() {
    errBox.textContent = "";
    if (!/^1\d{10}$/.test(phone.value.trim())) return (errBox.textContent = "请输入有效的 11 位手机号");
    if (code.value.trim().length !== 6) return (errBox.textContent = "请输入 6 位验证码");
    if (pwd.value.length < 6) return (errBox.textContent = "密码长度至少 6 位");
    if (!agreeBox.checked) return (errBox.textContent = "请先同意《用户协议》和《隐私政策》");
    state.authed = true;
    state.account = phone.value.trim();
    state.agreed = true;
    save();
    toast("注册成功，开始你的创作之旅！");
    setTimeout(() => go("#/avatar"), 400);
  }

  const v = el("section", { class: "view view-auth" },
    el("div", { class: "auth-header" },
      el("h1", {}, "Create account"),
      el("p", {}, "输入手机号完成注册，开启你的 CREATA 世界。"),
    ),
    el("div", { class: "auth-form" },
      el("div", { class: "field" },
        el("label", {}, "手机号"),
        phone,
      ),
      el("div", { class: "field" },
        el("label", {}, "验证码"),
        el("div", { class: "input-group" }, code, sendBtn),
      ),
      el("div", { class: "field" },
        el("label", {}, "密码"),
        pwd,
      ),
      errBox,
      el("label", { style: "display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-muted)" },
        agreeBox,
        el("span", { html: "我已阅读并同意 <a href=\"javascript:void(0)\" style=\"color:var(--mint-2);text-decoration:none;font-weight:700\">用户协议</a> 与 <a href=\"javascript:void(0)\" style=\"color:var(--mint-2);text-decoration:none;font-weight:700\">隐私政策</a>" }),
      ),
    ),
    el("div", { class: "auth-actions" },
      el("button", { class: "btn btn-primary btn-block btn-lg", onclick: submit }, "注册并登录"),
    ),
    el("div", { class: "auth-meta" },
      "已有账号？ ",
      el("a", { href: "#/login" }, "去登录"),
    ),
  );
  root.appendChild(v);

  return () => { if (ti) clearInterval(ti); };
}

/* ====== Reset ====== */
export function renderReset() {
  const root = $("#app-root");
  root.classList.add("no-tabbar");
  root.innerHTML = "";
  const errBox = el("div", { class: "field-error" });
  const phone = el("input", { class: "input", placeholder: "已绑定的手机号" });
  const code = el("input", { class: "input", placeholder: "短信验证码" });
  const np = el("input", { class: "input", type: "password", placeholder: "新密码（≥ 6 位）" });

  const v = el("section", { class: "view view-auth" },
    el("div", { class: "appbar", style: "background:transparent;padding-left:0;padding-right:0;" },
      el("button", { class: "back", onclick: () => history.back() }, "‹"),
      el("h1", {}, "找回密码"),
    ),
    el("div", { class: "auth-header" },
      el("p", {}, "请输入注册时的手机号，我们将为你发送验证码。"),
    ),
    el("div", { class: "auth-form" },
      el("div", { class: "field" }, el("label", {}, "手机号"), phone),
      el("div", { class: "field" }, el("label", {}, "验证码"), code),
      el("div", { class: "field" }, el("label", {}, "新密码"), np),
      errBox,
    ),
    el("div", { class: "auth-actions" },
      el("button", {
        class: "btn btn-primary btn-block btn-lg",
        onclick: () => {
          if (!/^1\d{10}$/.test(phone.value.trim())) return (errBox.textContent = "请输入有效手机号");
          if (code.value.trim().length !== 6) return (errBox.textContent = "请输入 6 位验证码");
          if (np.value.length < 6) return (errBox.textContent = "密码长度至少 6 位");
          toast("密码已重置，请重新登录");
          setTimeout(() => go("#/login"), 400);
        },
      }, "重置密码"),
    ),
  );
  root.appendChild(v);
}
