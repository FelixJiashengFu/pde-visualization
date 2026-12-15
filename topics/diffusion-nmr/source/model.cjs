module.exports = function pfg({ lin, range, diffusion, plot, line, trap, fmt }) {
  const controls = [
    diffusion(1.2),
    range('D2', '第二组分 D₂', '10⁻⁹ m²/s', 0.1, 3, 0.05, 0.3),
    range('fraction', '第一组分信号占比', '%', 0, 100, 1, 70),
    range('delta', '脉冲宽度 δ', 'ms', 1, 7, 0.1, 3),
    range('Delta', '脉冲起点间隔 Δ', 'ms', 15, 150, 1, 55),
    range('G', '梯度幅值 G', 'mT/m', 0, 600, 2, 220),
  ];
  const gamma = 2.6752218708e8; // ¹H, rad s⁻¹ T⁻¹
  function solve({ D, D2, fraction, delta, Delta, G }) {
    const a = fraction / 100,
      width = delta * 0.001,
      gap = Delta * 0.001;
    const b = (g) => (gamma * g * 0.001 * width) ** 2 * (gap - width / 3);
    const signal = (g) => a * Math.exp(-b(g) * D * 1e-9) + (1 - a) * Math.exp(-b(g) * D2 * 1e-9);
    const gradients = lin(0, 600),
      mean = a * D + (1 - a) * D2;
    const t = [
      ...lin(0, delta, 201).slice(0, -1),
      ...lin(delta, Delta, 101).slice(0, -1),
      ...lin(Delta, Delta + delta, 201),
    ];
    const q = t.map((s) => gamma * G * 1e-6 * Math.max(0, Math.min(s, delta, Delta + delta - s)));
    const integrated =
      trap(
        t,
        q.map((u) => u * u)
      ) * 0.001;
    const fitted = G === 0 ? mean : (-Math.log(signal(G)) * 1e9) / b(G);
    return {
      primary: plot(
        '梯度增强时的回波衰减',
        '梯度 G / (mT/m)',
        '归一化信号 S / S₀',
        [
          line('混合回波', gradients, signal),
          line('单指数 · 初始斜率', gradients, (g) => Math.exp(-b(g) * mean * 1e-9), { dash: true }),
        ],
        { cursor: G, y: [0, 1.05] }
      ),
      secondary: plot(
        '两脉冲积累的空间相位',
        '时间 / ms',
        '波数 q / (rad/mm)',
        [
          line(
            'q(t)',
            t,
            q.map((z) => z * 0.001)
          ),
        ],
        { zero: true }
      ),
      metrics: [
        ['扩散权重 b', b(G) * 1e-6, 's/mm²'],
        ['剩余信号', 100 * signal(G), '%'],
        ['表观扩散系数', fitted, '10⁻⁹ m²/s'],
        ['初始斜率对应 D', mean, '10⁻⁹ m²/s'],
      ],
      check: [
        'b 值积分偏差',
        Math.abs(b(G) - integrated) * 1e-6,
        's/mm²',
        '分别离散两段斜坡与中间平台，对波数平方积分，独立核对矩形梯度的 Stejskal–Tanner 闭式。',
      ],
      note: `两个有效梯度的面积相反，末端 q 回到零。${G === 0 ? '零梯度时用小 b 极限给出表观扩散系数。' : D === D2 || a === 0 || a === 1 ? '当前信号遵循单指数衰减。' : '较慢的组分在大 b 时贡献更大，用单个 b 值得到的表观 D 会变化。'}`,
      raw: { b: b(G), integrated, fitted, q, signal: signal(G), mean },
    };
  }
  return {
    controls,
    sweep: 'G',
    presets: [
      ['两组分', {}],
      ['单组分', { fraction: 100 }],
      ['弱梯度', { G: 40 }],
      ['长扩散间隔', { Delta: 130 }],
    ],
    solve,
  };
};
