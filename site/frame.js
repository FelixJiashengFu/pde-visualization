(() => {
  'use strict';
  const root = document.querySelector('#pv-top');
  const slug = root.dataset.topic;
  const isTopic = !!slug;
  const finder = document.querySelector('#pv-finder');
  const toast = document.querySelector('.pv-toast');
  let timer;
  function notify(message) {
    clearTimeout(timer);
    toast.textContent = message;
    toast.hidden = false;
    timer = setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }
  const prefix = 'pde-visualization:v1:';
  const memory = new Map();
  function load(key) {
    if (memory.has(key)) return memory.get(key);
    try {
      const value = JSON.parse(localStorage.getItem(prefix + key) || '[]');
      if (Array.isArray(value)) return value.filter((x) => typeof x === 'string');
    } catch {
      /* file:// and private browsing can deny storage */
    }
    return [];
  }
  function store(key, value) {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value));
      return true;
    } catch {
      memory.set(key, value);
      return false;
    }
  }
  function paint() {
    const saved = new Set(load('bookmarks'));
    document.querySelectorAll('[data-save]').forEach((button) => {
      const active = saved.has(button.dataset.save);
      button.setAttribute('aria-pressed', String(active));
      button.title = active ? '取消收藏' : '收藏专题';
    });
    document.dispatchEvent(new CustomEvent('atlas:updated'));
  }
  const normalize = (text) =>
    text
      .normalize('NFKD')
      .toLowerCase()
      .replace(/\p{Mark}/gu, '')
      .replace(/['’]/g, '')
      .replace(/[‐‑‒–—−-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  window.PDEAtlas = { normalize, load, store, notify };
  for (const button of document.querySelectorAll('[data-save]')) {
    button.addEventListener('click', () => {
      const data = new Set(load('bookmarks'));
      const id = button.dataset.save;
      if (data.has(id)) data.delete(id);
      else data.add(id);
      const persisted = store('bookmarks', [...data]);
      paint();
      notify((data.has(id) ? '已收藏' : '已取消收藏') + (persisted ? '' : ' · 当前页面暂存'));
    });
  }
  window.addEventListener('pageshow', paint);
  window.addEventListener('storage', paint);
  paint();
  // Derive both optional navigation destinations from one repository ID.
  const project = 'FelixJiashengFu/pde-visualization';
  const [owner, repo] = project.split('/');
  const pagesHost = owner.toLowerCase() + '.github.io';
  const protocol = location.protocol === 'file:' ? 'https:' : location.protocol;
  const online = protocol + '//' + pagesHost + '/' + repo + '/';
  const subDir = isTopic ? 'topics/' + slug : root.hasAttribute('data-studio') ? 'studio' : '';
  const detached =
    subDir && location.protocol === 'file:' && !location.pathname.endsWith('/' + subDir + '/index.html');
  if (detached) {
    // A copied HTML file has no sibling folders. Keep all in-page anchors
    // local; other lessons and documentation are optional online destinations.
    const base = online + subDir + '/index.html';
    for (const link of document.querySelectorAll('a[href]')) {
      const href = link.getAttribute('href');
      if (!href.startsWith('#') && !link.hasAttribute('download') && !/^[\w-]+:/.test(href)) {
        link.href = new URL(href, base);
        link.title = '在浏览器中联网打开';
      }
    }
    root.querySelector('.pv-savefile').hidden = true;
  }
  if (location.hostname === pagesHost || detached) {
    for (const link of document.querySelectorAll('a[href$="README.md"]')) {
      const url = new URL(link.href);
      if (url.href.startsWith(online)) {
        url.hostname = 'github.com';
        url.pathname = '/' + project + '/blob/main/' + url.pathname.slice(repo.length + 2);
        link.href = url.href;
      }
    }
  }
  // Under file: the HTML already exists, and browsers may navigate to
  // sibling files instead of honoring a download attribute. Reveal its path
  // locally, without fetching files or putting local paths into share URLs.
  if (location.protocol === 'file:' && !detached) {
    for (const link of document.querySelectorAll('.pv-savefile, .download-topic')) {
      const target = new URL(link.href);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = link.className;
      button.title = '查看独立 HTML 的文件位置';
      button.setAttribute('aria-label', '文件位置 · ' + link.download);
      button.setAttribute('aria-haspopup', 'dialog');
      button.append(link.querySelector('svg'));
      if (link.classList.contains('download-topic')) button.append('文件位置');
      link.replaceWith(button);
      button.addEventListener('click', () => {
        const box = document.createElement('dialog');
        box.className = 'pv-location';
        box.setAttribute('aria-label', '独立 HTML 的文件位置');
        const hint = document.createElement('p');
        hint.textContent = '此专题已保存在本地。复制下面的 HTML 文件即可独立使用。';
        const path = document.createElement('input');
        path.type = 'text';
        path.readOnly = true;
        path.setAttribute('aria-label', '本地文件路径');
        const decoded = decodeURIComponent(target.pathname);
        path.value = /^\/[A-Za-z]:\//.test(decoded) ? decoded.slice(1).replaceAll('/', '\\') : decoded;
        const close = document.createElement('button');
        close.type = 'button';
        close.textContent = '关闭';
        close.addEventListener('click', () => box.close());
        box.addEventListener('close', () => box.remove(), { once: true });
        box.append(hint, path, close);
        document.body.append(box);
        box.showModal();
        path.select();
      });
    }
  }
  if (!isTopic) return;
  store('recent', [slug, ...load('recent').filter((x) => x !== slug)].slice(0, 8));
  if (document.referrer) {
    const from = new URL(document.referrer),
      home = new URL('../../', location.href);
    if (
      from.origin === location.origin &&
      [home.pathname, home.pathname + 'index.html'].includes(from.pathname)
    ) {
      from.hash = 'card-' + slug;
      document.querySelectorAll('.pv-back').forEach((a) => {
        a.href = from.href;
      });
    }
  }
  const q = finder.querySelector('input');
  const links = [...finder.querySelectorAll('.pv-list a')];
  const keywords = links.map((a) => normalize(a.textContent + ' ' + a.dataset.keywords));
  function filter() {
    const words = normalize(q.value).split(' ');
    links.forEach((a, i) => {
      a.hidden = !words.every((w) => keywords[i].includes(w));
    });
    const n = links.filter((a) => !a.hidden).length;
    finder.querySelector('.pv-result').textContent = n
      ? n + ' 个专题  ·  ↑ ↓ 选择，回车进入'
      : '没有匹配的专题，请换一个关键词';
    finder.querySelector('.pv-list').scrollTop = 0;
  }
  function open() {
    q.value = '';
    finder.showModal();
    filter();
    q.focus();
  }
  root.querySelector('[data-switch]').addEventListener('click', open);
  finder.querySelector('[data-close]').addEventListener('click', () => finder.close());
  q.addEventListener('input', filter);
  finder.addEventListener('click', (e) => {
    if (e.target === finder) finder.close();
  });
  finder.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      finder.close();
      return;
    }
    const entries = links.filter((a) => !a.hidden);
    if (e.key === 'Enter' && e.target === q) {
      e.preventDefault();
      entries[0]?.click();
    }
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      const index = entries.indexOf(document.activeElement);
      const next = index + (e.key === 'ArrowDown' ? 1 : -1);
      (entries[next] || q).focus();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (
      event.key !== '/' ||
      event.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.target.closest?.('input,textarea,select,[contenteditable]') ||
      document.querySelector('dialog[open]')
    )
      return;
    event.preventDefault();
    open();
  });
})();
