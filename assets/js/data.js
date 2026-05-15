/* =========================================================
   Mock Data Layer · CREATA v2
   贴近参考图的游戏中心 App 数据
   ========================================================= */

const ASSET = "./assets/img";

export const mockUsers = {
  me: {
    uid: "U-2030",
    name: "DreamWaver",
    handle: "@dreamwaver",
    bio: "在 CREATA 里搭建只属于我的世界 ✨",
    level: 12,
    coins: 2480,
    gems: 38,
    avatar: `${ASSET}/avatars/me.png`,
    stats: { works: 7, followers: 318, following: 92, friends: 24 },
  },
};

/* ===== 推荐游戏（参考图 Recommended for you / Because you like Simulation） ===== */
export const mockGames = [
  {
    id: "g-magic-garden",
    title: "Magic Garden",
    cover: `${ASSET}/covers/magic-garden.png`,
    genre: "Simulation",
    genreIco: "🌱",
    rating: 4.6,
    plays: 1820000,
    badge: null,
  },
  {
    id: "g-fashion-run",
    title: "Fashion Run",
    cover: `${ASSET}/covers/fashion-run.jpg`,
    genre: "Racing",
    genreIco: "🏁",
    rating: 4.4,
    plays: 980000,
    badge: null,
  },
  {
    id: "g-sky-adventure",
    title: "Sky Adventure",
    cover: `${ASSET}/covers/sky-adventure.jpg`,
    genre: "Adventure",
    genreIco: "🪂",
    rating: 4.8,
    plays: 3200000000,
    badge: "FEATURED",
    tags: ["Adventure", "Open World", "Exploration"],
    desc: "Soar through floating islands, collect cosmic shards and uncover the secrets of the cubed sky.",
  },
  {
    id: "g-block-royale",
    title: "Block Royale",
    cover: `${ASSET}/covers/block-royale.jpg`,
    genre: "Action",
    genreIco: "⚔️",
    rating: 4.4,
    plays: 4500000000,
    reviews: "31.8M",
    updated: "1d ago",
    author: "ArenaForge",
    duration: "~5 min",
    difficulty: "Hard",
    tags: ["PvP 16v16", "Shooter", "Fast Matches"],
    whatsNew: "New classes + gun modules",
    desc: "Drop into intense 16v16 battles with fully destructible environments. Choose your class, customize your loadout, and fight to be the last team standing in fast-paced rounds.",
  },
  {
    id: "g-speed-kart",
    title: "Speed Kart",
    cover: `${ASSET}/covers/speed-kart.jpg`,
    genre: "Racing",
    genreIco: "🏁",
    rating: 4.3,
    plays: 720000,
  },
  {
    id: "g-dream-island",
    title: "Dream Island",
    cover: `${ASSET}/covers/dream-island.jpg`,
    genre: "Simulation",
    genreIco: "🏝️",
    rating: 4.5,
    plays: 1450000,
  },
  {
    id: "g-castle-builder",
    title: "Castle Builder",
    cover: `${ASSET}/covers/castle-builder.png`,
    genre: "Creative",
    genreIco: "🏰",
    rating: 4.7,
    plays: 2100000,
  },
  {
    id: "g-pixel-craft",
    title: "Pixel Craft",
    cover: `${ASSET}/covers/pixel-craft.jpg`,
    genre: "Creative",
    genreIco: "🟦",
    rating: 4.2,
    plays: 880000,
  },
];

/* ===== 主页板块（参考图：Recommended for you / Because you like Simulation / Friends are playing / Top 10） ===== */
export const mockHomeSections = [
  {
    id: "rec",
    title: "Recommended for you",
    items: ["g-magic-garden", "g-fashion-run"],
  },
  {
    id: "sim",
    title: "Because you like Simulation",
    items: ["g-dream-island", "g-magic-garden"],
  },
];

/* ===== 顶部 Hero 中央角色舞台 ===== */
export const mockHeroStage = {
  characters: [
    { id: "c-left",   role: "StarBuilder", img: `${ASSET}/characters/hero-left.svg`,   pos: "left"  },
    { id: "c-center", role: "You",         img: `${ASSET}/characters/hero-center.svg`, pos: "center"},
    { id: "c-right",  role: "CosmicKid",   img: `${ASSET}/characters/hero-right.svg`,  pos: "right" },
  ],
  friends: ["avatar_100001", "avatar_100008", "avatar_100009"],
};

