# Turing 斑图专题 · 源码与验证

`../index.html` 本身就是可编辑源码（单文件，无构建步骤）。其中 `<script id="core">` 是不依赖 DOM 的数学内核 `TuringCore`（可复现随机场、五点拉普拉斯、Gray–Scott 步进、均匀态与雅可比、色散关系、临界扩散比、最不稳定波数、参数分区），页面交互代码在其后的 `<script>` 中。

```bash
node source/verify.cjs   # 从 index.html 抽取 TuringCore，运行 37 项数学与结构检查，末行输出 PASS 37/37
```

检查分类：精确恒等式（拉普拉斯特征值、质量守恒、热扩散一步放大因子、色散关系与 2×2 特征值）、对拍（雅可比 vs 中心差分，`k_max` 数值 vs 闭式，线性积分增长率 vs σ）、收敛阶（拉普拉斯二阶）、判据（`d_c` 前后窗口有无、窗口端点 σ=0）、长时演化（有界、成斑、熄灭）；**参数分区只检查结构性质**，因其为教学示意。

本地浏览器检查可用任意静态服务器，例如：

```bash
python -m http.server 8000
# 打开 http://127.0.0.1:8000/topics/turing-patterns/index.html
```

页面不请求外部脚本、字体或公式库。
