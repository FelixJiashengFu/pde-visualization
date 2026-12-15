# C03 · 多孔球催化剂

[在线实验](https://felixjiashengfu.github.io/pde-visualization/topics/porous-catalyst/) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

增加催化剂颗粒的尺寸，球心还能接触到多少反应物？

![多孔球催化剂默认实验的浏览器截图](preview.png)

## 复现实验

[多孔颗粒](https://felixjiashengfu.github.io/pde-visualization/topics/porous-catalyst/?modelVersion=1&radius=120&De=0.8&k=0.65&Cs=1) · [反应控制](https://felixjiashengfu.github.io/pde-visualization/topics/porous-catalyst/?modelVersion=1&radius=30&De=2&k=0.1&Cs=1) · [内扩散控制](https://felixjiashengfu.github.io/pde-visualization/topics/porous-catalyst/?modelVersion=1&radius=250&De=0.5&k=2&Cs=1) · [关闭反应](https://felixjiashengfu.github.io/pde-visualization/topics/porous-catalyst/?modelVersion=1&radius=120&De=0.8&k=0&Cs=1)

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
| 颗粒半径 R | `radius` | 10 – 300，步长 5 | 120 | μm |
| 有效扩散系数 Dₑ | `De` | 0.2 – 4，步长 0.05 | 0.8 | 10⁻⁹ m²/s |
| 一级速率 k | `k` | 0 – 5，步长 0.05 | 0.65 | s⁻¹ |
| 表面浓度 cₛ | `Cs` | 0.1 – 5，步长 0.1 | 1 | mM |

## 模型与条件

### 建立球壳收支

$$
\frac{D_e}{r^2}\frac{d}{dr}\!\left(r^2\frac{dc}{dr}\right)=kc,\quad c'(0)=0,\quad c(R)=c_s
$$

稳态、等温、均匀多孔球内发生不可逆一级反应。外侧液膜阻力忽略，球表面浓度已知。Dₑ 是有效扩散系数，k 按颗粒体积定义。

### 无量纲化

$$
\phi=R\sqrt{k/D_e},\qquad \frac{c}{c_s}=\frac{\sinh(\phi r/R)}{(r/R)\sinh\phi}
$$

令 w = rc 后可解常系数二阶方程。球心用极限 φ/sinh φ。φ² 是扩散时间与反应时间之比，几何长度采用半径 R。

### 比较实际和理想速率

$$
\eta=\frac{3}{R^3}\int_0^R\frac{c}{c_s}r^2\,dr=\frac{3}{\phi^2}(\phi\coth\phi-1)
$$

表面向内的通量等于 ηkRcₛ/3。小 φ 时 η 逼近 1，大 φ 时反应集中在外壳，η 约为 3/φ。

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
| Thiele 模数 | 3.42053 | — |
| 有效因子 | 62.2525 | % |
| 球心浓度 | 0.223909 | mM |
| 表面内向通量 | 16.1856 | μmol/(m²·s) |
| 有效因子差值 | 2.76740e-7 | — |

把径向解按球壳体积加权，用 2,000 个小区间积分，再与表面通量推得的解析式比较。

球心与零反应速率分别取连续极限。对小 φ 使用级数避免相消。剖面和球壳子图都由同一个径向解计算。

**适用范围**　不含外部传质、温升、非一级动力学、溶剂流动和失活。改变 cₛ 不会改变这个模型的 η。

## 动手验证

把半径从 100 μm 增到 200 μm，同时让 Dₑ 从 0.5 增到 2。

<details><summary>核对答案</summary>

Thiele 模数不变，有效因子和归一化浓度分布重合。表面内向通量随半径加倍。

</details>

## 继续学习

- [可逆反应与扩散](../reaction-diffusion/README.md)　改看瞬态转化率
- [Poisson 方程与格林函数](../poisson-green/README.md)　理解体源项与边值条件
- [电位阶跃与计时安培](../cottrell/README.md)　改看平面界面的反应通量

## 参考资料

- [University of Michigan · Diffusion and reaction](https://public.websites.umich.edu/~essen/html/byconcept/chapter12.pdf#page=19)
- [IUPAC · Diffusion coefficient](https://goldbook.iupac.org/terms/view/D01719)
