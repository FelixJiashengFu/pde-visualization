module.exports = function reversible({ lin, trap, range, diffusion, plot, line, fmt }) {
  const controls = [
    diffusion(),
    range('kf', '正向速率 k₊', 's⁻¹', 0, 3, 0.05, 0.45),
    range('kr', '逆向速率 k₋', 's⁻¹', 0, 3, 0.05, 0.15),
    range('sigma', '初始标准差 σ₀', 'μm', 10, 100, 2, 30),
    range('t', '时间 t', 's', 0, 12, 0.05, 2),
  ];
  function solve({ D, kf, kr, sigma, t }) {
    const K = kf + kr;
    const fraction = (time) => (K ? (kr + kf * Math.exp(-K * time)) / K : 1);
    const a = fraction(t),
      width = Math.sqrt(sigma * sigma + 2000 * D * t);
    // c0 = 1 mM. Total number per area = c0 * σ0 * sqrt(2π) μmol/m².
    const total = (x) => (sigma / width) * Math.exp(-0.5 * (x / width) ** 2);
    const x = lin(-5 * width, 5 * width, 501),
      cs = x.map(total),
      times = lin(0, 12);
    const mass = trap(x, cs),
      expected = sigma * Math.sqrt(2 * Math.PI);
    return {
      primary: plot(
        '反应物与产物的空间分布',
        '位置 x / μm',
        '浓度 / mM',
        [
          line('反应物 A', x, (u) => a * total(u)),
          line('产物 B', x, (u) => (1 - a) * total(u)),
          line('A + B', x, cs, { dash: true }),
        ],
        { y: [0, 1.05], strip: 0 }
      ),
      secondary: plot(
        '总量中的物种占比',
        '时间 t / s',
        '摩尔分数',
        [line('A', times, fraction), line('B', times, (time) => 1 - fraction(time))],
        { y: [0, 1], cursor: t }
      ),
      metrics: [
        ['A 占比', a * 100, '%'],
        ['B 占比', (1 - a) * 100, '%'],
        ['当前标准差', width, 'μm'],
        ['总量 / 面积', mass, 'μmol/m²'],
      ],
      check: [
        '积分相对偏差',
        Math.abs(mass / expected - 1),
        '',
        '在 ±5σ 内对 A + B 做梯形积分，与全空间初始量比较。有限窗口会漏掉约 5.7 × 10⁻⁷ 的总量。',
      ],
      note: K
        ? `反应弛豫时间为 ${fmt(1 / K)} s，平衡时 A 占 ${fmt((100 * kr) / K)}%。在相同 D 下，反应只重新分配 A、B，总峰宽只由扩散决定。`
        : '两个速率都为零，A 只扩散、不转化。',
      raw: { a, width, mass, expected },
    };
  }
  return {
    controls,
    sweep: 't',
    presets: [
      ['可逆反应', {}],
      ['纯扩散', { kf: 0, kr: 0 }],
      ['单向转化', { kr: 0, kf: 1 }],
      ['逆反应占优', { kr: 1.2, kf: 0.2 }],
    ],
    solve,
  };
};
