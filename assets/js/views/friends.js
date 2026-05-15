import { el, $, toast, vibrate, safeImg, safeBg } from "../dom.js";
import { go } from "../router.js";
import { mockFriends, mockMessages, getFriendById } from "../data.js";
import { setActiveTab } from "./home.js";

/* 把头像值渲染成 DOM 节点：
 *   - URL 字符串 → safeImg(<img>)（带兜底）
 *   - 其它（emoji / 首字母 / 已是节点）→ 包一层 span 或原样返回
 *  绝不返回裸字符串，避免被 el() 当作 textContent 注入。
 */
function avatarMedia(src, alt = "") {
  if (src instanceof Node) return src;
  if (typeof src === "string" && /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(src)) {
    return safeImg(src, "avatars", { alt, loading: "lazy" });
  }
  return el("span", { class: "av-fallback", "aria-label": alt || "" }, String(src ?? ""));
}

export function renderFriends() {
  const root = $("#app-root");
  root.classList.remove("no-tabbar");
  root.innerHTML = "";

  const search = el("div", { class: "search-bar" },
    el("span", { class: "ico" }, "🔍"),
    el("input", { class: "input", placeholder: "搜索好友 / 用户ID / 手机号",
      oninput: (e) => filter(e.target.value.trim().toLowerCase()) }),
  );

  const onlineWrap = el("section", { class: "friend-section" },
    el("div", { class: "section-title" }, "在线好友"),
    el("div", { class: "online-strip" },
      ...mockFriends.filter(f => f.online).map(f =>
        el("a", { class: "online", href: "#/im/" + f.uid },
          el("div", { class: "ring" },
            el("div", { class: "av" }, safeImg(f.avatar, "avatars", { alt: f.name })),
          ),
          el("div", { class: "name" }, f.name),
        )
      ),
    ),
  );

  const listWrap = el("section", { class: "friend-section" },
    el("div", { class: "section-title", style: "display:flex;justify-content:space-between;align-items:center" },
      el("span", {}, "我的好友 · " + mockFriends.length),
      el("a", { href: "#/add-friend", class: "more", style: "color:var(--accent);font-size:11px;text-decoration:none;font-weight:700" }, "+ 添加好友"),
    ),
  );
  const listEl = el("div", { class: "list" });
  listWrap.appendChild(listEl);

  function renderList(arr) {
    listEl.innerHTML = "";
    if (arr.length === 0) {
      listEl.appendChild(el("div", { class: "state" },
        el("div", { class: "icon" }, "🔎"),
        el("h3", {}, "未找到好友"),
        el("p", {}, "试试通过用户 ID 或手机号添加新朋友"),
        el("a", { class: "btn", href: "#/add-friend" }, "添加好友"),
      ));
      return;
    }
    arr.forEach(f => {
      listEl.appendChild(el("a", { class: "list-item", href: "#/im/" + f.uid },
        el("div", { class: "avatar-bubble", style: "position:relative" },
          avatarMedia(f.avatar, f.name),
          f.online ? el("span", { style: "position:absolute;right:-2px;bottom:-2px;width:12px;height:12px;border-radius:50%;background:var(--success);border:2px solid var(--bg-1)" }) : null,
        ),
        el("div", { class: "body" },
          el("p", { class: "title" }, f.name),
          el("p", { class: "sub" }, f.last),
        ),
        el("div", { class: "meta" },
          el("div", {}, f.time),
          f.unread > 0 ? el("div", { class: "badge" }, String(f.unread)) : null,
        ),
      ));
    });
  }

  function filter(q) {
    if (!q) return renderList(mockFriends);
    const r = mockFriends.filter(f =>
      f.name.toLowerCase().includes(q) ||
      f.handle.toLowerCase().includes(q) ||
      f.uid.toLowerCase().includes(q)
    );
    renderList(r);
  }
  renderList(mockFriends);

  const view = el("section", { class: "view" },
    el("header", { class: "page-header" },
      el("h1", {}, "好友"),
      el("div", { class: "actions" },
        el("button", { class: "btn-icon", title: "添加", onclick: () => go("#/add-friend") }, "+"),
      ),
    ),
    search,
    onlineWrap,
    listWrap,
    el("div", { style: "height:24px" }),
  );
  root.appendChild(view);
  setActiveTab("friends");
}

