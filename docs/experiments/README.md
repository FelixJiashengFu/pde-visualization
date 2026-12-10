# 实验复现笔记 · Experiment notebook

[项目 README](../../README.md) · [English project README](../../README.en.md) · [浏览器原始读数 / Raw readouts](readouts.json) · [截图脚本 / Capture script](capture.cjs)

这里的图来自浏览器对本仓库专题页的实际渲染，包含控件、曲线和页面自己显示的读数。浏览器版本和读数保存在 JSON 中。数值用于比较给定设置下的行为，读取精度以对应面板显示为准。

The figures are actual browser captures. The JSON stores the browser version and verbatim readouts. The steps below reproduce the same parameter settings in a local copy or in the live lessons.

## 1. 同一个跳跃，两种求和 · Fourier and Fejér

[打开傅里叶实验一 / Open experiment 1](https://felixjiashengfu.github.io/pde-visualization/topics/fourier-series/#exp1) · [核验 / Verifier](../../topics/fourier-series/source/verify.cjs)

1. 选择方波 `sgn x`，保持完整级数和周期延拓，设 $`N=80`$。
2. 先选部分和 $`S_N`$，再选 Fejér 平均 $`\sigma_N`$。观察放大图和读数。
3. 跳跃高度为 2。部分和的相对超调约为跳跃的 **8.95%**，Fejér 平均为 **0.00%**。Fejér 曲线过渡更宽。还可改变 $`N`$，同时比较跳跃附近和远离跳跃的误差。

Choose the square wave, full periodic series, and $`N=80`$. Toggle the partial sum and Fejér mean. Read the overshoot as a fraction of the jump height. For the partial sum, increasing the cutoff draws the peak closer to the jump. At the jump, the convergence statement concerns the mean of the two one-sided limits.

| 部分和 · Partial sum | Fejér 平均 · Fejér mean |
| --- | --- |
| ![方波部分和的浏览器截图。第一个峰超过上平台。](images/fourier-partial.png) | ![同样截断下的 Fejér 平均截图。过渡更宽，曲线保持在上下平台之间。](images/fourier-fejer.png) |

## 2. 半直线端点和差分误差 · Boundary heat flux and refinement

[打开反射实验 / Open reflection](https://felixjiashengfu.github.io/pde-visualization/topics/heat-reflection-duhamel/#exp1) · [打开带源对照 / Open grid comparison](https://felixjiashengfu.github.io/pde-visualization/topics/heat-reflection-duhamel/#exp3) · [核验 / Verifier](../../topics/heat-reflection-duhamel/source/verify.cjs)

- **边界实验。** 方块初温 $`\phi=1`$ 位于 $`[0.5,1.5]`$，取 $`t=0.25`$。定温端点时热量为初始值的 **80.9%**，端点温度为零，向外热流为 **0.7599**（本页扩散系数为 1）。绝热端点的斜率为零，热量保持 **100.00%**。
- **网格实验。** 切换到实验三，选 Dirichlet、开启固定高斯热源、设 $`T=1`$。剖面可选 $`h=0.05`$。右图同时给出四级网格，计算取 $`\Delta t=h`$。最大误差由 $`h=0.2`$ 的 **0.0042** 降到 $`h=0.025`$ 的 **4.21e−5**。最后两级的估计收敛阶为 **2.002**。

For reflection, set the unit box to $`[0.5,1.5]`$ and compare the two endpoints at $`t=0.25`$. For the refinement run, use a fixed-temperature boundary, the Gaussian source switched on, and $`T=1`$. The semi-analytic reference integrates the heat kernel in space in closed form and approximates the time integral by Simpson quadrature. The discrete run truncates the half-line to $`[0,14]`$.

| 定温边界 · Fixed-temperature endpoint | 带源网格核对 · Sourced refinement |
| --- | --- |
| ![两种符号的高斯核贡献在端点抵消，右图的总热量下降。](images/heat-dirichlet.png) | ![差分值与参考剖面接近，右图的四级误差接近二阶参考线。](images/heat-cn.png) |

## 3. 三种迭代，同一离散方程 · Laplace iterations

[打开 Laplace 实验二 / Open experiment 2](https://felixjiashengfu.github.io/pde-visualization/topics/laplace-iterative/#exp2) · [核验 / Verifier](../../topics/laplace-iterative/source/verify.cjs)

设内部网格点数 $`N=32`$，点击“取最优 ω*”，选择误差曲线。相对误差以离散方程精确解与初始误差范数为基准。页面分别给出 **2,931 / 1,474 / 97** 步达到 $`10^{-6}`$，对应 Jacobi、Gauss–Seidel、SOR。切换到残差后，读数衡量当前网格向量满足离散方程的程度。

Set $`N=32`$ interior points per direction on the unit square, use the optimal relaxation button, and select the error metric. The reported threshold concerns the iteration error relative to its initial norm. It measures progress toward solving this grid problem. Refining the grid is the separate step that controls the difference between the grid solution and the continuous harmonic solution.

![Laplace 实验的实际半对数图与三种迭代的收敛步数。](images/laplace-sor.png)

## 4. 碰撞后峰位差多少 · Two-soliton phase shifts

[打开 KdV 相移图 / Open phase shifts](https://felixjiashengfu.github.io/pde-visualization/topics/kdv-soliton/#structure) · [核验 / Verifier](../../topics/kdv-soliton/source/verify.cjs)

在实验台选二孤子、$`k_1=2,k_2=1`$、初相位偏置 0，观察解析结构部分的相移图。用页面有限时间窗口中的峰位与自由行进轨迹比较，快孤子约前进 **1.094**，慢孤子约后退 **2.188**。这组参数的渐近公式给出约 **+1.0986 / −2.1972**。靠近碰撞时两峰可重叠，读相移应比较彼此分开的轨迹。

Use two solitons with $`k_1=2,k_2=1`$ and zero phase offset. Compare the tracked peaks to the free trajectories. The plotted finite-window estimates and the analytic asymptotic shifts are both useful and have different definitions.

![两条孤子峰位轨迹及与其各自自由行进轨迹的偏差。](images/kdv-collision.png)

## 重跑截图 · Regenerate the figures

在仓库根目录运行。首次安装 Playwright 和 Chromium 需要联网，截图时 Chromium 的上下文为离线。脚本拦截导航并载入本地专题文件，同时记录额外资源请求和页面异常。字体和浏览器栅格化会影响截图像素。

Run these commands from the repository root. The script supplies the local HTML to a browser context set offline and checks for additional requests and page errors. Chart typography and rasterization can vary with the host. Install a CJK system font for a comparable rendering of Chinese labels.

```bash
npm ci
npx playwright install chromium
node docs/experiments/capture.cjs
```

如已有 Chromium，设置 `CHROME_EXECUTABLE` 为其路径即可。输出写入本目录的 `images/` 与 `readouts.json`。
