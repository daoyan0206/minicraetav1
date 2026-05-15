import { el, $, fmtNum, vibrate, safeImg, safeBg } from "../dom.js";
import { go } from "../router.js";
import {
  mockUsers,
  mockHeroStage,
  getHomeFeedPage,
  HOME_PAGE_SIZE,
} from "../data.js";

/* =========================================================
   HOME · 改版（依据 review-1778829607152）
   - 保留 Hero 舞台（去掉右上活动标 / 左侧角色标签 / 左角色换 SVG）
   - Hero 下方仅保留"推荐瀑布流"：两列布局，每页 20 条，
     触底或下拉加载下一页
   ========================================================= */

const feedState = {
  page: 0,
  hasMore: true,
  loading: false,
  onScroll: null,
  onTouchStart: null,
  onTouchMove: null,
  onTouchEnd: null,
};

export function renderHome() {
  const root = $("#app-root");
  root.classList.remove("no-tabbar");
  root.innerHTML = "";
  const me = mockUsers.me;

  detachFeedHandlers();
  feedState.page = 0;
  feedState.hasMore = true;
  feedState.loading = false;

  /* ---- 顶部头条（已去掉左侧 CREATA wordmark；head-chips 左对齐） ---- */
  const header = el("header", { class: "home-header" },
    el("div", { class: "head-chips" },
      el("a",    { class: "head-chip user", href: "#/me", "aria-label": "我的" },
        safeImg(me.avatar, "avatars", { alt: me.name }),
      ),
    ),
  );

  /* ---- Hero Stage（去掉 hero-event / .char-label.left；左角色换图） ---- */
  const hero = el("section", { class: "home-hero", "aria-label": "舞台与好友" },
    el("div", { class: "stage" },
      el("div", { class: "characters" },
        characterEl("left",   mockHeroStage.characters[0]),
        characterEl("center", mockHeroStage.characters[1]),
        characterEl("right",  mockHeroStage.characters[2]),
      ),
      el("div", { class: "char-label you"   }, "You"),
    ),
    el("div", { class: "friends-bar" },
      el("span", { class: "lbl" }, "Friends Online"),
      el("div", { class: "stack" },
        el("span", { class: "avatar xs" }, safeImg("./assets/img/avatars/avatar_100001.png", "avatars", { alt: "" })),
        el("span", { class: "avatar xs" }, safeImg("./assets/img/avatars/avatar_100007.png", "avatars", { alt: "" })),
        el("span", { class: "avatar xs avatar-online" }, safeImg("./assets/img/avatars/avatar_100009.png", "avatars", { alt: "" })),
      ),
      el("button", { class: "btn btn-primary quick-play", onclick: () => { vibrate(); go("#/work/g-block-royale"); } }, "Quick Play"),
    ),
  );

  /* ---- 推荐瀑布流（两列分页加载） ---- */
  const feedHeader = el("div", { class: "section-title feed-title" },
    el("h2", {}, "Recommended for you"),
  );
  const feedGrid = el("div", { class: "home-feed", id: "home-feed" });
  const feedFooter = el("div", { class: "feed-footer", id: "home-feed-footer" },
    el("span", { class: "feed-hint" }, "下拉刷新 / 上滑加载更多"),
  );

  const feedSection = el("section", { class: "home-section home-feed-section" },
    feedHeader,
    feedGrid,
    feedFooter,
  );

  const view = el("section", { class: "view view-home" },
    header,
    hero,
    feedSection,
    el("div", { style: "height:24px" }),
  );

  root.appendChild(view);
  setActiveTab("home");

  loadNextPage(feedGrid, feedFooter);
  attachFeedHandlers(root, feedGrid, feedFooter);
}

/* ---- Helpers ---- */
function characterEl(pos, c) {
  return el("div", { class: `character ${pos}` },
    safeImg(c.img, "characters", { alt: c.role }),
  );
}

