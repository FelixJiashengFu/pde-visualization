# 傅里叶级数专题 · 源码与验证

`../index.html` 本身就是可编辑源码（单文件，无构建步骤）。其中 `<script id="core">` 是不依赖 DOM 的数学内核 `FourierCore`，页面交互代码在其后的 `<script>` 中。

```bash
node topics/fourier-series/source/verify.cjs   # 在仓库根目录运行 16 项检查
```
