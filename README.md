<div align="center">

<img src="docs/assets/logo.svg" width="96" alt="PDE Visualization">

# PDE Visualization · 偏微分方程可视化

**每一张动图背后，都有一份能重跑的数值核对**

单文件交互专题页 · 6 类 21 个专题 · 模拟、证明思路与数值验证同页 · 逐专题 CI 复算

**简体中文** · [English](README.en.md)

[![Live Site](https://img.shields.io/badge/online-GitHub%20Pages-2f6fb0)](https://felixjiashengfu.github.io/pde-visualization/)
[![Topics](https://img.shields.io/badge/%E4%B8%93%E9%A2%98-21-2f6fb0)](#专题总表)
[![Categories](https://img.shields.io/badge/%E5%88%86%E7%B1%BB-6-2f6fb0)](#专题总表)
[![License](https://img.shields.io/badge/license-MIT-2f6fb0)](LICENSE)
[![verify-topic-math](https://github.com/FelixJiashengFu/pde-visualization/actions/workflows/verify-topic-math.yml/badge.svg)](https://github.com/FelixJiashengFu/pde-visualization/actions/workflows/verify-topic-math.yml)
![Offline](https://img.shields.io/badge/%E7%A6%BB%E7%BA%BF%E5%8F%AF%E7%94%A8-19%20%2F%2021-2f9d7f)
![Runtime](https://img.shields.io/badge/%E8%BF%90%E8%A1%8C-%E6%B5%8F%E8%A7%88%E5%99%A8%E5%8D%B3%E5%8F%AF-2f9d7f)

[在线阅读](https://felixjiashengfu.github.io/pde-visualization/) · [专题图库](#专题图库) · [专题总表](#专题总表) · [快速开始](#快速开始) · [工作原理](#工作原理) · [验证](#验证) · [新增专题规则](#新增专题规则) · [许可证](#许可证)

<img src="docs/assets/hero-preview.svg" width="880" alt="PDE Visualization 界面示意：左侧是单文件离线专题页（傅里叶部分和与 Gibbs 超调），右侧是 6 类 21 个专题的目录、逐专题数值验证与 KdV 孤立子">

<sub>左侧为单文件专题页（拖动项数 N，看 Gibbs 超调与系数衰减随之更新），右侧为分类目录、CI 逐专题验证与 KdV 孤立子；示意图中的曲线均按公式计算生成。</sub>

</div>

---

## 这是什么

**PDE Visualization** 把偏微分方程课程里的核心内容做成**可以直接打开的单文件交互网页**：方程、初边值条件、动态模拟、证明思路与数值近似放在同一页，参数一动，图像和文字说明一起更新。与 [NMR-Graph](https://github.com/FelixJiashengFu/NMR-Graph) 一样，根目录的 [专题目录](index.html)负责分类与导航，每个专题自成一个 `topics/<slug>/` 目录。

| 你想怎么用 | 入口 | 需要什么 |
| --- | --- | --- |
| **直接看专题** | [在线专题目录](https://felixjiashengfu.github.io/pde-visualization/)（[本地索引](index.html)） | 现代浏览器即可；单个 `index.html` 下载后多数可离线打开 |
| **查方程、条件与适用范围** | 各专题的 `README.md`（见[专题总表](#专题总表)的“说明”列） | 写明方程、区域、初边值条件、交互参数、数值方法与验证方式 |
| **重跑数值核对** | `topics/<slug>/source/` | Node ≥ 18；个别专题另有 Python / Deno 脚本，见其源码说明 |

三条不会让步的原则：

- **单文件可独立打开**：每个专题页是一个自包含的 `index.html`，不依赖其他专题的文件；需要联网的专题在目录卡片与说明里明确标出。
- **结论可以复算**：解析解、收敛阶、稳定界、守恒量等关键结论由 `source/` 里的脚本独立重算；每个专题都有 `source/verify.cjs`，CI 在每次推送到 `main` 和每个 PR 上逐专题重跑。
- **分层标注清楚**：区分严格证明、精确解、数值近似与教学示意，不把示意图写成定量结果（例如 Turing 专题的 `(F,k)` 相图明确标为教学示意）。

---

## 专题图库

<table>
  <tr>
    <td width="33%" align="center">
      <a href="https://felixjiashengfu.github.io/pde-visualization/topics/circle-drum/">
        <img src="topics/circle-drum/preview.png" alt="圆形鼓面 Bessel 模态与节线专题截图">
      </a>
      <br>
      <sub><b><a href="https://felixjiashengfu.github.io/pde-visualization/topics/circle-drum/">圆形鼓面：Bessel 模态与节线</a></b> · 验证 22/22</sub>
    </td>
    <td width="33%" align="center">
      <a href="https://felixjiashengfu.github.io/pde-visualization/topics/turing-patterns/">
        <img src="topics/turing-patterns/preview.png" alt="Turing 斑图 Gray–Scott 反应扩散专题截图">
      </a>
      <br>
      <sub><b><a href="https://felixjiashengfu.github.io/pde-visualization/topics/turing-patterns/">Turing 斑图：Gray–Scott</a></b> · 验证 37/37</sub>
    </td>
    <td width="33%" align="center">
      <a href="https://felixjiashengfu.github.io/pde-visualization/topics/kdv-soliton/">
        <img src="topics/kdv-soliton/preview.png" alt="KdV 孤立子与二孤子碰撞专题截图">
      </a>
      <br>
      <sub><b><a href="https://felixjiashengfu.github.io/pde-visualization/topics/kdv-soliton/">KdV 孤立子与二孤子碰撞</a></b> · 验证 28/28</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center">
      <a href="https://felixjiashengfu.github.io/pde-visualization/topics/laplace-rectangles-cuboids/">
        <img src="topics/laplace-rectangles-cuboids/preview.png" alt="调和函数矩形与长方体专题截图">
      </a>
      <br>
      <sub><b><a href="https://felixjiashengfu.github.io/pde-visualization/topics/laplace-rectangles-cuboids/">调和函数：矩形与长方体</a></b> · Strauss 6.1–6.2</sub>
    </td>
    <td width="33%" align="center">
      <a href="https://felixjiashengfu.github.io/pde-visualization/topics/hopf-maximum-principle/">
        <img src="topics/hopf-maximum-principle/preview.png" alt="Hopf 最大值原理专题截图">
      </a>
      <br>
      <sub><b><a href="https://felixjiashengfu.github.io/pde-visualization/topics/hopf-maximum-principle/">Hopf 最大值原理</a></b> · 3D 边界点引理</sub>
    </td>
    <td width="33%" align="center">
      <a href="https://felixjiashengfu.github.io/pde-visualization/topics/wave-huygens/">
        <img src="topics/wave-huygens/preview.png" alt="二维与三维波动 Huygens 原理专题截图">
      </a>
      <br>
      <sub><b><a href="https://felixjiashengfu.github.io/pde-visualization/topics/wave-huygens/">Huygens 原理与柱面波的尾巴</a></b> · 验证 28/28</sub>
    </td>
  </tr>
</table>

---

## 专题总表

当前共收录 **21 个专题**，按主要教学主题分为 6 类（跨类性质在各专题说明中标出）。“验证”列为该专题 `source/verify.cjs` 的检查项数，CI 每次都会重跑；🌐 表示首次打开需要联网加载外部库或字体。

### 双曲型 · 波动与振动（6）

| 专题 | 方程与内容 | 验证 | 入口 |
| --- | --- | --- | --- |
| **受摩擦阻尼的弦** | `u_tt = a²u_xx − cu_t + f`；弦振动、能量递减、唯一性与稳定性 | 23/23 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/damped-wave/) · [说明](topics/damped-wave/README.md) |
| **Maxwell 与 Euler 方程组** | 电磁波、声波与非线性守恒律；FDTD 介质板、HLL 激波管及 17 个交互实验 | 51/51 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/maxwell-euler/) · [说明](topics/maxwell-euler/README.md) |
| **波动方程：d'Alembert 与特征线** | `u_tt = c²u_xx`；行波分解、特征线与依赖域、有限弦镜像反射与能量守恒 | 12/12 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/wave-dalembert/) · [说明](topics/wave-dalembert/README.md) |
| **圆形鼓面：Bessel 模态与节线** | `uₜₜ = c²Δu`；单位圆盘、`J_m` 零点、节圆与节径、圆膜频率比 | 22/22 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/circle-drum/) · [说明](topics/circle-drum/README.md) |
| **一阶方程与特征线** | `uₜ + c uₓ = f`；特征线、变系数、冲击时刻 `t*`、Rankine–Hugoniot 速度与 Lax 熵条件 | 20/20 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/first-order-characteristics/) · [说明](topics/first-order-characteristics/README.md) |
| **二维与三维波动：Huygens 原理** | `u = f(r − ct)/r`；二维拖尾、三维干净通过、CFL 稳定界与能量 | 28/28 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/wave-huygens/) · [说明](topics/wave-huygens/README.md) |

### 抛物型 · 热与扩散（3）

| 专题 | 方程与内容 | 验证 | 入口 |
| --- | --- | --- | --- |
| **热方程：分离变量、热核与差分稳定性** | `u_t = k u_xx`；模态衰减、热核卷积与无穷传播速度、显式差分 `r ≤ ½` | 15/15 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/heat-equation/) · [说明](topics/heat-equation/README.md) |
| **Fisher–KPP 反应扩散** | `uₜ = Duₓₓ + ru(1−u)`；行波、`c* = 2√(Dr)`、显式差分测速与最大值原理 | 28/28 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/fisher-kpp/) · [说明](topics/fisher-kpp/README.md) |
| **半直线与带源的扩散：反射法与 Duhamel 原理** | `x>0` 上 `u_t = u_xx + f`；奇 / 偶延拓给出 Dirichlet / Neumann 端点、热源切片叠加、Crank–Nicolson 对拍 `O(h²)` | 34/34 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/heat-reflection-duhamel/) · [说明](topics/heat-reflection-duhamel/README.md) |

### 椭圆型 · 势场与平衡（5）

| 专题 | 方程与内容 | 验证 | 入口 |
| --- | --- | --- | --- |
| **调和函数：矩形与长方体** 🌐 | `Δu = 0`；Strauss 6.1–6.2、分离变量、边界模态衰减和最大值原理；需联网加载 Three.js 与 MathJax | 边界条件、四阶差分残差与结构检查 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/laplace-rectangles-cuboids/) · [说明](topics/laplace-rectangles-cuboids/README.md) |
| **调和函数：从边界到内部** | `Δu = 0`；Poisson 公式、平均值性质、强最大值原理、Green 恒等式与能量 | 15/15 + 本地浏览器检查 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/harmonic-functions/) · [说明](topics/harmonic-functions/README.md) |
| **Hopf 最大值原理** | `Δu ≥ 0`；边界点引理、障碍函数与外法向导数 | 10/10 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/hopf-maximum-principle/) · [说明](topics/hopf-maximum-principle/README.md) |
| **Poisson 方程：基本解、格林函数与镜像法** | `Δu = f`；半平面／圆盘／球镜像、矩形级数格林函数、五点差分 `O(h²)` | 36/36 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/poisson-green/) · [说明](topics/poisson-green/README.md) |
| **弱解与 Sobolev 空间** | `−u'' = f`；弱导数、弱形式、Lax–Milgram、Galerkin 有限元收敛阶 `O(h)`/`O(h²)`、Poincaré 常数 | 15/15 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/weak-solutions-sobolev/) · [说明](topics/weak-solutions-sobolev/README.md) |

### 非线性与耦合（3）

| 专题 | 方程与内容 | 验证 | 入口 |
| --- | --- | --- | --- |
| **Burgers 方程：激波形成与粘性平滑** | `uₜ + uuₓ = νuₓₓ`；特征线交叠、Cole–Hopf 激波、有限体积网格收敛 | 23/23 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/burgers-equation/) · [说明](topics/burgers-equation/README.md) |
| **KdV 方程：孤立子与二孤子碰撞** | `uₜ + 6uuₓ + uₓₓₓ = 0`；单孤子、Hirota 二孤子、碰撞相移与守恒量 | 28/28 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/kdv-soliton/) · [说明](topics/kdv-soliton/README.md) |
| **Turing 斑图：Gray–Scott 反应扩散** | 两物种线性失稳、色散关系、`(F,k)` 参数相图（教学示意）与二维斑图 | 37/37 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/turing-patterns/) · [说明](topics/turing-patterns/README.md) |

