const { controls, descriptions } = studio,
  el = (id) => document.getElementById(id),
  { fmt } = math;
const defaults = Object.fromEntries(controls.map((c) => [c.key, c.value]));
const plots = createPlots(math);
let params,
  baseD,
  current,
  reference,
  drawId = 0,
  timer;
const values = () => descriptions.map((_, i) => el('obs-' + i).valueAsNumber);
const notify = window.PDEAtlas.notify;
function clamp(c, n) {
  const tick = Math.round((n - c.min) / c.step);
  return +Math.min(c.max, Math.max(c.min, c.min + c.step * tick)).toFixed(8);
}
function load() {
  const q = new URLSearchParams(location.search);
  const invalid = [];
  const read = (key, c, fallback) => {
    if (!q.has(key)) return fallback;
    const n = Number(q.get(key));
    if (Number.isFinite(n) && Math.abs(n - clamp(c, n)) < 1e-7) return clamp(c, n);
    invalid.push(key);
    return fallback;
  };
  params = Object.fromEntries(controls.map((c) => [c.key, read(c.key, c, c.value)]));
  baseD = read('baseline', controls[0], 0.8);
  if (invalid.length) {
    el('lab-warning').hidden = false;
    el('lab-warning').textContent = '无效参数已恢复默认值。请检查 ' + invalid.join('、');
  }
}
function url(share) {
  const u =
    share && location.protocol === 'file:'
      ? new URL('https://felixjiashengfu.github.io/pde-visualization/studio/')
      : new URL(location.href);
  u.search = new URLSearchParams({ ...params, baseline: baseD }).toString();
  if (share) u.hash = '';
  return u.href;
}
function save() {
  if (location.href === url()) return;
  try {
    history.replaceState(null, '', url());
  } catch (e) {
    if (e.name !== 'SecurityError') throw e;
  }
}
function inverse() {
  let invalid = false,
    max = 0;
  values().forEach((v, i) => {
    const D = studio.infer(i, v, params),
      output = el('derived-' + i);
    if (D === null || !Number.isFinite(D) || D > 1e8) {
      invalid = true;
      output.textContent = [
        '标准差应至少为 30 μm',
        '请输入非负电流',
        '请输入非负峰电流',
        '信号应大于 0 且不超过 100%',
      ][i];
      el('obs-' + i).setAttribute('aria-invalid', 'true');
      return;
    }
    const delta = (D / params.D - 1) * 100;
    max = Math.max(max, Math.abs(delta));
    el('obs-' + i).setAttribute('aria-invalid', 'false');
    output.textContent =
      'D = ' +
      fmt(D, 5) +
      '   ·   ' +
      (Math.abs(delta) < 1e-5 ? '偏差 < 0.00001%' : '偏差 ' + fmt(delta, 3) + '%');
  });
  el('comparison-note').textContent = invalid
    ? '存在无法反算的读数。请检查单位与范围。'
    : '反推 D 的单位为 10⁻⁹ m²/s。与顶部设定值相比，最大相对偏差为 ' + fmt(max, 4) + '%。';
}
function resetTable() {
  current.forEach((r, i) => {
    el('obs-' + i).value = +r.value.toPrecision(11);
  });
  inverse();
}
function redraw() {
  if (!current) return;
  current.forEach((r, i) => plots.draw(el('graph-' + i), r.panel, reference[i].panel));
}
function refresh() {
  if (drawId) cancelAnimationFrame(drawId);
  drawId = 0;
  current = studio.solve(params);
  reference = studio.solve({ ...params, D: baseD });
  for (const c of controls) {
    const input = el('input-' + c.key);
    input.value = params[c.key];
    input.setAttribute('aria-valuetext', params[c.key] + ' ' + c.unit);
    el('number-' + c.key).value = params[c.key];
    input.style.setProperty('--fill', (100 * (params[c.key] - c.min)) / (c.max - c.min) + '%');
  }
  for (const button of document.querySelectorAll('[data-d-value]'))
    button.setAttribute('aria-pressed', String(+button.dataset.dValue === params.D));
  el('now-d').textContent = '当前 D = ' + params.D;
  el('ref-d').textContent = '基准 D = ' + baseD;
  current.forEach((r, i) => {
    el('measurement-' + i).textContent = fmt(r.value, 5);
    el('ratio-' + i).textContent = fmt(r.value / reference[i].value, 4) + ' × 基准';
    const a = document.querySelector('[data-open="' + i + '"]');
    const target = new URL(a.href);
    target.search = new URLSearchParams({
      modelVersion: 1,
      ...r.params,
      ref: Object.values(reference[i].params).join(','),
    }).toString();
    a.href = target.href;
  });
  resetTable();
  redraw();
  clearTimeout(timer);
  timer = setTimeout(save, 100);
}
function set(c, n) {
  params[c.key] = Number.isFinite(n) ? clamp(c, n) : params[c.key];
  el('lab-warning').hidden = true;
  if (!drawId) drawId = requestAnimationFrame(refresh);
}
for (const c of controls) {
  const slider = el('input-' + c.key),
    number = el('number-' + c.key);
  slider.addEventListener('input', () => set(c, slider.valueAsNumber));
  slider.addEventListener('change', () => {
    refresh();
    save();
  });
  number.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') number.blur();
  });
  number.addEventListener('change', () => {
    set(c, number.valueAsNumber);
    refresh();
    save();
  });
}
for (const button of document.querySelectorAll('[data-d-value]'))
  button.addEventListener('click', () => {
    set(controls[0], Number(button.dataset.dValue));
    refresh();
    save();
  });
