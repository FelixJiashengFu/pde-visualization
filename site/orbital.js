// Probability sampling uses the same normalized radial functions and real
// spherical harmonics as the orbital lesson. This plot projects 3D samples,
// whereas the lesson shows a plane through the nucleus.
function orbitalPreview(physics) {
  const canvas = document.querySelector('#cloud');
  const ctx = canvas.getContext('2d', { alpha: true });
  const choices = [...document.querySelectorAll('[data-orbital]')];
  const launch = document.querySelector('#orbital-link');
  const count = 82000,
    points = new Float32Array(4 * count);
  let state,
    angle,
    tilt,
    scale,
    pending = 0,
    drag = null;
  function sample(index) {
    const [, n, l] = physics.states[index],
      radial = physics.radial(n, l, 1);
    let seed = 313 + index;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const cdf = new Float64Array(2501),
      dr = (4 * n * n) / 2500;
    for (let i = 1; i < cdf.length; i++) cdf[i] = cdf[i - 1] + (i * dr * radial(i * dr)) ** 2 * dr;
    for (let i = 0; i < count; i++) {
      let x, y, z, Y;
      do {
        z = 2 * random() - 1;
        const t = random() * 2 * Math.PI,
          d = Math.sqrt(1 - z * z);
        x = d * Math.cos(t);
        y = d * Math.sin(t);
        Y = physics.angular(index, x, z);
      } while ((random() * (2 * l + 1)) / (4 * Math.PI) > Y * Y);
      const value = random() * cdf.at(-1);
      let lo = 0,
        hi = cdf.length - 1;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (cdf[m] < value) lo = m;
        else hi = m;
      }
      const r = (lo + random()) * dr;
      points[4 * i] = x * r;
      points[4 * i + 1] = y * r;
      points[4 * i + 2] = z * r;
      points[4 * i + 3] = Y > 0 ? 1 : -1;
    }
    scale = 1 / (n * n);
  }
  function draw() {
    pending = 0;
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      dpr = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cx = w / 2,
      cy = h / 2,
      unit = Math.min(w * 0.245, h * 0.314);
    const cos = Math.cos(angle),
      sin = Math.sin(angle),
      c = Math.cos(tilt),
      s = Math.sin(tilt);
    const yaw = 0.28,
      cyaw = Math.cos(yaw),
      syaw = Math.sin(yaw);
    const project = (x, y, z) => {
      const a = x * cyaw - y * syaw,
        b = y * cyaw + x * syaw,
        d = z * c - b * s;
      return [cx + unit * (a * cos - d * sin), cy - unit * (d * cos + a * sin)];
    };
    function guide(start, end) {
      ctx.beginPath();
      ctx.moveTo(...project(...start));
      ctx.lineTo(...project(...end));
      ctx.stroke();
    }
    ctx.strokeStyle = '#56879866';
    ctx.lineWidth = 0.8;
    ctx.setLineDash([3, 5]);
    guide([-2.2, 0, 0], [2.2, 0, 0]);
    guide([0, 0, -2.05], [0, 0, 2.05]);
    guide([0, -2, 0], [0, 2, 0]);
    ctx.setLineDash([]);
    const ring = (n, r) => {
      ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const a = (i * Math.PI) / 80,
          x = Math.cos(a) * r,
          y = Math.sin(a) * r;
        const p = n === 0 ? project(x, y, 0) : n === 1 ? project(0, x, y) : project(x, 0, y);
        ctx.lineTo(...p);
      }
      ctx.stroke();
    };
    ctx.strokeStyle = '#46748768';
    ring(0, 1.73);
    ring(1, 1.73);
    ctx.strokeStyle = '#46748748';
    ring(2, 1.73);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const actual = w < 480 ? 48000 : count;
    for (const sign of [1, -1]) {
      ctx.fillStyle = sign > 0 ? '#1ab89b61' : '#d978426a';
      for (let i = 0; i < actual * 4; i += 4) {
        if (points[i + 3] !== sign) continue;
        const x = points[i],
          y = points[i + 1],
          z = points[i + 2];
        const a = x * cyaw - y * syaw,
          b = y * cyaw + x * syaw,
          d = z * c - b * s;
        const depth = z * s + b * c;
        const u = cx + unit * scale * (a * cos - d * sin),
          v = cy - unit * scale * (d * cos + a * sin);
        const size = (0.88 + 0.37 * Math.max(-0.6, depth * scale)) * (w < 480 ? 0.86 : 1.12);
        ctx.fillRect(u, v, size, size);
      }
    }
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 17);
    glow.addColorStop(0, '#e0f6ff9c');
    glow.addColorStop(1, '#8bd8ff00');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 18, cy - 18, 36, 36);
    ctx.restore();
    ctx.fillStyle = '#f0fbff';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  function requestDraw() {
    if (!pending) pending = requestAnimationFrame(draw);
  }
  function choose(button) {
    state = Number(button.dataset.orbital);
    angle = state === 2 ? -0.75 : state === 6 ? -0.24 : 0.12;
    tilt = 0.26;
    sample(state);
    requestDraw();
    choices.forEach((b) => b.setAttribute('aria-pressed', String(button === b)));
    launch.href = 'topics/hydrogen-orbitals/index.html?orbital=' + state;
    canvas.setAttribute(
      'aria-label',
      '氢原子 ' + button.textContent + ' 轨道的三维概率采样投影。拖动或用方向键旋转。'
    );
  }
  choices.forEach((b) => b.addEventListener('click', () => choose(b)));
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, angle, tilt];
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    angle = drag[2] + (e.clientX - drag[0]) * 0.009;
    tilt = drag[3] + (e.clientY - drag[1]) * 0.009;
    requestDraw();
  });
  canvas.addEventListener('lostpointercapture', () => {
    drag = null;
  });
  canvas.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Home') {
      choose(choices.find((b) => +b.dataset.orbital === state));
      return;
    }
    angle += e.key === 'ArrowRight' ? 0.12 : e.key === 'ArrowLeft' ? -0.12 : 0;
    tilt += e.key === 'ArrowDown' ? 0.12 : e.key === 'ArrowUp' ? -0.12 : 0;
    requestDraw();
  });
  choose(choices[1]);
  if (window.ResizeObserver) new ResizeObserver(requestDraw).observe(canvas);
  else window.addEventListener('resize', requestDraw);
}
