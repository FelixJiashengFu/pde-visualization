# PDE Visualization

交互式偏微分方程可视化专题库。与 [NMR-Graph](https://github.com/FelixJiashengFu/NMR-Graph) 一样，根目录的 [专题目录](index.html)负责分类和导航；每个专题放在 `topics/<slug>/` 下。专题的 `index.html` 是可独立打开的单文件网页，`source/` 保存验证材料。多数专题可离线使用；Strauss 6.1–6.2 专题首次打开需联网加载 Three.js 和 MathJax。

在线阅读：<https://felixjiashengfu.github.io/pde-visualization/>

## 专题

| 分类 | 专题 | 方程与内容 | 入口 |
| --- | --- | --- | --- |
| 双曲型 · 波动与振动 | 受摩擦阻尼的弦 | `u_tt = a²u_xx − cu_t + f`；弦振动、能量递减、唯一性与稳定性 | [打开交互页](topics/damped-wave/index.html) · [说明](topics/damped-wave/README.md) |
| 双曲型 · 波动与振动 | Maxwell 与 Euler 方程组 | 电磁波、声波与非线性守恒律；FDTD 介质板、HLL 激波管及 17 个交互实验 | [打开交互页](topics/maxwell-euler/index.html) · [说明](topics/maxwell-euler/README.md) |
| 双曲型 · 波动与振动 | 波动方程：d'Alembert 与特征线 | `u_tt = c²u_xx`；行波分解、特征线与依赖域、有限弦镜像反射与能量守恒 | [打开交互页](topics/wave-dalembert/index.html) · [说明](topics/wave-dalembert/README.md) |
| 双曲型 · 波动与振动 | 圆形鼓面：Bessel 模态与节线 | `uₜₜ=c²Δu`；单位圆盘、`J_m` 零点、节圆与节径、圆膜频率比 | [打开交互页](topics/circle-drum/index.html) · [说明](topics/circle-drum/README.md) |
| 双曲型 · 波动与振动 | 一阶方程与特征线：输运、源项与冲击 | `uₜ+c uₓ=f`；特征线、变系数、冲击时刻 `t*`、Rankine–Hugoniot 速度与 Lax 熵条件 | [打开交互页](topics/first-order-characteristics/index.html) · [说明](topics/first-order-characteristics/README.md) |
| 双曲型 · 波动与振动 | 二维与三维波动：Huygens 原理与柱面波的尾巴 | `u=f(r−ct)/r`；二维拖尾、三维干净通过、CFL 稳定界与能量 | [打开交互页](topics/wave-huygens/index.html) · [说明](topics/wave-huygens/README.md) |
| 抛物型 · 热与扩散 | 热方程：分离变量、热核与差分稳定性 | `u_t = k u_xx`；模态衰减、热核卷积与无穷传播速度、显式差分 `r ≤ ½` | [打开交互页](topics/heat-equation/index.html) · [说明](topics/heat-equation/README.md) |
| 抛物型 · 热与扩散 | Fisher–KPP 反应扩散：行波前沿与最小波速 | `uₜ=Duₓₓ+ru(1−u)`；行波、`c*=2√(Dr)`、显式差分测速与最大值原理 | [打开交互页](topics/fisher-kpp/index.html) · [说明](topics/fisher-kpp/README.md) |
| 椭圆型 · 势场与平衡 | 调和函数：矩形与长方体 | `Δu=0`；Strauss 6.1–6.2、分离变量、边界模态衰减和最大值原理；需联网加载 3D 与公式库 | [打开交互页](topics/laplace-rectangles-cuboids/index.html) · [说明](topics/laplace-rectangles-cuboids/README.md) |
| 椭圆型 · 势场与平衡 | 调和函数：从边界到内部 | `Δu=0`；Poisson 公式、平均值性质、强最大值原理、Green 恒等式与能量 | [打开交互页](topics/harmonic-functions/index.html) · [说明](topics/harmonic-functions/README.md) |
| 椭圆型 · 势场与平衡 | Hopf 最大值原理 | `Δu ≥ 0`；边界点引理、障碍函数与外法向导数 | [打开交互页](topics/hopf-maximum-principle/index.html) · [说明](topics/hopf-maximum-principle/README.md) |
| 椭圆型 · 势场与平衡 | Poisson 方程：基本解、格林函数与镜像法 | `Δu=f`；基本解、半平面／圆盘／球镜像、矩形级数格林函数、五点差分 `O(h²)` | [打开交互页](topics/poisson-green/index.html) · [说明](topics/poisson-green/README.md) |
| 椭圆型 · 势场与平衡 | 弱解与 Sobolev 空间：变分法与存在性 | `−u''=f`；弱导数、弱形式、Lax–Milgram 定理、Galerkin 有限元收敛阶 `O(h)`/`O(h²)`、Poincaré 常数与离散特征值 | [打开交互页](topics/weak-solutions-sobolev/index.html) · [说明](topics/weak-solutions-sobolev/README.md) |
| 非线性与耦合 | Burgers 方程：激波形成与粘性平滑 | `uₜ+uuₓ=νuₓₓ`；特征线交叠、Cole–Hopf 激波、有限体积网格收敛 | [打开交互页](topics/burgers-equation/index.html) · [说明](topics/burgers-equation/README.md) |
| 非线性与耦合 | KdV 方程：孤立子、二孤子碰撞与守恒量 | `uₜ+6uuₓ+uₓₓₓ=0`；单孤子、Hirota 二孤子、碰撞相移与守恒量 | [打开交互页](topics/kdv-soliton/index.html) · [说明](topics/kdv-soliton/README.md) |
| 非线性与耦合 | Turing 斑图：Gray–Scott 反应扩散与图灵失稳 | Gray–Scott；两物种线性失稳、色散关系、`(F,k)` 参数相图与二维斑图（相图为教学示意） | [打开交互页](topics/turing-patterns/index.html) · [说明](topics/turing-patterns/README.md) |
| 分析工具 · 级数与收敛 | 幂级数同径图解 | `Σaₙzⁿ` 与其逐项积分、逐项求导的收敛半径相同；比值判别法、水墨风格交互图；需联网加载公式库与字体 | [打开交互页](topics/power-series-radius/index.html) · [说明](topics/power-series-radius/README.md) |
| 分析工具 · 级数与收敛 | 傅里叶级数：部分和与 Gibbs 现象 | 正弦／余弦／完整级数与延拓；Gibbs 超调、Fejér 平均、系数衰减与光滑性、Parseval | [打开交互页](topics/fourier-series/index.html) · [说明](topics/fourier-series/README.md) |
| 数值方法 · 稳定性与求解 | 数值稳定性与色散：von Neumann 判据、CFL 与相位误差 | `|G(θ)|≤1`；FTCS、迎风、中心、Lax–Wendroff、Crank–Nicolson、波动格式与数值相速度 | [打开交互页](topics/numerical-schemes/index.html) · [说明](topics/numerical-schemes/README.md) |
| 数值方法 · 稳定性与求解 | Laplace 方程的迭代解法：Jacobi、Gauss–Seidel、SOR 与谱半径 | 五点差分；`ρ_J=cos πh`、`ρ_GS=ρ_J²`、SOR 最优 `ω`，收敛曲线与网格依赖 | [打开交互页](topics/laplace-iterative/index.html) · [说明](topics/laplace-iterative/README.md) |

目前收录 20 个专题。分类方向：**双曲型（波动与振动）**、**抛物型（热传导与扩散）**、**椭圆型（势场与平衡）**、**非线性与耦合方程**、**分析工具（级数与收敛）**、**数值方法（稳定性与求解）**；分类表示专题的主要教学主题，必要时可在说明中标出跨类性质。

## 仓库结构

```text
pde-visualization/
├── index.html                         # 全部专题的分类入口
├── README.md                          # 专题索引与新增规则
└── topics/
    ├── burgers-equation/
    │   ├── index.html                 # Burgers 方程单文件交互页（离线）
    │   ├── preview.png
    │   ├── README.md
    │   └── source/                    # 数学与结构验证脚本
    ├── circle-drum/
    │   ├── index.html                 # 单文件交互页（离线）
    │   ├── preview.png                # 专题预览图
    │   ├── README.md                  # 专题说明
    │   └── source/                    # Bessel 内核与验证脚本
    ├── damped-wave/
    │   ├── index.html                 # 可离线打开的单文件交互页
    │   ├── preview.png                # 专题预览图
    │   ├── README.md                  # 专题范围与使用说明
    │   └── source/                    # 可编辑网页、数值内核、图像和验证脚本
    ├── first-order-characteristics/
    │   ├── index.html                 # 单文件交互页（离线）
    │   ├── preview.png                # 专题预览图
    │   ├── README.md                  # 专题说明
    │   └── source/                    # 特征线内核与验证脚本
    ├── fisher-kpp/
    │   ├── index.html                 # 单文件交互页（离线）
    │   ├── preview.png                # 专题预览图
    │   ├── README.md                  # 专题说明
    │   └── source/                    # 行波与测速验证脚本
    ├── fourier-series/
    │   ├── index.html                 # 傅里叶级数单文件交互页（离线）
    │   ├── preview.png
    │   ├── README.md
    │   └── source/                    # 数值验证脚本
    ├── harmonic-functions/
    │   ├── index.html                 # 带符号与图形注解的离线动态教材
    │   ├── preview.png
    │   ├── README.md
    │   └── source/                    # 网页源码、构建与数学／浏览器验证
    ├── heat-equation/
    │   ├── index.html                 # 热方程单文件交互页（离线）
    │   ├── preview.png
    │   ├── README.md
    │   └── source/                    # 数值验证脚本
    ├── hopf-maximum-principle/
    │   ├── index.html                 # 内嵌脚本与字体的离线单文件页
    │   ├── preview.png                # 专题示意预览图
    │   ├── README.md                  # 定理、交互参数与适用范围
    │   └── source/                    # 可编辑网页、构建脚本与依赖许可证
    ├── kdv-soliton/
    │   ├── index.html                 # 单文件交互页（离线）
    │   ├── preview.png                # 专题预览图
    │   ├── README.md                  # 专题说明
    │   └── source/                    # 孤子与守恒量验证脚本
    ├── laplace-iterative/
    │   ├── index.html                 # 单文件交互页（离线）
    │   ├── preview.png                # 专题预览图
    │   ├── README.md                  # 专题说明
    │   └── source/                    # 谱半径与收敛验证脚本
    ├── laplace-rectangles-cuboids/
    │   ├── index.html                 # Strauss 6.1–6.2 单文件交互页；需联网加载库
    │   ├── preview.png
    │   ├── README.md
    │   └── source/                    # 数学／结构验证与预览图生成脚本
    ├── maxwell-euler/
    │   ├── index.html                 # 内嵌 MathJax 的离线单文件页
    │   ├── preview.png                # 专题预览图
    │   ├── README.md                  # 方程、条件、数值方法与适用范围
    │   └── source/                    # 可编辑项目、图像与验证脚本
    ├── numerical-schemes/
    │   ├── index.html                 # 单文件交互页（离线）
    │   ├── preview.png                # 专题预览图
    │   ├── README.md                  # 专题说明
    │   └── source/                    # 放大因子与收敛验证脚本
    ├── poisson-green/
    │   ├── index.html                 # 单文件交互页（离线）
    │   ├── preview.png                # 专题预览图
    │   ├── README.md                  # 专题说明
    │   └── source/                    # 格林函数与差分验证脚本
    ├── power-series-radius/
    │   ├── index.html                 # 水墨风格单文件页；需联网加载 MathJax 与字体
    │   ├── preview.png
    │   ├── README.md                  # 命题、证明思路、读图说明与适用范围
    │   └── source/                    # 数值核对脚本
    ├── turing-patterns/
    │   ├── index.html                 # 单文件交互页（离线）
    │   ├── preview.png                # 专题预览图
    │   ├── README.md                  # 专题说明
    │   └── source/                    # 色散关系与斑图验证脚本
    ├── wave-dalembert/
    │   ├── index.html                 # 波动方程 d'Alembert 单文件交互页（离线）
    │   ├── preview.png
    │   ├── README.md
    │   └── source/                    # 数值验证脚本
    ├── wave-huygens/
    │   ├── index.html                 # 单文件交互页（离线）
    │   ├── preview.png                # 专题预览图
    │   ├── README.md                  # 专题说明
    │   └── source/                    # Huygens 数值验证脚本
    └── weak-solutions-sobolev/
        ├── index.html                 # 单文件交互页（离线）
        ├── preview.png                # 专题预览图
        ├── README.md                  # 专题说明
        └── source/                    # 有限元收敛与弱导数残差验证脚本
```

## 今后新增专题

1. 在 `topics/` 下建立简短、稳定、全小写的目录，例如 `topics/heat-equation/`。
2. 将可独立打开的单文件网页放在该目录的 `index.html`；源码、图片和数据放在本专题的 `source/`，避免依赖其他专题的文件。若需联网加载外部库，在专题目录卡片和说明中明确标注。
3. 在专题 `README.md` 写明方程、区域、初边值条件、交互参数、数值方法、适用范围和验证方式。区分精确结论、数值近似与教学示意。
4. 在根目录 `index.html` 的相应分类加入专题卡片，同时更新上面的专题表和数量。
5. 教学网页提供数学符号的中文注解、公式读法与成立条件；交互图解释点线颜色、坐标轴和单位，并随参数更新当前状态说明。关键说明直接可见，区分教学示意、数值近似与严格证明。

阻尼波动方程专题已通过 18 项数值检查。重跑与重建命令见其 [源码说明](topics/damped-wave/source/README.md)。
调和函数专题已通过 12 项独立数学检查与离线浏览器检查，见其 [源码说明](topics/harmonic-functions/source/README.md)。
Strauss 6.1–6.2 专题已通过脚本语法、边界条件、四阶差分残差与页面结构检查，见其 [验证脚本](topics/laplace-rectangles-cuboids/source/verify.cjs)。
Maxwell 与 Euler 专题已通过 47 项数值检查、重建及单文件结构检查，见其 [源码说明](topics/maxwell-euler/source/README.md)。
幂级数同径专题已通过 27 项数值检查，见其 [验证脚本](topics/power-series-radius/source/verify.cjs)。
热方程专题已通过 15 项数值检查，见其 [验证脚本](topics/heat-equation/source/verify.cjs)。
波动方程 d'Alembert 专题已通过 12 项数值检查，见其 [验证脚本](topics/wave-dalembert/source/verify.cjs)。
傅里叶级数专题已通过 13 项数值检查，见其 [验证脚本](topics/fourier-series/source/verify.cjs)。
Burgers 方程专题已通过 22 项数学与结构检查，见其 [验证脚本](topics/burgers-equation/source/verify.cjs)。
圆形鼓面专题已通过 22 项数学与结构检查，见其 [源码说明](topics/circle-drum/source/README.md)。
一阶方程与特征线专题已通过 20 项数学与结构检查，见其 [源码说明](topics/first-order-characteristics/source/README.md)。
Fisher–KPP专题已通过 28 项数学与结构检查，见其 [源码说明](topics/fisher-kpp/source/README.md)。
Poisson 方程与格林函数专题已通过 36 项数学与结构检查，见其 [源码说明](topics/poisson-green/source/README.md)。
数值稳定性与色散专题已通过 33 项数学与结构检查，见其 [源码说明](topics/numerical-schemes/source/README.md)。
KdV 孤立子专题已通过 28 项数学与结构检查，见其 [源码说明](topics/kdv-soliton/source/README.md)。
Turing 斑图专题已通过 37 项数学与结构检查，见其 [源码说明](topics/turing-patterns/source/README.md)。
Laplace 迭代解法专题已通过 27 项数学与结构检查，见其 [源码说明](topics/laplace-iterative/source/README.md)。
二维与三维波动 Huygens专题已通过 28 项数学与结构检查，见其 [源码说明](topics/wave-huygens/source/README.md)。
弱解与 Sobolev 空间专题已通过 15 项数学与结构检查，见其 [源码说明](topics/weak-solutions-sobolev/source/README.md)。