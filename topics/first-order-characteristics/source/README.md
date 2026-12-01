# 一阶方程与特征线 · 源码与验证

`../index.html` 本身就是可编辑源码（单文件，无构建步骤）。其中 `<script id="core">` 是不依赖 DOM 的数学内核 `CharCore`：
`charX`（RK4 特征积分）、`shockTime`、`rhSpeed`、`laxEntropy`、`branches`、`fieldAt`。

```bash
node source/verify.cjs   # 从 index.html 抽取 CharCore，运行 20 项数学与结构检查
```

本地浏览器检查可用任意静态服务器，例如：

```bash
python3 -m http.server 8000
# 打开 http://127.0.0.1:8000/topics/first-order-characteristics/index.html
```

页面不请求外部脚本、字体或公式库。
