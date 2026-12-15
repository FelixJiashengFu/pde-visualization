const { normalize, load, store: remember } = window.PDEAtlas;
const el = (id) => document.getElementById(id);
const search = el('topic-search'),
  category = el('topic-category'),
  empty = el('no-results');
const filters = el('catalog-filters'),
  results = el('topic-results'),
  top = el('topics');
const groupNodes = [...document.querySelectorAll('.group')];
const cards = groupNodes.flatMap((section) =>
  [...section.querySelectorAll('.card')].map((node) => ({
    node,
    slug: node.dataset.slug,
    group: section.id,
    family: node.dataset.family,
    text: normalize(
      [
        section.querySelector('h3').textContent,
        node.dataset.search,
        node.innerText,
        node.dataset.family,
        node.dataset.slug,
      ].join(' ')
    ),
  }))
);
const families = [...document.querySelectorAll('.families button')];
const modes = ['saved', 'recent'];
const viewTitle = document.querySelector('.current-view');
let view = '',
  family = '',
  layout = load('layout')[0] === 'list' ? 'list' : 'grid';

function drawCatalog() {
  const words = normalize(search.value).split(' ').filter(Boolean);
  const saved = new Set(load('bookmarks')),
    recent = load('recent');
  const selected = (slug) =>
    view === 'saved' ? saved.has(slug) : view === 'recent' ? recent.includes(slug) : true;
  let count = 0;
  for (const c of cards) {
    const match =
      (!category.value || c.group === category.value) &&
      (!family || family === c.family) &&
      selected(c.slug) &&
      words.every((w) => c.text.includes(w));
    c.node.hidden = !match;
    if (match) count++;
  }
  document.querySelector('.studio-launch').hidden =
    !!view || !!search.value || (!!category.value && category.value !== 'chemistry');
  for (const section of groupNodes) {
    const num = cards.filter((c) => c.group === section.id && !c.node.hidden).length;
    section.hidden = num === 0;
    section.querySelector('.group-count').textContent = num + ' 个专题';
  }
  for (const link of document.querySelectorAll('[data-filter]')) {
    link.setAttribute('aria-current', String(link.dataset.filter === category.value && !view));
  }
  for (const link of document.querySelectorAll('[data-view]')) {
    link.setAttribute('aria-current', String(link.dataset.view === view));
  }
  families.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.family === family)));
  viewTitle.hidden = !view;
  viewTitle.textContent =
    view === 'recent' ? '最近浏览 · 按专题分类显示最近 8 项' : view === 'saved' ? '我的收藏' : '';
  el('saved-count').textContent = cards.filter((c) => saved.has(c.slug)).length;
  empty.hidden = count !== 0;
  const blank = view === 'saved' ? saved.size === 0 : view === 'recent' ? recent.length === 0 : false;
  empty.querySelector('h3').textContent = blank
    ? view === 'saved'
      ? '还没有收藏的专题'
      : '还没有浏览记录'
    : '未找到匹配的专题';
  empty.querySelector('p').textContent = blank
    ? view === 'saved'
      ? '点击专题卡片右上角的书签，就能在这里找到它。'
      : '进入专题后，最近读过的页面会显示在这里。'
    : '试试减少关键词，或清除全部筛选条件。';
  results.textContent = '显示 ' + count + ' / ' + cards.length + ' 个专题';
  el('topic-clear').classList.toggle('dirty', !!(search.value || category.value || view || family));
  top.dataset.layout = layout;
  document
    .querySelectorAll('button[data-layout]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.layout === layout)));
}
function syncURL(jump = false) {
  drawCatalog();
  const url = new URL(location.href);
  for (const [key, value] of Object.entries({
    q: search.value.trim(),
    category: category.value,
    view,
    family,
  })) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (jump) url.hash = 'topics';
  else if (url.hash.startsWith('#card-') || groupNodes.some((g) => '#' + g.id === url.hash))
    url.hash = 'topics';
  try {
    if (location.href !== url.href) history[jump ? 'pushState' : 'replaceState'](null, '', url);
  } catch (e) {
    if (e.name !== 'SecurityError') throw e;
  }
  if (jump) {
    top.focus({ preventScroll: true });
    top.scrollIntoView();
  }
}
function fromURL() {
  const q = new URLSearchParams(location.search);
  search.value = q.get('q') || '';
  category.value = q.get('category') || '';
  if (category.selectedIndex < 0) category.value = '';
  view = modes.includes(q.get('view')) ? q.get('view') : '';
  family = families.some((b) => b.dataset.family === q.get('family')) ? q.get('family') : '';
  if (family) category.value = 'chemistry';
  drawCatalog();
}
function show(group = '', mode = '', jump = true) {
  family = '';
  view = mode;
  search.value = '';
  category.value = group;
  syncURL(jump);
}
function action(selector, fn) {
  for (const node of document.querySelectorAll(selector))
    node.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      fn(node);
    });
}
action('[data-all]', () => show());
action('[data-chem]', () => show('chemistry'));
action('[data-view]', (b) => show('', b.dataset.view));
action('[data-filter]', (b) => {
  category.value = b.dataset.filter;
  family = '';
  view = '';
  syncURL(true);
});
action('.families button', (b) => {
  family = b.dataset.family;
  category.value = 'chemistry';
  syncURL();
});
action('button[data-layout]', (b) => {
  layout = b.dataset.layout;
  remember('layout', [layout]);
  drawCatalog();
});
search.addEventListener('input', (e) => {
  if (!e.isComposing) syncURL();
});
search.addEventListener('compositionend', () => syncURL());
category.addEventListener('change', () => {
  family = '';
  syncURL();
});
filters.addEventListener('submit', (e) => {
  e.preventDefault();
  syncURL();
  const visible = cards.filter((c) => !c.node.hidden);
  if (visible.length === 1) visible[0].node.querySelector('.topic-entry').click();
});
filters.addEventListener('reset', (e) => {
  e.preventDefault();
  show('', '', false);
  search.focus();
});
window.addEventListener('popstate', fromURL);
document.addEventListener('atlas:updated', drawCatalog);
document.addEventListener('keydown', (e) => {
  if (
    e.key === '/' &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !e.isComposing &&
    !document.querySelector('dialog[open]') &&
    !e.target.closest?.('input,select,textarea,[contenteditable]')
  ) {
    e.preventDefault();
    search.focus();
    search.select();
    top.scrollIntoView();
  }
});
const preview = el('preview');
action('[data-preview]', (button) => {
  const card = button.closest('.card');
  el('preview-title').textContent = card.querySelector('h4').textContent;
  preview
    .querySelector('figure')
    .replaceChildren(card.querySelector('template').content.cloneNode(true));
  preview.querySelector('a').href = card.querySelector('.topic-entry').href;
  preview.showModal();
});
preview.querySelector('button').addEventListener('click', () => preview.close());
preview.addEventListener('click', (e) => {
  if (e.target === preview) preview.close();
});
filters.hidden = false;
results.hidden = false;
document.querySelector('.families').hidden = false;
document.body.classList.add('interactive');
fromURL();
