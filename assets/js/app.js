/* =========================================================
   App 主入口
   ========================================================= */
import { register, start, go } from "./router.js";
import { $, el, toast } from "./dom.js";
import { state, save } from "./state.js";

import { renderSplash, renderLogin, renderRegister, renderReset } from "./views/auth.js";
import { renderHome } from "./views/home.js";
import { renderAvatar } from "./views/avatar.js";
import { renderWork } from "./views/work.js";
import { renderFriends, renderIM, renderProfile, renderAddFriend } from "./views/friends.js";
import { renderMe, renderSettings } from "./views/me.js";

export { state, save };

function guard(fn) {
  return (ctx) => {
    if (!state.authed) { go("#/login"); return; }
    return fn(ctx);
  };
}

/* ---- 路由注册 ---- */
register("/splash",        renderSplash);
register("/login",         renderLogin);
register("/register",      renderRegister);
register("/reset",         renderReset);

register("/home",          guard(renderHome));
register("/avatar",        guard(renderAvatar));
register("/work/:id",      guard(renderWork));

register("/friends",       guard(renderFriends));
register("/im/:uid",       guard(renderIM));
register("/profile/:uid",  guard(renderProfile));
register("/add-friend",    guard(renderAddFriend));

register("/me",            guard(renderMe));
register("/settings",      guard(renderSettings));

register("/create",        guard(() => {
  if (!document.querySelector(".sheet")) openCreateSheet();
  history.replaceState(null, "", "#/home");
  renderHome();
}));

/* ---- 底部 Tab 处理：让中间“+” 不真的切路由 ---- */
function bindTabbar() {
  const tabbar = $("#tabbar");
  if (!tabbar) return;
  tabbar.querySelectorAll(".tab").forEach(t => {
    t.addEventListener("click", (e) => {
      const r = t.dataset.route;
      if (r === "create") {
        e.preventDefault();
        openCreateSheet();
      }
    });
  });
}

function openCreateSheet() {
  if (document.querySelector(".sheet")) return;
  const phone = $("#phone-frame");
  const backdrop = el("div", { class: "sheet-backdrop", onclick: close });
  const sheet = el("div", { class: "sheet" },
    el("div", { class: "grab" }),
    el("h3", { class: "sheet-title" }, "开始创作"),
    el("div", { class: "sheet-grid" },
      sheetItem("🛠️", "新建场景", "从空白开始", () => { close(); toast("即将打开创作器"); }),
      sheetItem("🎮", "新建小游戏", "互动玩法", () => { close(); toast("游戏创作器开发中"); }),
      sheetItem("📷", "上传作品", "导入已有内容", () => { close(); toast("上传通道开发中"); }),
      sheetItem("✨", "复刻热门", "基于模板", () => { close(); go("#/work/w1"); }),
      sheetItem("🤖", "AI 生成", "描述即出图", () => { close(); toast("AI 生成（演示）"); }),
      sheetItem("👥", "组队创作", "邀请好友", () => { close(); go("#/friends"); }),
    ),
  );
  phone.appendChild(backdrop);
  phone.appendChild(sheet);

  function close() {
    backdrop.remove();
    sheet.remove();
  }
}

function sheetItem(ico, lbl, desc, onclick) {
  return el("div", { class: "item", onclick },
    el("div", { class: "ico" }, ico),
    el("div", { class: "lbl" }, lbl),
    el("div", { class: "desc" }, desc),
  );
}

/* ---- 状态栏时间 ---- */
function tickClock() {
  const tEl = $("#status-time");
  if (!tEl) return;
  const d = new Date();
  tEl.textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

/* ---- 启动 ---- */
window.addEventListener("DOMContentLoaded", () => {
  bindTabbar();
  tickClock();
  setInterval(tickClock, 30 * 1000);
  start();
});

window.addEventListener("hashchange", () => {
  // 关闭可能已打开的 Sheet
  document.querySelector(".sheet")?.remove();
  document.querySelector(".sheet-backdrop")?.remove();
});
