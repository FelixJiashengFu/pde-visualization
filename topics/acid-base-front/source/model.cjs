module.exports = function acidFront({ lin, range, diffusion, plot, line, erfc, bisect, fmt }) {
  const controls = [
    range('acid', '左侧强酸', 'mM', 0.1, 10, 0.1, 2),
    range('base', '右侧强碱', 'mM', 0.1, 10, 0.1, 1),
    diffusion(1.5),
    range('pKa', '指示剂 pKₐ', '', 3, 11, 0.1, 7.1),
    range('t', '接触时间 t', 's', 0.1, 20, 0.1, 4),
  ];
  const Kw = 1e-14;
  function hydrogen(q) {
    const d = Math.hypot(q, 2 * Math.sqrt(Kw));
    return q >= 0 ? (q + d) / 2 : (2 * Kw) / (d - q);
  }
  function solve({ acid, base, D, t, pKa }) {
    const scale = 2 * Math.sqrt(D * 1000 * t);
    const excess = (z) => (0.5 * (acid + base) * erfc(z) - base) * 0.001;
    const ph = (z) => -Math.log10(hydrogen(excess(z)));
    const neutral = bisect(excess, -6, 6);
    const points = [...lin(-3, 3, 601), neutral];
    // Resolve the narrow pH jump even with a large strong-electrolyte excess.
    for (const value of lin(1, 13, 241)) {
      if (value > ph(-3) && value < ph(3)) points.push(bisect((z) => ph(z) - value, -3, 3, 38));
    }
    const x = [...new Set(points)].sort((a, b) => a - b).map((z) => z * scale);
    const pHs = x.map((u) => ph(u / scale)),
      color = pHs.map((v) => 1 / (1 + 10 ** (pKa - v)));
    const times = lin(0, 20),
      pos = neutral * scale;
    return {
      primary: plot(
        '混合界面与指示剂变色',
        '位置 x / μm',
        'pH',
        [line('局部 pH', x, pHs), line('中性 pH', x, () => 7, { dash: true })],
        { y: [0, 14], cursor: pos, stripValues: color, stripLabel: '指示剂碱式比例 · 0 到 1' }
      ),
      secondary: plot(
        '中性点的迁移',
        '时间 t / s',
        '中性点位置 / μm',
        [line('pH = 7', times, (s) => 2 * neutral * Math.sqrt(1000 * D * s))],
        { cursor: t, zero: true }
      ),
      metrics: [
        ['中性点位置', pos, 'μm'],
        ['原点 pH', ph(0), ''],
        ['原点碱式比例', 100 / (1 + 10 ** (pKa - ph(0))), '%'],
        ['扩散尺度 2√Dt', scale, 'μm'],
      ],
      check: [
        '中性点 pH 偏差',
        Math.abs(ph(neutral) - 7),
        '',
        '独立求解守恒量 q = 0，再由水的离子积复算 pH。这里固定 25 °C，采用理想稀溶液近似。',
      ],
      note:
        (acid === base
          ? '左右等浓度，中性点停在原点。'
          : `中性点向${acid > base ? '右侧的碱' : '左侧的酸'}移动。位移与 √t 成正比，时间增至四倍，位移加倍。`) +
        ` 指示剂在 pH = ${fmt(pKa)} 时两种形态各占一半。`,
      raw: { neutral, pos, pHs, color },
    };
  }
  return {
    controls,
    sweep: 't',
    presets: [
      ['酸过量', {}],
      ['等浓度', { acid: 1, base: 1 }],
      ['碱过量', { base: 5, acid: 1 }],
      ['高 pKₐ 指示剂', { pKa: 9.4 }],
    ],
    solve,
    hydrogen,
  };
};
