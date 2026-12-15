// One physical parameter, four observations. Use the actual lesson kernels,
// including the numerical peak search in the cyclic voltammogram.
module.exports = function makeStudio(math, factories) {
  const { F, R, diffusion, range } = math;
  const controls = [
    diffusion(1.6),
    range('t', '扩散时间 t', 's', 0.1, 10, 0.05, 1),
    range('scan', '扫描速率 ν', 'mV/s', 10, 500, 5, 100),
    range('G', '梯度幅值 G', 'mT/m', 20, 400, 2, 160),
  ];
  const labs = factories.map((create) => create(math));
  const descriptions = [
    ['脉冲展宽', '标准差 σ', 'μm', 'σ² − σ₀² = 2Dt', '空间方差随扩散系数线性增加。'],
    [
      '计时安培',
      '电流 |i|',
      'μA',
      '|i| = FAc* √(D/πt)',
      '电极完全吸收。相同时间内扩散越快，浓度通量越大。',
    ],
    [
      '循环伏安',
      '还原峰 |iₚ|',
      'μA',
      '|iₚ| ≈ 0.4463 FAc* √(FDν/RT)',
      '同一扫速下峰高随 √D 变化。反推值还含有限扫描步长引入的误差。',
    ],
    ['扩散 NMR', '剩余信号', '%', 'S/S₀ = exp(−bD)', '相同梯度下扩散越快，回波信号越弱。'],
  ];
  const presets = [
    ['慢扩散', 0.2],
    ['参考溶质', 0.8],
    ['较快扩散', 1.6],
    ['快扩散', 2.8],
  ];
  // The inverse formulas use observable data only, without retrieving D from
  // the forward solution. Inputs are μm, μA, μA and percent, respectively.
  function infer(index, value, { t, scan, G }) {
    if (!Number.isFinite(value)) return null;
    const factor = F * 3 * 1; // n=1, A=3 mm², c*=1 mol/m³, currents in μA
    if (index === 0) return value >= 30 ? (value ** 2 - 30 ** 2) / (2000 * t) : null;
    if (index === 1) return value >= 0 ? 1e9 * Math.PI * t * (value / factor) ** 2 : null;
    if (index === 2)
      return value >= 0
        ? (1e9 * (value / (0.4463 * factor)) ** 2 * R * 298.15) / (F * scan * 0.001)
        : null;
    if (index === 3 && value > 0 && value <= 100) {
      const b = (2.6752218708e8 * G * 0.001 * 0.003) ** 2 * (0.055 - 0.003 / 3);
      return (-1e9 * Math.log(value / 100)) / b;
    }
    return null;
  }
  function solve(p) {
    const { D, t, scan, G } = p;
    const sets = [
      { D, kf: 0, kr: 0, t, sigma: 30 },
      { D, mode: 0, t, C: 1, area: 3 },
      { D, scan, C: 1, area: 3, phase: 27.5 },
      { D, fraction: 100, delta: 3, Delta: 55, G },
    ];
    return labs.map((lab, i) => {
      const params = { ...Object.fromEntries(lab.controls.map((c) => [c.key, c.value])), ...sets[i] };
      const r = lab.solve(params);
      const value = [
        () => r.raw.width,
        () => r.raw.current,
        () => -r.raw.cath,
        () => 100 * r.raw.signal,
      ][i]();
      const panel = i === 1 ? r.secondary : r.primary;
      if (i === 0) {
        // With k₊ = k₋ = 0 the A and total concentration curves coincide.
        panel.lines = panel.lines.slice(0, 1);
        panel.lines[0].name = '溶质浓度';
      }
      if (i === 1) {
        panel.lines = panel.lines.slice(0, 1);
        // Retain the complete early-time spike but expose the power law.
        panel.lines[0].x = panel.lines[0].x.map((x) => Math.log10(x));
        panel.lines[0].y = panel.lines[0].y.map((y) => Math.log10(y));
        panel.xLabel = 'log₁₀(t / s)';
        panel.yLabel = 'log₁₀(|i| / μA)';
        panel.cursor = Math.log10(t);
        panel.zero = false;
      }
      if (i === 2) {
        panel.point = [r.raw.E[r.raw.ic], r.raw.cath];
        params.phase = Math.round((r.raw.ic / (r.raw.E.length - 1)) * 400) / 4;
      }
      if (i === 3) {
        panel.lines = panel.lines.slice(0, 1);
        panel.lines[0].name = '单组分回波';
      }
      return { panel, params, value, inferred: infer(i, value, p) };
    });
  }
  return { controls, presets, descriptions, solve, infer };
};
