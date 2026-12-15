module.exports = function doubleLayer({ F, R, lin, range, plot, line, trap, fmt }) {
  const controls = [
    range('salt', '一价盐浓度 c∞', 'mM', 1, 100, 1, 10),
    range('potential', '表面电势 φ₀', 'mV', -120, 120, 1, 75),
    range('eps', '相对介电常数 εᵣ', '', 50, 90, 0.5, 78.5),
    range('T', '温度 T', 'K', 280, 340, 1, 298),
  ];
  function solve({ salt, potential, eps, T }) {
    const perm = eps * 8.8541878128e-12,
      thermal = (R * T) / F;
    const lambda = Math.sqrt((perm * thermal) / (2 * F * salt)),
      u = (potential * 0.001) / thermal;
    const psi = (z) => 4 * Math.atanh(Math.tanh(u / 4) * Math.exp(-z));
    const sigma = ((2 * perm * thermal) / lambda) * Math.sinh(u / 2);
    const cap = (perm / lambda) * Math.cosh(u / 2);
    const x = lin(0, 6, 401).map((z) => z * lambda * 1e9),
      field = x.map((d) => psi((d * 1e-9) / lambda));
    const z = lin(0, 22, 4001).map((v) => (v * v) / 22);
    const ions =
      trap(
        z,
        z.map((t) => -2 * salt * F * Math.sinh(psi(t)))
      ) * lambda;
    const discrepancy = Math.max(
      ...x.map((d, i) =>
        Math.abs(1000 * thermal * field[i] - potential * Math.exp((-d * 1e-9) / lambda))
      )
    );
    return {
      primary: plot(
        '从带电界面到体相',
        '距表面 x / nm',
        '电势 φ / mV',
        [
          line(
            'Gouy–Chapman',
            x,
            field.map((p) => p * thermal * 1000)
          ),
          line('线性近似', x, (d) => potential * Math.exp((-d * 1e-9) / lambda), { dash: true }),
        ],
        { cursor: lambda * 1e9, zero: true, strip: 0 }
      ),
      secondary: plot(
        '反离子富集与同离子排斥',
        '距表面 x / nm',
        '局部浓度 / mM',
        [
          line(
            '阳离子',
            x,
            field.map((p) => salt * Math.exp(-p))
          ),
          line(
            '阴离子',
            x,
            field.map((p) => salt * Math.exp(p))
          ),
        ],
        { zero: true }
      ),
      metrics: [
        ['Debye 长度', lambda * 1e9, 'nm'],
        ['表面电荷密度', sigma * 1000, 'mC/m²'],
        ['微分电容', cap * 100, 'μF/cm²'],
        ['线性化最大偏差', discrepancy, 'mV'],
      ],
      check: [
        '净电荷面密度残差',
        Math.abs(ions + sigma) * 1000,
        'mC/m²',
        '对溶液空间电荷积分至 22 个 Debye 长度，与壁面电荷相加。二次加密的非均匀网格用于解析近壁陡变。',
      ],
      note: `虚线近似需要 |Fφ₀/RT| 远小于 1，当前为 ${fmt(Math.abs(u))}。${Math.abs(u) > 2 ? '强场下，点离子假设可能严重高估近壁浓度。' : '把盐浓度调成四倍，屏蔽长度将减半。'}`,
      raw: { lambda, sigma, cap, ions, u, field },
    };
  }
  return {
    controls,
    sweep: 'potential',
    presets: [
      ['水溶液', {}],
      ['弱场', { potential: 8 }],
      ['负表面', { potential: -80 }],
      ['浓盐屏蔽', { salt: 100 }],
    ],
    solve,
  };
};
