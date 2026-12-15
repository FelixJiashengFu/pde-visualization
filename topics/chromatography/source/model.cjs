module.exports = function chromatography({ lin, trap, range, line, plot, fmt }) {
  const controls = [
    range('u', '流动相线速度 u', 'mm/s', 0.3, 5, 0.05, 1.6),
    range('L', '柱长 L', 'mm', 50, 250, 5, 150),
    range('k1', '保留因子 k₁', '', 0.5, 6, 0.1, 2),
    range('alpha', '选择性 α', '', 1, 1.3, 0.005, 1.065),
    range('phase', '时间 / 第二峰保留时间', '%', 5, 110, 0.5, 85),
  ];
  // Drift–diffusion on (-∞,L) with an absorbing outlet. The first-passage
  // density, rather than the concentration at the outlet, is the signal.
  function band(L, v, H) {
    const D = (v * H) / 2,
      tR = L / v,
      sd = Math.sqrt(H * L) / v;
    const flux = (t) =>
      t <= 0
        ? 0
        : (L / Math.sqrt(4 * Math.PI * D * t ** 3)) * Math.exp(-((L - v * t) ** 2) / (4 * D * t));
    const inside = (x, t) =>
      (Math.exp(-((x - v * t) ** 2) / (4 * D * t)) * -Math.expm1((-L * (L - x)) / (D * t))) /
      Math.sqrt(4 * Math.PI * D * t);
    return { v, D, tR, sd, flux, inside };
  }
  function solve({ u, L, k1, alpha, phase }) {
    const H = (8 + 10 / u + 4 * u) * 0.001;
    const a = band(L, u / (1 + k1), H),
      b = band(L, u / (1 + k1 * alpha), H),
      t = (b.tR * phase) / 100;
    const times = lin(a.tR - 7 * a.sd, b.tR + 7 * b.sd, 1401);
    const area = trap(times, times.map(a.flux)),
      rs = (b.tR - a.tR) / (2 * (a.sd + b.sd));
    const x = lin(0, L, 1201);
    return {
      primary: plot(
        '检测器记录的出柱峰',
        '洗脱时间 / s',
        '归一化流出速率 / s⁻¹',
        [
          line('组分 1', times, a.flux),
          line('组分 2', times, b.flux),
          line('总信号', times, (r) => a.flux(r) + b.flux(r), { dash: true }),
        ],
        { zero: true, cursor: t }
      ),
      secondary: plot(
        '柱内样品带的迁移',
        '柱内位置 x / mm',
        '线密度 / mm⁻¹',
        [line('组分 1', x, (z) => a.inside(z, t)), line('组分 2', x, (z) => b.inside(z, t))],
        { zero: true, strip: 0 }
      ),
      metrics: [
        ['分离度 Rₛ', rs, ''],
        ['塔板高度 H', H * 1000, 'μm'],
        ['第一峰 tᵣ₁', a.tR, 's'],
        ['第二峰 tᵣ₂', b.tR, 's'],
      ],
      check: [
        '第一峰面积偏差',
        Math.abs(area - 1),
        '',
        '从首峰均值前 7σ 积分至第二峰均值后 7σ，检查单位进样量的恢复。峰位用首达时间均值标记。',
      ],
      note: `进样后 ${fmt(t)} s。两组分的分离度${rs >= 1.5 ? '达到' : '低于'}常用的 1.5 参考值。给定这组 van Deemter 系数，塔板高度在 u ≈ 1.58 mm/s 时最小。`,
      raw: { a, b, H, rs, t, area },
    };
  }
  return {
    controls,
    sweep: 'phase',
    presets: [
      ['相邻两峰', {}],
      ['共洗脱', { alpha: 1 }],
      ['增大选择性', { alpha: 1.12 }],
      ['短柱快流', { L: 50, u: 4.5 }],
    ],
    solve,
    band,
  };
};
