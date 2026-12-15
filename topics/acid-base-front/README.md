# C02 · 酸碱中和前沿

[在线实验](https://felixjiashengfu.github.io/pde-visualization/topics/acid-base-front/) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

两边浓度不同，中性点会往哪边移动？

![酸碱中和前沿默认实验的浏览器截图](preview.png)

## 复现实验

[酸过量](https://felixjiashengfu.github.io/pde-visualization/topics/acid-base-front/?modelVersion=1&acid=2&base=1&D=1.5&pKa=7.1&t=4) · [等浓度](https://felixjiashengfu.github.io/pde-visualization/topics/acid-base-front/?modelVersion=1&acid=1&base=1&D=1.5&pKa=7.1&t=4) · [碱过量](https://felixjiashengfu.github.io/pde-visualization/topics/acid-base-front/?modelVersion=1&acid=1&base=5&D=1.5&pKa=7.1&t=4) · [高 pKₐ 指示剂](https://felixjiashengfu.github.io/pde-visualization/topics/acid-base-front/?modelVersion=1&acid=2&base=1&D=1.5&pKa=9.4&t=4)

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
| 左侧强酸 | `acid` | 0.1 – 10，步长 0.1 | 2 | mM |
| 右侧强碱 | `base` | 0.1 – 10，步长 0.1 | 1 | mM |
| 扩散系数 D | `D` | 0.1 – 3，步长 0.05 | 1.5 | 10⁻⁹ m²/s |
| 指示剂 pKₐ | `pKa` | 3 – 11，步长 0.1 | 7.1 | — |
| 接触时间 t | `t` | 0.1 – 20，步长 0.1 | 4 | s |

## 模型与条件

### 选择不受中和反应影响的量

$$
q=[\mathrm{H}^+]-[\mathrm{OH}^-],\qquad \partial_t q=D\partial_{xx}q
$$

设左半轴为浓度 A 的一元强酸，右半轴为浓度 B 的一元强碱。初值分别是 A 和 −B，远场保持两侧原值。假设所有离子具有同一有效扩散系数，局部电中性，快反应等量消耗 H⁺ 与 OH⁻。

### 扩散磨平浓度阶跃

$$
q(x,t)=\frac{A+B}{2}\operatorname{erfc}\!\left(\frac{x}{2\sqrt{Dt}}\right)-B
$$

用高斯热核卷积阶跃初值。q = 0 对应中性点，位置取决于 A/B 和 √Dt。当 A = B，几何中心始终中性。

### 再从水的离子积还原 pH

$$
h=\frac{q+\sqrt{q^2+4K_w}}{2},\qquad \mathrm{pH}=-\log_{10}\!\left(\frac{h}{1\,\mathrm{M}}\right)
$$

A、B 和 q 换成 mol/L，25 °C 取 Kw = 10⁻¹⁴ (mol/L)²。指示剂碱式比例为 1/(1 + 10^(pKₐ−pH))。颜色带显示这一比例。

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
| 中性点位置 | 47.1838 | μm |
| 原点 pH | 3.30103 | — |
| 原点碱式比例 | 0.015884 | % |
| 扩散尺度 2√Dt | 154.919 | μm |
| 中性点 pH 偏差 | 0 | — |

独立求解守恒量 q = 0，再由水的离子积复算 pH。这里固定 25 °C，采用理想稀溶液近似。

在强碱区用有理化的正根避免相消误差。对中性点和 pH 跳变区做二分求根与自适应补点，避免均匀网格跨过整个变色区。

**适用范围**　示意等扩散、理想溶液和微量指示剂。真实质子迁移率、活度、缓冲、电场和混合流动均可能改变前沿。

## 动手验证

用“等浓度”预设改变指示剂 pKₐ，中性点和半变色位置会一起动吗？

<details><summary>核对答案</summary>

中性点保持在原点。半变色位置满足 pH = pKₐ，pKₐ 越大，它越靠近碱性一侧，有时会超出视野。

</details>

## 继续学习

- [可逆反应与扩散](../reaction-diffusion/README.md)　比较守恒量的另一种选择
- [半直线扩散与 Duhamel 原理](../heat-reflection-duhamel/README.md)　从误差函数看扩散边界
- [离子迁移与扩散](../nernst-planck/README.md)　加入电势梯度驱动离子迁移

## 参考资料

- [Chemistry LibreTexts · Exact acid–base calculations](https://chem.libretexts.org/Bookshelves/General_Chemistry/Chem1_%28Lower%29/13%3A_Acid-Base_Equilibria/13.07%3A_Exact_Calculations_and_Approximations)
- [IUPAC · Diffusion coefficient](https://goldbook.iupac.org/terms/view/D01719)
