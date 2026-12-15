module.exports = function spinodal({ range, plot, line, sum, fmt }) {
  const controls = [
    range('mean', '平均组成 ū', '', -0.7, 0.7, 0.05, 0),
    range('kappa', '梯度能系数 κ', '', 0.55, 1.2, 0.05, 0.75),
    range('seed', '初始扰动种子', '', 1, 99, 1, 17),
    range('t', '无量纲时间 t', '', 0, 60, 1, 32),
  ];
  const N = 64,
    dt = 1 / 64,
    size = N * N;
  const right = new Int32Array(size),
    left = new Int32Array(size),
    up = new Int32Array(size),
    down = new Int32Array(size);
  for (let i = 0; i < size; i++) {
    right[i] = i % N === N - 1 ? i - N + 1 : i + 1;
    left[i] = i % N === 0 ? i + N - 1 : i - 1;
    up[i] = (i + size - N) % size;
    down[i] = (i + N) % size;
  }
  function initial(mean, seed) {
    const u = new Float64Array(size);
    let a = seed;
    for (let i = 0; i < size; i++) {
      a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
      u[i] = 0.16 * (a / 4294967296 - 0.5);
    }
    const shift = mean - sum(u) / size;
    for (let i = 0; i < size; i++) u[i] += shift;
    return u;
  }
  function energy(u, k) {
    let e = 0;
    for (let i = 0; i < size; i++) {
      const c = u[i];
      e += 0.25 * (c * c - 1) ** 2 + 0.5 * k * ((u[right[i]] - c) ** 2 + (u[down[i]] - c) ** 2);
    }
    return e / size;
  }
  // dx=1, M=1. Two separate five-point stencils on the periodic lattice.
  function advance(u, k, steps) {
    const mu = new Float64Array(size);
    for (let n = 0; n < steps; n++) {
      for (let i = 0; i < size; i++) {
        const c = u[i];
        mu[i] = c * c * c - c - k * (u[left[i]] + u[right[i]] + u[up[i]] + u[down[i]] - 4 * c);
      }
      for (let i = 0; i < size; i++) {
        u[i] += dt * (mu[left[i]] + mu[right[i]] + mu[up[i]] + mu[down[i]] - 4 * mu[i]);
      }
    }
  }
  // Rewinding never evolves the PDE backward. Store at most 61 states
  // for the current run, invalidating all on a physics or seed change.
  let key = '',
    frames = [],
    energies = [];
  function solve({ mean, kappa, seed, t }) {
    const token = [mean, kappa, seed].join('/');
    if (key !== token) {
      key = token;
      frames = [initial(mean, seed)];
      energies = [energy(frames[0], kappa)];
    }
    while (frames.length <= t) {
      const u = frames[frames.length - 1].slice();
      advance(u, kappa, 1 / dt);
      frames.push(u);
      energies.push(energy(u, kappa));
    }
    const values = frames[t],
      e = energies.slice(0, t + 1),
      times = e.map((_, i) => i);
    const avg = sum(values) / size,
      sd = Math.sqrt(sum(values.map((u) => (u - avg) ** 2)) / size);
    const spin = 1 - 3 * mean * mean;
    return {
      primary: plot('周期区域内的组成场', '网格 x', '网格 y', [], {
        field: {
          size: N,
          values,
          min: -1.1,
          max: 1.1,
          domain: [0, N - 1],
          palette: 'composition',
          label: '局部组成 u',
        },
      }),
      secondary: plot(
        '单位面积自由能',
        '无量纲时间 t',
        'F / 面积',
        [line('离散自由能', times, e, { dots: t < 4 })],
        { x: [0, Math.max(t, 5)], y: [0, 0.31], point: [t, e[t]] }
      ),
      metrics: [
        ['平均组成', Math.abs(avg) < 1e-12 ? 0 : avg, ''],
        ['组成标准差', sd, ''],
        ['自由能密度', e[t], ''],
        ['耗散比例', 100 * (1 - e[t] / e[0]), '%'],
      ],
      check: [
        '组成均值漂移',
        Math.abs(avg - mean),
        '',
        '对 64 × 64 个格点直接求均值。周期边界下离散 Laplace 算子的和为零，时间推进不做裁剪或重新归一化。',
      ],
      note:
        spin > 0
          ? `处于线性失稳区。连续模型预测最快增长波长约为 ${fmt(2 * Math.PI * Math.sqrt((2 * kappa) / spin))} 个网格间距。有限网格和后期粗化会改变实际尺度。`
          : '处于线性稳定区，微小涨落趋于衰减。把平均组成调回 0，观察相同种子如何演化。',
      raw: { e, avg, sd },
    };
  }
  return {
    controls,
    sweep: 't',
    presets: [
      ['双连续相', {}],
      ['少数相液滴', { mean: 0.25, t: 50 }],
      ['线性稳定', { mean: 0.7, t: 18 }],
      ['起始涨落', { t: 0 }],
    ],
    solve,
    energy,
    initial,
    advance,
    dt,
    N,
  };
};
