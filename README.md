# CREATA / MiniCreata · Alpha Demo

基于 [`magnolia-app-demo-prd-v1.1`](../wangjiawei/plugins/product-manager/prds/magnolia-app-demo-prd-v1.1.md) 的前端原型工程。

> 视觉参考：用户提供的 5 张参考图（位于 `assets/` 中）
> 设计语言（v2）：**亮色温暖卡通风** / 米白底 + 暖橙渐变 Hero + 薄荷青蓝主 CTA + 黑底白字药丸 / 大圆角 22~34px / 软阴影 / 粗黑无衬线字体

## ✨ 已覆盖能力

| 模块 | 路由 | 说明 |
| --- | --- | --- |
| 启动页 | `#/splash` | 1.6s logo 浮动 + 渐变 + 进度条 |
| 登录 | `#/login` | 账号 + 密码 + 协议勾选；显示/隐藏密码；表单校验 |
| 注册 | `#/register` | 手机号 + 6 位验证码（60s 倒计时） + 密码 |
| 找回密码 | `#/reset` | 简化版重置流 |
| 首页 | `#/home` | Avatar 舞台 + 数据卡 + 快捷入口 + Banner + 热门作品流 |
| 形象设计 | `#/avatar` | 发型 / 服装 / 鞋履 / 配饰 4 类 SKU；锁定提示；随机；保存到本地 |
| 作品/游戏详情 | `#/work/:id` | Hero 封面 + 元数据 + 介绍 + 点赞 + Play |
| 好友列表 | `#/friends` | 在线条 + 实时搜索 + 未读徽标 + 在线状态点 |
| 添加好友 | `#/add-friend` | 我的二维码 + 搜索 + 推荐 |
| 好友资料 | `#/profile/:uid` | Hero + 数据 + 发消息 / 邀请 PLAY + 作品流 |
| 私聊 | `#/im/:uid` | 自适应消息泡 + 自动回复机器人 + 时间戳 |
| 创作中心 | tab 中央 + | 弹出 Bottom Sheet（场景 / 游戏 / 上传 / 复刻 / AI / 组队） |
| 我的 | `#/me` | 用户卡 + 4 项数据 + 入口列表 + 我的作品 |
| 设置 | `#/settings` | 通知 / 隐私 开关 + 关于 + 退出二次确认 |

## 🧩 工程结构

```
F:\minicreatav1
├─ index.html                # SPA 入口，含手机外壳 / 状态栏 / Tabbar / Toast / Modal
├─ assets
│  ├─ css
│  │  ├─ theme.css           # 设计 Token / 全局布局 / Tabbar / Toast / Modal
│  │  ├─ components.css      # 按钮 / 表单 / 卡片 / 列表 / Pill / Switch / Tabs / Skeleton
│  │  └─ views.css           # 各页面具体布局
│  └─ js
│     ├─ app.js              # 主入口，路由注册与 Sheet 控制
│     ├─ router.js           # 极简 hash router（支持 :param）
│     ├─ state.js            # 全局状态（独立模块，避免循环依赖）
│     ├─ data.js             # mock 数据 + localStorage 持久化
│     ├─ dom.js              # el / $ / toast / modal / fmtNum 等工具
│     └─ views
│        ├─ auth.js          # splash / login / register / reset
│        ├─ home.js          # 首页
│        ├─ avatar.js        # 形象设计
│        ├─ work.js          # 作品/游戏详情
│        ├─ friends.js       # 好友列表 / IM / 资料卡 / 添加
│        └─ me.js            # 个人中心 / 设置
```

## 🚀 本地预览

工程是纯静态的，但因为使用了 ES Module（`<script type="module">`），不能直接双击 `index.html` 用 `file://` 打开（CORS 限制）。任选一种本地服务器：

```powershell
# 方案 A：Python 3
cd F:\minicreatav1
python -m http.server 5180
# 浏览器访问 http://localhost:5180

# 方案 B：Node.js（需安装）
npx --yes serve F:\minicreatav1 -l 5180

# 方案 C：VS Code "Live Server" 扩展
# 右键 index.html → Open with Live Server
```

> 推荐用 Chrome / Edge 打开后开 DevTools，切换到移动端尺寸（iPhone 14 Pro / 390×844）以获得最佳观感；桌面端会自动渲染为居中的"手机外壳"。

## 🎨 视觉规范（v2 关键 Token）

| 角色 | 值 |
| --- | --- |
| 全局背景 | `--bg #f4f1ec`（米白） |
| 卡片白 | `--surface #ffffff` + 1px `rgba(0,0,0,0.08)` border |
| 主文本 | `--text #111114` / 副文本 `--text-muted #6e6e78` |
| 主 CTA 渐变 | `linear-gradient(120deg, #74e8d9 0%, #4ec3ff 100%)` |
| Hero 暖橙渐变 | `linear-gradient(180deg, #ffe1bd → #f6c187 → #e89e58)` |
| Limited Event | `linear-gradient(120deg, #ff9a3c → #ff7a3c)` |
| Pill 主色 | 黑底 `#1a1a20` + 白字 |
| 圆角 | xs 8 / sm 12 / md 16 / lg 22 / xl 28 / 2xl 34 / pill 999 |
| 阴影层级 | shadow-1 软（卡片）/ shadow-2 中（Hero）/ shadow-cta 青色光 |
| 缓动 | `cubic-bezier(.2,.8,.2,1)` |

## 🖼 资源目录

```
assets/
├─ img/
│  ├─ characters/        Hero 三角色 SVG（左：卡皮巴拉皇冠 / 中：白衣长发 / 右：黑斗笠兔子）
│  ├─ covers/            游戏封面 SVG（Magic Garden / Fashion Run / Sky Adventure / Block Royale ...）
│  └─ avatars/           小头像 SVG（a1/a2/a3 用于 Friends Online、IM、列表）
├─ css/                  设计系统（theme + components + views）
└─ js/                   SPA 与 mock 数据
```

## ✅ 与 PRD v1.1 的对应

- **§6.1 启动 & 登录**：splash → login/register；含协议勾选、密码校验、验证码倒计时。
- **§6.2 形象展示与定制**：4 类 SKU + 重置 + 保存 + 锁定态 toast。
- **§6.3 形象组队（轻量）**：在好友资料卡内的"邀请 PLAY"按钮入口，UI 已就绪。
- **§6.4 内容浏览与 PLAY**：首页推荐流 + 详情页 Play 按钮。
- **§6.5 好友 & IM**：列表、搜索、未读、对话、自动回复机器人。
- **§6.6 个人中心 & 作品**：用户卡 + 4 数据 + 我的作品网格 + 入口。
- **§7.2 底部导航**：5 项（首页 / 形象 / 创作 + / 好友 / 我的）；中间 + 弹 Sheet。
- **§13 非功能性需求**：所有交互均为本地 mock，无外部网络；表单含错误态；可访问性使用 `aria-live` 与 `aria-label`。

## 🛠 后续可扩展点

- 接入真实 API：替换 `data.js` 的 mock 函数为 `fetch`；保留 export 同名即可。
- 引入 PWA 离线缓存（添加 `manifest.json` + Service Worker）。
- 增加单元测试（Vitest）覆盖 `router.js`、`data.js`。
- 主题切换：`:root` token 已抽离，可加 `data-theme="light"` 派生主题。
