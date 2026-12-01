# Poisson 格林函数专题 · 源码与验证

`../index.html` 本身就是可编辑源码（单文件，无构建步骤）。其中 `<script id="core">` 是不依赖 DOM 的数学内核 `PoissonCore`（基本解、半平面/圆盘/球镜像格林函数、Poisson 核、矩形级数格林函数、五点差分与红黑 SOR），页面交互代码在其后的 `<script>` 中。

```bash
node source/verify.cjs   # 从 index.html 抽取 PoissonCore，运行 36 项数学与结构检查，末行输出 PASS 36/36
```

检查分组：

- 基本解（5 项）：外法向通量为 1、原点外调和、反演点恒等式。
- 半平面（5 项）、圆盘（6 项）、球（2 项）：边界零值、对称、内部为负、源外调和与奇性、Poisson 核 = −∂G/∂ν 且积分为 1、Poisson 积分复现调和函数、圆盘 Δu=1 的体积表示。
- 矩形级数（9 项）：边界零值、对称与源外调和、截断收敛、奇性、网格版与逐点版一致（G 与 f≡1 各一）、f≡1 中心值 −0.0736713533、中点求积表示。
- 五点差分（7 项）：三次多项式精确、O(h²) 截断误差、SOR 残差与极大值原理、二阶收敛阶、与级数解对拍、线性叠加、边长标度律。
- 结构（2 项）：无外部脚本／CDN／字体；内核不含 document、window、requestAnimationFrame。

撰写 verify 时发现 `rectGreenGrid` 的 x 方向系数误写为 `sin(mπ·ξ/a²)`（多除了一次 a），在 a=1 时碰巧正确、一般矩形下错误，已修为 `sin(mπξ/a)`；`rectGreenSeries` 未受影响。

本地浏览器检查可用任意静态服务器，例如：

```bash
python -m http.server 8000
# 打开 http://127.0.0.1:8000/topics/poisson-green/index.html
```

页面不请求外部脚本、字体或公式库。
