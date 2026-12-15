# C07 · 循环伏安与可逆氧化还原

[在线实验](https://felixjiashengfu.github.io/pde-visualization/topics/cyclic-voltammetry/) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

电势回到同一个值，电流为什么走了另一条路？

![循环伏安与可逆氧化还原默认实验的浏览器截图](preview.png)

## 复现实验

[还原峰附近](https://felixjiashengfu.github.io/pde-visualization/topics/cyclic-voltammetry/?modelVersion=1&scan=100&D=0.8&C=1&area=3&phase=27.5) · [相同电势回扫](https://felixjiashengfu.github.io/pde-visualization/topics/cyclic-voltammetry/?modelVersion=1&scan=100&D=0.8&C=1&area=3&phase=72.5) · [快速扫描](https://felixjiashengfu.github.io/pde-visualization/topics/cyclic-voltammetry/?modelVersion=1&scan=400&D=0.8&C=1&area=3&phase=27.5) · [反转电势](https://felixjiashengfu.github.io/pde-visualization/topics/cyclic-voltammetry/?modelVersion=1&scan=100&D=0.8&C=1&area=3&phase=50)

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
| 扫描速率 ν | `scan` | 10 – 500，步长 5 | 100 | mV/s |
| 扩散系数 D | `D` | 0.1 – 3，步长 0.05 | 0.8 | 10⁻⁹ m²/s |
| 总浓度 c* | `C` | 0.1 – 5，步长 0.1 | 1 | mM |
| 电极面积 A | `area` | 0.5 – 12，步长 0.5 | 3 | mm² |
| 扫描进度 | `phase` | 0 – 100，步长 0.25 | 27.5 | % |

## 模型与条件

### 用三角扫描控制表面组成

$$
\partial_t c_j=D\partial_{xx} c_j,\qquad \theta(t)=\frac{c_{\rm Red}(0,t)}{c^*}=\frac{1}{1+\exp[F(E-E^{\circ\prime})/(RT)]}
$$

平面电极、半无限扩散、单电子可逆对，Ox 和 Red 具有相同的 D，总浓度 c* 恒定。298.15 K 下从相对形式电势 +300 mV 扫至 −300 mV 再返回，初始与远场的 Red 分数均为 θ(0)。

### 扩散层记住整段扫描

$$
i(t)=-FAc^*\sqrt{\frac D\pi}\int_0^t\frac{\theta'(s)}{\sqrt{t-s}}\,ds
$$

将边界微小阶跃的半空间扩散解叠加。过去的表面变化以平方根核影响当前通量。还原消耗 Ox，电流取负。回扫时累积的 Red 可被氧化。

### 检查电流尺度

$$
|i_{pc}|\simeq0.4463\,FAc^*\sqrt{\frac{FD\nu}{RT}}
$$

ν 为扫描速率，代入 V/s。可逆扩散控制下把扫速增为四倍，峰高约翻倍。有限起始电势、折返电势和扫描步长会影响峰位与峰高。

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
| 当前电势差 | -30 | mV |
| 当前电流 | -7.2085 | μA |
| 还原峰电流 | -7.21075 | μA |
| 双峰间距 | 58 | mV |
| 还原峰相对偏差 | 0.0298922 | % |

Randles–Ševčík 极限给出 |iₚ| = 7.209 μA。扫描从有限正电势开始，每步 1 mV，这里仅计算法拉第电流。

完整周期分 1,200 步。对分段线性的表面分数逐段解析积分，得到半阶时间导数。扩散层图另用各小步中点的 erfc 响应叠加。标出的 Epc、Epa 是离散电流的极小点和极大点。

**适用范围**　忽略电容、电阻、对流、异相动力学阻力、后续化学反应和吸附。这里只有理想可逆对的一圈响应，参数为教学设置。

## 动手验证

锁定还原峰附近的结果，再选择“相同电势回扫”。检查电极处和离开电极后的浓度。

<details><summary>核对答案</summary>

两次电势均在 −30 mV 附近，表面比例由 Nernst 条件确定，恰好相同。向溶液内部走，扩散历史不同，表面梯度和电流也就不同。

</details>

## 继续学习

- [电位阶跃与计时安培](../cottrell/README.md)　先看单个阶跃的扩散电流
- [离子迁移与扩散](../nernst-planck/README.md)　讨论支持电解质抑制的迁移项
- [扩散双电层](../double-layer/README.md)　单独考察平衡双电层电容

## 参考资料

- [Chemistry LibreTexts · Cyclic voltammetry](https://chem.libretexts.org/Courses/Sewanee%3A_The_University_of_the_South/Instrumental_Analysis_%28CHEM_311%29/13%3A_Electrochemical_Methods/13.04%3A_Voltammetry/13.4.04%3A_Cyclic_Voltammetry)
- [IUPAC · Randles–Ševčík equations](https://goldbook.iupac.org/terms/view/09143)
- [IUPAC · Cottrell equation](https://goldbook.iupac.org/terms/view/09069)
