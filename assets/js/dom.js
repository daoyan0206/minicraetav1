/* =========================================================
   工具函数：DOM / 事件 / Toast / Modal
   ========================================================= */

export const $  = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === "class")     node.className = v;
    else if (k === "html") node.innerHTML = v;
    else if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (k === "dataset") {
      Object.assign(node.dataset, v);
    } else {
      node.setAttribute(k, v);
    }
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  }
  return node;
}

let toastTimer = null;
export function toast(msg, ms = 1800) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), ms);
}

export function modal({ title, body, confirmText = "确认", cancelText = "取消", danger = false, onConfirm }) {
  const root = $("#modal-root");
  if (!root) return;
  root.innerHTML = "";
  const card = el("div", { class: "modal" },
    el("h3", {}, title),
    el("p",  { html: body }),
    el("div", { class: "actions" },
      el("button", { class: "btn btn-ghost", onclick: close }, cancelText),
      el("button", { class: "btn " + (danger ? "btn-danger" : ""), onclick: () => { close(); onConfirm && onConfirm(); } }, confirmText),
    )
  );
  root.appendChild(card);
  root.classList.remove("hidden");
  root.setAttribute("aria-hidden", "false");
  function close() {
    root.classList.add("hidden");
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = "";
  }
}

export function fmtNum(n) {
  if (n == null || isNaN(n)) return "0";
  if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, "") + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
  return String(n);
}

export function vibrate(ms = 12) {
  if (navigator.vibrate) try { navigator.vibrate(ms); } catch {}
}

/* =========================================================
   资源兜底（safeImg / safeBg）
   - 当 cover/avatar/icon/character 引用的图片加载失败时，
     自动回退到该目录下的另一张"已知存在"的资源。
   - "已知可用文件清单"写死在下面 KNOWN_ASSETS 里。
     ⚠️ 以后在 assets/img/<kind>/ 新增/删除资源时，
        必须同步更新对应的 KNOWN_ASSETS[kind] 数组。
   ========================================================= */
const ASSET_BASE = "./assets/img";
const KNOWN_ASSETS = {
  covers: [
    "magic-garden.png",
    "fashion-run.jpg",
    "sky-adventure.jpg",
    "block-royale.jpg",
    "speed-kart.jpg",
    "dream-island.jpg",
    "castle-builder.png",
    "castle-map.png",
    "pixel-craft.jpg",
    "20260515-161826.jpg",
    "img_v3_0211m_9e173569-4ceb-451b-a8c4-e6f35a77514g_MIDDLE_WEBP.jpg",
    "img_v3_0211m_a619e33c-e53d-42f9-8a91-c2e99ea80bfg.jpg",
    "img_v3_0211m_cf4dedf9-3fb8-4405-9c2b-0f31e2f53dfg.jpg",
    "img_v3_0211m_ffbbe852-3f9d-4390-ab8b-8ff97274b48g_MIDDLE_WEBP.jpg",
  ],
  avatars: [
    "me.png",
    "avatar_100001.png",
    "avatar_100007.png",
    "avatar_100008.png",
    "avatar_100009.png",
    "avatar_100011.png",
    "avatar_100012.png",
    "cake.png",
    "20260515-161800.png",
    "20260515-161806.png",
    "20260515-161809.png",
    "20260515-161813.png",
  ],
  characters: [
    "hero-left.svg",
    "hero-center.svg",
    "hero-right.svg",
    "hero-left.png",
    "hero-center.png",
    "hero-right.png",
    "hero-aux1.png",
    "hero-aux2.png",
    "hero-cake.png",
    "20260515-161800.png",
    "20260515-161806.png",
    "20260515-161809.png",
    "20260515-161813.png",
  ],
  icons: [],
};

function pickRandomAsset(kind) {
  const list = KNOWN_ASSETS[kind] || [];
  if (list.length === 0) return null;
  const name = list[Math.floor(Math.random() * list.length)];
  return `${ASSET_BASE}/${kind}/${name}`;
}

function isKnownAsset(kind, src) {
  if (!src || typeof src !== "string") return false;
  const list = KNOWN_ASSETS[kind] || [];
  return list.some(name => src.endsWith(`/${kind}/${name}`));
}

/**
 * 创建一个 <img>，加载失败时自动回退到同 kind 目录的随机已知资源。
 * 用于 cover / avatar / icon / character 业务图。
 */
export function safeImg(src, kind, attrs = {}) {
  const merged = { ...attrs, src: src || pickRandomAsset(kind) || "" };
  const img = el("img", merged);
  let fellBack = false;
  img.addEventListener("error", () => {
    if (fellBack) return;
    fellBack = true;
    const fallback = pickRandomAsset(kind);
    if (fallback) img.setAttribute("src", fallback);
  });
  return img;
}

/**
 * 给节点设置 backgroundImage，先用临时 Image 探测 src，失败回退到同 kind 目录随机资源。
 * extra: 额外叠加的 background-image 片段（如渐变兜底），始终保留。
 */
export function safeBg(node, src, kind, extra = "") {
  if (!node) return node;
  const apply = (finalSrc) => {
    const parts = [`url('${finalSrc}')`];
    if (extra) parts.push(extra);
    node.style.backgroundImage = parts.join(",");
  };
  const probeSrc = src || pickRandomAsset(kind);
  if (!probeSrc) {
    if (extra) node.style.backgroundImage = extra;
    return node;
  }
  apply(probeSrc);
  const probe = new Image();
  probe.onerror = () => {
    const fallback = pickRandomAsset(kind);
    if (fallback && fallback !== probeSrc) apply(fallback);
    else if (extra) node.style.backgroundImage = extra;
  };
  probe.src = probeSrc;
  return node;
}
