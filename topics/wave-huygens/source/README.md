# 二维与三维波动 · 源码与验证

`../index.html` 本身就是可编辑源码（单文件，无构建步骤）。其中 `<script id="core">` 是不依赖 DOM 的数学内核 `WaveHuygensCore`：
`gaussianPulse`、`sphericalWave`（f(r−ct)/r）、`ivp3D`（三维 Gaussian 初值精确解）、`dalembert1D`、`exact2D`（二维 Poisson 积分精确解）、`makeGrid2D` / `step2D`（五点显式格式）、`energy2D`（时间居中守恒能量）、`energyNaive2D`、`radialTrace`、`radialProfile`、`cflLimit2D`。

```bash
node source/verify.cjs   # 从 index.html 抽取 WaveHuygensCore，运行 28 项检查，输出 PASS 28/28
```

检查覆盖：径向波动方程残差（< 1e-6）、1/r 衰减、三维紧支集脉冲壳后严格归零，并定量比较同一高斯初位移在三个维数下的相对尾部 RMS、二维精确解方程残差与尾巴渐近、网格解对精确解的误差与二阶收敛、CFL 界内稳定与超界发散、离散能量（守恒型 < 1e-10，朴素型 < 2%）、径向对称与各向同性、单文件离线结构。

本地浏览器检查可用任意静态服务器，例如：

```bash
python3 -m http.server 8000
# 打开 http://127.0.0.1:8000/topics/wave-huygens/index.html
```

页面不请求外部脚本、字体或公式库。