el('pin-d').addEventListener('click', () => {
  baseD = params.D;
  refresh();
  save();
  notify('已更新基准 D');
});
el('reset').addEventListener('click', () => {
  el('lab-warning').hidden = true;
  params = { ...defaults };
  baseD = 0.8;
  refresh();
  save();
});
el('reset-table').addEventListener('click', resetTable);
descriptions.forEach((_, i) => el('obs-' + i).addEventListener('input', inverse));
el('copy-studio').addEventListener('click', async () => {
  const link = url(true);
  try {
    await navigator.clipboard.writeText(link);
    notify('已复制模拟参数与基准链接');
  } catch {
    el('copy-dialog').showModal();
    el('copy-value').value = link;
    el('copy-value').select();
  }
});
el('save-sheet').addEventListener('click', () => {
  const rows = [
    [
      'model',
      'measurement',
      'unit',
      'simulated',
      'baseline',
      'entered',
      'inferred_D_1e-9_m2_s',
      'D_1e-9_m2_s',
      'baseline_D_1e-9_m2_s',
      't_s',
      'scan_mV_s',
      'gradient_mT_m',
    ],
  ];
  const read = values();
  for (const [i, r] of current.entries()) {
    const input = read[i],
      derived = studio.infer(i, input, params);
    rows.push([
      ...descriptions[i].slice(0, 3),
      r.value,
      reference[i].value,
      Number.isFinite(input) ? input : '',
      Number.isFinite(derived) ? derived : '',
      params.D,
      baseD,
      params.t,
      params.scan,
      params.G,
    ]);
  }
  const url = URL.createObjectURL(
    new Blob(['\ufeff' + rows.map((row) => row.join(',')).join('\r\n') + '\r\n'], {
      type: 'text/csv;charset=utf-8',
    })
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'diffusion-comparison.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
});
load();
refresh();
window.addEventListener('popstate', () => {
  if (url() !== location.href) {
    load();
    refresh();
  }
});
if (window.ResizeObserver) {
  const observer = new ResizeObserver(redraw);
  for (let i = 0; i < 4; i++) observer.observe(el('graph-' + i));
} else window.addEventListener('resize', redraw);
