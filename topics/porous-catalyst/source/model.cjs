module.exports = function pellet({ lin, trap, range, line, plot, fmt }) {
  const controls = [
    range('radius', '颗粒半径 R', 'μm', 10, 300, 5, 120),
    range('De', '有效扩散系数 Dₑ', '10⁻⁹ m²/s', 0.2, 4, 0.05, 0.8),
    range('k', '一级速率 k', 's⁻¹', 0, 5, 0.05, 0.65),
    range('Cs', '表面浓度 cₛ', 'mM', 0.1, 5, 0.1, 1),
  ];
  const sinhc = (z) => (z === 0 ? 1 : Math.sinh(z) / z);
  const ratio = (s, p) => sinhc(s * p) / sinhc(p);
  const eta = (p) =>
    p < 0.01 ? 1 - (p * p) / 15 + (2 * p ** 4) / 315 : (3 * (p / Math.tanh(p) - 1)) / (p * p);
  function solve({ radius, De, k, Cs }) {
    const phi = radius * Math.sqrt(k / (1000 * De)),
      eff = eta(phi),
      center = ratio(0, phi);
    const x = lin(0, radius, 401),
      p = lin(0, Math.max(10, 1.1 * phi), 401),
      s = lin(0, 1, 2001);
    const volume =
      3 *
      trap(
        s,
        s.map((u) => u * u * ratio(u, phi))
      );
    const flux = (k * radius * Cs * eff) / 3;
    return {
      primary: plot(
        '颗粒中心到表面的浓度',
        '半径 r / μm',
        '孔内浓度 / mM',
        [
          line('孔内反应物', x, (r) => Cs * ratio(r / radius, phi)),
          line('表面浓度', x, () => Cs, { dash: true }),
        ],
        { y: [0, 1.1 * Cs], disc: x.map((r) => ratio(r / radius, phi)) }
      ),
      secondary: plot(
        '内扩散对反应速率的影响',
        'Thiele 模数 φ',
        '有效因子 η',
        [line('球形颗粒', p, eta)],
        { cursor: phi, y: [0, 1.05] }
      ),
      metrics: [
        ['Thiele 模数', phi, ''],
        ['有效因子', 100 * eff, '%'],
        ['球心浓度', Cs * center, 'mM'],
        ['表面内向通量', flux, 'μmol/(m²·s)'],
      ],
      check: [
        '有效因子差值',
        Math.abs(eff - volume),
        '',
        '把径向解按球壳体积加权，用 2,000 个小区间积分，再与表面通量推得的解析式比较。',
      ],
      note:
        k === 0
          ? '反应关闭，浓度处处相同。这里把有效因子定义为 k 趋于零的连续极限 1。'
          : `球心只有表面浓度的 ${fmt(center * 100)}%。若把整个球都按表面浓度计算，会把实际总反应速率高估为 ${fmt(1 / eff)} 倍。`,
      raw: { phi, eff, volume, center, flux },
    };
  }
  return {
    controls,
    sweep: 'radius',
    presets: [
      ['多孔颗粒', {}],
      ['反应控制', { radius: 30, k: 0.1, De: 2 }],
      ['内扩散控制', { radius: 250, k: 2, De: 0.5 }],
      ['关闭反应', { k: 0 }],
    ],
    solve,
    eta,
    ratio,
  };
};
