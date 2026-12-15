const katex = require('../../topics/hopf-maximum-principle/source/vendor/katex.min.js');
const { bySlug, read, esc, inline, icon } = require('../common.cjs');
const math = require('./math.cjs');
const references = require('./references.cjs');
const models = new Map();
function model(t) {
  if (!models.has(t.slug)) models.set(t.slug, require('../../topics/' + t.slug + '/source/model.cjs'));
  return models.get(t.slug);
}
function chart(id, n) {
  return `<figure class="chart" id="${id}-panel">
    <div class="chart-top"><h2 id="${id}-title"><span>${n}</span> <b></b></h2><button class="image-save" type="button" data-image="${id}" aria-label="保存图 ${n} 为 PNG" title="下载 PNG">${icon('download')} PNG</button></div>
    <div class="legend" id="${id}-legend"></div>
    <div class="plot-surface"><canvas id="${id}" tabindex="0" role="img" aria-labelledby="${id}-title" aria-describedby="${id}-probe"></canvas></div>
    <figcaption class="probe" id="${id}-probe" aria-live="off"></figcaption>
  </figure>`;
}

function control(c) {
  const value = `<span class="unit">${esc(c.unit)}</span>`;
  return `<div class="knob" data-control="${c.key}">
    <div class="knob-header"><label for="input-${c.key}">${esc(c.label)}</label>${c.options ? '' : `<div><input type="number" inputmode="decimal" id="number-${c.key}" aria-label="${esc(c.label + ' 数值 ' + c.unit)}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}">${value}</div>`}</div>
    ${
      c.options
        ? `<select id="input-${c.key}">${c.options.map((s, i) => `<option value="${i}"${i === c.value ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>`
        : `<input id="input-${c.key}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}">`
    }
  </div>`;
}

function build(t) {
  const id = t.slug,
    content = require('../../topics/' + id + '/source/lesson.cjs');
  const makeModel = model(t),
    { controls, sweep, presets } = makeModel(math());
  const mainControl = controls.find((c) => c.key === sweep);
  const display = (tex) =>
    katex.renderToString(tex, {
      displayMode: true,
      output: 'mathml',
      strict: 'error',
      throwOnError: true,
    });
  const next = t.related
    .map((slug, i) => {
      const item = bySlug[slug],
        keys = item.group === 'chemistry' ? model(item)(math()).controls.map((c) => c.key) : [];
      const transfer = controls.filter(
        (c) => ['D', 'area', 'C', 'T'].includes(c.key) && keys.includes(c.key)
      );
      return `<a class="bridge" href="../${slug}/index.html" data-transfer="${transfer.map((c) => c.key).join(',')}">
      <span>${item.code} &nbsp; / &nbsp; ${item.category}</span>
      <b>${esc(item.title)} ${icon('arrow')}</b>
      <small>${esc(content.bridges[i])}</small>
      ${transfer.length ? `<em>带入当前${transfer.map((c) => c.label.split(' ')[0]).join('、')}</em>` : ''}</a>`;
    })
    .join('\n');
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="description" content="${esc(t.description + ' ' + content.prompt)}">
<title>${esc(t.title)} · 化学模型 | PDE Visualization</title>
<!-- Generated from topics/${id}/source and site/chemistry. Run npm run build. -->
<style>${read('site/chemistry/lab.css')}</style>
</head>
<body>
<main class="lab">
  <header class="lab-heading">
    <div>
      <div class="lab-meta"><a href="../../index.html?category=chemistry#topics">${t.family}</a><i></i> ${esc(content.english)}</div>
      <h1>${esc(t.title)}</h1>
      <p>${esc(content.prompt)}</p>
    </div>
    <div class="toolbar">
      <a class="lab-btn" href="#theory">${icon('book')} 模型原理</a>
      <button class="lab-btn" id="export" type="button">${icon('download')} 数据导出</button>
      <button class="lab-btn emphasis" type="button" id="copy">${icon('link')} 复制实验链接</button>
    </div>
  </header>
  <noscript>请启用 JavaScript 运行交互实验。下方的方程、假设和练习可直接阅读。</noscript>
  <div id="lab-warning" role="alert" hidden></div>
  <section class="studio" aria-label="交互实验">
    <div class="lab-main">
      ${chart('primary', '01')}
      <div class="measure" id="readings" aria-label="当前计算结果"></div>
    </div>
    <aside class="settings" aria-labelledby="params-title">
      <div class="settings-header">
        <h2 id="params-title">${icon('slider')} 实验参数</h2>
        <button id="reset" type="button">${icon('reset')} 重置</button>
      </div>
      <div class="presets" aria-label="示例参数">
        ${presets.map(([s], i) => `<button type="button" data-preset="${i}" aria-pressed="${i === 0}">${esc(s)}</button>`).join('\n        ')}
      </div>
      <div class="controls">${controls
        .filter((c) => c.key !== sweep)
        .map(control)
        .join('\n')}</div>
      <div class="sweep">
        <button type="button" id="play" aria-pressed="false" aria-label="播放参数变化" title="播放参数变化">
          ${icon('play')}${icon('pause')}</button>
        ${control(mainControl)}
      </div>
      <button class="lab-btn pin" type="button" id="pin" aria-pressed="false">${icon('pin')} <span>锁定当前结果作对照</span></button>
    </aside>
  </section>
  <section id="comparison" aria-labelledby="compare-title" hidden>
    <div class="compare-title"><h2 id="compare-title">${icon('pin')} 基准对照</h2>
      <button class="lab-btn" id="restore" type="button">恢复基准</button></div>
    <p id="changes"></p><div id="compare-body"><div id="compare-data"></div>
    <div class="compare-field" hidden><canvas id="field-reference" role="img" aria-label="锁定时的基准场"></canvas></div></div>
  </section>
  <section class="analysis" aria-label="读图与核验">
    ${chart('secondary', '02')}
    <div class="interpret">
      <h2>读图与检验</h2>
      <p id="insight"></p>
      <div class="check"><span id="check-name"></span><strong id="check-value"></strong><p id="check-detail"></p></div>
      <details><summary>动手验证</summary><p>${esc(content.task[0])}</p>
        <details><summary>核对答案</summary><p>${esc(content.task[1])}</p></details>
      </details>
    </div>
  </section>
  <section class="theory" id="theory">
    <div class="chapter-title"><span>MODEL NOTES</span><h2>方程与推导</h2><a href="#pv-top">回到实验 ↑</a></div>
    <div class="theory-layout"><div>
      ${content.steps
        .map(
          ([title, tex, explanation], i) => `<article class="derivation">
        <h3><span>0${i + 1}</span> ${esc(title)}</h3>
        <div class="math-display" tabindex="0">${display(tex)}</div>
        <p>${esc(explanation)}</p></article>`
        )
        .join('\n')}
    </div>
    <aside class="notes">
      <h3>计算方法</h3><p>${esc(content.method)}</p>
      <h3>适用范围</h3><p>${esc(content.limit)}</p>
      <h3>参考资料</h3>
      ${content.refs.map((key) => `<a href="${esc(references[key][1])}" target="_blank" rel="noopener noreferrer">${esc(references[key][0])} ${icon('external')}</a>`).join('\n      ')}
      <a href="README.md">模型说明与核验脚本 ${icon('arrow')}</a>
    </aside></div>
  </section>
  <section class="bridges">
    <div class="chapter-title"><span>CONTINUE</span><h2>关联实验</h2></div>
${controls.some((c) => c.key === 'D') ? `<a class="to-studio" href="../../studio/index.html" data-transfer="D">${icon('flask')} 带入当前 D，对比峰宽、电流和 NMR 回波 ${icon('arrow')}</a>` : ''}
    <div class="bridge-grid">${next}</div>
  </section>
</main>
<dialog id="lab-dialog" aria-labelledby="export-title">
  <div class="dialog-title"><h2 id="export-title">实验数据</h2><form method="dialog"><button aria-label="关闭">${icon('close')}</button></form></div>
  <div class="files">
    <button data-format="csv" type="button">${icon('download')}<span>导出 CSV<small>两幅图的采样值、物理单位与参数</small></span></button>
    <button data-format="json" type="button">${icon('download')}<span>保存实验 JSON<small>参数、基准、读数和模型版本</small></span></button>
    <button id="import" type="button">${icon('reset')}<span>导入实验 JSON<small>从本专题保存的文件恢复实验</small></span></button>
    <input type="file" id="import-file" accept=".json,application/json" hidden>
  </div>
  <p id="file-status" role="status"></p>
</dialog>
<dialog id="share-dialog" aria-labelledby="share-title">
  <div class="dialog-title"><h2 id="share-title">复制实验链接</h2><form method="dialog"><button aria-label="关闭">${icon('close')}</button></form></div>
  <p>链接包含当前参数和锁定的基准。单文件离线使用时也可保存 JSON。</p>
  <input id="share-field" type="text" readonly aria-label="实验链接">
</dialog>
<script id="chemistry-core">
(() => {
  'use strict';
  const math=(${inline(math.toString())})();
  const model=(${inline(makeModel.toString())})(math);
  const topic=${JSON.stringify({ slug: id, title: t.title, version: 1 })};
  ${inline(read('site/chemistry/plots.js'))}
  ${inline(read('site/chemistry/files.js'))}
  ${inline(read('site/chemistry/lab.js'))}
})();
</script>
</body></html>
`;
}
module.exports = { build, model, control };
