# C12 · 二元混合物相分离

[在线实验](https://felixjiashengfu.github.io/pde-visualization/topics/cahn-hilliard/) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

平均组成没有改变，起初均匀的混合物为何会分成两相？

![二元混合物相分离默认实验的浏览器截图](preview.png)

## 复现实验

[双连续相](https://felixjiashengfu.github.io/pde-visualization/topics/cahn-hilliard/?modelVersion=1&mean=0&kappa=0.75&seed=17&t=32) · [少数相液滴](https://felixjiashengfu.github.io/pde-visualization/topics/cahn-hilliard/?modelVersion=1&mean=0.25&kappa=0.75&seed=17&t=50) · [线性稳定](https://felixjiashengfu.github.io/pde-visualization/topics/cahn-hilliard/?modelVersion=1&mean=0.7&kappa=0.75&seed=17&t=18) · [起始涨落](https://felixjiashengfu.github.io/pde-visualization/topics/cahn-hilliard/?modelVersion=1&mean=0&kappa=0.75&seed=17&t=0)

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
| 平均组成 ū | `mean` | -0.7 – 0.7，步长 0.05 | 0 | — |
| 梯度能系数 κ | `kappa` | 0.55 – 1.2，步长 0.05 | 0.75 | — |
| 初始扰动种子 | `seed` | 1 – 99，步长 1 | 17 | — |
| 无量纲时间 t | `t` | 0 – 60，步长 1 | 32 | — |

## 模型与条件

### 组分偏好和界面代价竞争

$$
\mathcal F[u]=\int_\Omega\left[\frac{(u^2-1)^2}{4}+\frac{\kappa}{2}|\nabla u|^2\right]\,dA
$$

u 是可以取负值的无量纲组成差。双阱势偏好 ±1，κ 惩罚空间梯度。初始状态在给定均值上叠加固定种子的均匀小扰动，再去除扰动均值。

### 用化学势驱动守恒扩散

$$
\mu=u^3-u-\kappa\nabla^2u,\qquad \partial_tu=M\nabla^2\mu
$$

M = 1，两个空间方向均为周期边界。对方程全域积分可知总组成守恒。分部积分可得自由能变化率等于 −M∫|∇μ|²dA，连续系统不会增加自由能。

### 哪些尺度会长大

$$
\sigma(q)=Mq^2(1-3\bar u^2-\kappa q^2),\qquad q_*^2=\frac{1-3\bar u^2}{2\kappa}
$$

代入围绕均匀状态的微小 Fourier 模式。只有 1−3ū² > 0 时才存在增长波段，过短波长则被界面能压制。最快增长波长是早期连续模型的预期。

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
| 平均组成 | 0 | — |
| 组成标准差 | 0.645248 | — |
| 自由能密度 | 0.180368 | — |
| 耗散比例 | 28.4747 | % |
| 组成均值漂移 | 2.52484e-17 | — |

对 64 × 64 个格点直接求均值。周期边界下离散 Laplace 算子的和为零，时间推进不做裁剪或重新归一化。

64 × 64 周期网格，Δx = 1，Δt = 1/64。对组成和化学势各做一次五点差分，再显式推进。每 64 步保存一帧，离散自由能用前向差分计算，不对 u 做裁剪。

**适用范围**　没有流体速度、热噪声或实物标定。显式格式的能量耗散依赖时间步，连续能量律不自动保证任意离散设置稳定。对照图使用同一种子才能比较参数效应。

## 动手验证

锁定平均组成 0 的相场，再选线性稳定预设。哪个量能区分两种演化？

<details><summary>核对答案</summary>

平均组成各自守恒。相分离时组成标准差增大，线性稳定区的小扰动逐渐衰减。比较两次记录的自由能变化，均值不同的系统不能只靠终值高低判断稳定性。

</details>

## 继续学习

- [Turing 斑图与反应扩散](../turing-patterns/README.md)　比较非守恒的反应扩散斑图
- [Fisher–KPP 行波前沿](../fisher-kpp/README.md)　比较双稳态与单个行波前沿
- [数值稳定性与色散](../numerical-schemes/README.md)　分析时间步对高频模式的影响

## 参考资料

- [NIST FiPy · Cahn–Hilliard in 2D](https://pages.nist.gov/fipy/en/master/generated/examples.cahnHilliard.mesh2D.html)
- [MIT 10.626 · Nucleation and spinodal decomposition](https://ocw.mit.edu/courses/10-626-electrochemical-energy-systems-spring-2014/44f585f1fafca125ca338f3d72560a08_MIT10_626S14_S11lec38.pdf)