export function renderIM({ params }) {
  const root = $("#app-root");
  root.classList.add("no-tabbar");
  root.innerHTML = "";

  const f = getFriendById(params.uid);
  if (!f) {
    root.appendChild(el("div", { class: "state" },
      el("div", { class: "icon" }, "🚫"),
      el("h3", {}, "好友不存在或已被删除"),
      el("a", { class: "btn", href: "#/friends" }, "返回好友列表"),
    ));
    return;
  }

  const msgs = (mockMessages[params.uid] || []).slice();

  const msgWrap = el("div", { class: "im-msgs" });
  function renderMsgs() {
    msgWrap.innerHTML = "";
    msgWrap.appendChild(el("div", { class: "im-divider" }, "今天 " + (msgs[0]?.time || "")));
    msgs.forEach(m => {
      msgWrap.appendChild(el("div", { class: "msg " + (m.from === "me" ? "me" : "peer") },
        m.from === "peer" ? el("div", { class: "avatar-bubble sm" }, avatarMedia(f.avatar, f.name)) : null,
        el("div", { class: "bubble" }, m.t,
          el("span", { class: "time" }, m.time),
        ),
      ));
    });
    msgWrap.scrollTop = msgWrap.scrollHeight;
  }
  renderMsgs();

  const input = el("input", { class: "input", placeholder: "发送消息...", maxlength: 500 });
  const sendBtn = el("button", { class: "send", disabled: true }, "➤");
  input.oninput = () => sendBtn.disabled = !input.value.trim();
  function send() {
    const t = input.value.trim();
    if (!t) return;
    const now = new Date();
    const time = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    msgs.push({ from: "me", t, time });
    input.value = "";
    sendBtn.disabled = true;
    renderMsgs();
    vibrate(8);
    setTimeout(() => {
      msgs.push({ from: "peer", t: pickReply(t), time });
      renderMsgs();
    }, 700 + Math.random() * 600);
  }
  sendBtn.onclick = send;
  input.onkeydown = (e) => { if (e.key === "Enter") send(); };

  const view = el("section", { class: "view view-im" },
    el("header", { class: "page-header" },
      el("button", { class: "back", onclick: () => history.back() }, "‹"),
      el("div", { style: "display:flex;align-items:center;gap:10px;flex:1" },
        el("div", { class: "avatar-bubble sm" }, avatarMedia(f.avatar, f.name)),
        el("div", {},
          el("div", { style: "font-size:15px;font-weight:700" }, f.name),
          el("div", { style: "font-size:11px;color:" + (f.online ? "var(--success)" : "var(--text-muted)") },
            f.online ? "● 在线" : "离线"),
        ),
      ),
      el("div", { class: "actions" },
        el("a", { class: "btn-icon", href: "#/profile/" + f.uid }, "ⓘ"),
      ),
    ),
    msgWrap,
    el("div", { class: "im-input" }, input, sendBtn),
  );
  root.appendChild(view);
  setTimeout(() => msgWrap.scrollTop = msgWrap.scrollHeight, 30);
}

function pickReply(t) {
  const lib = [
    "好的～",
    "收到！",
    "哈哈这个我也想试试",
    "我等下看看",
    "嗯嗯，你最近作品做得很厉害",
    "下次约一起 PLAY 吧",
  ];
  if (/(在|忙|啥|什么|吗|？|\?)/.test(t)) return "我在的，你说";
  if (/(谢谢|多谢|thanks)/i.test(t)) return "客气啦 😊";
  return lib[Math.floor(Math.random() * lib.length)];
}

