# C09 · 脉冲梯度扩散 NMR

[在线实验](https://felixjiashengfu.github.io/pde-visualization/topics/diffusion-nmr/) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

梯度产生的相位已经复聚，为什么回波信号仍然变弱？

![脉冲梯度扩散 NMR默认实验的浏览器截图](preview.png)

## 复现实验

[两组分](https://felixjiashengfu.github.io/pde-visualization/topics/diffusion-nmr/?modelVersion=1&D=1.2&D2=0.3&fraction=70&delta=3&Delta=55&G=220) · [单组分](https://felixjiashengfu.github.io/pde-visualization/topics/diffusion-nmr/?modelVersion=1&D=1.2&D2=0.3&fraction=100&delta=3&Delta=55&G=220) · [弱梯度](https://felixjiashengfu.github.io/pde-visualization/topics/diffusion-nmr/?modelVersion=1&D=1.2&D2=0.3&fraction=70&delta=3&Delta=55&G=40) · [长扩散间隔](https://felixjiashengfu.github.io/pde-visualization/topics/diffusion-nmr/?modelVersion=1&D=1.2&D2=0.3&fraction=70&delta=3&Delta=130&G=220)

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
| 扩散系数 D | `D` | 0.1 – 3，步长 0.05 | 1.2 | 10⁻⁹ m²/s |
| 第二组分 D₂ | `D2` | 0.1 – 3，步长 0.05 | 0.3 | 10⁻⁹ m²/s |
| 第一组分信号占比 | `fraction` | 0 – 100，步长 1 | 70 | % |
| 脉冲宽度 δ | `delta` | 1 – 7，步长 0.1 | 3 | ms |
| 脉冲起点间隔 Δ | `Delta` | 15 – 150，步长 1 | 55 | ms |
| 梯度幅值 G | `G` | 0 – 600，步长 2 | 220 | mT/m |

## 模型与条件

### 空间相位与扩散耦合

$$
\partial_t M=D\partial_{xx}M-i\gamma g(t)x M,\qquad q(t)=\gamma\int_0^t g(s)\,ds
$$

无限均匀介质，初始横向磁化为常数。在旋转坐标系中用带符号的有效梯度包含重聚效应。¹H 取 γ = 2.6752218708 × 10⁸ rad/(s·T)。

### 分开相位和信号包络

$$
M=M_0\,e^{-iq(t)x}\exp\!\left[-D\int_0^t q^2(s)\,ds\right]
$$

把试探解代回 Bloch–Torrey 方程。两段有效梯度等宽反号，q 先上升、再保持、最后降至零。相位复聚，但 q² 的时间积分为正。

### 从单组分到混合回波

$$
b=(\gamma G\delta)^2(\Delta-\delta/3),\quad S/S_0=f e^{-bD_1}+(1-f)e^{-bD_2}
$$

δ 为脉冲宽度，Δ 为起点间隔。计算统一用 SI，显示 b 时换成 s/mm²。两组分不交换，f 是零梯度的信号权重。单点表观 D 为 −ln(S/S₀)/b。

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
| 扩散权重 b | 1683.45 | s/mm² |
| 剩余信号 | 27.3891 | % |
| 表观扩散系数 | 0.769268 | 10⁻⁹ m²/s |
| 初始斜率对应 D | 0.93 | 10⁻⁹ m²/s |
| b 值积分偏差 | 7.79377e-4 | s/mm² |

分别离散两段斜坡与中间平台，对波数平方积分，独立核对矩形梯度的 Stejskal–Tanner 闭式。

对分段线性 q(t) 画出两段斜坡和平台，数值积分 q² 验证 b 值。虚线用 fD₁ + (1−f)D₂ 计算，它和混合曲线在 b = 0 处具有相同的一阶导数。

**适用范围**　只描述无界自由扩散和理想矩形脉冲，不含受限扩散、交换、弛豫差异或仪器噪声。信号权重不直接等于摩尔分数。

## 动手验证

先选择单组分，再恢复两组分。把梯度从 100 提高到 400 mT/m，观察表观 D。

<details><summary>核对答案</summary>

单组分时表观 D 保持常数。混合信号在大 b 时更偏向慢扩散组分，因此单点表观 D 降低。

</details>

## 继续学习

- [可逆反应与扩散](../reaction-diffusion/README.md)　把同一 D 换成可见的峰宽
- [傅里叶级数与 Gibbs 现象](../fourier-series/README.md)　把空间相位看成 Fourier 模式
- [Morse 势与分子振动](../morse-oscillator/README.md)　从扩散谱转到振动能级

## 参考资料

- [Stejskal & Tanner · Spin Diffusion Measurements (1965)](https://doi.org/10.1063/1.1695690)
- [University of Oxford · Diffusion NMR](https://nmr.chem.ox.ac.uk/files/diffusion-nmrpdf)
- [NIST · CODATA 2022](https://physics.nist.gov/cuu/Constants/)
