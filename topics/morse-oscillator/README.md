# C11 · Morse 势与分子振动

[在线实验](https://felixjiashengfu.github.io/pde-visualization/topics/morse-oscillator/) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

换成较重的同位素，振动谱线怎样移动？

![Morse 势与分子振动默认实验的浏览器截图](preview.png)

## 复现实验

[轻同位素](https://felixjiashengfu.github.io/pde-visualization/topics/morse-oscillator/?modelVersion=1&mass=0.98&depth=37500&a=1.85&v=2) · [重同位素](https://felixjiashengfu.github.io/pde-visualization/topics/morse-oscillator/?modelVersion=1&mass=1.9&depth=37500&a=1.85&v=2) · [高振动态](https://felixjiashengfu.github.io/pde-visualization/topics/morse-oscillator/?modelVersion=1&mass=0.98&depth=37500&a=1.85&v=7) · [更深的势阱](https://felixjiashengfu.github.io/pde-visualization/topics/morse-oscillator/?modelVersion=1&mass=0.98&depth=48000&a=1.85&v=2)

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
| 约化质量 μ | `mass` | 0.5 – 15，步长 0.01 | 0.98 | u |
| 阱深 Dₑ / hc | `depth` | 25000 – 50000，步长 250 | 37500 | cm⁻¹ |
| 势阱参数 a | `a` | 1 – 2.5，步长 0.01 | 1.85 | Å⁻¹ |
| 振动量子数 v | `v` | 0 – 7，步长 1 | 2 | — |

## 模型与条件

### 用有限深度的势阱表示化学键

$$
-\frac{\hbar^2}{2\mu}\psi''+D_e(1-e^{-ax})^2\psi=E\psi
$$

x 为相对于平衡键长的位移，μ 为两原子的约化质量。理想一维 Morse 模型把 x 延拓到整条实轴，束缚态在两端衰减。势阱底为能量零点，远离时 V 趋向 Dₑ。

### 解析本征值

$$
\frac{E_v}{hc}=\tilde{\nu}_e(v+\tfrac12)-Ba^2(v+\tfrac12)^2,\quad \tilde{\nu}_e=2a\sqrt{B D_e/(hc)}
$$

μ 用 u、a 用 Å⁻¹ 时，B = ℏ²/(2μhc) ≈ 16.857629168/μ，单位 cm⁻¹ Å²。束缚态要求 v + 1/2 < √(Dₑ/(hcB))/a。参数范围保证前九级满足要求。

### 读相邻能级的波数差

$$
\frac{E_{v+1}-E_v}{hc}=\tilde{\nu}_e-2Ba^2(v+1)
$$

在势阱底做二阶展开即得到谐振子。真实 Morse 能级向解离极限逐渐靠拢，升高振动量子数会减小间距。

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
| 零点能 / hc | 1471.12 | cm⁻¹ |
| 所选能级 / hc | 7061.25 | cm⁻¹ |
| 跃迁波数 | 2618.45 | cm⁻¹ |
| 非谐红移 | 353.236 | cm⁻¹ |
| 能级相对误差 | 0.00632108 | % |

在 ax ∈ [−1, 4] 上用 1,200 段中心差分离散哈密顿量，以 Sturm 计数二分求得 7060.808 cm⁻¹，对照解析束缚态。

解析值与有限区间 Dirichlet 三对角本征值互相核对。离散哈密顿量使用二阶中心差分，Sturm 序列的符号变化用于计算给定能量以下的本征值数。两幅图均以 cm⁻¹ 为能量刻度。

**适用范围**　示例质量和势能参数用于展示尺度变化，不对应某种特定分子的拟合谱。假设同位素替换保持势能面固定，未加入转动、电子耦合或跃迁偶极矩。

## 动手验证

固定势阱，把约化质量从 1 u 调到 4 u。谱线会严格减半吗？

<details><summary>核对答案</summary>

谐振频率随 μ⁻¹ᐟ² 缩放，变为一半。非谐修正随 μ⁻¹ 缩放，变为四分之一。因此二者组合给出的实际跃迁波数不会正好减半。

</details>

## 继续学习

- [氢原子轨道](../hydrogen-orbitals/README.md)　比较库仑势的简并能级
- [受摩擦阻尼的弦](../damped-wave/README.md)　从经典振动理解模态
- [脉冲梯度扩散 NMR](../diffusion-nmr/README.md)　回到可测信号与参数的关系

## 参考资料

- [Tokmakoff · Morse oscillator](https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Time-Dependent_Quantum_Mechanics_and_Spectroscopy_2025e_%28Tokmakoff%29/21%3A_Appendices/21.02%3A_Quantum_Mechanics-_Extra_Topics/21.2.03%3A_Morse_Oscillator)
- [NIST · CODATA 2022](https://physics.nist.gov/cuu/Constants/)
