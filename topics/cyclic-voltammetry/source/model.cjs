module.exports = function voltammogram({ F, R, lin, range, diffusion, plot, line, erfc, fmt }) {
  const controls = [
    range('scan', '扫描速率 ν', 'mV/s', 10, 500, 5, 100),
    diffusion(0.8),
    range('C', '总浓度 c*', 'mM', 0.1, 5, 0.1, 1),
    range('area', '电极面积 A', 'mm²', 0.5, 12, 0.5, 3),
    range('phase', '扫描进度', '%', 0, 100, 0.25, 27.5),
  ];
  const T = 298.15;
  // The scan shape in potential space is independent of ν, D and c*. Cache
  // the half-derivative of a piecewise-linear Nernst boundary for one cycle.
  function sweep(N = 1200) {
    const E = lin(0, 1, N + 1).map((p) => 300 - 1200 * Math.min(p, 1 - p));
    const red = E.map((e) => 1 / (1 + Math.exp((e * 0.001 * F) / (R * T))));
    const change = red.slice(1).map((f, i) => f - red[i]);
    const weights = change.map((_, i) => (2 * (Math.sqrt(i + 1) - Math.sqrt(i))) / Math.sqrt(Math.PI));
    const response = E.map((_, i) => {
      let v = 0;
      for (let j = 0; j < i; j++) v -= change[j] * weights[i - j - 1];
      return v;
    });
    return { N, E, red, change, response };
  }
  let cache;
  function solve({ scan, D, C, area, phase }, N = 1200) {
    if (!cache || cache.N !== N) cache = sweep(N);
    const { E, red, change, response } = cache;
    const dt = 1200 / (scan * N),
      index = Math.round((N * phase) / 100),
      mid = N / 2;
    const amps = F * area * C * Math.sqrt((D * 1e-9) / dt); // mm² and μA cancel
    const I = response.map((v) => v * amps);
    const cath = Math.min(...I),
      an = Math.max(...I),
      ic = I.indexOf(cath),
      ia = I.indexOf(an);
    const ip = 0.4463 * F * area * C * Math.sqrt((F * D * 1e-9 * scan * 0.001) / (R * T));
    const z = lin(0, 5, 161),
      x = z.map((v) => v * Math.sqrt(1000 * D * dt * N));
    // Superpose boundary increments placed at the middle of each interval.
    const layer = z.map((u) => {
      let c = red[0];
      for (let j = 0; j < index; j++) {
        const arg = 0.5 * u * Math.sqrt(N / (index - j - 0.5));
        if (arg > 6) break;
        c += change[j] * erfc(arg);
      }
      return c;
    });
    return {
      primary: plot(
        '一个完整的三角电势扫描',
        'E − E°′ / mV',
        '法拉第电流 / μA',
        [
          line('正扫 · 还原', E.slice(0, mid + 1), I.slice(0, mid + 1)),
          line('回扫 · 氧化', E.slice(mid), I.slice(mid)),
        ],
        {
          bidirectional: true,
          point: [E[index], I[index]],
          labels: [
            [E[ic], cath, 'Epc'],
            [E[ia], an, 'Epa'],
          ],
        }
      ),
      secondary: plot(
        '当前电势下的扩散层',
        '距电极 x / μm',
        '浓度 / mM',
        [
          line(
            'Ox',
            x,
            layer.map((v) => (1 - v) * C)
          ),
          line(
            'Red',
            x,
            layer.map((v) => v * C)
          ),
        ],
        { y: [0, C * 1.05], strip: 1 }
      ),
      metrics: [
        ['当前电势差', E[index], 'mV'],
        ['当前电流', I[index], 'μA'],
        ['还原峰电流', cath, 'μA'],
        ['双峰间距', E[ia] - E[ic], 'mV'],
      ],
      check: [
        '还原峰相对偏差',
        100 * Math.abs(-cath / ip - 1),
        '%',
        `Randles–Ševčík 极限给出 |iₚ| = ${fmt(ip)} μA。扫描从有限正电势开始，每步 1 mV，这里仅计算法拉第电流。`,
      ],
      note: `第 ${fmt(index * dt)} s，${index <= mid ? '电势向负方向扫描' : '电势已折返'}，电极表面 Red 占 ${fmt(red[index] * 100)}%。正扫和回扫即使电势相同，溶液里的浓度梯度也可能不同。`,
      raw: { cath, an, ip, ic, ia, E, layer, red, index, dt, I },
    };
  }
  return {
    controls,
    sweep: 'phase',
    presets: [
      ['还原峰附近', {}],
      ['相同电势回扫', { phase: 72.5 }],
      ['快速扫描', { scan: 400 }],
      ['反转电势', { phase: 50 }],
    ],
    solve,
    scanResponse: sweep,
  };
};
