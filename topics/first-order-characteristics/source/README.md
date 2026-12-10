# 一阶方程与特征线 · 源码与验证

`../index.html` 本身就是可编辑源码（单文件，无构建步骤）。其中 `<script id="core">` 是不依赖 DOM 的数学内核 `CharCore`：
`charX`（RK4 特征积分）、`shockTime`、`rhSpeed`、`laxEntropy`、`branches`、`fieldAt`、实验剖面 `profileValues`、正弦折叠包络 `overlapBands` 和 Riemann 波形 `riemann`。

```bash
node topics/first-order-characteristics/source/verify.cjs   # 在仓库根目录运行 24 项检查
```

本地浏览器检查可用任意静态服务器，例如：

```bash
python3 -m http.server 3000
# 打开 http://127.0.0.1:3000/topics/first-order-characteristics/index.html
```

页面不请求外部脚本、字体或公式库。
