module.exports = {
  english: 'Chronoamperometry',
  prompt: '电极表面反应很快时，电流为什么还会随时间下降？',
  steps: [
    [
      '选定电极边界',
      '\\partial_t c=D\\partial_{xx}c,\\quad c(x,0)=c^*,\\quad c(\\infty,t)=c^*,\\quad D\\partial_xc(0,t)=k_s c(0,t)',
      '把电极放在 x = 0，溶液在 x > 0。只计一步单电子消耗，有限速率时表面通量正比于表面浓度。完全吸收时改用 c(0,t) = 0。',
    ],
    [
      '从空间梯度读出电流',
      '\\frac{c}{c^*}=\\mathrm{erf}(\\xi)+e^{-\\xi^2}\\mathrm{erfcx}(\\xi+\\alpha),\\quad \\xi=\\frac{x}{2\\sqrt{Dt}},\\quad\\alpha=k_s\\sqrt{t/D}',
      '缩放余误差函数 erfcx(y) = exp(y²) erfc(y)。有限速率下 |i| = FAkₛc* erfcx(α)。图和读数统一给出电流绝对值，避免把氧化与还原的符号混淆。',
    ],
    [
      '完全吸收极限',
      '|i|=FAc^*\\sqrt{\\frac{D}{\\pi t}},\\qquad |Q|=2FAc^*\\sqrt{\\frac{Dt}{\\pi}}',
      'α 很大时第二项趋于零。把表面浓度梯度代入法拉第定律得到 Cottrell 电流。对时间积分得到累计电荷，电极面积从 mm² 换算为 m²。',
    ],
  ],
  method:
    '采用缩放函数的级数与连分式避免大参数溢出。有限速率下累计电荷在完全吸收公式上增加 FAc*D[erfcx(α)−1]/kₛ。时间轴从 0.01 s 开始以避开理想瞬时阶跃的奇点。',
  limit:
    '平面半无限扩散、充足支持电解质、恒定 D、忽略搅拌和双电层充电。有限速率是单向一级边界，不含反向电荷转移。',
  task: [
    '选择完全吸收，把时间从 1 s 调到 4 s，然后选择慢界面重复。',
    '完全吸收时电流减半，累计电荷翻倍。慢界面在短时间内更接近 FAkₛc*，不会严格遵循同一比例。',
  ],
  refs: ['charge', 'cottrell', 'fick'],
  bridges: ['把电位阶跃改成三角波', '推导半直线的镜像解', '比较表面反应与颗粒内部反应'],
};
