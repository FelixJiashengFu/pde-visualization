const { favicon, bySlug, read, brand, icon, inline } = require('../common.cjs');
const { model, control } = require('../chemistry/template.cjs');
const math = require('../chemistry/math.cjs');
const create = require('./model.cjs');
const items = ['reaction-diffusion', 'cottrell', 'cyclic-voltammetry', 'diffusion-nmr'].map(
  (slug) => bySlug[slug]
);
const kernels = items.map(model);
const lab = create(math(), kernels);
function build() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="description" content="用同一个扩散系数，联动计算脉冲展宽、计时安培电流、循环伏安峰和扩散 NMR 回波。再从单项观测反算 D。">
${favicon}
<title>扩散系数联动实验 · PDE Visualization</title>
<style>${read('site/frame.css')}\n${read('site/chemistry/lab.css')}\n${read('site/studio/studio.css')}</style>
</head>
<body>
<div class="pv-top" id="pv-top" role="navigation" aria-label="实验室" data-studio>
  <div class="pv-inner">${brand('../index.html')}
    <div class="pv-crumb"><a class="pv-back" href="../index.html?category=chemistry#topics">${icon('flask')} 化学模型</a></div>
    <div class="pv-actions">
      <a class="pv-savefile" href="index.html" download="diffusion-studio.html" title="下载离线实验台" aria-label="下载离线实验台">${icon('download')}</a>
      <a href="#inverse" class="jump">由读数求 D ↓</a>
    </div>
  </div>
</div>
<main class="lab connected">
  <div class="lab-heading">
    <div><div class="lab-meta">化学联动实验 <i></i> DIFFUSION</div>
    <h1>一个扩散系数，四种观测</h1>
    <p>调节同一个溶质的 D，比较空间展宽、两种电流响应和核磁回波。</p></div>
    <div class="toolbar">
      <button class="lab-btn" type="button" id="save-sheet">${icon('download')} 导出读数 CSV</button>
      <button class="lab-btn emphasis" type="button" id="copy-studio">${icon('link')} 复制参数链接</button>
    </div>
  </div>
  <p role="alert" id="lab-warning" hidden></p>
  <section class="parameter-deck" aria-label="共享实验条件">
    <div class="knobs">${lab.controls.map(control).join('\n')}</div>
    <div class="preset-row">${lab.presets.map(([name, d]) => `<button type="button" data-D-value="${d}">${name} · ${d}</button>`).join('')}
      <button type="button" id="pin-d">${icon('pin')} 设当前 D 为基准</button>
      <button type="button" id="reset">${icon('reset')} 重置</button>
    </div>
  </section>
  <div class="keyline">
    <span class="signal" id="now-d"></span><span class="reference" id="ref-d"></span>
    <span>单位均为 10⁻⁹ m²/s</span>
  </div>
  <section class="instrument-grid" aria-label="四种独立观测">
    ${items
      .map(
        (t, i) => `<article class="chart" id="instrument-${i}">
      <div class="chart-top"><h2><span>${t.code}</span> ${lab.descriptions[i][0]}</h2>
        <a data-open="${i}" href="../topics/${t.slug}/index.html">进入专题 ${icon('arrow')}</a></div>
      <div class="instrument-reading"><span>${lab.descriptions[i][1]}</span><strong id="measurement-${i}"></strong><span>${lab.descriptions[i][2]}</span><small id="ratio-${i}"></small></div>
      <div class="plot-surface"><canvas id="graph-${i}" role="img" aria-label="${lab.descriptions[i][0]}的当前曲线和基准"></canvas></div>
      <p class="probe">${lab.descriptions[i][4]}</p>
    </article>`
      )
      .join('\n    ')}
  </section>
  <section id="inverse" class="theory">
    <div class="chapter-title"><span>RECONSTRUCTION</span><h2>由读数反推 D</h2><button type="button" id="reset-table" class="lab-btn">使用模拟读数</button></div>
    <p>默认用四个模型的输出独立反推。可以手动修改一项读数，检查它与其他观测是否相符。改变上方条件后重新载入模拟值。</p>
    <div class="inverse-list">
      ${items
        .map(
          (t, i) => `<div class="inverse-row">
        <div><label for="obs-${i}">${lab.descriptions[i][0]} · ${lab.descriptions[i][1]}</label><small>${lab.descriptions[i][3]}</small></div>
        <div><input id="obs-${i}" type="number" inputmode="decimal" min="0" step="any"> ${lab.descriptions[i][2]}</div>
        <output id="derived-${i}" for="obs-${i}"></output>
      </div>`
        )
        .join('\n      ')}
    </div>
    <p id="comparison-note" role="status"></p>
    <p class="hint">只在导出 CSV 时包含手动读数。参数链接分享模拟条件和基准 D。这里比较同一扩散系数下的理想响应，不用于拟合未知混合物。</p>
  </section>
  <section class="notes conditions">
    <h2>共同条件与差异</h2>
    <p>峰宽来自初始标准差 30 μm 的无反应高斯脉冲。t 同时控制展宽时间和计时安培的读数位置。双对数图里的直线斜率为 −1/2。</p>
    <p>两种电流都使用面积 3 mm² 的平面电极、1 mM 体相浓度和单电子转移。计时安培采用完全吸收边界。循环伏安在 298.15 K 下扫描可逆电对，青色为正扫，琥珀色为回扫。反算使用 Randles–Ševčík 理论峰值，正向计算从 1 mV 步长的曲线上取峰。</p>
    <p>扩散 NMR 采用自由扩散单组分，¹H 矩形梯度宽度 3 ms，脉冲起点间隔 55 ms。G 只影响核磁读数。进入任一专题可查看方程、限制和验证方式，参数与基准会一起带入。</p>
  </section>
  <div class="studio-end"><a href="../index.html#topics">← 返回专题目录</a><a href="#pv-top">回到实验 ↑</a></div>
</main>
<dialog id="copy-dialog"><form method="dialog"><button class="lab-btn">关闭</button></form><label>参数链接<input id="copy-value" readonly></label></dialog>
<div class="pv-toast" role="status" hidden></div>
<script>${inline(read('site/frame.js'))}</script>
<script>
(() => {
  'use strict';
  const math=(${inline(math.toString())})();
  const studio=(${inline(create.toString())})(math,[${kernels.map((f) => inline(f.toString())).join(',\n')}]);
  ${inline(read('site/chemistry/plots.js'))}
  ${inline(read('site/studio/studio.js'))}
})();
</script>
</body></html>
`;
}
module.exports = { build, lab, items };
