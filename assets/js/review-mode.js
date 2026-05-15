/**
 * 验收标注模式 (Review Mode)
 * ---------------------------------
 * 用法：
 *   1) 右下角悬浮按钮一键开启/关闭
 *   2) URL 加 ?review=1 自动开启；?review=0 彻底隐藏入口
 *   3) 开启后点击任意元素 → 输入批注 → 红色编号圆点
 *   4) 支持导出 JSON / Markdown / 带标注截图（PNG）
 *   5) 数据按路由(hash)分组，存 localStorage
 *
 * 完全独立模块，不依赖业务代码。删除 index.html 里这一行 script 即可彻底移除。
 */
(function () {
  'use strict';

  // ---------- 配置 ----------
  const STORAGE_KEY = 'review-mode::annotations::v1';
  const ENABLED_KEY = 'review-mode::enabled';
  const PARAM = new URLSearchParams(location.search).get('review');
  // ?review=0 完全不加载（生产可用）
  if (PARAM === '0') return;

  // 默认是否激活：URL ?review=1 或上次关闭前是开启状态
  let active = PARAM === '1' || localStorage.getItem(ENABLED_KEY) === '1';

  // ---------- 工具 ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function uid() {
    return 'a_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function currentRoute() {
    return location.hash || '#/';
  }

  /** 给目标元素生成一个稳定的 CSS 选择器（尽量短） */
  function buildSelector(el) {
    if (!el || el === document.body) return 'body';
    if (el.id) return '#' + el.id;
    const path = [];
    let cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.body && path.length < 6) {
      let part = cur.tagName.toLowerCase();
      if (cur.classList.length) {
        part += '.' + Array.from(cur.classList).filter(c => !c.startsWith('rm-')).slice(0, 2).join('.');
      }
      const parent = cur.parentElement;
      if (parent) {
        const same = Array.from(parent.children).filter(c => c.tagName === cur.tagName);
        if (same.length > 1) {
          const idx = same.indexOf(cur) + 1;
          part += `:nth-of-type(${idx})`;
        }
      }
      path.unshift(part);
      cur = cur.parentElement;
    }
    return path.join(' > ');
  }

  // ---------- 数据层 ----------
  function loadAll() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (e) {
      return {};
    }
  }
  function saveAll(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
  function getList(route = currentRoute()) {
    const all = loadAll();
    return all[route] || [];
  }
  function setList(list, route = currentRoute()) {
    const all = loadAll();
    all[route] = list;
    saveAll(all);
  }

  // ---------- 样式 ----------
  const css = `
  .rm-toolbar{position:fixed;right:14px;bottom:14px;z-index:2147483600;display:flex;flex-direction:column;gap:8px;align-items:flex-end;font-family:Inter,system-ui,sans-serif;}
  .rm-fab{width:48px;height:48px;border-radius:50%;background:#111;color:#fff;border:none;box-shadow:0 6px 16px rgba(0,0,0,.25);cursor:pointer;font-size:20px;display:flex;align-items:center;justify-content:center;transition:transform .15s;}
  .rm-fab:hover{transform:scale(1.06);}
  .rm-fab.active{background:#e11d48;}
  .rm-actions{display:none;flex-direction:column;gap:6px;}
  .rm-toolbar.open .rm-actions{display:flex;}
  .rm-btn{background:#fff;color:#111;border:1px solid #e5e7eb;border-radius:20px;padding:6px 12px;font-size:12px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.08);white-space:nowrap;}
  .rm-btn:hover{background:#f3f4f6;}
  .rm-btn.danger{color:#e11d48;border-color:#fecaca;}

  body.rm-active *{cursor:crosshair !important;}
  body.rm-active .rm-toolbar *,body.rm-active .rm-panel *,body.rm-active .rm-pin,body.rm-active .rm-dialog *{cursor:auto !important;}
  body.rm-active [data-rm-hover]{outline:2px dashed #e11d48 !important;outline-offset:2px;}

  .rm-pin{position:absolute;width:22px;height:22px;border-radius:50%;background:#e11d48;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(225,29,72,.5);cursor:pointer !important;z-index:2147483500;transform:translate(-50%,-50%);user-select:none;border:2px solid #fff;}
  .rm-pin:hover{transform:translate(-50%,-50%) scale(1.15);}
  .rm-pin.done{background:#16a34a;box-shadow:0 2px 6px rgba(22,163,74,.5);}

  .rm-dialog{position:fixed;inset:0;z-index:2147483700;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;padding:20px;}
  .rm-dialog .box{background:#fff;border-radius:12px;width:min(420px,92vw);padding:18px;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:Inter,system-ui,sans-serif;}
  .rm-dialog h3{margin:0 0 8px;font-size:14px;color:#111;}
  .rm-dialog .meta{font-size:11px;color:#6b7280;margin-bottom:10px;word-break:break-all;}
  .rm-dialog textarea{width:100%;min-height:90px;border:1px solid #e5e7eb;border-radius:8px;padding:8px;font:13px Inter,system-ui,sans-serif;resize:vertical;box-sizing:border-box;}
  .rm-dialog .row{display:flex;gap:8px;justify-content:flex-end;margin-top:10px;}
  .rm-dialog select{border:1px solid #e5e7eb;border-radius:8px;padding:4px 8px;font-size:12px;}

  .rm-panel{position:fixed;right:14px;bottom:74px;width:320px;max-height:60vh;background:#fff;border:1px solid #e5e7eb;border-radius:12px;box-shadow:0 20px 50px rgba(0,0,0,.18);z-index:2147483550;display:none;flex-direction:column;font-family:Inter,system-ui,sans-serif;overflow:hidden;}
  .rm-panel.show{display:flex;}
  .rm-panel header{padding:10px 12px;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:center;}
  .rm-panel header b{font-size:13px;}
  .rm-panel header .x{cursor:pointer;color:#6b7280;border:none;background:none;font-size:18px;}
  .rm-list{overflow:auto;padding:6px;flex:1;}
  .rm-item{padding:8px;border-radius:8px;margin-bottom:4px;border:1px solid #f1f5f9;display:flex;gap:8px;align-items:flex-start;font-size:12px;}
  .rm-item:hover{background:#f9fafb;}
  .rm-item .num{width:20px;height:20px;border-radius:50%;background:#e11d48;color:#fff;font-size:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:700;}
  .rm-item.done .num{background:#16a34a;}
  .rm-item .body{flex:1;min-width:0;}
  .rm-item .text{color:#111;word-break:break-word;}
  .rm-item .sel{color:#9ca3af;font-size:10px;margin-top:2px;word-break:break-all;}
  .rm-item .ops{display:flex;gap:4px;margin-top:4px;flex-wrap:wrap;}
  .rm-item .ops button{font-size:10px;padding:2px 6px;border:1px solid #e5e7eb;background:#fff;border-radius:4px;cursor:pointer;color:#6b7280;}
  .rm-item .ops button.danger{color:#e11d48;border-color:#fecaca;}
  .rm-empty{text-align:center;color:#9ca3af;padding:24px 12px;font-size:12px;}
  `;
  const styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  // ---------- UI 构建 ----------
  const toolbar = document.createElement('div');
  toolbar.className = 'rm-toolbar';
  toolbar.innerHTML = `
    <div class="rm-actions">
      <button class="rm-btn" data-act="panel">📋 标注列表</button>
      <button class="rm-btn" data-act="json">⬇️ 导出 JSON</button>
      <button class="rm-btn" data-act="md">⬇️ 导出 Markdown</button>
      <button class="rm-btn" data-act="png">📸 截图(带标注)</button>
      <button class="rm-btn danger" data-act="clear">🗑 清空本页</button>
    </div>
    <button class="rm-fab" title="验收标注模式">✏️</button>
  `;
  document.body.appendChild(toolbar);

  const panel = document.createElement('div');
  panel.className = 'rm-panel';
  panel.innerHTML = `
    <header><b>标注列表 · <span class="route"></span></b><button class="x">×</button></header>
    <div class="rm-list"></div>
  `;
  document.body.appendChild(panel);

  const fab = $('.rm-fab', toolbar);
  const actionsEl = $('.rm-actions', toolbar);

  // ---------- 渲染：pin（页面上的红点） ----------
  let pinLayer = null;
  function ensurePinLayer() {
    if (pinLayer && document.body.contains(pinLayer)) return pinLayer;
    pinLayer = document.createElement('div');
    pinLayer.className = 'rm-pin-layer';
    pinLayer.style.cssText = 'position:absolute;top:0;left:0;width:0;height:0;pointer-events:none;z-index:2147483500;';
    document.body.appendChild(pinLayer);
    return pinLayer;
  }
  function clearPins() {
    if (pinLayer) pinLayer.innerHTML = '';
  }
  function renderPins() {
    clearPins();
    if (!active) return;
    const layer = ensurePinLayer();
    const list = getList();
    list.forEach((a, i) => {
      const target = document.querySelector(a.selector);
      let x, y;
      if (target) {
        const r = target.getBoundingClientRect();
        x = r.left + window.scrollX + (a.relX || 0) * r.width;
        y = r.top + window.scrollY + (a.relY || 0) * r.height;
      } else {
        x = a.absX || 20;
        y = a.absY || 20;
      }
      const pin = document.createElement('div');
      pin.className = 'rm-pin' + (a.done ? ' done' : '');
      pin.style.left = x + 'px';
      pin.style.top = y + 'px';
      pin.style.pointerEvents = 'auto';
      pin.textContent = i + 1;
      pin.title = a.text;
      pin.dataset.id = a.id;
      pin.addEventListener('click', (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        openDialog(a);
      });
      layer.appendChild(pin);
    });
  }

  // ---------- 渲染：面板列表 ----------
  function renderPanel() {
    $('.route', panel).textContent = currentRoute();
    const list = getList();
    const ul = $('.rm-list', panel);
    if (!list.length) {
      ul.innerHTML = '<div class="rm-empty">本页面暂无标注<br>开启标注模式后点击元素即可添加</div>';
      return;
    }
    ul.innerHTML = list.map((a, i) => `
      <div class="rm-item ${a.done ? 'done' : ''}" data-id="${a.id}">
        <div class="num">${i + 1}</div>
        <div class="body">
          <div class="text">${escapeHtml(a.text || '(空)')}</div>
          <div class="sel">${escapeHtml(a.selector)}</div>
          <div class="ops">
            <button data-op="toggle">${a.done ? '↺ 重开' : '✓ 完成'}</button>
            <button data-op="edit">编辑</button>
            <button data-op="locate">定位</button>
            <button data-op="del" class="danger">删除</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  // 面板事件
  panel.addEventListener('click', (e) => {
    if (e.target.classList.contains('x')) {
      panel.classList.remove('show');
      return;
    }
    const item = e.target.closest('.rm-item');
    if (!item) return;
    const id = item.dataset.id;
    const list = getList();
    const idx = list.findIndex(a => a.id === id);
    if (idx < 0) return;
    const op = e.target.dataset.op;
    if (op === 'toggle') {
      list[idx].done = !list[idx].done;
      setList(list);
      renderPanel();
      renderPins();
    } else if (op === 'edit') {
      openDialog(list[idx]);
    } else if (op === 'del') {
      if (confirm('删除此标注？')) {
        list.splice(idx, 1);
        setList(list);
        renderPanel();
        renderPins();
      }
    } else if (op === 'locate') {
      const target = document.querySelector(list[idx].selector);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.style.transition = 'outline .3s';
        target.style.outline = '3px solid #e11d48';
        setTimeout(() => { target.style.outline = ''; }, 1200);
      } else {
        alert('元素不存在（可能已被删除或在其他路由）');
      }
    }
  });

  // ---------- 弹窗：新建/编辑 ----------
  function openDialog(annotation) {
    const isNew = !annotation.id;
    const dlg = document.createElement('div');
    dlg.className = 'rm-dialog';
    dlg.innerHTML = `
      <div class="box">
        <h3>${isNew ? '新增标注' : '编辑标注'} #${isNew ? (getList().length + 1) : (getList().findIndex(a => a.id === annotation.id) + 1)}</h3>
        <div class="meta">路由: ${escapeHtml(annotation.route || currentRoute())}<br>选择器: ${escapeHtml(annotation.selector)}</div>
        <textarea placeholder="描述需要修改的点，例如：标题字号偏小，应为 18px">${escapeHtml(annotation.text || '')}</textarea>
        <div class="row">
          <label style="font-size:12px;color:#6b7280;display:flex;align-items:center;gap:4px;">
            优先级
            <select>
              <option value="P0">P0</option>
              <option value="P1">P1</option>
              <option value="P2">P2</option>
              <option value="P3">P3</option>
            </select>
          </label>
          <span style="flex:1"></span>
          ${isNew ? '' : '<button class="rm-btn danger" data-act="del">删除</button>'}
          <button class="rm-btn" data-act="cancel">取消</button>
          <button class="rm-btn" data-act="save" style="background:#111;color:#fff;border-color:#111;">保存</button>
        </div>
      </div>
    `;
    document.body.appendChild(dlg);
    const ta = $('textarea', dlg);
    const sel = $('select', dlg);
    sel.value = annotation.priority || 'P2';
    setTimeout(() => ta.focus(), 50);

    function close() { dlg.remove(); }

    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) close();
      const act = e.target.dataset.act;
      if (act === 'cancel') close();
      if (act === 'del') {
        if (confirm('删除此标注？')) {
          const list = getList().filter(a => a.id !== annotation.id);
          setList(list);
          renderPanel();
          renderPins();
          close();
        }
      }
      if (act === 'save') {
        const list = getList();
        const text = ta.value.trim();
        const priority = sel.value;
        if (isNew) {
          list.push({ ...annotation, id: uid(), text, priority, done: false, createdAt: Date.now() });
        } else {
          const idx = list.findIndex(a => a.id === annotation.id);
          if (idx >= 0) {
            list[idx].text = text;
            list[idx].priority = priority;
            list[idx].updatedAt = Date.now();
          }
        }
        setList(list);
        renderPanel();
        renderPins();
        close();
      }
    });
    ta.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') $('[data-act="save"]', dlg).click();
      if (e.key === 'Escape') close();
    });
  }

  // ---------- 点击页面元素：新建标注 ----------
  function onPageClick(e) {
    if (!active) return;
    if (e.target.closest('.rm-toolbar, .rm-panel, .rm-dialog, .rm-pin, .rm-pin-layer')) return;
    e.preventDefault();
    e.stopPropagation();
    const target = e.target;
    const r = target.getBoundingClientRect();
    const relX = r.width ? (e.clientX - r.left) / r.width : 0.5;
    const relY = r.height ? (e.clientY - r.top) / r.height : 0.5;
    openDialog({
      selector: buildSelector(target),
      route: currentRoute(),
      relX,
      relY,
      absX: e.pageX,
      absY: e.pageY,
      text: '',
      priority: 'P2',
    });
  }
  document.addEventListener('click', onPageClick, true);

  // hover 高亮
  let hoverEl = null;
  document.addEventListener('mouseover', (e) => {
    if (!active) return;
    if (e.target.closest('.rm-toolbar, .rm-panel, .rm-dialog, .rm-pin')) return;
    if (hoverEl) hoverEl.removeAttribute('data-rm-hover');
    hoverEl = e.target;
    hoverEl.setAttribute('data-rm-hover', '1');
  });
  document.addEventListener('mouseout', () => {
    if (hoverEl) hoverEl.removeAttribute('data-rm-hover');
    hoverEl = null;
  });

  // ---------- 工具按钮 ----------
  fab.addEventListener('click', () => {
    toolbar.classList.toggle('open');
  });

  toolbar.addEventListener('click', (e) => {
    const act = e.target.dataset.act;
    if (!act) return;
    if (act === 'panel') { panel.classList.toggle('show'); renderPanel(); }
    if (act === 'json') exportJSON();
    if (act === 'md') exportMarkdown();
    if (act === 'png') exportPNG();
    if (act === 'clear') {
      if (confirm('清空本页面所有标注？')) {
        setList([]);
        renderPanel();
        renderPins();
      }
    }
  });

  // 长按 fab 切换激活态（短按只展开菜单），改成右键/双击切换更直观
  fab.addEventListener('dblclick', toggleActive);
  fab.addEventListener('contextmenu', (e) => { e.preventDefault(); toggleActive(); });

  // 在菜单里加一个 toggle
  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'rm-btn';
  toggleBtn.style.background = '#111';
  toggleBtn.style.color = '#fff';
  toggleBtn.style.borderColor = '#111';
  toggleBtn.dataset.act = '__toggle';
  actionsEl.insertBefore(toggleBtn, actionsEl.firstChild);
  toggleBtn.addEventListener('click', toggleActive);

  function toggleActive() {
    active = !active;
    localStorage.setItem(ENABLED_KEY, active ? '1' : '0');
    syncActiveUI();
    renderPins();
  }

  function syncActiveUI() {
    document.body.classList.toggle('rm-active', active);
    fab.classList.toggle('active', active);
    fab.textContent = active ? '🛑' : '✏️';
    fab.title = active ? '关闭标注模式（双击/右键）' : '开启标注模式（双击/右键）';
    toggleBtn.textContent = active ? '关闭标注模式' : '开启标注模式';
  }
  syncActiveUI();

  // ---------- 导出 ----------
  function download(filename, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportJSON() {
    const data = loadAll();
    const payload = {
      exportedAt: new Date().toISOString(),
      url: location.href,
      userAgent: navigator.userAgent,
      data,
    };
    download(`review-${Date.now()}.json`, new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
  }

  function exportMarkdown() {
    const all = loadAll();
    const routes = Object.keys(all);
    let md = `# 验收标注清单\n\n导出时间: ${new Date().toLocaleString()}\n\n`;
    if (!routes.length) { md += '_暂无标注_\n'; }
    routes.forEach(r => {
      const list = all[r] || [];
      if (!list.length) return;
      md += `## 路由: \`${r}\`\n\n`;
      md += `| # | 优先级 | 状态 | 说明 | 选择器 |\n|---|---|---|---|---|\n`;
      list.forEach((a, i) => {
        md += `| ${i + 1} | ${a.priority || '-'} | ${a.done ? '✅完成' : '⏳待修'} | ${(a.text || '').replace(/\|/g, '\\|').replace(/\n/g, '<br>')} | \`${a.selector}\` |\n`;
      });
      md += '\n';
    });
    download(`review-${Date.now()}.md`, new Blob([md], { type: 'text/markdown' }));
  }

  // 截图：动态加载 html2canvas
  function exportPNG() {
    if (typeof html2canvas !== 'undefined') return doShot();
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
    s.onload = doShot;
    s.onerror = () => alert('html2canvas 加载失败，请检查网络');
    document.head.appendChild(s);
    function doShot() {
      const wasActive = active;
      // 临时隐藏工具条与面板，保留红点
      toolbar.style.display = 'none';
      panel.style.display = 'none';
      window.html2canvas(document.body, { useCORS: true, backgroundColor: null, scale: window.devicePixelRatio || 2 }).then(canvas => {
        toolbar.style.display = '';
        panel.style.display = '';
        canvas.toBlob(blob => download(`review-${Date.now()}.png`, blob));
      }).catch(err => {
        toolbar.style.display = '';
        panel.style.display = '';
        alert('截图失败：' + err.message);
      });
    }
  }

  // ---------- 路由切换 / 滚动 / 缩放：重绘 pin ----------
  window.addEventListener('hashchange', () => { renderPins(); if (panel.classList.contains('show')) renderPanel(); });
  window.addEventListener('resize', renderPins);
  window.addEventListener('scroll', renderPins, { passive: true });

  // 业务异步渲染时也刷新（用 MutationObserver 简单兜底，节流）
  let mutTimer = null;
  new MutationObserver(() => {
    clearTimeout(mutTimer);
    mutTimer = setTimeout(renderPins, 200);
  }).observe(document.body, { childList: true, subtree: true });

  // 首次渲染
  setTimeout(renderPins, 300);

  // 暴露给控制台调试
  window.__review = { loadAll, getList, setList, renderPins, toggleActive };
})();
