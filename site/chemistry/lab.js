const el = (id) => document.getElementById(id);
const { controls, presets } = model;
const sweep = controls.find((c) => c.key === model.sweep);
const defaults = Object.fromEntries(controls.map((c) => [c.key, c.value]));
const plots = createPlots(math);
const panels = ['primary', 'secondary'];
const chartState = { primary: {}, secondary: {} };
let params = { ...defaults },
  base = null,
  result,
  reference = null,
  animation = 0,
  pending = 0,
  historyTimer;
const describe = (c, v) => (c.options ? c.options[v] : v + (c.unit ? ' ' + c.unit : ''));
function textNode(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}
function warning(message = '') {
  el('lab-warning').textContent = message;
  el('lab-warning').hidden = !message;
}
function snapped(c, x) {
  const v = c.min + Math.round((x - c.min) / c.step) * c.step;
  return Number(Math.min(c.max, Math.max(c.min, v)).toFixed(8));
}
function validate(data) {
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    Object.keys(data).length !== controls.length
  )
    throw new Error('实验参数不完整。');
  return Object.fromEntries(
    controls.map((c) => {
      const x = data[c.key];
      if (!Number.isFinite(x) || Math.abs(snapped(c, x) - x) > 1e-7)
        throw new Error(c.label + ' 不在可用参数范围内。');
      return [c.key, snapped(c, x)];
    })
  );
}
function readURL() {
  const q = new URLSearchParams(location.search),
    p = { ...defaults };
  if (q.has('modelVersion') && q.get('modelVersion') !== String(topic.version))
    throw new Error('该链接的模型版本不匹配。');
  for (const c of controls)
    if (q.has(c.key)) p[c.key] = q.get(c.key).trim() === '' ? NaN : Number(q.get(c.key));
  let locked = null;
  if (q.has('ref')) {
    const values = q.get('ref').split(',');
    if (values.length !== controls.length || values.some((x) => !x.trim()))
      throw new Error('基准参数不完整。');
    locked = validate(Object.fromEntries(controls.map((c, i) => [c.key, Number(values[i])])));
  }
  return [validate(p), locked];
}
function makeURL(share = false) {
  const url =
    share && location.protocol === 'file:'
      ? new URL(
          'https://felixjiashengfu.github.io/pde-visualization/topics/' + topic.slug + '/index.html'
        )
      : new URL(location.href);
  url.search = '';
  if (share) url.hash = '';
  if (share || base || controls.some((c) => params[c.key] !== c.value)) {
    url.searchParams.set('modelVersion', topic.version);
    for (const c of controls) url.searchParams.set(c.key, params[c.key]);
    if (base) url.searchParams.set('ref', controls.map((c) => base[c.key]).join(','));
  }
  return url.href;
}
function saveURL() {
  const href = makeURL();
  try {
    if (href !== location.href) history.replaceState(null, '', href);
  } catch (e) {
    if (e.name !== 'SecurityError') throw e;
  }
}
function controlsUI() {
  const off = model.disabled?.(params) || [];
  for (const c of controls) {
    const input = el('input-' + c.key),
      number = el('number-' + c.key),
      value = params[c.key];
    input.value = String(value);
    input.disabled = off.includes(c.key);
    input.closest('.knob').toggleAttribute('data-off', input.disabled);
    if (number) {
      input.style.setProperty('--fill', (100 * (value - c.min)) / (c.max - c.min) + '%');
      input.setAttribute('aria-valuetext', describe(c, value));
      number.value = value;
      number.disabled = input.disabled;
    }
  }
  for (const b of document.querySelectorAll('[data-preset]')) {
    const p = { ...defaults, ...presets[Number(b.dataset.preset)][1] };
    b.setAttribute('aria-pressed', String(controls.every((c) => p[c.key] === params[c.key])));
  }
  el('pin').setAttribute('aria-pressed', String(!!base));
  el('pin').querySelector('span').textContent = base ? '移除基准' : '锁定当前结果作对照';
  for (const a of document.querySelectorAll('[data-transfer]')) {
    const link = new URL(a.href);
    for (const key of a.dataset.transfer.split(',').filter(Boolean))
      link.searchParams.set(key, params[key]);
    if (a.dataset.transfer) a.href = link.href;
  }
}
function renderNumbers() {
  el('readings').replaceChildren(
    ...result.metrics.map(([name, value, unit, digits]) => {
      const block = document.createElement('div');
      block.append(textNode('span', name), textNode('b', math.fmt(value, digits)));
      if (unit) block.append(textNode('small', unit));
      return block;
    })
  );
  el('insight').textContent = result.note;
  const [name, value, unit, details] = result.check;
  el('check-name').textContent = name;
  el('check-value').textContent = math.fmt(value);
  if (unit) el('check-value').append(textNode('small', unit));
  el('check-detail').textContent = details;
  el('comparison').hidden = !base;
  if (!base) return;
  const changes = controls
    .filter((c) => params[c.key] !== base[c.key])
    .map((c) => c.label + '  ' + describe(c, base[c.key]) + ' → ' + describe(c, params[c.key]));
  el('changes').textContent =
    changes.join('   ·   ') || '已保留当前结果。改变参数或选择另一组预设后，在此比较读数。';
  const table = document.createElement('table');
  const header = table.createTHead().insertRow();
  ['观测量', '基准', '当前', '变化量'].forEach((s) => header.append(textNode('th', s)));
  const body = table.createTBody();
  result.metrics.forEach(([title, x, unit, digits], i) => {
    const y = reference.metrics[i][1],
      row = body.insertRow();
    row.append(textNode('th', title + (unit ? ' / ' + unit : '')));
    row.insertCell().textContent = math.fmt(y, digits);
    row.insertCell().textContent = math.fmt(x, digits);
    row.insertCell().textContent =
      (x > y ? '+' : '') + math.fmt(x - y, digits) + (unit === '%' ? ' 个百分点' : '');
  });
  el('compare-data').replaceChildren(table);
  document.querySelector('.compare-field').hidden = !reference.primary.field;
}
function legend(id, p, prev) {
  const items = [],
    add = (s, color, dashed = false) => {
      const node = document.createElement('span');
      if (color) {
        const key = document.createElement('i');
        key.style.setProperty('--series', color);
        if (dashed) key.className = 'dash';
        node.append(key);
      }
      node.append(s);
      items.push(node);
    };
  if (p.field) {
    const f = p.field;
    add(f.label);
    add(math.fmt(f.max, 3), plots.colors[0]);
    add(math.fmt(f.min, 3), f.min < 0 ? plots.colors[1] : '#435c75');
  } else {
    p.lines.forEach((l, i) => add(l.name, plots.colors[i], l.dash));
    if (p.segments) add('所选振动态', plots.colors[2]);
    if (prev)
      add(prev.bidirectional ? '基准 · 整圈' : '基准 · ' + prev.lines[0].name, plots.baseline, true);
    if (p.stripLabel) add(p.stripLabel);
  }
  el(id + '-legend').replaceChildren(...items);
}
function draw(id) {
  const state = chartState[id];
  const p = result[id],
    prev = reference?.[id];
  const { map, info } = plots.draw(el(id), p, prev, state.probe);
  state.map = map;
  const caption = el(id + '-probe');
  caption.textContent =
    info ||
    (p.field
      ? '移动指针或用方向键读取网格值 · 色标见图例'
      : p.disc
        ? '圆盘为浓度剖面 · 移动指针或用方向键读数'
        : p.strip !== undefined
          ? '色带对应' + p.lines[p.strip].name + '的相对分布 · 移动指针或用方向键读数'
          : '移动指针或用方向键读取曲线 · 横坐标为' + p.xLabel);
  caption.classList.toggle('reading', !!info);
}
function repaint() {
  if (!result) return;
  panels.forEach(draw);
  if (reference?.primary.field) plots.draw(el('field-reference'), reference.primary);
}
function update() {
  if (pending) cancelAnimationFrame(pending);
  pending = 0;
  try {
    result = model.solve(params);
    controlsUI();
    renderNumbers();
    for (const id of panels) {
      el(id).classList.toggle('field-plot', !!result[id].field);
      el(id + '-title').querySelector('b').textContent = result[id].title;
      legend(id, result[id], reference?.[id]);
    }
    repaint();
    clearTimeout(historyTimer);
    if (!animation) historyTimer = setTimeout(saveURL, 120);
  } catch (error) {
    stop();
    warning('计算未能完成。请重置参数。');
    throw error;
  }
}
function stop() {
  if (animation) cancelAnimationFrame(animation);
  animation = 0;
  el('play').setAttribute('aria-pressed', 'false');
  el('play').title = '播放参数变化';
  el('play').setAttribute('aria-label', '播放参数变化');
  if (pending) update();
  saveURL();
}
function restore(next, locked) {
  stop();
  warning();
  params = { ...next };
  base = locked ? { ...locked } : null;
  reference = base ? model.solve(base) : null;
  update();
  saveURL();
}
function loadExperiment() {
  let state;
  try {
    state = readURL();
  } catch (error) {
    restore(defaults, null);
    warning(error.message + ' 已恢复默认值。');
    return;
  }
  restore(...state);
}
function play() {
  if (animation) {
    stop();
    return;
  }
  if (params[sweep.key] >= sweep.max) params[sweep.key] = sweep.min;
  const start = params[sweep.key],
    clock = performance.now();
  let last = -100;
  const frame = (now) => {
    animation = requestAnimationFrame(frame);
    if (now - last < 45) return;
    last = now;
    const next = snapped(sweep, start + ((now - clock) / 13500) * (sweep.max - sweep.min));
    if (next !== params[sweep.key]) {
      params[sweep.key] = next;
      update();
    }
    if (next >= sweep.max) stop();
  };
  el('play').setAttribute('aria-pressed', 'true');
  el('play').setAttribute('aria-label', '暂停参数变化');
  el('play').title = '暂停参数变化';
  animation = requestAnimationFrame(frame);
  update();
}
for (const c of controls) {
  const input = el('input-' + c.key),
    number = el('number-' + c.key);
  input.addEventListener('input', () => {
    if (animation) stop();
    warning();
    params[c.key] = snapped(c, Number(input.value));
    if (!pending) pending = requestAnimationFrame(update);
  });
  input.addEventListener('change', () => {
    if (pending) update();
    saveURL();
  });
  if (number) {
    number.addEventListener('focus', () => {
      if (animation) stop();
    });
    number.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') number.blur();
    });
    number.addEventListener('change', () => {
      if (!Number.isFinite(number.valueAsNumber)) {
        number.value = params[c.key];
        return;
      }
      const v = number.valueAsNumber;
      params[c.key] = snapped(c, v);
      warning();
      if (params[c.key] !== v) window.PDEAtlas.notify('已调整到最近的可用值 ' + params[c.key]);
      update();
      saveURL();
    });
  }
}
for (const b of document.querySelectorAll('[data-preset]'))
  b.addEventListener('click', () => {
    restore({ ...defaults, ...presets[Number(b.dataset.preset)][1] }, base);
  });
