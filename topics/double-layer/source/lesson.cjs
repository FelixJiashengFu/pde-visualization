module.exports = {
  english: 'Gouy–Chapman double layer',
  prompt: '在带电平板附近，电势衰减和盐浓度有什么关系？',
  steps: [
    [
      '让离子分布反过来决定电势',
      "c_\\pm=c_\\infty e^{\\mp\\psi},\\qquad \\psi=\\frac{F\\phi}{RT},\\qquad -\\epsilon\\phi''=F(c_+-c_-)",
      '半无限理想 1∶1 电解质与带电平面平衡，表面 φ(0) = φ₀，远处电势和场强趋于零。c∞ 是每种离子的体相浓度，1 mM 等于 1 mol/m³。',
    ],
    [
      '解非线性 Poisson–Boltzmann 方程',
      "\\lambda_D^2=\\frac{\\epsilon RT}{2F^2c_\\infty},\\qquad \\lambda_D^2\\psi''=\\sinh\\psi",
      '以 ψ′ 乘方程并积分，用远场条件消去积分常数。若 |ψ| 很小，则 sinh ψ ≈ ψ，得到 φ₀ exp(−x/λᴅ) 的线性近似。',
    ],
    [
      '从表面梯度求电荷与电容',
      '\\tanh(\\psi/4)=\\tanh(\\psi_0/4)e^{-x/\\lambda_D},\\qquad \\sigma=\\frac{2\\epsilon RT}{F\\lambda_D}\\sinh(\\psi_0/2)',
      'ε = ε₀εᵣ。对 σ 关于 φ₀ 求导，单位面积微分电容为 ε cosh(ψ₀/2)/λᴅ。负表面吸引阳离子，正表面吸引阴离子。',
    ],
  ],
  method:
    '用闭式非线性解计算两种离子浓度。比较图只取前 6 个屏蔽长度，电荷积分用更长的窗口。线性化偏差取 401 个采样点中的最大绝对差。',
  limit:
    '没有紧密层、离子有限体积和特异吸附。高电势或浓盐时，应谨慎解释近壁浓度。温度和介电常数在此可独立设置。',
  task: [
    '把盐浓度从 10 提高到 40 mM，保持表面电势、温度和介电常数不变。',
    'Debye 长度减半，表面电荷密度的绝对值与微分电容加倍。若用 x/λᴅ 作横轴，两条无量纲电势曲线重合。',
  ],
  refs: ['diffuse', 'transport'],
  bridges: ['回看零通量的动力学来源', '追踪电荷如何产生电势', '区分双电层与法拉第电流'],
};
