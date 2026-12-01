# 圆形鼓面专题 · 源码与验证

`../index.html` 本身就是可编辑源码（单文件，无构建步骤）。其中 `<script id="core">` 是不依赖 DOM 的数学内核 `CircleDrumCore`（`besselJ`、`besselJZero`、`radialFactor`、`modeValue`、`nodeRadii`、`angularNodes`、`nodalLineCount`、`freqRatio`、`modeTable` 等），页面交互与绘图代码在其后的 `<script>` 中。

```bash
node source/verify.cjs   # 从 index.html 抽取 CircleDrumCore，运行 22 项数学与结构检查，末行输出 PASS 22/22
```

检查分组：

- Bessel 函数（3 项）：`J₀(0)=1` 且 `J_m(0)=0`；Bessel 方程 `r²J″+rJ′+(r²−m²)J=0` 的差分残差 <1e−6（`m=0…3`，`x∈[0.5,20]`，覆盖级数与渐近两个分支）；与积分表示 `(1/2π)∫cos(mθ−x sinθ)dθ` 在 `x∈(0,20]` 相差 <1e−11。
- 零点（4 项）：十个零点与标准零点表相差 ≤1e−9；零点处 `|J_m|<1e−9`；固定 m 时 λ 随 n 严格递增；固定 n 时 λ 随 m 严格递增且 `λ_mn>m`。
- 节线（3 项）：节圆半径处径向因子为零；节圆条数 `n−1`、半径在 `(0,1)` 内且递增、与 `nodalLineCount` 一致；节径恰好 `m` 条且在 `[0,π)` 内互不相同。
- 模态性质（8 项）：边界上 `u(1,θ,t)=0`；`m=0` 轴对称；角向周期 `2π/m` 与奇数 m 的半周期变号；不同模态在圆盘上加权正交（极坐标中点法，<2e−4）；范数 `∫∫φ²=πJ_{m+1}(λ)²`（m=0）或 `(π/2)J_{m+1}(λ)²`（m>0）；`u_tt=c²Δu` 差分残差 <1e−6（含 `m=3`、`c=2`）；波速 c 只缩放时间；`freqRatio(0,1)=1`、`freqRatio=λ_mn/λ₀₁`，且时间周期 `2π/(cλ)`、半周期反相。
- 频比与模态表（2 项）：`k=2…5` 时没有模态落在整数倍基频上（最近差 >0.04）；`modeTable` 12 个模态按 λ 升序，节线计数与公式一致。
- 结构（2 项）：无外部脚本／CDN／字体／公式库，必需控件与画布齐全；内核不含 `document`、`window`、`requestAnimationFrame`。

说明：验证脚本只检验数学内核与页面静态结构，不检验画布像素；页面里没有“N 项检查”之类的计数文字，因此无需与 22 项同步。本专题撰写文档时未发现内核数学 bug，`index.html` 未改动。

本地浏览器检查可用任意静态服务器，例如：

```bash
python -m http.server 8000
# 打开 http://127.0.0.1:8000/topics/circle-drum/index.html
```

页面不请求外部脚本、字体或公式库。
