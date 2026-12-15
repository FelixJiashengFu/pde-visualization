// The renderer receives physical coordinates, never parameter sliders.
// A pinned series retains its original x grid and is transformed into the
// same axes as the current solution, including a reversed voltammetric scan.
function createPlots({ fmt }) {
  const colors = ['#57e7ce', '#ffbd77', '#9abaff', '#e3a3ff'],
    baseline = '#e4e8ff';
  const sub = '#9cb5c7',
    text = '#e1f0fa',
    bg = '#091723',
    grid = '#1b303f';
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const font = (ctx, size) => {
    ctx.font = size + 'px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  };
  function frame(canvas) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    return { ctx, w, h };
  }
  function stroke(ctx, fromX, fromY, toX, toY, color, dash = []) {
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.lineWidth = 1;
    ctx.strokeStyle = color;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function dot(ctx, x, y, color, r = 4) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = bg;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  function label(ctx, s, x, y, color = sub, align = 'center') {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y);
  }
  function bounds(p, axis) {
    if (p[axis]) return p[axis];
    let lo = Infinity,
      hi = -Infinity;
    for (const l of p.lines)
      for (const v of l[axis]) {
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
    if (axis === 'y' && p.zero) {
      lo = Math.min(0, lo);
      hi = Math.max(0, hi);
    }
    if (hi - lo < 1e-9 * Math.max(1, Math.abs(hi))) {
      const d = Math.max(0.1, Math.abs(hi) * 0.1);
      return [lo - d, hi + d];
    }
    const pad = axis === 'y' ? (hi - lo) * 0.12 : 0;
    return [lo - (lo === 0 ? 0 : pad), hi + (hi === 0 ? 0 : pad)];
  }
  function ticks([lo, hi], count, integer = false) {
    const jump = (hi - lo) / count,
      pow = 10 ** Math.floor(Math.log10(jump));
    const step = Math.max(
      integer ? 1 : 0,
      ([1, 2, 2.5, 5, 10].find((k) => k * pow >= jump) || 10) * pow
    );
    const out = [];
    for (let i = Math.ceil(lo / step - 1e-8); i <= Math.floor(hi / step + 1e-8); i++)
      out.push(i === 0 ? 0 : i * step);
    return out;
  }
  function palette(v, kind) {
    const a = Math.min(1, Math.abs(v));
    const cold = [8, 23, 35];
    const mid = v < 0 ? [215, 96, 45] : [14, 178, 168],
      high = v < 0 ? [255, 220, 154] : [158, 255, 221];
    if (kind === 'composition') {
      const start = [25, 44, 69];
      return start.map((n, i) => Math.round(n + (high[i] - n) * a));
    }
    return cold.map((n, i) =>
      Math.round(
        a < 0.66 ? n + ((mid[i] - n) * a) / 0.66 : mid[i] + ((high[i] - mid[i]) * (a - 0.66)) / 0.34
      )
    );
  }
  const fieldCache = new WeakMap();
  function raster(field) {
    if (fieldCache.has(field)) return fieldCache.get(field);
    const { size, values, max, palette: kind, power = 1 } = field;
    const surface = document.createElement('canvas');
    surface.width = surface.height = size;
    const ctx = surface.getContext('2d'),
      data = ctx.createImageData(size, size);
    const lookup = Array.from({ length: 1001 }, (_, i) => palette(i / 500 - 1, kind));
    values.forEach((v, i) => {
      const intensity = Math.sign(v) * Math.pow(Math.abs(v) / max, power);
      const c = lookup[clamp(Math.round(500 + intensity * 500), 0, 1000)];
      data.data[4 * i] = c[0];
      data.data[4 * i + 1] = c[1];
      data.data[4 * i + 2] = c[2];
      data.data[4 * i + 3] = 255;
    });
    ctx.putImageData(data, 0, 0);
    fieldCache.set(field, surface);
    return surface;
  }
  function fieldPlot(frame, p, probe) {
    const { ctx, w, h } = frame,
      f = p.field;
    const [lo, hi] = f.domain,
      narrow = w < 435;
    const side = Math.max(60, Math.min(w - (narrow ? 62 : 142), h - 65));
    const x0 = (w - side) / 2 - (narrow ? 0 : 20),
      y0 = (h - side) / 2 - 2;
    font(ctx, 11.5);
    label(ctx, p.yLabel, 12, 15, sub, 'left');
    label(ctx, p.xLabel, w - 12, h - 13, sub, 'right');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(raster(f), x0, y0, side, side);
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#355165';
    ctx.strokeRect(x0, y0, side, side);
    for (let i = 0; i <= 4; i++) {
      const dx = (i / 4) * side,
        tick = fmt(lo + ((hi - lo) * i) / 4, 3);
      if (i !== 2 || f.palette === 'composition') {
        stroke(ctx, x0 + dx, y0 + side, x0 + dx, y0 + side + 4, sub);
        stroke(ctx, x0 - 4, y0 + side - dx, x0, y0 + side - dx, sub);
      } else {
        stroke(ctx, x0 + dx, y0, x0 + dx, y0 + side, '#bddef955', [3, 5]);
        stroke(ctx, x0, y0 + dx, x0 + side, y0 + dx, '#bddef955', [3, 5]);
      }
      label(ctx, tick, x0 + dx, y0 + side + 14);
      if (!narrow) label(ctx, tick, x0 - 9, y0 + side - dx, sub, 'right');
    }
    if (!narrow) {
      const barH = side * 0.68,
        by = y0 + (side - barH) / 2,
        bx = x0 + side + 22;
      for (let i = 0; i < barH; i++) {
        const v = 1 - (i / barH) * (f.min < 0 ? 2 : 1);
        ctx.fillStyle = 'rgb(' + palette(v, f.palette).join(',') + ')';
        ctx.fillRect(bx, by + i, 9, 1.5);
      }
      label(ctx, fmt(f.max, 3), bx, by - 13, sub, 'left');
      label(ctx, fmt(f.min, 3), bx, by + barH + 13, sub, 'left');
      if (f.min < 0) label(ctx, '0', bx + 14, by + barH / 2, sub, 'left');
    }
    const map = (x, y) => ({ x: clamp((x - x0) / side, 0, 1), y: clamp((y - y0) / side, 0, 1) });
    let info = '';
    if (probe) {
      const { x, y } = probe,
        col = Math.round(x * (f.size - 1)),
        row = Math.round(y * (f.size - 1));
      const a = x0 + x * side,
        b = y0 + y * side;
      stroke(ctx, a, y0, a, y0 + side, '#ffffffab', [2, 3]);
      stroke(ctx, x0, b, x0 + side, b, '#ffffffab', [2, 3]);
      dot(ctx, a, b, 'white');
      info = `x = ${fmt(lo + ((hi - lo) * col) / (f.size - 1))}   ·   y = ${fmt(hi - ((hi - lo) * row) / (f.size - 1))}   ·   ${f.label} = ${fmt(f.values[row * f.size + col], 5)}`;
    }
    return { map, info };
  }
  function band(ctx, p, x, y, mw, mh, tx) {
    const first = p.lines[p.strip ?? 0],
      vals = p.stripValues || first.y;
    const valuesMin = Math.min(...vals),
      valuesMax = Math.max(...vals);
    const fill = (v) => {
      const intensity = p.stripValues ? v : (v - valuesMin) / (valuesMax - valuesMin || 1);
      ctx.fillStyle =
        'rgb(' +
        palette(p.stripValues ? 2 * intensity - 1 : 0.1 + 0.9 * intensity, 'phase').join(',') +
        ')';
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, mw, mh);
    ctx.clip();
    for (let i = 1; i < vals.length; i++) {
      const a = tx(first.x[i - 1]),
        b = tx(first.x[i]);
      fill((vals[i - 1] + vals[i]) / 2);
      ctx.fillRect(a, y, b - a + 1, mh);
    }
    ctx.restore();
  }
  function disc(ctx, ratios, x, y, r) {
    for (let i = Math.floor(r); i >= 0; i--) {
      const v = ratios[Math.round((i / r) * (ratios.length - 1))];
      ctx.fillStyle = 'rgb(' + palette(v, 'density').join(',') + ')';
      ctx.beginPath();
      ctx.arc(x, y, i + 1, 0, 2 * Math.PI);
      ctx.fill();
    }
    stroke(ctx, x, y, x + r, y, '#faffffdd', [3, 3]);
    dot(ctx, x, y, text, 2);
  }
  function sample(l, x) {
    const first = l.x[0],
      last = l.x.at(-1);
    if (x < Math.min(first, last) || x > Math.max(first, last)) return null;
    if (l.x.length === 1) return l.y[0];
    let a = 0,
      b = l.x.length - 1;
    while (b > a + 1) {
      const mid = (a + b) >> 1;
      if (l.x[mid] < x === first < last) a = mid;
      else b = mid;
    }
    return l.y[a] + ((l.y[b] - l.y[a]) * (x - l.x[a])) / (l.x[b] - l.x[a] || 1);
  }
  function draw(canvas, p, previous, probe) {
    const f = frame(canvas),
      { ctx, w, h } = f;
    if (p.field) return fieldPlot(f, p, probe);
    const extent = (axis) => {
      const [a, b] = bounds(p, axis);
      if (!previous) return [a, b];
      const [lo, hi] = bounds(previous, axis);
      return [Math.min(a, lo), Math.max(b, hi)];
    };
    const xb = extent('x'),
      yb = extent('y'),
      narrow = w < 400;
    const xt = ticks(xb, narrow ? 4 : w < 560 ? 5 : 8, p.integer),
      yt = ticks(yb, h < 250 ? 4 : 6);
    font(ctx, narrow ? 10.5 : 11.5);
    const l = Math.max(narrow ? 33 : 45, Math.max(...yt.map((v) => ctx.measureText(fmt(v)).width)) + 15);
    const r = w - (narrow ? 19 : 27),
      hasBand = p.strip !== undefined || p.stripValues;
    const top = hasBand ? 53 : 36,
      bottom = h - 48,
      span = r - l;
    const tx = (x) => l + (span * (x - xb[0])) / (xb[1] - xb[0]);
    const ty = (y) => bottom - ((bottom - top) * (y - yb[0])) / (yb[1] - yb[0]);
    const insideX = (x) => Number.isFinite(x) && x >= xb[0] && x <= xb[1];
    for (const x of xt) {
      stroke(ctx, tx(x), top, tx(x), bottom, grid);
      label(ctx, fmt(x), tx(x), bottom + 15);
    }
    for (const y of yt) {
      stroke(ctx, l, ty(y), r, ty(y), y === 0 ? '#476079' : grid);
      label(ctx, fmt(y), l - 8, ty(y), sub, 'right');
    }
    font(ctx, narrow ? 11.5 : 12.5);
    label(ctx, p.yLabel, 14, 16, sub, 'left');
    label(ctx, p.xLabel, r, h - 12, sub, 'right');
    if (hasBand) band(ctx, p, l, 32, span, 9, tx);
    ctx.save();
    ctx.beginPath();
    ctx.rect(l - 1, top - 1, span + 2, bottom - top + 2);
    ctx.clip();
    function curve(s, index, isReference) {
      const color = isReference ? baseline : colors[index];
      ctx.beginPath();
      s.x.forEach((x, i) => {
        if (i) ctx.lineTo(tx(x), ty(s.y[i]));
        else ctx.moveTo(tx(x), ty(s.y[i]));
      });
      if (!isReference && !index && !p.segments && s.x.length > 1 && yb[0] >= 0) {
        const fill = ctx.createLinearGradient(0, top, 0, bottom);
        fill.addColorStop(0, '#51dccb35');
        fill.addColorStop(1, '#51dccb02');
        ctx.save();
        ctx.lineTo(tx(s.x.at(-1)), bottom);
        ctx.lineTo(tx(s.x[0]), bottom);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.restore();
        ctx.beginPath();
        s.x.forEach((x, i) => ctx.lineTo(tx(x), ty(s.y[i])));
      }
      ctx.lineWidth = isReference ? 1.7 : s.dash ? 1.6 : 2.4;
      ctx.strokeStyle = color;
      ctx.setLineDash(isReference ? [3, 5] : s.dash ? [7, 5] : []);
      ctx.stroke();
      ctx.setLineDash([]);
      if (s.dots || s.x.length === 1) s.x.forEach((x, i) => dot(ctx, tx(x), ty(s.y[i]), color, 3.8));
    }
    p.lines.forEach((s, i) => curve(s, i, false));
    if (previous) {
      curve(previous.lines[0], 0, true);
      if (previous.bidirectional) curve(previous.lines[1], 1, true);
    }
    if (p.segments)
      for (const s of p.segments) {
        const col = s.active ? colors[2] : '#7f9aaf94';
        stroke(ctx, tx(s.from), ty(s.y), tx(s.to), ty(s.y), col);
        if (s.active) label(ctx, s.label, tx(s.to) + 10, ty(s.y), text, 'left');
      }
    if (insideX(p.cursor)) {
      stroke(ctx, tx(p.cursor), top, tx(p.cursor), bottom, '#d9f9ff8c', [4, 4]);
      p.lines.forEach((s, i) => {
        const v = sample(s, p.cursor);
        if (v !== null) dot(ctx, tx(p.cursor), ty(v), colors[i], 4.7);
      });
    }
    if (p.labels)
      for (const [x, y, title] of p.labels)
        label(
          ctx,
          title,
          tx(x) + 10,
          clamp(ty(y) + (y > 0 ? -12 : 12), top + 9, bottom - 9),
          text,
          'left'
        );
    if (p.point) dot(ctx, tx(p.point[0]), ty(p.point[1]), text, 5.5);
    if (p.disc) {
      // Put the cross-section in empty space instead of obscuring the profile.
      const center = p.disc[0] > 0.48 ? 0.72 : 0.32;
      disc(
        ctx,
        p.disc,
        l + span * 0.2,
        top + (bottom - top) * center,
        Math.min(52, span * 0.145, (bottom - top) * 0.14)
      );
    }
    let info = '';
    if (probe) {
      const x = xb[0] + (xb[1] - xb[0]) * probe.x,
        items = [fmt(x, 5)];
      stroke(ctx, tx(x), top, tx(x), bottom, '#fff9', [2, 3]);
      p.lines.forEach((s, i) => {
        const y = sample(s, x);
        if (y !== null) {
          dot(ctx, tx(x), ty(y), colors[i]);
          items.push(s.name + ' ' + fmt(y, 5));
        }
      });
      info = items.join('  ·  ');
    }
    ctx.restore();
    return { map: (x) => ({ x: clamp((x - l) / span, 0, 1), y: 0.5 }), info };
  }
  return { draw, colors, baseline, raster };
}
