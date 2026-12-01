# Laplace 方程的迭代解法 · 源码与验证

`../index.html` 本身就是可编辑源码（单文件，无构建步骤）。其中 `<script id="core">` 是不依赖 DOM 的数学内核 `LapIterCore`：
`laplacian5Stencil`（五点差分）、`jacobiStep` / `gsStep` / `sorStep`、`spectralRadiusJ` / `spectralRadiusGS` / `sorOptimalOmega` / `sorSpectralRadius`、`exactSolution` / `discreteSolution`、`errorNorm` / `residualNorm`、`iterate` / `fitRate`。

```bash
node source/verify.cjs   # 从 index.html 抽取 LapIterCore，运行 27 项数学与结构检查，输出 PASS 27/27
```

约定：网格含边界，数组大小 (N+2)²，下标 `i+(N+2)j`；N 为每边内部节点数，`h=1/(N+1)`。迭代误差指 `u_k−u_h`（u_h 为差分方程精确解，闭式给出），离散误差指 `u_h−u_exact`。

本地浏览器检查可用任意静态服务器，例如：

```bash
python3 -m http.server 8000
# 打开 http://127.0.0.1:8000/topics/laplace-iterative/index.html
```

页面不请求外部脚本、字体或公式库。
