function experimentFiles({ topic, model, math, getState, restore, stop, validate, makeURL }) {
  const el = (id) => document.getElementById(id),
    dialog = el('lab-dialog'),
    status = el('file-status');
  function download(content, filename, type) {
    const url = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type }));
    const a = document.createElement('a');
    a.download = topic.slug + '-' + filename;
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
  }
  function jsonData({ params, base, result }) {
    return {
      format: 'pde-visualization/lab',
      version: topic.version,
      topic: topic.slug,
      parameters: params,
      baseline: base,
      controls: model.controls.map(({ key, label, unit, options }) => ({ key, label, unit, options })),
      readings: result.metrics.map(([name, value, unit]) => ({ name, value, unit })),
      check: { name: result.check[0], value: result.check[1], unit: result.check[2] },
      url: makeURL(true),
    };
  }
  function csvData({ params, base, result, reference }) {
    const cell = (v) =>
      typeof v === 'number' ? String(v) : '"' + String(v).replaceAll('"', '""') + '"';
    const rows = [];
    const row = (...values) => rows.push(values.map(cell).join(','));
    row(
      'topic',
      'version',
      'run',
      'panel',
      'series',
      'x_label',
      'x',
      'y_label',
      'y',
      'value_label',
      'value'
    );
    function write(run, p, r) {
      const add = (...args) => row(topic.slug, topic.version, run, ...args);
      for (const c of model.controls)
        add('parameters', c.key, '', '', '', '', c.label + ' ' + c.unit, p[c.key]);
      for (const m of [...r.metrics, r.check]) add('readings', m[0], '', '', '', '', m[2], m[1]);
      for (const [id, panel] of [
        ['primary', r.primary],
        ['secondary', r.secondary],
      ]) {
        for (const s of panel.lines) {
          s.x.forEach((x, i) => add(id, s.name, panel.xLabel, x, panel.yLabel, s.y[i], '', ''));
        }
        if (panel.segments)
          for (const { label, from, to, y } of panel.segments) {
            for (const x of [from, to]) add(id, label, panel.xLabel, x, panel.yLabel, y, '', '');
          }
        if (panel.stripValues)
          panel.stripValues.forEach((v, i) =>
            add(id, panel.stripLabel, panel.xLabel, panel.lines[0].x[i], '', '', 'fraction', v)
          );
        if (panel.field) {
          const {
            size,
            domain: [lo, hi],
            values,
            label,
          } = panel.field;
          const step = (hi - lo) / (size - 1);
          for (let j = 0; j < size; j++)
            for (let i = 0; i < size; i++) {
              add(
                id,
                panel.title,
                panel.xLabel,
                lo + i * step,
                panel.yLabel,
                hi - j * step,
                label,
                values[j * size + i]
              );
            }
        }
      }
    }
    write('current', params, result);
    if (base) write('baseline', base, reference);
    return '\ufeff' + rows.join('\r\n') + '\r\n';
  }
  function image(id) {
    const { params, result, base } = getState(),
      source = el(id),
      panel = result[id];
    const target = document.createElement('canvas'),
      ctx = target.getContext('2d');
    const width = Math.max(720, source.clientWidth),
      height = source.clientHeight;
    target.width = width * 2;
    target.height = (height + 195) * 2;
    ctx.scale(2, 2);
    ctx.fillStyle = '#091723';
    ctx.fillRect(0, 0, width, height + 195);
    ctx.fillStyle = '#60e6cf';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('PDE Visualization   /   ' + topic.title, 22, 27);
    ctx.fillStyle = '#edf6f9';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(panel.title, 22, 58);
    ctx.font = '14px sans-serif';
    let x = 22;
    for (const span of el(id + '-legend').children) {
      ctx.fillStyle = span.querySelector('i')?.style.getPropertyValue('--series') || '#bcd2dd';
      ctx.fillText(span.textContent, x, 84);
      x += ctx.measureText(span.textContent).width + 20;
    }
    ctx.drawImage(source, (width - source.clientWidth) / 2, 96, source.clientWidth, height);
    function describe(p, prefix, y) {
      const description = model.controls
        .map((c) => c.label + ' ' + (c.options ? c.options[p[c.key]] : p[c.key] + ' ' + c.unit))
        .join('   /   ');
      ctx.fillStyle = '#a6bdcb';
      ctx.font = '13px sans-serif';
      ctx.fillText(prefix + '  ' + description, 22, y, width - 44);
    }
    describe(params, '当前', height + 121);
    if (base) describe(base, '基准', height + 144);
    ctx.fillStyle = '#86a3b6';
    ctx.font = '12px monospace';
    ctx.fillText(topic.slug + '   ·   model v' + topic.version, 22, height + 174);
    target.toBlob((blob) => {
      if (blob) download(blob, id + '.png');
      else window.PDEAtlas.notify('无法生成 PNG');
    }, 'image/png');
  }
  el('export').addEventListener('click', () => {
    stop();
    status.textContent = '';
    dialog.showModal();
  });
  for (const b of document.querySelectorAll('[data-format]'))
    b.addEventListener('click', () => {
      const csv = b.dataset.format === 'csv';
      const state = getState();
      if (csv) download(csvData(state), 'data.csv', 'text/csv;charset=utf-8');
      else
        download(JSON.stringify(jsonData(state), null, 2) + '\n', 'experiment.json', 'application/json');
      status.textContent = csv ? '已生成 CSV 数据表。' : '已生成可重新导入的 JSON 文件。';
    });
  for (const b of document.querySelectorAll('[data-image]'))
    b.addEventListener('click', () => {
      stop();
      image(b.dataset.image);
    });
  el('import').addEventListener('click', () => el('import-file').click());
  el('import-file').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      if (file.size > 100000) throw new Error('文件过大，请选择本实验导出的 JSON。');
      const data = JSON.parse(await file.text());
      if (
        data?.format !== 'pde-visualization/lab' ||
        data.topic !== topic.slug ||
        data.version !== topic.version
      ) {
        throw new Error('专题或模型版本不匹配。请使用当前专题导出的 JSON。');
      }
      const p = validate(data.parameters),
        base = data.baseline === null ? null : validate(data.baseline);
      restore(p, base);
      dialog.close();
      window.PDEAtlas.notify('已恢复实验并重新计算');
    } catch (e) {
      status.textContent = e instanceof SyntaxError ? '无法读取 JSON，请检查文件。' : e.message;
    } finally {
      event.target.value = '';
    }
  });
  el('copy').addEventListener('click', async () => {
    stop();
    const url = makeURL(true);
    try {
      await navigator.clipboard.writeText(url);
      window.PDEAtlas.notify('实验链接已复制' + (location.protocol === 'file:' ? ' · 在线版' : ''));
    } catch {
      el('share-field').value = url;
      el('share-dialog').showModal();
      el('share-field').select();
    }
  });
}
