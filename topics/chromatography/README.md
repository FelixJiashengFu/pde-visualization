# C08 · 色谱迁移与峰分离

[在线实验](https://felixjiashengfu.github.io/pde-visualization/topics/chromatography/) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

让样品流得更快，两个色谱峰一定分得更开吗？

![色谱迁移与峰分离默认实验的浏览器截图](preview.png)

## 复现实验

[相邻两峰](https://felixjiashengfu.github.io/pde-visualization/topics/chromatography/?modelVersion=1&u=1.6&L=150&k1=2&alpha=1.065&phase=85) · [共洗脱](https://felixjiashengfu.github.io/pde-visualization/topics/chromatography/?modelVersion=1&u=1.6&L=150&k1=2&alpha=1&phase=85) · [增大选择性](https://felixjiashengfu.github.io/pde-visualization/topics/chromatography/?modelVersion=1&u=1.6&L=150&k1=2&alpha=1.12&phase=85) · [短柱快流](https://felixjiashengfu.github.io/pde-visualization/topics/chromatography/?modelVersion=1&u=4.5&L=50&k1=2&alpha=1.065&phase=85)

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
| 流动相线速度 u | `u` | 0.3 – 5，步长 0.05 | 1.6 | mm/s |
| 柱长 L | `L` | 50 – 250，步长 5 | 150 | mm |
| 保留因子 k₁ | `k1` | 0.5 – 6，步长 0.1 | 2 | — |
| 选择性 α | `alpha` | 1 – 1.3，步长 0.005 | 1.065 | — |
| 时间 / 第二峰保留时间 | `phase` | 5 – 110，步长 0.5 | 85 | % |

## 模型与条件

### 把保留因子写进漂移速度

$$
\partial_t c_i+v_i\partial_x c_i=D_i\partial_{xx}c_i,\quad v_i=\frac{u}{1+k_i},\quad k_2=\alpha k_1
$$

把进样近似成 x = 0 处的单位脉冲。在 x < L 上求解，左侧向负无穷延伸，出口 x = L 为吸收边界。柱内图只展示 0 到 L。

### 用塔板高度约束展宽

$$
H=A+B/u+Cu,\qquad D_i=\tfrac12 v_iH,\qquad t_{R,i}=L/v_i,\qquad \sigma_i=\sqrt{HL}/v_i
$$

两组分共用 H。u 取 mm/s，H 取 μm 时示例系数为 A = 8、B = 10、C = 4，计算 D 时把 H 换成 mm。这个封闭关系把经验塔板模型接到对流扩散方程。

### 通量才是到达检测器的信号

$$
f_i(t)=\frac{L}{\sqrt{4\pi D_it^3}}\exp\!\left[-\frac{(L-v_it)^2}{4D_it}\right]
$$

用镜像解满足吸收边界，取出柱通量得到首达时间密度。这里用均值作为保留时间，宽度近似为 4σ，分离度 Rₛ = (tᵣ₂−tᵣ₁)/[2(σ₁+σ₂)]。

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
| 分离度 Rₛ | 0.90373 | — |
| 塔板高度 H | 20.65 | μm |
| 第一峰 tᵣ₁ | 281.25 | s |
| 第二峰 tᵣ₂ | 293.437 | s |
| 第一峰面积偏差 | 1.44107e-13 | — |

从首峰均值前 7σ 积分至第二峰均值后 7σ，检查单位进样量的恢复。峰位用首达时间均值标记。

柱内曲线与到达分布分别用镜像解和解析通量。峰图专门放大两次到达的时间区间。进度在窗口外时，先从下图追踪柱内样品带。

**适用范围**　稀释、线性保留、相同单位进样量和恒定流速。未考虑非线性吸附、柱外展宽、检测器响应差异和梯度洗脱。1.5 为常见经验参考。

## 动手验证

固定流速与选择性，把柱长从 50 mm 改成 200 mm。观察分离度和第二峰到达时间。

<details><summary>核对答案</summary>

分离度随柱长的平方根增加，约为原来的两倍。保留时间和柱长成正比，增加到原来的四倍。

</details>

## 继续学习

- [一阶方程与特征线](../first-order-characteristics/README.md)　从特征线理解样品带迁移
- [可逆反应与扩散](../reaction-diffusion/README.md)　比较没有漂移时的高斯展宽
- [脉冲梯度扩散 NMR](../diffusion-nmr/README.md)　用扩散差异区分混合信号

## 参考资料

- [Harvey · Optimizing chromatographic separations](https://chem.libretexts.org/Courses/Northeastern_University/CHEM_1000%253A_General_Chemistry/12%253A_Chromatographic_and_Electrophoretic_Methods/12.3%253A_Optimizing_Chromatographic_Separations)
- [IUPAC · Diffusion coefficient](https://goldbook.iupac.org/terms/view/D01719)
