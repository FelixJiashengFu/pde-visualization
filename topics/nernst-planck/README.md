# C04 · 离子迁移与扩散

[在线实验](https://felixjiashengfu.github.io/pde-visualization/topics/nernst-planck/) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

电场保持不变，为什么离子的净通量会逐渐消失？

![离子迁移与扩散默认实验的浏览器截图](preview.png)

## 复现实验

[阳离子](https://felixjiashengfu.github.io/pde-visualization/topics/nernst-planck/?modelVersion=1&charge=2&voltage=55&D=1&T=298&t=1.2) · [阴离子](https://felixjiashengfu.github.io/pde-visualization/topics/nernst-planck/?modelVersion=1&charge=1&voltage=55&D=1&T=298&t=1.2) · [零电场](https://felixjiashengfu.github.io/pde-visualization/topics/nernst-planck/?modelVersion=1&charge=2&voltage=0&D=1&T=298&t=1.2) · [强迁移](https://felixjiashengfu.github.io/pde-visualization/topics/nernst-planck/?modelVersion=1&charge=3&voltage=95&D=1&T=298&t=4)

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
| 离子电荷 z | `charge` | −2 / −1 / +1 / +2 | +1 | — |
| 右端相对左端 Δφ | `voltage` | -100 – 100，步长 1 | 55 | mV |
| 扩散系数 D | `D` | 0.1 – 3，步长 0.05 | 1 | 10⁻⁹ m²/s |
| 温度 T | `T` | 280 – 340，步长 1 | 298 | K |
| 时间 t | `t` | 0 – 8，步长 0.02 | 1.2 | s |

## 模型与条件

### 把扩散和迁移放在同一条通量里

$$
J=-D\left(\partial_x c+\frac{zF}{RT}c\,\partial_x\phi\right),\qquad \partial_t c=-\partial_x J
$$

示踪离子起初在 100 μm 薄层内均匀分布，两端 J = 0。规定 φ(x) = Δφ·x/L，不计对流。正的通量指向右侧。温度以 K 计，电势差换算为 V。

### 零通量给出平衡剖面

$$
\beta=\frac{zF\Delta\phi}{RT},\qquad c_{\mathrm{eq}}(x)\propto\exp(-\beta x/L)
$$

令 J = 0，积分对数浓度。乘法常数由离子总量决定，图中按单元中心离散均值归一。零场时得到均匀分布。

### 在网格面精确平衡两种驱动力

$$
J_{i+1/2}=\frac{D}{h}\!\left[B(w)c_i-B(-w)c_{i+1}\right],\quad B(w)=\frac{w}{e^w-1}
$$

每格电势增量 w = β/N。B(0) = 1，且 B(−w) = eʷB(w)。相邻浓度之比为 e⁻ʷ 时，离散通量也严格为零。

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
| 无量纲势差 | 2.14177 | — |
| 离子质心 | 37.8327 | μm |
| 中面 J / c₀ | -7.49686 | μm/s |
| 距平衡 L¹ 均差 | 0.143895 | — |
| 总量相对漂移 | 5.52225e-13 | — |

逐单元求和检查两端阻挡条件。通量只在相邻单元间转移物质，隐式推进的舍入误差会缓慢累积。

120 个有限体积单元，Scharfetter–Gummel 面通量，后向 Euler 步长不超过 0.005 s。三对角消元求解，两端边界通量直接置零。图中的 L¹ 均差为各格相对浓度与平衡值的绝对差均值。

**适用范围**　这里给定外部线性场，只模拟稀释示踪离子。不联立 Poisson 方程求自洽场，也不描述电极上的氧化还原反应。

## 动手验证

保持电势差不变，把 +1 改成 −1。比较初始通量方向和任意同一时刻的质心。

<details><summary>核对答案</summary>

通量反号，浓度左右镜像，两次质心坐标之和为 100 μm。改变 D 只改变趋近平衡的时间尺度。

</details>

## 继续学习

- [扩散双电层](../double-layer/README.md)　对比自洽的静电平衡场
- [酸碱中和前沿](../acid-base-front/README.md)　检验等扩散近似的条件
- [数值稳定性与色散](../numerical-schemes/README.md)　对照显式格式与隐式推进

## 参考资料

- [MIT 10.626 · Transport in bulk electrolytes](https://ocw.mit.edu/courses/10-626-electrochemical-energy-systems-spring-2014/383ef68c31f77eefcefaf4737392f4f4_MIT10_626S14_Lec22_Homg.pdf)
- [Frensley · Scharfetter–Gummel discretization](https://personal.utdallas.edu/~frensley/minitech/ScharfGum.pdf)
