module.exports = function chrono({
  F,
  lin,
  trap,
  range,
  choice,
  diffusion,
  plot,
  line,
  erfc,
  erfcx,
  fmt,
}) {
  const controls = [
    choice('mode', '电极边界', ['完全吸收', '有限表面反应'], 1),
    range('k', '表面速率 kₛ', 'μm/s', 1, 400, 1, 75),
    diffusion(0.8),
    range('C', '体相浓度 c*', 'mM', 0.1, 5, 0.1, 1),
    range('area', '电极面积 A', 'mm²', 0.5, 12, 0.5, 3),
    range('t', '阶跃后时间 t', 's', 0.01, 10, 0.01, 0.8),
  ];
  function solve({ mode, k, D, C, area, t }) {
    const Du = D * 1000,
      root = Math.sqrt(Du * t),
      a = (k * t) / root,
      gain = F * area * C * 1e-6;
    const ideal = (s) => gain * Math.sqrt(Du / (Math.PI * s));
    const current = (s) => (mode ? gain * k * erfcx(k * Math.sqrt(s / Du)) : ideal(s));
    const ratio = (z) => 1 - erfc(z) + (mode ? Math.exp(-z * z) * erfcx(z + a) : 0);
    const x = lin(0, 8 * root, 601),
      times = lin(0.1, Math.sqrt(10), 481).map((s) => s * s);
    const q = gain * ((2 * root) / Math.sqrt(Math.PI) + (mode ? (Du / k) * (erfcx(a) - 1) : 0));
    const xInt = lin(0, 10 * root, 3001),
      deficit =
        gain *
        trap(
          xInt,
          xInt.map((d) => 1 - ratio(d / (2 * root)))
        );
    return {
      primary: plot(
        '电极外的反应物浓度',
        '距电极 x / μm',
        '反应物 / mM',
        [
          line('当前边界', x, (d) => C * ratio(d / (2 * root))),
          line('完全吸收极限', x, (d) => C * (1 - erfc(d / (2 * root))), { dash: true }),
        ],
        { y: [0, C * 1.06], strip: 0 }
      ),
      secondary: plot(
        '计时安培曲线',
        '阶跃后时间 / s',
        '电流绝对值 / μA',
        [line('电极电流', times, current), line('Cottrell 极限', times, ideal, { dash: true })],
        { cursor: t, zero: true }
      ),
      metrics: [
        ['电流绝对值', current(t), 'μA'],
        ['累计电荷绝对值', q, 'μC'],
        ['表面浓度', C * ratio(0), 'mM'],
        ['达到扩散极限', (100 * current(t)) / ideal(t), '%'],
      ],
      check: [
        '电荷收支偏差',
        Math.abs(deficit - q),
        'μC',
        '将溶液浓度亏损的空间积分换算成电荷，与电流的时间积分闭式进行比较。检测窗口取 10√Dt。',
      ],
      note: mode
        ? `表面相对速率 kₛ√(t/D) = ${fmt(a)}。这个量越大，电流越接近完全吸收极限。`
        : '完全吸收时表面浓度固定为零。将时间增至四倍，电流减半、累计电荷加倍。',
      raw: { q, deficit, ideal: ideal(t), current: current(t), surface: C * ratio(0) },
    };
  }
  return {
    controls,
    sweep: 't',
    presets: [
      ['有限速率', {}],
      ['Cottrell 极限', { mode: 0 }],
      ['慢界面', { k: 5 }],
      ['快界面', { k: 380 }],
    ],
    solve,
    disabled: (p) => (p.mode === 0 ? ['k'] : []),
  };
};
