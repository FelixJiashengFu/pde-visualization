# C06 · 电位阶跃与计时安培

[在线实验](https://felixjiashengfu.github.io/pde-visualization/topics/cottrell/) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

电极表面反应很快时，电流为什么还会随时间下降？

![电位阶跃与计时安培默认实验的浏览器截图](preview.png)

## 复现实验

[有限速率](https://felixjiashengfu.github.io/pde-visualization/topics/cottrell/?modelVersion=1&mode=1&k=75&D=0.8&C=1&area=3&t=0.8) · [Cottrell 极限](https://felixjiashengfu.github.io/pde-visualization/topics/cottrell/?modelVersion=1&mode=0&k=75&D=0.8&C=1&area=3&t=0.8) · [慢界面](https://felixjiashengfu.github.io/pde-visualization/topics/cottrell/?modelVersion=1&mode=1&k=5&D=0.8&C=1&area=3&t=0.8) · [快界面](https://felixjiashengfu.github.io/pde-visualization/topics/cottrell/?modelVersion=1&mode=1&k=380&D=0.8&C=1&area=3&t=0.8)

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
| 电极边界 | `mode` | 完全吸收 / 有限表面反应 | 有限表面反应 | — |
| 表面速率 kₛ | `k` | 1 – 400，步长 1 | 75 | μm/s |
| 扩散系数 D | `D` | 0.1 – 3，步长 0.05 | 0.8 | 10⁻⁹ m²/s |
| 体相浓度 c* | `C` | 0.1 – 5，步长 0.1 | 1 | mM |
| 电极面积 A | `area` | 0.5 – 12，步长 0.5 | 3 | mm² |
| 阶跃后时间 t | `t` | 0.01 – 10，步长 0.01 | 0.8 | s |

## 模型与条件

### 选定电极边界

$$
\partial_t c=D\partial_{xx}c,\quad c(x,0)=c^*,\quad c(\infty,t)=c^*,\quad D\partial_xc(0,t)=k_s c(0,t)
$$

把电极放在 x = 0，溶液在 x > 0。只计一步单电子消耗，有限速率时表面通量正比于表面浓度。完全吸收时改用 c(0,t) = 0。

### 从空间梯度读出电流

$$
\frac{c}{c^*}=\mathrm{erf}(\xi)+e^{-\xi^2}\mathrm{erfcx}(\xi+\alpha),\quad \xi=\frac{x}{2\sqrt{Dt}},\quad\alpha=k_s\sqrt{t/D}
$$

缩放余误差函数 erfcx(y) = exp(y²) erfc(y)。有限速率下 |i| = FAkₛc* erfcx(α)。图和读数统一给出电流绝对值，避免把氧化与还原的符号混淆。

### 完全吸收极限

$$
|i|=FAc^*\sqrt{\frac{D}{\pi t}},\qquad |Q|=2FAc^*\sqrt{\frac{Dt}{\pi}}
$$

α 很大时第二项趋于零。把表面浓度梯度代入法拉第定律得到 Cottrell 电流。对时间积分得到累计电荷，电极面积从 mm² 换算为 m²。

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
| 电流绝对值 | 4.7928 | μA |
| 累计电荷绝对值 | 5.85692 | μC |
| 表面浓度 | 0.220773 | mM |
| 达到扩散极限 | 92.8071 | % |
| 电荷收支偏差 | 3.55022e-6 | μC |

将溶液浓度亏损的空间积分换算成电荷，与电流的时间积分闭式进行比较。检测窗口取 10√Dt。

采用缩放函数的级数与连分式避免大参数溢出。有限速率下累计电荷在完全吸收公式上增加 FAc*D[erfcx(α)−1]/kₛ。时间轴从 0.01 s 开始以避开理想瞬时阶跃的奇点。

**适用范围**　平面半无限扩散、充足支持电解质、恒定 D、忽略搅拌和双电层充电。有限速率是单向一级边界，不含反向电荷转移。

## 动手验证

选择完全吸收，把时间从 1 s 调到 4 s，然后选择慢界面重复。

<details><summary>核对答案</summary>

完全吸收时电流减半，累计电荷翻倍。慢界面在短时间内更接近 FAkₛc*，不会严格遵循同一比例。

</details>

## 继续学习

- [循环伏安与可逆氧化还原](../cyclic-voltammetry/README.md)　把电位阶跃改成三角波
- [半直线扩散与 Duhamel 原理](../heat-reflection-duhamel/README.md)　推导半直线的镜像解
- [多孔球催化剂](../porous-catalyst/README.md)　比较表面反应与颗粒内部反应

## 参考资料

- [Chemistry LibreTexts · Chronocoulometry](https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Supplemental_Modules_%28Analytical_Chemistry%29/Analytical_Sciences_Digital_Library/Courseware/Analytical_Electrochemistry%3A_The_Basic_Concepts/04_Voltammetric_Methods/A._Basics_of_Voltammetry/01_Potential_Step_Methods/b%29_Chronocoulometry)
- [IUPAC · Cottrell equation](https://goldbook.iupac.org/terms/view/09069)
- [IUPAC · Diffusion coefficient](https://goldbook.iupac.org/terms/view/D01719)
