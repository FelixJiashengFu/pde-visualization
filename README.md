# PDE Visualization · 偏微分方程可视化

**简体中文** · [English](README.en.md) · [在线目录](https://felixjiashengfu.github.io/pde-visualization/) · [最新源码发布](https://github.com/FelixJiashengFu/pde-visualization/releases/latest) · [实验复现指南](docs/experiments/README.md)

[![CI](https://github.com/FelixJiashengFu/pde-visualization/actions/workflows/verify-topic-math.yml/badge.svg)](https://github.com/FelixJiashengFu/pde-visualization/actions/workflows/verify-topic-math.yml)
[![Release](https://img.shields.io/github/v/release/FelixJiashengFu/pde-visualization)](https://github.com/FelixJiashengFu/pde-visualization/releases/latest)
[![License](https://img.shields.io/badge/license-MIT-2f6fb0)](LICENSE)
![Offline](https://img.shields.io/badge/%E7%A6%BB%E7%BA%BF%E5%8F%AF%E7%94%A8-33%20%2F%2033-2f9d7f)

**33 个专题 · 7 个方向 · 12 个化学模型**。从一个实验问题进入偏微分方程，调节参数、追踪图像，再用守恒量、解析解或网格误差检验判断。每个专题都能单独离线运行，也有可本地重跑的核验脚本。

[进入化学模型实验室](https://felixjiashengfu.github.io/pde-visualization/?category=chemistry#topics) · [打开四模型联动实验](https://felixjiashengfu.github.io/pde-visualization/studio/) · [下载完整离线版](https://github.com/FelixJiashengFu/pde-visualization/archive/refs/heads/main.zip) · [12 组对照实验](docs/chemistry/README.md)

<a href="https://felixjiashengfu.github.io/pde-visualization/"><img src="docs/assets/atlas.png" width="1050" alt="偏微分方程实验室首页，展示可旋转的氢原子轨道概率点云和化学专题目录。"></a>

[快速开始](#快速开始) · [学习路线](#学习路线) · [专题总表](#专题总表) · [实现与验证](#实现与验证) · [贡献专题](#贡献专题) · [参考资料](#参考资料)

## 一个扩散系数，四种观测

[打开联动实验](https://felixjiashengfu.github.io/pde-visualization/studio/?D=1.6&t=1&scan=100&G=160&baseline=0.8)。将扩散系数从 0.8 调到 1.6，单位为 10⁻⁹ m²/s。保持扩散时间 1 s、扫速 100 mV/s、梯度 160 mT/m，观察同一次变化在四种方法中的表现。

<a href="https://felixjiashengfu.github.io/pde-visualization/studio/"><img src="docs/assets/studio.png" width="1050" alt="浏览器中的联动实验，基准虚线与当前实线分别对应两种扩散系数。"></a>

| 观测量 | D = 0.8 | D = 1.6 | 可以验证什么 |
| --- | ---: | ---: | --- |
| 脉冲标准差 | 50.00 μm | 64.03 μm | 展宽发生在方差上，还要计入初始宽度 |
| 计时安培电流绝对值 | 4.619 μA | 6.532 μA | 完全吸收时，电流随 √D 变化 |
| 循环伏安还原峰绝对值 | 7.211 μA | 10.20 μA | 实时数值峰与可逆理论极限的差别 |
| 单组分 ¹H 回波 | 49.05% | 24.06% | 固定 b 时，D 加倍使归一化信号变为原来的平方 |

四张图复用各专题的计算内核。可以修改单项读数来反推 D，再把参数和基准带入对应专题。以上都是指定模型的模拟值。完整初边值条件、单位换算、数值误差与适用范围见各专题及[化学实验指南](docs/chemistry/README.md)。

[![循环伏安与可逆氧化还原的实际界面](topics/cyclic-voltammetry/preview.png)](https://felixjiashengfu.github.io/pde-visualization/topics/cyclic-voltammetry/)

**试试正扫与回扫。** [在同一电势比较两条扩散层](https://felixjiashengfu.github.io/pde-visualization/topics/cyclic-voltammetry/?modelVersion=1&scan=100&D=0.8&C=1&area=3&phase=72.5&ref=100,0.8,1,3,27.5)。白色虚线是锁定的基准。再改动扫速，查看峰高、峰位和当前读数如何变化。

## 从四个实验读懂图像

<a href="docs/experiments/README.md"><img src="docs/experiments/images/fourier-cover.png" width="960" alt="傅里叶级数实际浏览器截图。方波的 80 项部分和在多个周期的跳跃旁产生超调。"></a>

图中是页面在 Chromium 中实时计算的结果。同一方波切换到 Fejér 平均后，超调消失，跳跃附近的过渡变宽。其余读数取自同一轮断网浏览器实验。图和完整读数随脚本一起保存。 [实验设置、原始读数与重新截图](docs/experiments/README.md)

| 实验 | 已复现的读数 | 入口 |
| --- | --- | --- |
| 方波的 Fourier 部分和 | $`N=80`$ 时超调约为跳跃的 **8.95%**，切换 Fejér 平均为 **0.00%** | [实验一](https://felixjiashengfu.github.io/pde-visualization/topics/fourier-series/#exp1) |
| 半直线热方程 | 同一方块初温在 $`t=0.25`$ 保留 **80.9%** 或 **100.00%** 的热量，分别对应定温和绝热端点。带源算例最后两级加密使误差缩小 **4.01 倍** | [反射实验](https://felixjiashengfu.github.io/pde-visualization/topics/heat-reflection-duhamel/#exp1) · [差分核对](https://felixjiashengfu.github.io/pde-visualization/topics/heat-reflection-duhamel/#exp3) |
| Laplace 迭代 | $`N=32`$ 时，Jacobi、Gauss–Seidel 和最优 SOR 分别在 **2,931 / 1,474 / 97 步**把相对迭代误差降到 $`10^{-6}`$ | [实验二](https://felixjiashengfu.github.io/pde-visualization/topics/laplace-iterative/#exp2) |
| KdV 二孤子 | $`k_1=2,k_2=1`$ 时，页面有限时间窗口拟合的快、慢孤子相移约 **+1.094 / −2.188** | [相位移动](https://felixjiashengfu.github.io/pde-visualization/topics/kdv-soliton/#structure) |

## 快速开始

### 浏览与分享

1. 打开 [GitHub Pages 在线目录](https://felixjiashengfu.github.io/pde-visualization/)。从分类进入专题，或用方程名、缩写和方法名搜索，比如 `Crank Nicolson`、`CFL`、`格林函数`。目录地址会保存当前关键词和分类，可直接分享筛选结果。
2. 先看问题的定义域、初始条件和边界条件。一次只改一个参数，比较曲线、图例和下方读数。页面内的节标题链接可以直接分享一个实验。
3. 化学实验可锁定基准，复制参数链接，或导出 CSV、PNG 和可重新导入的 JSON。其余专题建议随链接记录参数、初边值、网格和终止时间。
4. 按 `/` 搜索专题，按 Esc 关闭切换窗口。首页可查看收藏与最近浏览，记录只保存在本机浏览器。独立下载的文件可能不共享浏览记录。

### 本地与离线

解压后可在本地目录点击“文件位置”找到已保存的专题。在线版 33 个专题都可通过目录卡片的“下载 HTML”保存为单文件，下载后断网也能打开。二维图使用 Canvas，部分三维实验需要 WebGL。公式包含原生 MathML 时，请使用支持它的现代浏览器。推荐使用当前版 Chromium、Firefox 或 Safari。网页在浏览器本地计算。

```bash
git clone https://github.com/FelixJiashengFu/pde-visualization.git
cd pde-visualization
python3 -m http.server 4173 --bind 127.0.0.1
```

打开 `http://127.0.0.1:4173/`，也可直接双击根目录或专题目录里的 `index.html`。需要锁定旧版时，从 [v1.0.0 发布页](https://github.com/FelixJiashengFu/pde-visualization/releases/tag/v1.0.0) 下载 Source code ZIP/TAR。旧标签有 19 个可完整离线运行的专题。在线站点由 GitHub Pages 发布，内容以部署到站点的提交为准。

| 遇到的现象 | 排查方法 |
| --- | --- |
| 下载后显示 GitHub 文件预览 | 用文件的 **Raw** 链接保存 `index.html`，再从本地浏览器打开 |
| 公式显示为待排版内容或缺字 | 确认拿到同一提交的发布用 `topics/<slug>/index.html`，并用当前版浏览器打开 |
| 3D 图无法启动 | 检查浏览器的硬件加速或 WebGL 设置，继续用该专题提供的二维实验和正文 |
| 修改参数后画面保持不动 | 先看控制器是否处于暂停、终止时间或等待重新计算的状态，再检查浏览器是否允许 JavaScript |
| 网格细化后差异仍明显 | 同时记录时间步长、边界、比较范数和参考解。先判断误差来自时空离散、有限域截断，还是迭代尚未达到容限 |

## 学习路线

| 路线 | 推荐顺序 | 可以带走的判断方法 |
| --- | --- | --- |
| 化学传质 | [可逆反应](topics/reaction-diffusion/README.md) → [酸碱前沿](topics/acid-base-front/README.md) → [催化颗粒](topics/porous-catalyst/README.md) | 对比反应物转化、局部电中性和扩散限制 |
| 电化学界面 | [离子迁移](topics/nernst-planck/README.md) → [双电层](topics/double-layer/README.md) → [计时安培](topics/cottrell/README.md) → [循环伏安](topics/cyclic-voltammetry/README.md) | 从给定电场到平衡电势，再考察电极通量 |
| 分离与谱学 | [色谱](topics/chromatography/README.md) → [扩散 NMR](topics/diffusion-nmr/README.md) → [Morse 势](topics/morse-oscillator/README.md) | 判断何时该读峰宽、回波衰减或能级间隔 |
| 量子与材料 | [圆形鼓面](topics/circle-drum/README.md) → [氢原子](topics/hydrogen-orbitals/README.md) → [斑图](topics/turing-patterns/README.md) → [相分离](topics/cahn-hilliard/README.md) | 辨别本征模态的节点、反应斑图和守恒相场 |
| 从边界条件出发 | [傅里叶级数](topics/fourier-series/README.md) → [热方程](topics/heat-equation/README.md) → [反射与 Duhamel](topics/heat-reflection-duhamel/README.md) | 奇偶延拓如何兑现端点条件，热量怎样随边界通量变化 |
| 从传播速度出发 | [一阶特征线](topics/first-order-characteristics/README.md) → [d'Alembert](topics/wave-dalembert/README.md) → [Huygens](topics/wave-huygens/README.md) → [Burgers](topics/burgers-equation/README.md) | 用依赖域判断何时收到信号，用通量跳跃条件判定冲击波速 |
| 从边值问题出发 | [调和函数](topics/harmonic-functions/README.md) → [Poisson 与格林函数](topics/poisson-green/README.md) → [弱解与 Sobolev](topics/weak-solutions-sobolev/README.md) | 比较点态公式、边界积分与弱形式各自需要的正则性 |
| 从计算误差出发 | [数值稳定性](topics/numerical-schemes/README.md) → [Laplace 迭代](topics/laplace-iterative/README.md) → [KdV](topics/kdv-soliton/README.md) | 分辨放大因子、数值相位、残差、误差和守恒量漂移 |

适合有微积分与常微分方程基础的读者。顺序可以按课程调整。复习时建议对同一问题先写出可检验的预期，再用图查条件、用数值核对数量级。

## 专题总表

共收录 **33 个专题**，按主要教学目标分为 7 类。类别是目录导航。数值计数是脚本内的断言数，包含部分结构检查。完整专题都可以下载到本地后直接使用。

### 化学模型实验室（12）

| 专题 | 观测与方法 | 核验 | 入口 |
| --- | --- | --- | --- |
| **C01 · 可逆反应与扩散** | 脉冲一边扩散一边转化，测量峰宽和反应物总量，分开判断快慢。 | [质量积分与二阶矩](topics/reaction-diffusion/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/reaction-diffusion/) · [说明](topics/reaction-diffusion/README.md) |
| **C02 · 酸碱中和前沿** | 两股强酸强碱相遇，跟踪中性点和指示剂变色区，读出局部 pH。 | [电荷平衡与中性点](topics/acid-base-front/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/acid-base-front/) · [说明](topics/acid-base-front/README.md) |
| **C03 · 多孔球催化剂** | 剖开球形颗粒，比较表面和球心的浓度，找出控制有效因子的尺度。 | [球壳积分与表面通量](topics/porous-catalyst/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/porous-catalyst/) · [说明](topics/porous-catalyst/README.md) |
| **C04 · 离子迁移与扩散** | 改变电场或离子电荷，观察离子在阻挡壁附近富集，检查总量与通量。 | [零通量平衡与时间加密](topics/nernst-planck/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/nernst-planck/) · [说明](topics/nernst-planck/README.md) |
| **C05 · 扩散双电层** | 改变盐浓度和表面电势，对比非线性电势与 Debye–Hückel 近似。 | [电中性与微分电容](topics/double-layer/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/double-layer/) · [说明](topics/double-layer/README.md) |
| **C06 · 电位阶跃与计时安培** | 将电极附近的浓度梯度换成电流，检验 Cottrell 定律与有限速率修正。 | [物质亏损与法拉第电荷](topics/cottrell/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/cottrell/) · [说明](topics/cottrell/README.md) |
| **C07 · 循环伏安与可逆氧化还原** | 扫描电势并反向，追踪扩散层的记忆如何产生峰电流与峰间距。 | [理论峰高与电势加密](topics/cyclic-voltammetry/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/cyclic-voltammetry/) · [说明](topics/cyclic-voltammetry/README.md) |
| **C08 · 色谱迁移与峰分离** | 沿色谱柱追踪两个样品带，把柱内展宽、保留时间和分离度联系起来。 | [首达概率、均值与方差](topics/chromatography/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/chromatography/) · [说明](topics/chromatography/README.md) |
| **C09 · 脉冲梯度扩散 NMR** | 改变一对梯度脉冲的宽度和间隔，追踪相位复聚与回波衰减。 | [波数平方积分](topics/diffusion-nmr/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/diffusion-nmr/) · [说明](topics/diffusion-nmr/README.md) |
| **C10 · 氢原子轨道** | 旋转穿过原子核的截面，区分波函数符号、电子密度与径向概率。 | [径向与球谐归一化](topics/hydrogen-orbitals/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/hydrogen-orbitals/) · [说明](topics/hydrogen-orbitals/README.md) |
| **C11 · Morse 势与分子振动** | 替换同位素，在势阱里比较束缚态和跃迁波数，测量非谐性。 | [Sturm 计数与网格加密](topics/morse-oscillator/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/morse-oscillator/) · [说明](topics/morse-oscillator/README.md) |
| **C12 · 二元混合物相分离** | 从微小涨落长出两相界面，比较组成守恒和自由能的变化。 | [离散增长率与能量耗散](topics/cahn-hilliard/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/cahn-hilliard/) · [说明](topics/cahn-hilliard/README.md) |

### 双曲型 · 波动与振动（6）

| 专题 | 方程与内容 | 验证 | 入口 |
| --- | --- | --- | --- |
| **受摩擦阻尼的弦** | `u_tt = a²u_xx − cu_t + f`，弦振动、能量递减、唯一性与稳定性 | [23/23](topics/damped-wave/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/damped-wave/) · [说明](topics/damped-wave/README.md) |
| **Maxwell 与 Euler 方程组** | 电磁波、声波与非线性守恒律，FDTD 介质板、HLL 激波管及 17 个交互实验 | [51/51](topics/maxwell-euler/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/maxwell-euler/) · [说明](topics/maxwell-euler/README.md) |
| **波动方程：d'Alembert 与特征线** | `u_tt = c²u_xx`，行波分解、特征线与依赖域、有限弦镜像反射与能量守恒 | [12/12](topics/wave-dalembert/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/wave-dalembert/) · [说明](topics/wave-dalembert/README.md) |
| **圆形鼓面：Bessel 模态与节线** | `uₜₜ = c²Δu`，单位圆盘、`J_m` 零点、节圆与节径、圆膜频率比 | [22/22](topics/circle-drum/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/circle-drum/) · [说明](topics/circle-drum/README.md) |
| **一阶方程与特征线** | `uₜ + c uₓ = f`，特征线、变系数、冲击时刻 `t*`、Rankine–Hugoniot 速度与 Lax 熵条件 | [24/24](topics/first-order-characteristics/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/first-order-characteristics/) · [说明](topics/first-order-characteristics/README.md) |
| **二维与三维波动：Huygens 原理** | `u = f(r − ct)/r`，二维拖尾、三维干净通过、CFL 稳定界与能量 | [28/28](topics/wave-huygens/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/wave-huygens/) · [说明](topics/wave-huygens/README.md) |

### 抛物型 · 热与扩散（3）

| 专题 | 方程与内容 | 验证 | 入口 |
| --- | --- | --- | --- |
| **热方程：分离变量、热核与差分稳定性** | `u_t = k u_xx`，模态衰减、热核卷积与无穷传播速度、显式差分 `r ≤ ½` | [15/15](topics/heat-equation/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/heat-equation/) · [说明](topics/heat-equation/README.md) |
| **Fisher–KPP 反应扩散** | `uₜ = Duₓₓ + ru(1−u)`，行波、`c* = 2√(Dr)`、显式差分测速与最大值原理 | [28/28](topics/fisher-kpp/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/fisher-kpp/) · [说明](topics/fisher-kpp/README.md) |
| **半直线与带源的扩散：反射法与 Duhamel 原理** | `x>0` 上 `u_t = u_xx + f`，奇 / 偶延拓给出 Dirichlet / Neumann 端点、热源切片叠加、Crank–Nicolson 对拍 `O(h²)` | [34/34](topics/heat-reflection-duhamel/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/heat-reflection-duhamel/) · [说明](topics/heat-reflection-duhamel/README.md) |

### 椭圆型 · 势场与平衡（5）

| 专题 | 方程与内容 | 验证 | 入口 |
| --- | --- | --- | --- |
| **调和函数：矩形与长方体** | `Δu = 0`，Strauss 6.1–6.2、分离变量、边界模态衰减和最大值原理，三维实验使用 WebGL | [边界条件、四阶差分残差与结构检查](topics/laplace-rectangles-cuboids/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/laplace-rectangles-cuboids/) · [说明](topics/laplace-rectangles-cuboids/README.md) |
| **调和函数：从边界到内部** | `Δu = 0`，Poisson 公式、平均值性质、强最大值原理、Green 恒等式与能量 | [15/15](topics/harmonic-functions/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/harmonic-functions/) · [说明](topics/harmonic-functions/README.md) |
| **Hopf 最大值原理** | `Δu ≥ 0`，边界点引理、障碍函数与外法向导数 | [10/10](topics/hopf-maximum-principle/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/hopf-maximum-principle/) · [说明](topics/hopf-maximum-principle/README.md) |
| **Poisson 方程：基本解、格林函数与镜像法** | `Δu = f`，半平面／圆盘／球镜像、矩形级数格林函数、五点差分 `O(h²)` | [36/36](topics/poisson-green/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/poisson-green/) · [说明](topics/poisson-green/README.md) |
| **弱解与 Sobolev 空间** | `−u'' = f`，弱导数、弱形式、Lax–Milgram、Galerkin 有限元收敛阶 `O(h)`/`O(h²)`、Poincaré 常数 | [15/15](topics/weak-solutions-sobolev/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/weak-solutions-sobolev/) · [说明](topics/weak-solutions-sobolev/README.md) |

### 非线性与耦合（3）

| 专题 | 方程与内容 | 验证 | 入口 |
| --- | --- | --- | --- |
| **Burgers 方程：激波形成与粘性平滑** | `uₜ + uuₓ = νuₓₓ`，特征线交叠、Cole–Hopf 激波、有限体积网格收敛 | [22/22](topics/burgers-equation/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/burgers-equation/) · [说明](topics/burgers-equation/README.md) |
| **KdV 方程：孤立子与二孤子碰撞** | `uₜ + 6uuₓ + uₓₓₓ = 0`，单孤子、Hirota 二孤子、碰撞相移与守恒量 | [28/28](topics/kdv-soliton/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/kdv-soliton/) · [说明](topics/kdv-soliton/README.md) |
| **Turing 斑图：Gray–Scott 反应扩散** | 两物种线性失稳、色散关系、`(F,k)` 参数相图（教学示意）与二维斑图 | [39/39](topics/turing-patterns/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/turing-patterns/) · [说明](topics/turing-patterns/README.md) |

### 分析工具 · 级数与收敛（2）

| 专题 | 方程与内容 | 验证 | 入口 |
| --- | --- | --- | --- |
| **幂级数同径图解** | `Σaₙzⁿ` 与其逐项积分、逐项求导收敛半径相同，比值判别法，水墨风格 | [27/27](topics/power-series-radius/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/power-series-radius/) · [说明](topics/power-series-radius/README.md) |
| **傅里叶级数：部分和与 Gibbs 现象** | 正弦／余弦／完整级数与延拓，Gibbs 超调、Fejér 平均、系数衰减与光滑性、Parseval | [16/16](topics/fourier-series/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/fourier-series/) · [说明](topics/fourier-series/README.md) |

### 数值方法 · 稳定性与求解（2）

| 专题 | 方程与内容 | 验证 | 入口 |
| --- | --- | --- | --- |
| **数值稳定性与色散** | `\|G(θ)\| ≤ 1`，FTCS、迎风、中心、Lax–Wendroff、Crank–Nicolson、波动格式与数值相速度 | [33/33](topics/numerical-schemes/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/numerical-schemes/) · [说明](topics/numerical-schemes/README.md) |
| **Laplace 方程的迭代解法** | 五点差分，`ρ_J = cos πh`、`ρ_GS = ρ_J²`、SOR 最优 `ω`，收敛曲线与网格依赖 | [27/27](topics/laplace-iterative/source/verify.cjs) | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/laplace-iterative/) · [说明](topics/laplace-iterative/README.md) |

## 实现与验证

```mermaid
flowchart LR
    A["根目录 index.html<br/>分类、搜索和链接"] --> B["专题 index.html<br/>页面、控件与单页资源"]
    S["专题源码<br/>内嵌脚本或 source/ 构建入口"] --> B
    B --> V["专题 verify.cjs<br/>数值结果和页面结构"]
    S --> P["构建一致性检查<br/>重新生成并对比分发页"]
    A --> C["目录与文档一致性检查"]
    B --> D["Chromium 离线浏览器检查<br/>真实页面和控件"]
    V --> CI["GitHub Actions"]
    P --> CI
    C --> CI
    D --> CI
```

第三方库、数学内核和控件均随单页打包。首页、共用导航和化学页面由 [site/](site/README.md) 生成。原专题仍按各自的 `source/` 说明维护。修改之后运行 `npm run build` 完成统一打包。模拟与核验使用的实现因专题而异。部分脚本从发布页提取数学内核，部分调用独立验证器并检查发布页结构。

```bash
# 更新目录、统一导航、化学模型和联动实验，无需安装 npm 依赖
npm run build

# 单专题，Node.js，无需 npm 安装
node topics/heat-equation/source/verify.cjs

# 全部专题的数学检查
node scripts/verify.mjs --math

# 与 CI 一样检查目录、数学和构建产物，需要 Node.js 与 Python 3
node scripts/verify.mjs

# 浏览器检查，首次运行需安装 Chromium
npm ci
npx playwright install chromium
npm run test:browser
```

CI 使用 Node.js 24 和 Python 3.12。在 Linux 上缺少 Chromium 系统依赖时可运行 `npx playwright install --with-deps chromium`。也可用 `CHROME_EXECUTABLE` 指向已安装的 Chromium。命令失败返回非零状态。[GitHub Actions 工作流](.github/workflows/verify-topic-math.yml)

| 要验证的问题 | 怎么查 | 例子 |
| --- | --- | --- |
| 公式是否自洽 | 检查边界、初值、抽样残差、恒等式或独立闭式 | [圆膜 Bessel 零点](topics/circle-drum/source/verify.cjs) · [半直线镜像与热量平衡](topics/heat-reflection-duhamel/source/verify.cjs) |
| 格式是否收敛 | 固定模型与终止时间，改变网格尺度，记录误差与拟合斜率 | [差分稳定性与色散](topics/numerical-schemes/source/verify.cjs) · [弱解与 Galerkin](topics/weak-solutions-sobolev/source/verify.cjs) |
| 守恒或耗散是否符合模型 | 比较同一初值的量随时间的演化，并先确认边界项 | [阻尼弦能量](topics/damped-wave/source/verify.cjs) · [KdV 守恒量](topics/kdv-soliton/source/verify.cjs) |
| 分发文件是否仍可用 | 检查目录注册链接及生成页一致性，在 Chromium 关闭网络后加载专题并检查代表性交互 | [脚本目录](scripts/) · [CI 配置](.github/workflows/verify-topic-math.yml) |

测试规模由专题的域、初边值条件和网格决定。检查通过意味着给定设置下满足断言及其容差。课内公式的成立条件、算法的稳定区和参考解的误差仍应随结果一并引用。以 Gray–Scott 为例，相图承担导航与教学对比的作用，特定参数下的空间斑图由实时数值演化生成。

### 读数的含义

| 标签 | 如何解读 |
| --- | --- |
| 解析解 | 来自闭式、级数或积分公式。页面计算可能需要截断级数或数值积分，例如半直线带源解的时间积分。 |
| 数值解 | 来自指定网格和时间步长。固定终止时间做网格加密，才能把步长效应与随时间的演化区分开。 |
| 残差 | 将当前近似代回连续或离散方程的差。Laplace 迭代页的残差针对网格方程，和连续解的距离还受离散误差影响。 |
| 参考量与示意图 | 理论稳定界、参考斜率和相图用于辅助读图。对比时记下实际误差、终止时间与参数范围。 |

### 文件位置

```text
index.html                           目录、分类与搜索（生成）
studio/index.html                    四模型联动实验台（生成）
site/                                目录数据、导航、绘图、导出与构建模板
docs/chemistry/                      化学模型指南与可导入的对照实验
topics/<slug>/index.html             可下载的交互专题
topics/<slug>/README.md              模型、控件、方法、边界与限制
topics/<slug>/source/README.md       源码、构建方式与核验说明
topics/<slug>/source/verify.cjs      Node.js 核验入口
docs/experiments/                   实际截图、读数与再生成脚本
scripts/                            目录检查、构建核对与浏览器检查
.github/workflows/                  GitHub Actions
```

## 贡献专题

- 在 `topics/<slug>/` 放置发布页 `index.html`、`preview.png`、专题说明以及 `source/verify.cjs`。稳定使用小写短横线命名。带构建脚本时同步提交模板、构建配置和生成页。
- 在 [site/catalog.json](site/catalog.json) 登记分类、关键词和关联专题，更新两份 README。执行 `npm run build` 生成页面，`npm run capture` 可在 Chromium 里重拍首页、联动台和化学专题，保存对照 JSON。
- 说明区域和维数、方程符号与符号约定、初边值条件、网格与时间步长、参考解及误差定义。对滑块提供可读标签，在图下给出轴、颜色和当前读数。
- 给出至少一个可以独立复算的检验。可从边界、已知闭式、网格收敛、质量或能量平衡选取。说明容差来自截断、误差估计或浮点精度中的哪一项。
- 从本地单文件和 HTTP 子路径检查导航、键盘操作、移动端和断网加载。提交前执行上面的数学、构建与浏览器检查。

## 参考资料

- 化学模型的参考资料、数值方法和假设随各专题提供。可从 [IUPAC Cottrell 方程](https://goldbook.iupac.org/terms/view/09069)、[IUPAC Randles–Ševčík 方程](https://goldbook.iupac.org/terms/view/09143) 和 [NIST FiPy 二维相分离示例](https://pages.nist.gov/fipy/en/master/generated/examples.cahnHilliard.mesh2D.html) 开始核对。
- 一阶、波动、扩散和椭圆方程的课程背景。 [MIT OpenCourseWare 18.303 · Linear Partial Differential Equations](https://ocw.mit.edu/courses/18-303-linear-partial-differential-equations-fall-2006/)
- 圆膜模态用到的 Bessel 函数零点及其性质。 [NIST DLMF §10.21 · Zeros](https://dlmf.nist.gov/10.21)
- 插值、求根、时间推进、PDE 离散与迭代方案。 [Driscoll & Braun · Fundamentals of Numerical Computation](https://fncbook.com/)
- 标量与系统守恒律中的 Riemann 问题、熵解与有限体积通量。 [Ketcheson, LeVeque & del Razo · Riemann Problems and Jupyter Solutions](https://www.clawpack.org/riemann_book/html/Index.html)
- Fisher–KPP 在临界指数尾部下的前沿位置修正。专题配合这篇 2025 年论文说明最小波速与对数位移是两种不同的渐近读数。 [Alfaro、Giletti 与 Xiao · The Bramson correction in the Fisher–KPP equation — from delay to advance](https://doi.org/10.1007/s00208-025-03231-5)
- 大型稀疏离散系统中，经典迭代与预条件方法的工程背景。 [PETSc · KSP 手册](https://petsc.org/release/manual/ksp/)

## 许可证

项目原创内容采用 [MIT](LICENSE)。第三方资源沿用其各自的许可证。

| 依赖 | 用途 | 许可证 |
| --- | --- | --- |
| MathJax 3.2.2 | 阻尼弦、Maxwell–Euler 的内嵌公式运行时 | Apache-2.0 · [阻尼弦](topics/damped-wave/source/mathjax/LICENSE) · [Maxwell–Euler](topics/maxwell-euler/source/mathjax/LICENSE) |
| KaTeX 0.16.9 | Hopf 页公式，矩形与长方体、幂级数及化学页的构建期 MathML 转换 | [MIT](topics/hopf-maximum-principle/source/vendor/KATEX-LICENSE.txt) |
| Three.js r128 | Hopf 页三维可视化 | [MIT](topics/hopf-maximum-principle/source/vendor/THREE-LICENSE.txt) |
| Three.js r160 与 OrbitControls | 矩形与长方体页三维可视化 | [MIT](topics/laplace-rectangles-cuboids/source/vendor/THREE-LICENSE.txt) |