export function renderProfile({ params }) {
  const root = $("#app-root");
  root.classList.add("no-tabbar");
  root.innerHTML = "";
  const f = getFriendById(params.uid);
  if (!f) return go("#/friends");

  const view = el("section", { class: "view" },
    el("header", { class: "page-header" },
      el("button", { class: "back", onclick: () => history.back() }, "‹"),
      el("h1", {}, "好友资料"),
      el("div", { class: "actions" },
        el("button", { class: "btn-icon", title: "更多", onclick: () => toast("更多操作（演示）") }, "⋯"),
      ),
    ),
    el("div", { class: "profile-hero" },
      el("div", { class: "av-big" }, avatarMedia(f.avatar, f.name)),
      el("h2", { class: "name" }, f.name),
      el("p",  { class: "id" }, f.handle + " · ID " + f.uid),
      el("p",  { class: "bio" }, "热爱创作，欢迎一起 PLAY ✨"),
    ),
    el("div", { class: "profile-stats" },
      el("div", { class: "ps" }, el("b", {}, "12"), el("span", {}, "作品")),
      el("div", { class: "ps" }, el("b", {}, "318"), el("span", {}, "粉丝")),
      el("div", { class: "ps" }, el("b", {}, "92"), el("span", {}, "关注")),
    ),
    el("div", { class: "profile-actions" },
      el("a", { class: "btn", href: "#/im/" + f.uid }, "💬 发消息"),
      el("button", { class: "btn btn-ghost", onclick: () => toast("已邀请组队 PLAY") }, "🎮 邀请 PLAY"),
    ),
    el("div", { class: "section-title" }, "Ta 的作品"),
    el("div", { class: "feed", style: "padding:0 16px 24px" },
      ...[1,2,3,4].map(i => {
        const coverFile = ["fashion-run.jpg","magic-garden.png","sky-adventure.jpg","speed-kart.jpg"][i-1];
        const cover = el("div", { class: "cover" },
          el("span", { class: "play-fab" }, "▶"),
        );
        safeBg(cover, `./assets/img/covers/${coverFile}`, "covers");
        return el("a", { class: "feed-card", href: "#/work/g-" + ["fashion-run","magic-garden","sky-adventure","speed-kart"][i-1] },
          cover,
          el("div", { class: "info" },
            el("p", { class: "t" }, ["夜色", "城堡", "深海", "派对"][i-1] + "作品 #" + i),
            el("div", { class: "by" },
              el("span", { class: "avatar-bubble sm" }, avatarMedia(f.avatar, f.name)),
              el("span", {}, f.name),
            ),
          ),
        );
      })
    ),
  );
  root.appendChild(view);
}

export function renderAddFriend() {
  const root = $("#app-root");
  root.classList.add("no-tabbar");
  root.innerHTML = "";

  const view = el("section", { class: "view" },
    el("header", { class: "page-header" },
      el("button", { class: "back", onclick: () => history.back() }, "‹"),
      el("h1", {}, "添加好友"),
    ),
    el("div", { class: "scan-card" },
      el("div", { class: "qr" }, "🟪"),
      el("div", { class: "myid" }, "我的 ID： ", el("b", {}, "@dreamwaver"), " · 让朋友扫一扫加我"),
    ),
    el("div", { class: "search-bar" },
      el("span", { class: "ico" }, "🔍"),
      el("input", { class: "input", placeholder: "输入用户 ID 或手机号" }),
    ),
    el("div", { class: "section-title" }, "可能认识的人"),
    el("div", { class: "list" },
      ...mockFriends.slice(0, 4).map(f =>
        el("div", { class: "list-item" },
          el("div", { class: "avatar-bubble" }, avatarMedia(f.avatar, f.name)),
          el("div", { class: "body" },
            el("p", { class: "title" }, f.name),
            el("p", { class: "sub" }, "Lv.10 · " + f.handle),
          ),
          el("button", { class: "btn btn-sm", onclick: () => toast("已发送好友请求") }, "+ 添加"),
        )
      )
    ),
    el("div", { style: "height:24px" }),
  );
  root.appendChild(view);
}
