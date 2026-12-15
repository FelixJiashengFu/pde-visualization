# C05 · 扩散双电层

[在线实验](https://felixjiashengfu.github.io/pde-visualization/topics/double-layer/) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

在带电平板附近，电势衰减和盐浓度有什么关系？

![扩散双电层默认实验的浏览器截图](preview.png)

## 复现实验

[水溶液](https://felixjiashengfu.github.io/pde-visualization/topics/double-layer/?modelVersion=1&salt=10&potential=75&eps=78.5&T=298) · [弱场](https://felixjiashengfu.github.io/pde-visualization/topics/double-layer/?modelVersion=1&salt=10&potential=8&eps=78.5&T=298) · [负表面](https://felixjiashengfu.github.io/pde-visualization/topics/double-layer/?modelVersion=1&salt=10&potential=-80&eps=78.5&T=298) · [浓盐屏蔽](https://felixjiashengfu.github.io/pde-visualization/topics/double-layer/?modelVersion=1&salt=100&potential=75&eps=78.5&T=298)

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
| 一价盐浓度 c∞ | `salt` | 1 – 100，步长 1 | 10 | mM |
| 表面电势 φ₀ | `potential` | -120 – 120，步长 1 | 75 | mV |
| 相对介电常数 εᵣ | `eps` | 50 – 90，步长 0.5 | 78.5 | — |
| 温度 T | `T` | 280 – 340，步长 1 | 298 | K |

## 模型与条件

### 让离子分布反过来决定电势

$$
c_\pm=c_\infty e^{\mp\psi},\qquad \psi=\frac{F\phi}{RT},\qquad -\epsilon\phi''=F(c_+-c_-)
$$

半无限理想 1∶1 电解质与带电平面平衡，表面 φ(0) = φ₀，远处电势和场强趋于零。c∞ 是每种离子的体相浓度，1 mM 等于 1 mol/m³。

### 解非线性 Poisson–Boltzmann 方程

$$
\lambda_D^2=\frac{\epsilon RT}{2F^2c_\infty},\qquad \lambda_D^2\psi''=\sinh\psi
$$

以 ψ′ 乘方程并积分，用远场条件消去积分常数。若 |ψ| 很小，则 sinh ψ ≈ ψ，得到 φ₀ exp(−x/λᴅ) 的线性近似。

### 从表面梯度求电荷与电容

$$
\tanh(\psi/4)=\tanh(\psi_0/4)e^{-x/\lambda_D},\qquad \sigma=\frac{2\epsilon RT}{F\lambda_D}\sinh(\psi_0/2)
$$

ε = ε₀εᵣ。对 σ 关于 φ₀ 求导，单位面积微分电容为 ε cosh(ψ₀/2)/λᴅ。负表面吸引阳离子，正表面吸引阴离子。

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
| Debye 长度 | 3.04129 | nm |
| 表面电荷密度 | 23.9159 | mC/m² |
| 微分电容 | 51.8717 | μF/cm² |
| 线性化最大偏差 | 4.64128 | mV |
| 净电荷面密度残差 | 2.48752e-5 | mC/m² |

对溶液空间电荷积分至 22 个 Debye 长度，与壁面电荷相加。二次加密的非均匀网格用于解析近壁陡变。

用闭式非线性解计算两种离子浓度。比较图只取前 6 个屏蔽长度，电荷积分用更长的窗口。线性化偏差取 401 个采样点中的最大绝对差。

**适用范围**　没有紧密层、离子有限体积和特异吸附。高电势或浓盐时，应谨慎解释近壁浓度。温度和介电常数在此可独立设置。

## 动手验证

把盐浓度从 10 提高到 40 mM，保持表面电势、温度和介电常数不变。

<details><summary>核对答案</summary>

Debye 长度减半，表面电荷密度的绝对值与微分电容加倍。若用 x/λᴅ 作横轴，两条无量纲电势曲线重合。

</details>

## 继续学习

- [离子迁移与扩散](../nernst-planck/README.md)　回看零通量的动力学来源
- [Poisson 方程与格林函数](../poisson-green/README.md)　追踪电荷如何产生电势
- [循环伏安与可逆氧化还原](../cyclic-voltammetry/README.md)　区分双电层与法拉第电流

## 参考资料

- [MIT 10.626 · Diffuse double layer structure](https://ocw.mit.edu/courses/10-626-electrochemical-energy-systems-spring-2014/b74a3f2744e2c150142cc1eab0d25fdc_MIT10_626S14_S11lec25.pdf)
- [MIT 10.626 · Transport in bulk electrolytes](https://ocw.mit.edu/courses/10-626-electrochemical-energy-systems-spring-2014/383ef68c31f77eefcefaf4737392f4f4_MIT10_626S14_Lec22_Homg.pdf)
