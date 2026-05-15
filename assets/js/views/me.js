import { el, $, fmtNum, toast, modal, safeImg, safeBg } from "../dom.js";
import { go } from "../router.js";
import { mockUsers, mockMyWorks } from "../data.js";
import { state, save } from "../state.js";
import { setActiveTab } from "./home.js";

export function renderMe() {
  const root = $("#app-root");
  root.classList.remove("no-tabbar");
  root.innerHTML = "";
  const me = mockUsers.me;

  const works = el("div", { class: "works-grid" });
  mockMyWorks.forEach(w => {
    const cover = el("div", { class: "cover" },
      el("span", { class: "play" }, "▶ ", fmtNum(w.plays)),
    );
    safeBg(cover, w.cover, "covers");
    works.appendChild(el("a", { class: "feed-card", href: "#/work/" + w.id },
      cover,
      el("div", { class: "info" },
        el("p", { class: "t" }, w.title),
        el("div", { class: "by" },
          el("span", { class: "pill pill-primary" }, w.type === "game" ? "游戏" : "场景"),
        ),
      ),
    ));
  });

  const view = el("section", { class: "view view-me" },
    el("div", { class: "me-hero" },
      el("div", { class: "av-big" },
        safeImg(me.avatar, "avatars", { alt: me.name }),
      ),
      el("div", { class: "info" },
        el("h2", {}, me.name),
        el("div", { class: "id" }, me.handle + " · ID " + me.uid),
        el("span", { class: "lvl" }, "👑 Lv." + me.level),
      ),
    ),

    el("section", { class: "me-band me-band--warm" },
      el("div", { class: "me-stats" },
        el("div", { class: "s" }, el("b", {}, String(me.stats.works)),     el("span", {}, "作品")),
        el("div", { class: "s" }, el("b", {}, fmtNum(me.stats.followers)), el("span", {}, "粉丝")),
        el("div", { class: "s" }, el("b", {}, fmtNum(me.stats.following)), el("span", {}, "关注")),
        el("div", { class: "s" }, el("b", {}, String(me.stats.friends)),   el("span", {}, "好友")),
      ),
    ),

    el("section", { class: "me-band me-band--mint" },
      el("div", { class: "section-h" },
        el("h2", {}, "我的作品 · " + mockMyWorks.length),
        el("a", { class: "more", href: "javascript:void(0)" }, "管理 ›"),
      ),
      works,
    ),

    el("section", { class: "me-band me-band--cool" },
      el("div", { class: "me-section" },
        meItem("⚙️", "设置", "通知 · 隐私 · 关于", "#/settings"),
        meItem("❓", "帮助与反馈", "联系客服 · 常见问题", null, () => toast("反馈页（演示）")),
      ),
    ),
    el("div", { style: "height:30px" }),
  );
  root.appendChild(view);
  setActiveTab("me");
}

function meItem(ico, title, sub, href, onclick) {
  const tag = href ? "a" : "div";
  return el(tag, {
    class: "list-item",
    href: href || undefined,
    onclick: onclick || undefined,
  },
    el("div", { class: "avatar-bubble", style: "background:linear-gradient(135deg,#1a1a44,#0e0e2a);font-size:18px;border-color:var(--border-hi)" }, ico),
    el("div", { class: "body" },
      el("p", { class: "title" }, title),
      el("p", { class: "sub" }, sub),
    ),
    el("div", { class: "meta" }, "›"),
  );
}

export function renderSettings() {
  const root = $("#app-root");
  root.classList.add("no-tabbar");
  root.innerHTML = "";

  function row(title, sub, right) {
    return el("div", { class: "list-item", style: "cursor:default" },
      el("div", { class: "body" },
        el("p", { class: "title" }, title),
        sub ? el("p", { class: "sub" }, sub) : null,
      ),
      el("div", { class: "meta" }, right || ""),
    );
  }

  function switchRow(title, sub, key) {
    const sw = el("label", { class: "switch" });
    const i = el("input", { type: "checkbox" });
    if (state.settings && state.settings[key]) i.checked = true;
    i.onchange = () => {
      state.settings = { ...(state.settings || {}), [key]: i.checked };
      save();
    };
    const sl = el("span", { class: "slider" });
    sw.appendChild(i); sw.appendChild(sl);
    return el("div", { class: "list-item", style: "cursor:default" },
      el("div", { class: "body" },
        el("p", { class: "title" }, title),
        sub ? el("p", { class: "sub" }, sub) : null,
      ),
      sw,
    );
  }

  const view = el("section", { class: "view" },
    el("header", { class: "page-header" },
      el("button", { class: "back", onclick: () => history.back() }, "‹"),
      el("h1", {}, "设置"),
    ),

    el("div", { class: "section-title" }, "通知"),
    el("div", { class: "me-section" },
      switchRow("好友消息推送", "新消息时立即提醒", "notifFriend"),
      switchRow("作品互动提醒", "点赞 / 评论 / 关注", "notifInteract"),
      switchRow("活动与公告",   "官方活动与版本更新",  "notifPromo"),
    ),

    el("div", { class: "section-title" }, "隐私"),
    el("div", { class: "me-section" },
      switchRow("允许陌生人添加我", "通过 ID / 手机号搜索", "privAddMe"),
      switchRow("作品默认公开",     "新作品发布即公开",     "privPublic"),
      row("已绑定账号", state.account || "—"),
    ),

    el("div", { class: "section-title" }, "关于"),
    el("div", { class: "me-section" },
      row("版本", "v1.1.0 Alpha"),
      row("协议", "用户协议 · 隐私政策", "›"),
      row("缓存", "12.4 MB", el("button", { class: "btn btn-sm btn-ghost", onclick: () => toast("缓存已清理") }, "清理")),
    ),

    el("div", { style: "padding:24px 16px" },
      el("button", { class: "btn btn-block btn-line",
        onclick: () => modal({
          title: "确认退出登录？",
          body: "退出后将清除本机登录态，但作品和好友数据保留在云端。",
          confirmText: "退出登录",
          cancelText: "再想想",
          danger: true,
          onConfirm: () => {
            state.authed = false;
            state.account = null;
            save();
            toast("已退出登录");
            setTimeout(() => go("#/login"), 360);
          }
        })
      }, "退出登录"),
    ),
  );
  root.appendChild(view);
}
