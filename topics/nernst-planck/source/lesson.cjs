module.exports = {
  english: 'Nernst–Planck transport',
  prompt: '电场保持不变，为什么离子的净通量会逐渐消失？',
  steps: [
    [
      '把扩散和迁移放在同一条通量里',
      'J=-D\\left(\\partial_x c+\\frac{zF}{RT}c\\,\\partial_x\\phi\\right),\\qquad \\partial_t c=-\\partial_x J',
      '示踪离子起初在 100 μm 薄层内均匀分布，两端 J = 0。规定 φ(x) = Δφ·x/L，不计对流。正的通量指向右侧。温度以 K 计，电势差换算为 V。',
    ],
    [
      '零通量给出平衡剖面',
      '\\beta=\\frac{zF\\Delta\\phi}{RT},\\qquad c_{\\mathrm{eq}}(x)\\propto\\exp(-\\beta x/L)',
      '令 J = 0，积分对数浓度。乘法常数由离子总量决定，图中按单元中心离散均值归一。零场时得到均匀分布。',
    ],
    [
      '在网格面精确平衡两种驱动力',
      'J_{i+1/2}=\\frac{D}{h}\\!\\left[B(w)c_i-B(-w)c_{i+1}\\right],\\quad B(w)=\\frac{w}{e^w-1}',
      '每格电势增量 w = β/N。B(0) = 1，且 B(−w) = eʷB(w)。相邻浓度之比为 e⁻ʷ 时，离散通量也严格为零。',
    ],
  ],
  method:
    '120 个有限体积单元，Scharfetter–Gummel 面通量，后向 Euler 步长不超过 0.005 s。三对角消元求解，两端边界通量直接置零。图中的 L¹ 均差为各格相对浓度与平衡值的绝对差均值。',
  limit:
    '这里给定外部线性场，只模拟稀释示踪离子。不联立 Poisson 方程求自洽场，也不描述电极上的氧化还原反应。',
  task: [
    '保持电势差不变，把 +1 改成 −1。比较初始通量方向和任意同一时刻的质心。',
    '通量反号，浓度左右镜像，两次质心坐标之和为 100 μm。改变 D 只改变趋近平衡的时间尺度。',
  ],
  refs: ['transport', 'sg'],
  bridges: ['对比自洽的静电平衡场', '检验等扩散近似的条件', '对照显式格式与隐式推进'],
};
