# C10 · 氢原子轨道

[在线实验](https://felixjiashengfu.github.io/pde-visualization/topics/hydrogen-orbitals/) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

轨道图里的两种颜色，跟电子出现的概率有什么关系？

![氢原子轨道默认实验的浏览器截图](preview.png)

## 复现实验

[3d · xz](https://felixjiashengfu.github.io/pde-visualization/topics/hydrogen-orbitals/?modelVersion=1&orbital=6&view=0&Z=1&angle=0&zoom=1.3) · [2s 径向节点](https://felixjiashengfu.github.io/pde-visualization/topics/hydrogen-orbitals/?modelVersion=1&orbital=1&view=0&Z=1&angle=0&zoom=1) · [2p 密度](https://felixjiashengfu.github.io/pde-visualization/topics/hydrogen-orbitals/?modelVersion=1&orbital=2&view=1&Z=1&angle=0&zoom=1.3) · [4f 六瓣](https://felixjiashengfu.github.io/pde-visualization/topics/hydrogen-orbitals/?modelVersion=1&orbital=8&view=0&Z=1&angle=12&zoom=1.3)

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
| 实轨道 | `orbital` | 1s / 2s / 2pᶻ / 3s / 3pᶻ / 3d · z² / 3d · xz / 4f · z³ / 4f · z(3x² − z²) | 3d · xz | — |
| 显示量 | `view` | 波函数 ψ / 概率密度 |ψ|² | 波函数 ψ | — |
| 核电荷数 Z | `Z` | 1 – 6，步长 1 | 1 | — |
| 截面内旋转 | `angle` | 0 – 180，步长 1 | 0 | ° |
| 视野倍率 | `zoom` | 0.6 – 2.2，步长 0.05 | 1.3 | × |

## 模型与条件

### 分离径向和角向变量

$$
\left[-\tfrac12\nabla^2-\frac{Z}{r}\right]\psi=E\psi,\qquad \psi=R_{n\ell}(r)Y_{\ell}(\theta,\varphi)
$$

采用原子单位和固定点核，单电子波函数在原点保持有限，在无穷远衰减。Z 为核电荷数。实球谐函数可以是简并磁量子态的线性组合。

### 在截面上读符号与节点

$$
R_{n\ell}\propto e^{-\rho/2}\rho^\ell L_{n-\ell-1}^{2\ell+1}(\rho),\quad\rho=\frac{2Zr}{na_0}
$$

通过关联 Laguerre 多项式计算径向函数。径向节点有 n−ℓ−1 个，角向节点有 ℓ 个。图像为过核的 xz 截面，可在平面内旋转。平方后符号消失，密度零点仍保留。

### 球壳的概率要乘体积因子

$$
P(r)=r^2|R_{n\ell}(r)|^2,\qquad \langle r\rangle=\frac{a_0}{2Z}\big[3n^2-\ell(\ell+1)\big]
$$

实球谐函数已经按整个单位球归一。P(r)dr 才是半径落在薄壳内的概率。取 1s 时，原点的电子密度最大，径向概率密度却为零。

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
| 能量 | -1.51174 | eV |
| 平均半径 | 10.5 | a₀ |
| 径向节点 | 0 | 个 |
| 角向节点 | 2 | 个 |
| 径向归一化偏差 | 3.55271e-15 | — |

在 0 到 16n²a₀/Z 上积分 r²|R|²。实球谐函数在完整立体角上的平方积分为 1。

截面按 221 × 221 网格计算。色标对 |ψ| 取 0.6 次幂或对 |ψ|² 取 0.3 次幂来展示尾部，最大值按当前视野归一。数据导出保留原值。径向图展示前 3n²a₀/Z，数值归一化用更宽的窗口。

**适用范围**　二维截面不等于三维等值面或投影。所选角向函数包含 pᶻ、dₓᶻ、d 的 3z²−r² 形式，以及 f 的 z(5z²−3r²) 和 z(3x²−z²) 形式。忽略有限核质量、自旋、精细结构和多电子效应。

## 动手验证

选择 2s，再改为 2p。它们的能量相同，节点也相同吗？

<details><summary>核对答案</summary>

理想库仑势的能量只取决于 n 与 Z。2s 有一个径向节点，2p 有一个角向节面。把 Z 加倍，平均半径减半，束缚能绝对值变成四倍。

</details>

## 继续学习

- [Morse 势与分子振动](../morse-oscillator/README.md)　比较另一种势阱的本征值
- [圆形鼓面与 Bessel 模态](../circle-drum/README.md)　观察鼓面模态的节圆与节径
- [调和函数与平均值原理](../harmonic-functions/README.md)　联系球谐函数与势场

## 参考资料

- [Chemistry LibreTexts · Hydrogen atom](https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Supplemental_Modules_%28Physical_and_Theoretical_Chemistry%29/Quantum_Mechanics/09._The_Hydrogen_Atom/Chapter_7.__Hydrogen_Atom)
- [NIST · CODATA 2022](https://physics.nist.gov/cuu/Constants/)
