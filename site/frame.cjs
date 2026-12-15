const { favicon, topics, bySlug, read, esc, inline, icon, brand, favorite } = require('./common.cjs');
const marker = (part) => `<!-- atlas:${part} -->`;
const block = (part, s) => marker(part) + '\n' + s + '\n' + marker('/' + part);
const strip = (html) => html.replace(/<!-- atlas:(head|start|end) -->[\s\S]*?<!-- atlas:\/\1 -->/g, '');
const topicLink = (slug, inner) => `<a href="../${slug}/index.html">${inner}</a>`;

function lessonBar(t) {
  return `<div class="pv-top" id="pv-top" role="navigation" aria-label="专题库" data-topic="${t.slug}">
  <div class="pv-inner">
    ${brand('../../index.html')}
    <div class="pv-crumb"><a class="pv-back" href="../../index.html#card-${t.slug}">${icon('grid')}<span>专题目录</span></a><span class="pv-divider">/</span>
    <a href="../../index.html?category=${t.group}#topics">${t.category}</a><b>${t.code}</b></div>
    <div class="pv-actions">
      ${favorite(t)}
      <a class="pv-savefile" aria-label="下载当前专题 HTML" title="下载当前专题 HTML" href="index.html" download="${t.slug}.html">${icon('download')}</a>
      <button type="button" data-switch>${icon('search')} 切换专题 <kbd>/</kbd></button>
    </div>
  </div>
</div>`;
}

function footer(t) {
  const current = topics.indexOf(t);
  const previous = topics[(current + topics.length - 1) % topics.length],
    next = topics[(current + 1) % topics.length];
  return `<div class="pv-after" role="navigation" aria-label="更多专题与帮助">
  <div class="pv-inner">
    <div class="pv-pager" role="navigation" aria-label="顺序阅读">
      ${topicLink(previous.slug, icon('back') + '<span>上一篇</span> ' + esc(previous.title))}
      <a href="#pv-top">返回顶部 ↑</a>
      ${topicLink(next.slug, '<span>下一篇</span> ' + esc(next.title) + icon('arrow'))}
    </div>
    <div class="pv-more">
      <strong>关联专题</strong>
      ${t.related.map((s) => topicLink(s, '<b>' + bySlug[s].code + '</b> ' + esc(bySlug[s].title) + icon('arrow'))).join('\n      ')}
    </div>
    <div class="pv-tail"><a class="pv-back" href="../../index.html#card-${t.slug}">${icon('grid')} 返回专题目录</a>
      <a href="../../index.html#learning">学习路线</a><a href="README.md">说明与源码</a><a href="../../index.html#offline">离线使用</a></div>
  </div>
</div>
<dialog class="pv-finder" id="pv-finder" aria-label="切换专题">
  <div class="pv-search">${icon('search')}<input type="search" id="pv-query" aria-label="检索全部专题" placeholder="输入方程、实验或关键词" autocomplete="off"><button type="button" aria-label="关闭专题搜索" data-close>${icon('close')}</button></div>
  <div class="pv-shortcuts"><a href="../../index.html#topics">专题目录</a><a href="../../studio/index.html">四模型联动实验</a><a href="../../index.html#learning">学习路线</a></div>
  <div class="pv-result" role="status"></div>
  <div class="pv-list">${topics.map((item) => `<a href="../${item.slug}/index.html" data-keywords="${esc(item.category + ' ' + (item.family || '') + ' ' + item.search)}"${item.slug === t.slug ? ' aria-current="page"' : ''}><b>${item.code}</b><span>${esc(item.title)}</span><small>${item.category}</small></a>`).join('\n    ')}</div>
</dialog>
<div class="pv-toast" role="status" hidden></div>
<script>${inline(read('site/frame.js'))}</script>`;
}

// Generated sections are delimited; the rest of each original lesson stays
// byte-for-byte under the control of its own author or existing build tool.
function wrapLesson(html, slug) {
  const t = bySlug[slug];
  if (!t) throw new Error('Missing topic ' + slug);
  const clean = strip(html);
  const legacy = t.group !== 'chemistry';
  const css = read('site/frame.css') + (legacy ? read('site/legacy.css') : '');
  const extra = legacy ? '<script>' + inline(read('site/legacy.js')) + '</script>' : '';
  const head = block('head', `${favicon}\n<style id="pv-style">\n${css}</style>`);
  if (!clean.includes('</head>') || !clean.includes('<body>') || !clean.includes('</body>'))
    throw new Error('Missing HTML markers ' + slug);
  return clean
    .replace('</head>', () => head + '</head>')
    .replace('<body>', () => '<body>' + block('start', lessonBar(t)))
    .replace(/<\/body>(?=\s*<\/html>\s*$)/i, () => block('end', footer(t) + extra) + '</body>');
}
module.exports = { wrapLesson, strip };
