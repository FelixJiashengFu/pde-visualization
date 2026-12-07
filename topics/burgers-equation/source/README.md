# Burgers 方程专题 · 源码与验证

`../index.html` 本身就是可编辑源码（单文件，无构建步骤）。其中 `<script id="core">` 是不依赖 DOM 的数学内核 `BurgersCore`，页面交互代码在其后的 `<script>` 中。

```bash
node source/verify.cjs   # 从 index.html 抽取 BurgersCore，运行 23 项数学、结构与全库目录一致性检查
```

本地浏览器检查可用任意静态服务器，例如：

```bash
python -m http.server 8000
# 打开 http://127.0.0.1:8000/topics/burgers-equation/index.html
```

检查覆盖桌面与移动宽度、三组实验控件、播放／重置、控制台错误和横向溢出。页面不请求外部脚本、字体或公式库。
