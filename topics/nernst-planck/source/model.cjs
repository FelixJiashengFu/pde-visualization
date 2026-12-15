module.exports = function migration({ F, R, lin, range, choice, diffusion, plot, line, sum, fmt }) {
  const charges = [-2, -1, 1, 2],
    L = 100;
  const controls = [
    choice('charge', '离子电荷 z', ['−2', '−1', '+1', '+2'], 2),
    range('voltage', '右端相对左端 Δφ', 'mV', -100, 100, 1, 55),
    diffusion(),
    range('T', '温度 T', 'K', 280, 340, 1, 298),
    range('t', '时间 t', 's', 0, 8, 0.02, 1.2),
  ];
  const bernoulli = (u) => (Math.abs(u) < 1e-5 ? 1 - u / 2 + (u * u) / 12 : u / Math.expm1(u));
  // Cell-centred finite volumes. Construct the backward Euler matrix from
  // face fluxes so the missing end faces are exactly blocking.
  function state(p, N = 120, steps = Math.ceil(p.t * 200)) {
    const h = L / N,
      x = lin(h / 2, L - h / 2, N),
      v = (charges[p.charge] * F * p.voltage * 0.001) / (R * p.T);
    const a = bernoulli(v / N),
      b = bernoulli(-v / N),
      D = p.D * 1000;
    const r = steps ? (D * p.t) / (h * h * steps) : 0;
    const c = new Float64Array(N).fill(1),
      inv = new Float64Array(N);
    const left = -r * a,
      right = -r * b;
    for (let i = 0; i < N; i++) {
      const diag = 1 + (i > 0 ? r * b : 0) + (i < N - 1 ? r * a : 0);
      inv[i] = 1 / (diag - (i > 0 ? left * right * inv[i - 1] : 0));
    }
    for (let n = 0; n < steps; n++) {
      c[0] *= inv[0];
      for (let i = 1; i < N; i++) c[i] = (c[i] - left * c[i - 1]) * inv[i];
      for (let i = N - 2; i >= 0; i--) c[i] -= right * inv[i] * c[i + 1];
    }
    const weights = x.map((z) => Math.exp((-v * z) / L)),
      norm = sum(weights) / N;
    const eq = weights.map((w) => w / norm);
    const flux = Array(N + 1).fill(0);
    for (let i = 1; i < N; i++) flux[i] = (D / h) * (a * c[i - 1] - b * c[i]);
    return { x, c, eq, flux, v, N, h };
  }
  function solve(p) {
    const s = state(p),
      { x, c, eq, flux, v, N } = s;
    const distance = sum(c.map((ci, i) => Math.abs(ci - eq[i]))) / N;
    const mean = sum(c.map((ci, i) => ci * x[i])) / sum(c);
    return {
      primary: plot(
        '封闭薄层内的离子浓度',
        '距左壁 x / μm',
        '相对浓度 c / c₀',
        [line('瞬时浓度', x, c), line('Boltzmann 平衡', x, eq, { dash: true })],
        { strip: 0, zero: true, x: [0, L] }
      ),
      secondary: plot(
        '各单元界面的净通量',
        '距左壁 x / μm',
        'J / c₀  (μm/s)',
        [line('沿 +x 的通量', lin(0, L, N + 1), flux)],
        { zero: true }
      ),
      metrics: [
        ['无量纲势差', v, ''],
        ['离子质心', mean, 'μm'],
        ['中面 J / c₀', flux[N / 2], 'μm/s'],
        ['距平衡 L¹ 均差', distance, ''],
      ],
      check: [
        '总量相对漂移',
        Math.abs(sum(c) / N - 1),
        '',
        '逐单元求和检查两端阻挡条件。通量只在相邻单元间转移物质，隐式推进的舍入误差会缓慢累积。',
      ],
      note:
        v === 0
          ? '没有外场时，均匀初态始终保持均匀。'
          : `该离子向${v > 0 ? '左' : '右'}壁富集。平衡时两端浓度之比 c(L)/c(0) = ${fmt(Math.exp(-v))}，迁移与扩散通量相互抵消。`,
      raw: s,
    };
  }
  return {
    controls,
    sweep: 't',
    presets: [
      ['阳离子', {}],
      ['阴离子', { charge: 1 }],
      ['零电场', { voltage: 0 }],
      ['强迁移', { charge: 3, voltage: 95, t: 4 }],
    ],
    solve,
    state,
    bernoulli,
  };
};
