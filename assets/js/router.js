/* =========================================================
   Hash Router · 极简版
   路由形如 #/home, #/avatar, #/work/:id, #/im/:uid
   ========================================================= */

const routes = [];

export function register(path, handler, opts = {}) {
  // path: '/home' or '/work/:id'
  const keys = [];
  const re = new RegExp("^" + path.replace(/\/:([^/]+)/g, (_, k) => {
    keys.push(k);
    return "/([^/]+)";
  }) + "$");
  routes.push({ path, re, keys, handler, opts });
}

let currentTeardown = null;

async function dispatch() {
  const hash = location.hash.replace(/^#/, "") || "/home";
  for (const r of routes) {
    const m = hash.match(r.re);
    if (m) {
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      if (typeof currentTeardown === "function") {
        try { currentTeardown(); } catch {}
      }
      currentTeardown = null;
      const out = await r.handler({ params, hash });
      if (typeof out === "function") currentTeardown = out;
      return;
    }
  }
  // fallback
  location.hash = "#/home";
}

export function start() {
  window.addEventListener("hashchange", dispatch);
  if (!location.hash) location.hash = "#/splash";
  dispatch();
}

export function go(hash) {
  if (!hash.startsWith("#")) hash = "#" + hash;
  if (location.hash === hash) dispatch();
  else location.hash = hash;
}
