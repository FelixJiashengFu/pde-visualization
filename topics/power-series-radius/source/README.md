# 源码与验证

编辑 [lesson.html](lesson.html) 中的正文、样式与脚本。从仓库根目录运行以下命令，生成可独立打开的 `topics/power-series-radius/index.html`。

```bash
node scripts/build-native-lessons.cjs
node topics/power-series-radius/source/verify.cjs
```

构建使用仓库内已有的 KaTeX 0.16.9 转换为原生 MathML，网页使用系统字体。本页的 Canvas 图和公式在支持 MathML 的现代浏览器中可离线打开。验证脚本核对三组系数的比值公式、半径内外的通项大小以及构建后的离线结构。

如需更新目录预览，可用本机的 Chromium 系浏览器截图。在仓库根目录执行，按本机浏览器名称替换 `chromium`。

```bash
chromium --headless --hide-scrollbars --window-size=1200,675 \
  --screenshot="$PWD/topics/power-series-radius/preview.png" \
  "file://$PWD/topics/power-series-radius/index.html"
```