/* ===== 首页推荐瀑布流：扩充到 3 页（20 / 页），用于演示下拉/触底加载下一页 ===== */
const FEED_TITLES = [
  "Magic Garden", "Fashion Run", "Sky Adventure", "Block Royale",
  "Speed Kart", "Dream Island", "Castle Builder", "Pixel Craft",
  "Neon Drift", "Ocean Quest", "Star Architect", "Mecha Arena",
  "Lunar Picnic", "Hyper Hoops", "Coral Reef", "Tower Tactics",
  "Cyber Cafe", "Sakura Town", "Pet Parade", "Galaxy Diner",
];
const FEED_GENRES = [
  { g: "Simulation", i: "🌱" }, { g: "Racing",     i: "🏁" },
  { g: "Adventure",  i: "🪂" }, { g: "Action",     i: "⚔️" },
  { g: "Creative",   i: "🏰" }, { g: "Puzzle",     i: "🧩" },
  { g: "Casual",     i: "🎲" }, { g: "Sports",     i: "🏀" },
];
const FEED_COVERS = [
  `${ASSET}/covers/magic-garden.png`,
  `${ASSET}/covers/fashion-run.jpg`,
  `${ASSET}/covers/sky-adventure.jpg`,
  `${ASSET}/covers/block-royale.jpg`,
  `${ASSET}/covers/speed-kart.jpg`,
  `${ASSET}/covers/dream-island.jpg`,
  `${ASSET}/covers/castle-builder.png`,
  `${ASSET}/covers/pixel-craft.jpg`,
  `${ASSET}/covers/castle-map.png`,
  `${ASSET}/covers/magic-garden.png`,
];

export const HOME_PAGE_SIZE = 20;
export const HOME_TOTAL_PAGES = 3;

function makeFeedItem(seed) {
  const t = FEED_TITLES[seed % FEED_TITLES.length];
  const gr = FEED_GENRES[seed % FEED_GENRES.length];
  const cv = FEED_COVERS[seed % FEED_COVERS.length];
  const plays = 120000 + ((seed * 73856093) % 4500000);
  const rating = (3.8 + ((seed * 37) % 12) / 10).toFixed(1);
  return {
    id: `g-feed-${seed}`,
    title: `${t}${seed >= FEED_TITLES.length ? " · " + (Math.floor(seed / FEED_TITLES.length) + 1) : ""}`,
    cover: cv,
    genre: gr.g,
    genreIco: gr.i,
    rating: Number(rating),
    plays,
  };
}

export function getHomeFeedPage(page) {
  const p = Math.max(1, Math.min(page | 0, HOME_TOTAL_PAGES));
  const start = (p - 1) * HOME_PAGE_SIZE;
  const list = [];
  for (let i = 0; i < HOME_PAGE_SIZE; i++) list.push(makeFeedItem(start + i));
  return {
    page: p,
    pageSize: HOME_PAGE_SIZE,
    total: HOME_TOTAL_PAGES * HOME_PAGE_SIZE,
    hasMore: p < HOME_TOTAL_PAGES,
    items: list,
  };
}

/* ===== 旧字段保留用于其他视图的兼容（avatar / friends / im） ===== */
export const mockAvatarSKU = {
  hair: [
    { id: "h1", name: "默认", ico: "👱", locked: false },
    { id: "h2", name: "霓虹蓝", ico: "🧑‍🎨", locked: false },
    { id: "h3", name: "粉光焰", ico: "👩‍🦰", locked: false },
    { id: "h4", name: "炫彩长发", ico: "🧚", locked: true },
    { id: "h5", name: "机甲短", ico: "🤖", locked: false },
    { id: "h6", name: "云朵卷", ico: "👼", locked: true },
  ],
  outfit: [
    { id: "o1", name: "学院制服", ico: "🎽", locked: false },
    { id: "o2", name: "赛博夹克", ico: "🧥", locked: false },
    { id: "o3", name: "梦幻裙", ico: "👗", locked: false },
    { id: "o4", name: "战甲", ico: "🛡️", locked: true },
    { id: "o5", name: "运动服", ico: "👕", locked: false },
    { id: "o6", name: "汉服", ico: "👘", locked: true },
  ],
  shoes: [
    { id: "s1", name: "板鞋", ico: "👟", locked: false },
    { id: "s2", name: "战靴", ico: "🥾", locked: false },
    { id: "s3", name: "高跟", ico: "👠", locked: false },
    { id: "s4", name: "雪地靴", ico: "🥿", locked: true },
  ],
  acc: [
    { id: "a1", name: "无", ico: "✖️", locked: false },
    { id: "a2", name: "墨镜", ico: "🕶️", locked: false },
    { id: "a3", name: "皇冠", ico: "👑", locked: true },
    { id: "a4", name: "耳机", ico: "🎧", locked: false },
    { id: "a5", name: "翅膀", ico: "🦋", locked: true },
  ],
};

