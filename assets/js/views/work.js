import { el, $, fmtNum, toast, safeImg, safeBg } from "../dom.js";
import { go } from "../router.js";
import { getWorkById, mockUsers } from "../data.js";

/* =========================================================
   Work / Game Detail · 对齐参考图 03 (Block Royale)
   - 顶部封面（深色游戏画面）+ 返回 / 更多 浮动按钮
   - 标题 + tags overlay
   - 白色卡片包裹：Play 按钮 + 收藏 + 评分 / 评论 / 更新 + What's new + 作者
   - About / Social / Servers Tab
   - 描述 + 标签
   ========================================================= */

export function renderWork({ params }) {
  const root = $("#app-root");
  root.classList.add("no-tabbar");
  root.innerHTML = "";
  const w = getWorkById(params.id);

  let liked = false;
  let activeTab = "About";

  const tags = (w.tags || (w.genre ? [w.genre] : [])).slice(0, 3);
  const author = w.author || "Creator";
  const reviews = w.reviews || (w.plays ? fmtNum(w.plays) : "—");
  const updated = w.updated || "Recently";
  const rating = w.rating || 4.5;
  const playsCount = w.plays || 0;

  /* ---- Cover ---- */
  const cover = el("div", { class: "detail-cover" },
    el("button", { class: "back-fab", onclick: () => history.back(), "aria-label": "返回" }, "‹"),
    el("button", { class: "more-fab", onclick: () => toast("更多操作（演示）"), "aria-label": "更多" }, "···"),
    el("div", { class: "title-overlay" },
      el("h1", {}, w.title),
      el("div", { class: "tags" }, ...tags.map(t => el("span", { class: "pill" }, t))),
    ),
  );
  if (w.cover) safeBg(cover, w.cover, "covers", "linear-gradient(135deg,#1a1140,#3a4ba0)");

  /* ---- Body ---- */
  const tabBar = el("div", { class: "detail-tabs" });
  ["About", "Social", "Servers"].forEach(label => {
    const t = el("div", { class: "tab" + (label === activeTab ? " active" : ""), onclick: () => switchTab(label) }, label);
    tabBar.appendChild(t);
  });

  const desc = el("p", { class: "desc" }, w.desc || "这是一个由 CREATA 创作者制作的作品，邀请你的好友一起 PLAY，看看谁能拿下最高分。");

  const metaTags = el("div", { class: "meta-tags" },
    el("span", { class: "pill light" }, "~5 min"),
    el("span", { class: "pill light" }, w.difficulty || "Hard"),
  );

  const dynamicArea = el("div", {},
    desc,
    metaTags,
  );

  function switchTab(label) {
    activeTab = label;
    [...tabBar.children].forEach(c => c.classList.toggle("active", c.textContent === label));
    dynamicArea.innerHTML = "";
    if (label === "About") {
      dynamicArea.appendChild(desc);
      dynamicArea.appendChild(metaTags);
    } else if (label === "Social") {
      dynamicArea.appendChild(el("p", { class: "desc" }, "好友与社区动态：邀请好友一起开局，分享你的高光时刻。"));
    } else {
      dynamicArea.appendChild(el("p", { class: "desc" }, "服务器列表：东京 / 新加坡 / 法兰克福 / 加州，自动选择延迟最低节点。"));
    }
  }

  const heartBtn = el("button", { class: "icon-btn", onclick: () => { liked = !liked; heartBtn.textContent = liked ? "★" : "☆"; toast(liked ? "已加入收藏" : "已取消收藏"); }, "aria-label": "收藏" }, "☆");

  const body = el("div", { class: "detail-body" },
    el("div", { class: "play-row" },
      el("button", { class: "btn btn-primary btn-block", onclick: () => toast("即将进入 PLAY（演示）") }, "Play"),
      heartBtn,
    ),
    el("div", { class: "info-row" },
      el("span", { class: "star" }, "★"),
      el("b", {}, String(rating)),
      el("span", {}, `(${reviews})`),
      el("span", {}, " · "),
      el("b", {}, fmtNum(playsCount)),
      el("span", {}, "plays"),
      el("span", {}, " · "),
      el("span", {}, `Updated ${updated}`),
    ),
    w.whatsNew ? el("div", { class: "whats-new" },
      el("b", {}, "What's new:"),
      el("span", {}, " " + w.whatsNew + " ›"),
    ) : el("div"),
    (() => {
      let following = false;
      const followBtn = el("button", {
        class: "btn btn-pill follow-btn",
        "aria-pressed": "false",
        onClick: () => {
          following = !following;
          followBtn.textContent = following ? "已关注" : "关注";
          followBtn.setAttribute("aria-pressed", String(following));
          followBtn.classList.toggle("is-following", following);
          toast(following ? `已关注 ${author}` : `已取消关注 ${author}`);
        },
      }, "关注");
      return el("div", { class: "author-row" },
        el("span", { class: "author-info" },
          el("span", { class: "avatar sm" }, safeImg(mockUsers.me.avatar, "avatars", { alt: "" })),
          el("span", {}, "By "),
          el("b", { style: "color:var(--text);font-weight:700" }, author),
        ),
        followBtn,
      );
    })(),
    tabBar,
    dynamicArea,
  );

  const view = el("section", { class: "view view-detail" }, cover, body);
  root.appendChild(view);
}
