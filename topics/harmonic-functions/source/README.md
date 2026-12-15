# 调和函数动态教材源码

> 本专题的原始构建命令生成课程正文。随后请在仓库根目录运行 `npm run build`，把共用导航写入离线页。详见[构建指南](../../../site/README.md)。

`textbook.html` 包含可编辑 HTML、CSS、SVG／Canvas 绘图和 JavaScript，公式用原生 HTML 与 Unicode 排版，不请求在线字体或脚本。`../index.html` 是由源码生成的离线专题入口；构建只调整两条仓库导航的相对路径。

```sh
python build.py
node tests/math.cjs
```

## 数学约定

Poisson 核为 `Pρ(ψ)=(1−ρ²)/(1−2ρcosψ+ρ²)`，真正的角度权重密度是 `Pρ/(2π)`。内部角 `θ` 固定，边界积分角 `φ` 变化，`ρ=r/a<1`；交互取 `a=1`。正核及归一化给出加权平均，但最大值原理的严格证明还使用连续性和区域连通性。

圆周平均除以 `2πR`，圆盘平均除以 `πR²`；球面平均除以 `4πR²`。二维边界与内部积分分别使用 `ds`、`dA`，三维分别使用 `dS`、`dV`。偏导数、积分记号、积分元、区域边界、集合和向量运算在教材中均有中文注解。

能量采用 `E[q]=½∬|∇q|²dA`。对于单位圆盘中的 `qλ=x+λ(1−x²−y²)`，梯度为 `(1−2λx,−2λy)`，奇对称交叉项积分为零，故 `E[qλ]=π/2+πλ²`。这不是任意比较函数的通用数值公式；通用结论是固定边界值时调和解使 Dirichlet 能量最小。

## 浏览器检查与预览图

从仓库根目录安装锁定的 Playwright 版本和 Chromium，再运行专题测试。

```sh
npm ci
npx playwright install chromium
node topics/harmonic-functions/source/tests/browser.cjs
```

如果使用已安装的 Chrome，可设置 `CHROME_EXECUTABLE`，所选浏览器需要允许打开本地文件。可通过 `PLAYWRIGHT_MODULE` 指定外部 Playwright 模块的绝对路径。设置 `PDE_UPDATE_BROWSER_EVIDENCE=1` 时，测试会更新专题预览图和 `tests/browser-results.json`。

`tests/math.cjs` 使用独立求积验证页面涉及的数学式。浏览器测试检查静态注解数量、可点击注解、五组即时说明、具体读数和移动屏幕尺寸；展开全部推导后也检查文档横向溢出。有限精度的数值检查不代替理论证明。

## 参考

教材参考 Walter A. Strauss，*Partial Differential Equations: An Introduction*，第二版，6.3 与 7.1；网页末尾保留了教材与大学课程讲义链接。所有中文讲解、图形和交互代码为本专题的重新编写。

## CI 入口

`node verify.cjs` 运行 `tests/math.cjs` 的 12 项数学检查，再核对单文件页面和目录登记，共 15 项。根目录的 `npm run test:browser` 同时运行全站离线检查和本专题浏览器检查。CI 使用同一命令。