el('play').addEventListener('click', play);
el('reset').addEventListener('click', () => restore(defaults, null));
el('pin').addEventListener('click', () => restore(params, base ? null : params));
el('restore').addEventListener('click', () => restore(base, null));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && animation) stop();
});
for (const id of panels) {
  const canvas = el(id),
    state = chartState[id];
  const probe = (e) => {
    const box = canvas.getBoundingClientRect();
    state.probe = state.map(e.clientX - box.left, e.clientY - box.top);
    draw(id);
  };
  const clear = () => {
    state.probe = null;
    draw(id);
  };
  canvas.addEventListener('pointermove', probe);
  canvas.addEventListener('pointerdown', probe);
  canvas.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') clear();
  });
  canvas.addEventListener('blur', clear);
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      clear();
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const pos = state.probe || { x: 0.5, y: 0.5 },
      step = e.shiftKey ? 0.1 : 1 / (result[id].field ? result[id].field.size - 1 : 100);
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? step : -step;
    const axis = e.key === 'ArrowLeft' || e.key === 'ArrowRight' || !result[id].field ? 'x' : 'y';
    pos[axis] = Math.min(1, Math.max(0, pos[axis] + d));
    state.probe = pos;
    draw(id);
  });
}
experimentFiles({
  topic,
  model,
  math,
  getState: () => ({ params, base, result, reference }),
  restore,
  stop,
  validate,
  makeURL,
});
window.addEventListener('popstate', loadExperiment);
window.addEventListener('DOMContentLoaded', () => {
  loadExperiment();
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(repaint);
    for (const id of [...panels, 'field-reference']) observer.observe(el(id));
  } else window.addEventListener('resize', repaint);
});
