import { el, $, toast, vibrate, safeImg } from "../dom.js";
import { go } from "../router.js";
import { mockAvatarSKU, mockHeroStage } from "../data.js";
import { state, save } from "../state.js";
import { setActiveTab } from "./home.js";

export function renderAvatar() {
  const root = $("#app-root");
  root.classList.remove("no-tabbar");
  root.innerHTML = "";

  const tabs = ["hair", "outfit", "shoes", "acc"];
  const labels = { hair: "发型", outfit: "服装", shoes: "鞋履", acc: "配饰" };
  let cur = "hair";
  let working = { ...state.avatar };

  const heroYou = mockHeroStage.characters[1];
  const stage = el("div", { class: "studio-stage" },
    el("div", { class: "av" },
      safeImg(heroYou.img, "characters", { alt: heroYou.role || "You", class: "av-img" }),
    ),
    el("div", { class: "floor" }),
    el("div", { class: "rotate-hint" }, "↺ 拖动旋转 · 双指缩放（演示）"),
  );

  const tabBar = el("div", { class: "studio-tabs" });
  tabs.forEach(t => {
    const b = el("button", {
      class: t === cur ? "active" : "",
      onclick: () => switchTab(t)
    }, labels[t]);
    tabBar.appendChild(b);
  });

  const grid = el("div", { class: "sku-grid" });
  function renderGrid() {
    grid.innerHTML = "";
    mockAvatarSKU[cur].forEach(item => {
      const active = working[cur] === item.id;
      const card = el("div", {
        class: "sku" + (active ? " active" : ""),
        onclick: () => {
          if (item.locked) return toast("该装扮需要解锁，前往商城查看");
          working = { ...working, [cur]: item.id };
          renderGrid();
          stage.querySelector(".av").textContent = computeAvatarIcon(working);
          vibrate(8);
        }
      },
        el("div", { class: "ico" }, item.ico),
        el("div", { class: "name" }, item.name),
        item.locked ? el("div", { class: "lock" }, "🔒") : null,
      );
      grid.appendChild(card);
    });
  }

  function switchTab(t) {
    cur = t;
    tabBar.querySelectorAll("button").forEach((b, i) => {
      b.classList.toggle("active", tabs[i] === cur);
    });
    renderGrid();
  }
  renderGrid();

  const bar = el("div", { class: "studio-bar" },
    el("button", { class: "btn btn-ghost", onclick: () => {
      working = { ...state.avatar };
      stage.querySelector(".av").textContent = computeAvatarIcon(working);
      renderGrid();
      toast("已重置");
    } }, "重置"),
    el("button", { class: "btn", onclick: () => {
      state.avatar = { ...working };
      save();
      toast("形象已保存 ✨");
      setTimeout(() => go("#/home"), 360);
    } }, "保存形象"),
  );

  const view = el("section", { class: "view view-avatar" },
    el("header", { class: "page-header" },
      el("button", { class: "back", onclick: () => history.back() }, "‹"),
      el("h1", {}, "形象设计"),
    ),
    stage,
    tabBar,
    grid,
    bar,
  );
  root.appendChild(view);
  setActiveTab("avatar");
}

function computeAvatarIcon(av) {
  // 简化：用配饰 / 服装组合的 ICON 决定一个主形象
  const accIco    = (mockAvatarSKU.acc.find(x => x.id === av.acc) || {}).ico;
  const outfitIco = (mockAvatarSKU.outfit.find(x => x.id === av.outfit) || {}).ico;
  return accIco === "🦋" ? "🧚" : (outfitIco === "🛡️" ? "🤖" : "🧑‍🎤");
}