### 分析工具 · 级数与收敛（2）

| 专题 | 方程与内容 | 验证 | 入口 |
| --- | --- | --- | --- |
| **幂级数同径图解** 🌐 | `Σaₙzⁿ` 与其逐项积分、逐项求导收敛半径相同；比值判别法；水墨风格，需联网加载 MathJax 与字体 | 27/27 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/power-series-radius/) · [说明](topics/power-series-radius/README.md) |
| **傅里叶级数：部分和与 Gibbs 现象** | 正弦／余弦／完整级数与延拓；Gibbs 超调、Fejér 平均、系数衰减与光滑性、Parseval | 13/13 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/fourier-series/) · [说明](topics/fourier-series/README.md) |

### 数值方法 · 稳定性与求解（2）

| 专题 | 方程与内容 | 验证 | 入口 |
| --- | --- | --- | --- |
| **数值稳定性与色散** | `\|G(θ)\| ≤ 1`；FTCS、迎风、中心、Lax–Wendroff、Crank–Nicolson、波动格式与数值相速度 | 33/33 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/numerical-schemes/) · [说明](topics/numerical-schemes/README.md) |
| **Laplace 方程的迭代解法** | 五点差分；`ρ_J = cos πh`、`ρ_GS = ρ_J²`、SOR 最优 `ω`，收敛曲线与网格依赖 | 27/27 | [交互页](https://felixjiashengfu.github.io/pde-visualization/topics/laplace-iterative/) · [说明](topics/laplace-iterative/README.md) |

---

## 快速开始

### 方式一：在线阅读（零安装）

打开 **[felixjiashengfu.github.io/pde-visualization](https://felixjiashengfu.github.io/pde-visualization/)**，按分类进入专题。每页的关键说明直接可见：数学符号附中文注解与读法，交互图说明点线颜色、坐标轴与单位，并随参数实时更新当前状态。

### 方式二：离线使用

```bash
git clone https://github.com/FelixJiashengFu/pde-visualization.git
cd pde-visualization
# 双击 index.html，或直接打开任一 topics/<slug>/index.html
```

单个专题也可以只下载它的 `index.html` 发给同学，双击即开（标 🌐 的两个专题除外）。

### 方式三：重跑数值验证

```bash
node topics/heat-equation/source/verify.cjs        # 单个专题

# 全部专题，与 CI 运行同一批脚本；任何一个专题失败时，最后一行返回非零
fail=0; for f in topics/*/source/verify.cjs; do node "$f" || { echo "FAIL $f"; fail=1; }; done; [ "$fail" -eq 0 ]
```

Windows PowerShell 下的等价写法：

```powershell
$fail = 0; Get-ChildItem topics/*/source/verify.cjs | ForEach-Object { node $_.FullName; if ($LASTEXITCODE) { "FAIL $_"; $fail = 1 } }; "fail=$fail"
```

---

## 工作原理

```mermaid
flowchart LR
    T["<b>专题内容</b><br/>方程 · 区域 · 初边值条件<br/>定理与证明思路"] --> K["<b>数值内核</b><br/>纯数学函数<br/>不触碰 DOM"]
    K --> V{"<b>source/ 验证脚本</b><br/>解析解 · 收敛阶 · 稳定界<br/>守恒量 · 单文件结构"}
    V -- "通过" --> P["<b>单文件 index.html</b><br/>交互模拟 + 中文注解<br/>离线可开"]
    V -- "每次推送" --> C["<b>GitHub Actions</b><br/>verify-topic-math<br/>逐专题重跑"]
    P --> I["<b>根目录 index.html</b><br/>6 类专题目录"]
```

---

## 验证

每个专题的 `source/` 都放着可以独立重跑的检查脚本，结论从页面实际使用的数值内核重新算出，而不是从页面文字里抄。[`verify-topic-math`](.github/workflows/verify-topic-math.yml) 工作流在每次推送到 `main` 和每个 PR 上逐个运行 `topics/*/source/verify.cjs`（每个专题都有一个），任何一项失败都会让 CI 变红。

| 检查对象 | 典型内容 | 例子 |
| --- | --- | --- |
| **解析解与恒等式** | 精确解代回方程的残差、级数系数、特殊函数零点 | Bessel `J_m` 零点与圆膜频率比、Hirota 二孤子、Poisson 公式 |
| **收敛阶与稳定界** | 网格加密后的误差斜率、放大因子 `\|G(θ)\|`、CFL 与 `r ≤ ½` | Galerkin `O(h)`/`O(h²)`、五点差分 `O(h²)`、SOR 最优 `ω` |
| **守恒量与单调性** | 能量、质量、动量随时间的变化，最大值原理 | 阻尼弦能量递减、KdV 守恒量、Fisher–KPP 测速 |
| **单文件结构** | 页面无外部资源、实验画布与状态说明齐全、数值内核不触碰 DOM、内嵌第三方库附带许可证全文 | 绝大多数 `verify.cjs` 的最后几项 |
| **目录一致性** | 根目录卡片数、两份 README 与首屏图里写死的专题数、分类数和离线数 | Burgers 专题 `verify.cjs` 的最后两项 |

<details>
<summary><b>各专题的验证脚本与检查项数</b></summary>

| 专题 | 检查 | 脚本 |
| --- | --- | --- |
| 受摩擦阻尼的弦 | 23/23 | [`verify.cjs`](topics/damped-wave/source/verify.cjs) |
| Maxwell 与 Euler 方程组 | 51/51 | [`verify.cjs`](topics/maxwell-euler/source/verify.cjs) |
| 波动方程 d'Alembert | 12/12 | [`verify.cjs`](topics/wave-dalembert/source/verify.cjs) |
| 圆形鼓面 | 22/22 | [`source/README.md`](topics/circle-drum/source/README.md) |
| 一阶方程与特征线 | 20/20 | [`source/README.md`](topics/first-order-characteristics/source/README.md) |
| 二维与三维波动 Huygens | 28/28 | [`source/README.md`](topics/wave-huygens/source/README.md) |
| 热方程 | 15/15 | [`verify.cjs`](topics/heat-equation/source/verify.cjs) |
| Fisher–KPP | 28/28 | [`source/README.md`](topics/fisher-kpp/source/README.md) |
| 半直线与带源的扩散 | 34/34 | [`source/README.md`](topics/heat-reflection-duhamel/source/README.md) |
| 调和函数：矩形与长方体 | 语法、边界条件、四阶差分残差、页面结构 | [`verify.cjs`](topics/laplace-rectangles-cuboids/source/verify.cjs) |
| 调和函数：从边界到内部 | 15/15 + 本地浏览器检查 | [`verify.cjs`](topics/harmonic-functions/source/verify.cjs) |
| Hopf 最大值原理 | 10/10 | [`verify.cjs`](topics/hopf-maximum-principle/source/verify.cjs) |
| Poisson 方程与格林函数 | 36/36 | [`source/README.md`](topics/poisson-green/source/README.md) |
| 弱解与 Sobolev 空间 | 15/15 | [`source/README.md`](topics/weak-solutions-sobolev/source/README.md) |
| Burgers 方程 | 23/23 | [`verify.cjs`](topics/burgers-equation/source/verify.cjs) |
| KdV 孤立子 | 28/28 | [`source/README.md`](topics/kdv-soliton/source/README.md) |
| Turing 斑图 | 37/37 | [`source/README.md`](topics/turing-patterns/source/README.md) |
| 幂级数同径 | 27/27 | [`verify.cjs`](topics/power-series-radius/source/verify.cjs) |
| 傅里叶级数 | 13/13 | [`verify.cjs`](topics/fourier-series/source/verify.cjs) |
| 数值稳定性与色散 | 33/33 | [`source/README.md`](topics/numerical-schemes/source/README.md) |
| Laplace 迭代解法 | 27/27 | [`source/README.md`](topics/laplace-iterative/source/README.md) |

阻尼弦、Maxwell–Euler 与调和函数（从边界到内部）的 `verify.cjs` 是 CI 入口：它们调用各自 `source/tests/` 里原有的检查脚本，再补上单文件结构、许可证与目录登记检查。调和函数的浏览器交互检查（`tests/browser.cjs`）需要 Playwright，只在本地运行。Hopf 最大值原理专题没有数值 PDE 求解器，它的 `verify.cjs` 用三维有限差分 Laplacian 和径向公式独立核对障碍函数的解析式，并逐条检查证明中的不等式。

</details>

---

## 新增专题规则

1. **目录**：在 `topics/` 下建立简短、稳定、全小写的目录，例如 `topics/heat-equation/`。
2. **单文件**：可独立打开的网页放在该目录的 `index.html`；源码、图片和数据放在本专题的 `source/`，不依赖其他专题的文件。若需联网加载外部库，在目录卡片和说明中明确标注。
3. **专题说明**：在专题 `README.md` 写明方程、区域、初边值条件、交互参数、数值方法、适用范围和验证方式，区分精确结论、数值近似与教学示意。
4. **验证脚本**：在 `source/verify.cjs` 写可重跑的数学与结构检查，让 CI 自动接管。
5. **登记**：在根目录 `index.html` 的相应分类加入专题卡片，同时更新两份 README 的专题总表、图库（如合适）、徽章与数量，以及首屏图 `docs/assets/hero-preview.svg` 里的分类计数。漏改任何一处，Burgers 专题的目录一致性检查都会让 CI 变红。
6. **页面写法**：数学符号提供中文注解、公式读法与成立条件；交互图解释点线颜色、坐标轴和单位，并随参数更新当前状态说明；关键说明直接可见。

<details>
<summary><b>仓库目录结构</b></summary>

```text
pde-visualization/
├── index.html                          全部专题的分类入口（6 类 21 个专题）
├── README.md / README.en.md            中英双语说明
├── LICENSE                             MIT 许可证
├── docs/assets/                        logo.svg 与首屏展示图 hero-preview.svg
├── .github/workflows/
│   └── verify-topic-math.yml           逐专题运行 source/verify.cjs
└── topics/<slug>/                      每个专题一个目录，结构相同：
    ├── index.html                      单文件交互页
    ├── preview.png                     专题预览图
    ├── README.md                       方程、条件、参数、方法与适用范围
    └── source/                         数值内核、构建脚本与验证脚本
```

当前 21 个专题目录：`damped-wave` · `maxwell-euler` · `wave-dalembert` · `circle-drum` · `first-order-characteristics` · `wave-huygens` · `heat-equation` · `fisher-kpp` · `heat-reflection-duhamel` · `laplace-rectangles-cuboids` · `harmonic-functions` · `hopf-maximum-principle` · `poisson-green` · `weak-solutions-sobolev` · `burgers-equation` · `kdv-soliton` · `turing-patterns` · `power-series-radius` · `fourier-series` · `numerical-schemes` · `laplace-iterative`

</details>

---

## 许可证

本库的专题页面、数值内核、验证脚本、文档与图示按 [MIT 许可证](LICENSE) 开源。

随部分专题打包的第三方库保留各自的许可证，不在上述 MIT 授权范围内：

| 第三方库 | 所在专题 | 许可证 |
| --- | --- | --- |
| [MathJax](https://github.com/mathjax/MathJax) 3.2.2 | `damped-wave`、`maxwell-euler`（`source/mathjax/` 并内嵌进 `index.html`） | Apache-2.0，见 [`damped-wave`](topics/damped-wave/source/mathjax/LICENSE) · [`maxwell-euler`](topics/maxwell-euler/source/mathjax/LICENSE) 下的 `source/mathjax/LICENSE` |
| [KaTeX](https://github.com/KaTeX/KaTeX) 0.16.9 | `hopf-maximum-principle`（`source/vendor/`） | MIT，见 [`KATEX-LICENSE.txt`](topics/hopf-maximum-principle/source/vendor/KATEX-LICENSE.txt) |
| [Three.js](https://github.com/mrdoob/three.js) r128 | `hopf-maximum-principle`（`source/vendor/`） | MIT，见 [`THREE-LICENSE.txt`](topics/hopf-maximum-principle/source/vendor/THREE-LICENSE.txt) |

单文件专题页会被单独下载和转发，所以构建脚本把上述许可证的全文写进了 `index.html` 里各内嵌库前的注释，各专题的 `verify.cjs` 会检查这些全文仍在。

标 🌐 的两个专题在运行时从 CDN 加载 Three.js、MathJax 与网页字体，这些资源不随本库分发。
