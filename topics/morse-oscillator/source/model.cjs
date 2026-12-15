module.exports = function vibration({ lin, range, plot, line, fmt }) {
  // Energies are divided by hc, displacement is in ångströms.
  const controls = [
    range('mass', '约化质量 μ', 'u', 0.5, 15, 0.01, 0.98),
    range('depth', '阱深 Dₑ / hc', 'cm⁻¹', 25000, 50000, 250, 37500),
    range('a', '势阱参数 a', 'Å⁻¹', 1, 2.5, 0.01, 1.85),
    range('v', '振动量子数 v', '', 0, 7, 1, 2),
  ];
  const kinetic = 16.857629168;
  function constants({ mass, depth, a }) {
    const B = kinetic / mass,
      harmonic = 2 * a * Math.sqrt(depth * B);
    const energy = (v) => harmonic * (v + 0.5) - B * a * a * (v + 0.5) ** 2;
    const potential = (x) => depth * Math.expm1(-a * x) ** 2;
    return { B, harmonic, energy, potential };
  }
  // Independent eigenvalue check using the Sturm count of a Dirichlet
  // tridiagonal Hamiltonian. No analytic eigenvalues enter the bisection.
  function discrete(p, N = 1200) {
    const { B, potential } = constants(p),
      h = 5 / (N * p.a),
      b = B / (h * h);
    const d = Float64Array.from({ length: N - 1 }, (_, i) => 2 * b + potential(-1 / p.a + (i + 1) * h));
    let lo = 0,
      hi = p.depth;
    for (let m = 0; m < 44; m++) {
      const E = (lo + hi) / 2;
      let count = 0,
        pivot = d[0] - E;
      for (let j = 0; j < d.length; j++) {
        if (j > 0) pivot = d[j] - E - (b * b) / pivot;
        if (Math.abs(pivot) < 1e-18) pivot = -1e-18;
        if (pivot < 0) count++;
      }
      if (count <= p.v) lo = E;
      else hi = E;
    }
    return (lo + hi) / 2;
  }
  function solve(p) {
    const { depth, a, v } = p,
      { energy, potential, harmonic, B } = constants(p),
      E = energy(v);
    const levels = lin(0, 8, 9).map(energy);
    const turn = (e) => [-Math.log1p(Math.sqrt(e / depth)) / a, -Math.log1p(-Math.sqrt(e / depth)) / a];
    const x = lin(-0.74 / a, Math.max(2.1 / a, turn(levels[8])[1] * 1.1), 501);
    const segments = levels.map((e, i) => ({
      from: turn(e)[0],
      to: turn(e)[1],
      y: e,
      active: i === v,
      label: 'v = ' + i,
    }));
    const numeric = discrete(p),
      spacing = energy(v + 1) - E,
      index = lin(0, 7, 8);
    return {
      primary: plot(
        '势能曲线与前九个振动态',
        '相对键长 x / Å',
        '能量 / (hc) / cm⁻¹',
        [
          line('Morse 势', x, potential),
          line('谐振近似', x, (d) => depth * (a * d) ** 2, { dash: true }),
        ],
        { segments, y: [0, Math.min(1.1 * depth, levels[8] * 1.35)], point: [turn(E)[1], E] }
      ),
      secondary: plot(
        '相邻振动态的能级间隔',
        '下能级量子数 v',
        '跃迁波数 / cm⁻¹',
        [
          line(
            'v → v + 1',
            index,
            index.map((i) => energy(i + 1) - energy(i)),
            { dots: true }
          ),
          line('谐振近似', index, () => harmonic, { dash: true }),
        ],
        { point: [v, spacing], integer: true }
      ),
      metrics: [
        ['零点能 / hc', levels[0], 'cm⁻¹'],
        ['所选能级 / hc', E, 'cm⁻¹', 6],
        ['跃迁波数', spacing, 'cm⁻¹', 6],
        ['非谐红移', harmonic - spacing, 'cm⁻¹'],
      ],
      check: [
        '能级相对误差',
        100 * Math.abs(numeric / E - 1),
        '%',
        `在 ax ∈ [−1, 4] 上用 1,200 段中心差分离散哈密顿量，以 Sturm 计数二分求得 ${fmt(numeric, 7)} cm⁻¹，对照解析束缚态。`,
      ],
      note: `高亮线段连接 v = ${v} 的两个经典转折点。每升一级，相邻跃迁的波数再减小 ${fmt(2 * B * a * a)} cm⁻¹。只展示能级与线位，不预测红外强度。`,
      raw: { levels, numeric, E, spacing, harmonic, turn: turn(E) },
    };
  }
  return {
    controls,
    sweep: 'v',
    presets: [
      ['轻同位素', {}],
      ['重同位素', { mass: 1.9 }],
      ['高振动态', { v: 7 }],
      ['更深的势阱', { depth: 48000 }],
    ],
    solve,
    constants,
    discrete,
  };
};
