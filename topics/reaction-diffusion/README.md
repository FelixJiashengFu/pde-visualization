# C01 · 可逆反应与扩散

[在线实验](https://felixjiashengfu.github.io/pde-visualization/topics/reaction-diffusion/) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

只改变扩散系数，平衡组成会跟着变吗？

![可逆反应与扩散默认实验的浏览器截图](preview.png)

## 复现实验

[可逆反应](https://felixjiashengfu.github.io/pde-visualization/topics/reaction-diffusion/?modelVersion=1&D=1&kf=0.45&kr=0.15&sigma=30&t=2) · [纯扩散](https://felixjiashengfu.github.io/pde-visualization/topics/reaction-diffusion/?modelVersion=1&D=1&kf=0&kr=0&sigma=30&t=2) · [单向转化](https://felixjiashengfu.github.io/pde-visualization/topics/reaction-diffusion/?modelVersion=1&D=1&kf=1&kr=0&sigma=30&t=2) · [逆反应占优](https://felixjiashengfu.github.io/pde-visualization/topics/reaction-diffusion/?modelVersion=1&D=1&kf=0.2&kr=1.2&sigma=30&t=2)

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
| 扩散系数 D | `D` | 0.1 – 3，步长 0.05 | 1 | 10⁻⁹ m²/s |
| 正向速率 k₊ | `kf` | 0 – 3，步长 0.05 | 0.45 | s⁻¹ |
| 逆向速率 k₋ | `kr` | 0 – 3，步长 0.05 | 0.15 | s⁻¹ |
| 初始标准差 σ₀ | `sigma` | 10 – 100，步长 2 | 30 | μm |
| 时间 t | `t` | 0 – 12，步长 0.05 | 2 | s |

## 模型与条件

### 从反应写出源项

$$
\partial_t a=D\partial_{xx}a-k_+a+k_-b,\qquad \partial_t b=D\partial_{xx}b+k_+a-k_-b
$$

在整条直线上放置一个峰值为 1 mM、标准差为 σ₀ 的 A 高斯脉冲，B 初始为零。两种物质共用 D，远处浓度和通量趋于零。正反应每消耗一个 A 就生成一个 B。

### 相加得到守恒场

$$
c=a+b=\frac{c_0\sigma_0}{\sigma(t)}e^{-x^2/(2\sigma^2(t))},\qquad \sigma^2(t)=\sigma_0^2+2Dt
$$

反应项相消，浓度和按热核演化。峰面积保持不变，但峰顶逐渐降低。D 的显示单位为 10⁻⁹ m²/s，代入微米坐标时每个显示单位对应 1,000 μm²/s。

### 把时间和空间分开

$$
a=f_A c,\qquad f_A=\frac{k_-+k_+e^{-(k_++k_-)t}}{k_++k_-},\qquad b=(1-f_A)c
$$

把乘积代回第一式，得到一阶方程 f′ₐ = k₋ − (k₊+k₋)fₐ。两速率同时为零时直接取 fₐ = 1。

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
| A 占比 | 47.5896 | % |
| B 占比 | 52.4104 | % |
| 当前标准差 | 70 | μm |
| 总量 / 面积 | 75.1988 | μmol/m² |
| 积分相对偏差 | 5.73799e-7 | — |

在 ±5σ 内对 A + B 做梯形积分，与全空间初始量比较。有限窗口会漏掉约 5.7 × 10⁻⁷ 的总量。

对解析曲线取 501 个等距样本。把当前高斯分布的 ±5σ 作为绘图窗口，积分偏差同时包含截断与梯形求积误差。

**适用范围**　只适用于等扩散系数、线性可逆反应及无界均匀介质。若两物种的 D 不同，通常无法这样分解。

## 动手验证

锁定默认曲线，把 D 从 1 调到 2。哪些读数不变？

<details><summary>核对答案</summary>

A 和 B 的占比以及全空间总量保持不变。改变的是空间标准差。初始宽度非零，当前标准差不会直接乘上 √2。

</details>

## 继续学习

- [热方程与分离变量](../heat-equation/README.md)　从热核推导高斯展宽
- [酸碱中和前沿](../acid-base-front/README.md)　把守恒量换成酸碱当量差
- [脉冲梯度扩散 NMR](../diffusion-nmr/README.md)　通过信号衰减反推扩散系数

## 参考资料

- [IUPAC · Diffusion coefficient](https://goldbook.iupac.org/terms/view/D01719)
- [MIT 5.60 · Chemical kinetics](https://ocw.mit.edu/courses/5-60-thermodynamics-kinetics-spring-2008/bf630d0cdcff14333f246bac5afe5686_5_60_lecture32.pdf)
