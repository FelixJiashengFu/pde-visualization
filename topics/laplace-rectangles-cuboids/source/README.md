# 源码与验证

[lesson.html](lesson.html) 包含正文、可编辑的 TeX 表达式、二维 Canvas 绘图、三维场景和交互逻辑。仓库根目录执行以下命令，生成可直接离线打开的 `topics/laplace-rectangles-cuboids/index.html`。

```bash
node scripts/build-native-lessons.cjs
node topics/laplace-rectangles-cuboids/source/verify.cjs
```

构建使用仓库内已有的 KaTeX 0.16.9 将 TeX 转成原生 MathML。本页的 Three.js 0.160.0 与 OrbitControls 来自 [vendor/three-orbit.min.js](vendor/three-orbit.min.js)，相应 [MIT 许可证](vendor/THREE-LICENSE.txt) 随交付页内嵌。运行时使用 WebGL 绘制三维视图，二维热图可独立运行。

更新三维依赖时，可从 `three@0.160.0` 的 `build/three.module.js` 和 `examples/jsm/controls/OrbitControls.js` 分别导出 `THREE` 与 `OrbitControls`，使用 `esbuild@0.25.12 --bundle --minify --legal-comments=inline --format=iife --global-name=PDEThree` 重新打包。常规构建直接使用已入库的依赖文件。

验证脚本检查脚本语法、矩形四边与长方体六面的边值，以及四阶差分拉普拉斯残差。`make_preview.py` 依赖 Pillow，读取默认参数生成静态解析解预览图。运行 `python3 topics/laplace-rectangles-cuboids/source/make_preview.py` 更新图片。

默认参数为 `a=2`、`b=1.4`、`c=1.5`、`q=0.35`、`z/c=0.55`。长度与函数值取无量纲教学单位。