function feedCard(g) {
  const cover = el("div", {
    class: "cover",
    "data-title": g.title,
  },
    el("span", { class: "play-fab" }, "▶"),
  );
  safeBg(cover, g.cover, "covers", "linear-gradient(135deg,#f6c187,#e89e58)");
  return el("a", {
    class: "feed-card",
    href: `#/work/${g.id}`,
    onclick: () => vibrate(),
    "aria-label": g.title,
  },
    cover,
    el("div", { class: "info" },
      el("h4", {}, g.title),
      el("div", { class: "meta" },
        el("span", { class: "genre" }, `${g.genreIco || ""} ${g.genre || ""}`.trim()),
        el("span", { class: "plays" }, `${fmtNum(g.plays)} plays`),
      ),
    ),
  );
}

function loadNextPage(grid, footer) {
  if (feedState.loading || !feedState.hasMore) return;
  feedState.loading = true;
  setFooterLoading(footer, true);

  setTimeout(() => {
    const next = feedState.page + 1;
    const data = getHomeFeedPage(next);
    data.items.forEach(g => grid.appendChild(feedCard(g)));
    feedState.page = data.page;
    feedState.hasMore = data.hasMore;
    feedState.loading = false;
    setFooterLoading(footer, false);
  }, 320);
}

function setFooterLoading(footer, loading) {
  footer.innerHTML = "";
  if (loading) {
    footer.appendChild(el("span", { class: "feed-hint loading" }, "加载中…"));
    return;
  }
  if (!feedState.hasMore) {
    footer.appendChild(el("span", { class: "feed-hint" }, "已加载全部"));
    return;
  }
  footer.appendChild(el("span", { class: "feed-hint" }, "上滑加载更多"));
}

function attachFeedHandlers(scrollRoot, grid, footer) {
  const trigger = () => loadNextPage(grid, footer);

  feedState.onScroll = () => {
    const remain = scrollRoot.scrollHeight - scrollRoot.scrollTop - scrollRoot.clientHeight;
    if (remain < 120) trigger();
  };
  scrollRoot.addEventListener("scroll", feedState.onScroll, { passive: true });

  let startY = 0;
  let pulling = false;
  feedState.onTouchStart = (e) => {
    if (scrollRoot.scrollTop <= 0) {
      startY = e.touches[0].clientY;
      pulling = true;
    }
  };
  feedState.onTouchMove = (e) => {
    if (!pulling) return;
    const dy = e.touches[0].clientY - startY;
    if (dy > 70) pulling = false;
  };
  feedState.onTouchEnd = (e) => {
    if (!pulling) return;
    const dy = (e.changedTouches[0].clientY) - startY;
    pulling = false;
    if (dy > 70) trigger();
  };
  scrollRoot.addEventListener("touchstart", feedState.onTouchStart, { passive: true });
  scrollRoot.addEventListener("touchmove",  feedState.onTouchMove,  { passive: true });
  scrollRoot.addEventListener("touchend",   feedState.onTouchEnd,   { passive: true });
}

function detachFeedHandlers() {
  const root = $("#app-root");
  if (!root) return;
  if (feedState.onScroll)     root.removeEventListener("scroll", feedState.onScroll);
  if (feedState.onTouchStart) root.removeEventListener("touchstart", feedState.onTouchStart);
  if (feedState.onTouchMove)  root.removeEventListener("touchmove",  feedState.onTouchMove);
  if (feedState.onTouchEnd)   root.removeEventListener("touchend",   feedState.onTouchEnd);
  feedState.onScroll = null;
  feedState.onTouchStart = null;
  feedState.onTouchMove = null;
  feedState.onTouchEnd = null;
}

export function setActiveTab(name) {
  const tabbar = $("#tabbar");
  if (!tabbar) return;
  tabbar.classList.remove("hidden");
  tabbar.querySelectorAll(".tab").forEach(t => {
    t.classList.toggle("active", t.dataset.route === name);
  });
}