/* ===== 兼容旧 home.js / work.js 的 mockFeed / mockBanners ===== */
export const mockFeed = mockGames.map(g => ({
  id: g.id, title: g.title, author: g.author || "Creator",
  ai: g.genreIco, plays: g.plays, likes: 0, type: "game",
  cover: g.cover,
}));

export const mockBanners = [
  { id: "b1", title: "Lunar Festival", desc: "Limited Event 限时活动", ico: "🎆" },
  { id: "b2", title: "Daily Quest",    desc: "Earn 200 coins",        ico: "🪙" },
  { id: "b3", title: "Friend Match",   desc: "组队 PLAY 双倍经验",     ico: "🎮" },
];

export const mockFriends = [
  { uid: "F-001", name: "MoonRabbit", handle: "@moon",  avatar: `${ASSET}/avatars/avatar_100001.png`, online: true,  unread: 2, last: "下次一起开个新地图？", time: "刚刚" },
  { uid: "F-002", name: "StarFox",    handle: "@fox",   avatar: `${ASSET}/avatars/avatar_100007.png`, online: true,  unread: 0, last: "新做的赛车关，你试试", time: "12 分钟前" },
  { uid: "F-003", name: "NightOwl",   handle: "@owl",   avatar: `${ASSET}/avatars/avatar_100008.png`, online: false, unread: 0, last: "[图片]", time: "昨天" },
  { uid: "F-004", name: "PixelCat",   handle: "@cat",   avatar: `${ASSET}/avatars/avatar_100009.png`, online: true,  unread: 5, last: "急！帮我看看这个 bug", time: "2 小时前" },
  { uid: "F-005", name: "DeepBlue",   handle: "@blue",  avatar: `${ASSET}/avatars/avatar_100011.png`, online: false, unread: 0, last: "周末打游戏吗", time: "周二" },
  { uid: "F-006", name: "EmberFox",   handle: "@ember", avatar: `${ASSET}/avatars/avatar_100012.png`, online: false, unread: 0, last: "OK 收到", time: "上周" },
];

export const mockMessages = {
  "F-001": [
    { from: "peer", t: "嗨～你最近上线吗？", time: "10:12" },
    { from: "me",   t: "在的，刚做完一个新场景！", time: "10:14" },
    { from: "peer", t: "哇 这么快！什么主题", time: "10:14" },
    { from: "me",   t: "云端音乐会，发你看看", time: "10:15" },
    { from: "peer", t: "下次一起开个新地图？", time: "10:20" },
  ],
  "F-002": [
    { from: "peer", t: "我新做了个赛车关，你试试", time: "12:30" },
    { from: "me",   t: "好啊！", time: "12:31" },
  ],
  "F-004": [
    { from: "peer", t: "急！帮我看看这个 bug", time: "13:05" },
    { from: "peer", t: "保存按钮点了没反应", time: "13:05" },
  ],
};

export const mockMyWorks = [
  { id: "mw1", title: "云端音乐会",   ai: "🎵", plays: 124,  likes: 38,  type: "scene",  cover: `${ASSET}/covers/dream-island.jpg` },
  { id: "mw2", title: "梦境跑酷",     ai: "🌈", plays: 412,  likes: 89,  type: "game",   cover: `${ASSET}/covers/fashion-run.jpg` },
  { id: "mw3", title: "薰衣草小屋",   ai: "💜", plays: 78,   likes: 22,  type: "scene",  cover: `${ASSET}/covers/magic-garden.png` },
  { id: "mw4", title: "深空猎手",     ai: "🚀", plays: 2104, likes: 510, type: "game",   cover: `${ASSET}/covers/sky-adventure.jpg` },
];

export function getGameById(id) {
  return mockGames.find(g => g.id === id);
}
export function getWorkById(id) {
  return getGameById(id) || mockMyWorks.find(w => w.id === id) || mockGames[0];
}
export function getFriendById(id) {
  return mockFriends.find(f => f.uid === id);
}

/* ---------- 简易本地持久化 ---------- */
const LS_KEY = "creata.state.v2";
const defaultState = {
  authed: false,
  account: null,
  avatar: { hair: "h2", outfit: "o2", shoes: "s1", acc: "a4" },
  agreed: false,
};
export function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return { ...defaultState };
    return { ...defaultState, ...JSON.parse(raw) };
  } catch (e) {
    return { ...defaultState };
  }
}
export function saveState(s) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {}
}
