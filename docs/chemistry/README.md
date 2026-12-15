# 化学模型实验指南

[化学目录](https://felixjiashengfu.github.io/pde-visualization/?category=chemistry#topics) · [联动实验台](https://felixjiashengfu.github.io/pde-visualization/studio/) · [专题总表](../../README.md) · [全部示例 JSON](examples/)

## 先做一次跨模型对照

打开 [扩散系数联动实验](https://felixjiashengfu.github.io/pde-visualization/studio/?D=1.6&t=1&scan=100&G=160&baseline=0.8)，或离线打开 `studio/index.html`。基准和当前的 D 分别为 0.8 和 1.6，单位为 10⁻⁹ m²/s。仪器条件、几何和初值都保持固定。这是同一个物理参数进入四种理想模型的教学比较，所有示例数字都来自模拟。

![扩散系数加倍时的四种模拟观测](../assets/studio.png)

1. **空间展宽**　初始标准差为 30 μm，t = 1 s。计算 (σ²−30²)/(2t) 可得以 μm²/s 表示的 D。单位换算后，50 μm 和 64.031 μm 分别给出约 0.8 和 1.6。
2. **计时安培**　比较电流与时间的双对数图。完全吸收界面的斜率为 −1/2。电极面积 3 mm²，单电子反应，体相浓度 1 mM。比较相同时间的电流大小，预期比值为 √2。[IUPAC · Cottrell equation](https://goldbook.iupac.org/terms/view/09069)
3. **循环伏安**　按 100 mV/s 扫描可逆电对。正向模拟用 1 mV 步长离散边界，反算使用理论峰电流，因此会留下约 0.06% 的 D 偏差。扫速改为 400 mV/s 时，另外三张图不受影响。[IUPAC · Randles–Ševčík equations](https://goldbook.iupac.org/terms/view/09143)
4. **扩散 NMR**　δ = 3 ms，Δ = 55 ms，G = 160 mT/m。单组分下，S/S₀ 从 0.4905 变到约 0.2406。切到专题后再选择两组分，比较大 b 时的表观 D。[Stejskal & Tanner (1965)](https://doi.org/10.1063/1.1695690)

在「由读数反推 D」里改变一个值。例如将当前标准差改成 50 μm，其余观测不动。空间法反推值改回 0.8，其他三种仍接近 1.6。导出 CSV 会保留输入值和反推值。参数链接只保存正向模拟条件。更换条件会重新载入模拟读数。

## 十二组可重新打开的对照

每个文件由真实浏览器在断网条件下，从默认状态锁定基准并选择第二个预设后导出。点 JSON 链接，保存 GitHub 的 Raw 文件，或直接使用本目录中的 `examples/`。打开对应专题，选择「数据导出 → 导入实验 JSON」。导入时会重新计算结果。用白色虚线、基准场和读数差异核对变化。

| 实验 | 第二组条件 | 建议验证的现象 | 保存的参数 |
| --- | --- | --- | --- |
| [C01 可逆反应与扩散](../../topics/reaction-diffusion/README.md) | 关闭正逆反应 | 扩散仍使方差随时间增加 | [JSON](examples/reaction-diffusion.json) |
| [C02 酸碱中和前沿](../../topics/acid-base-front/README.md) | 两侧初始当量相等 | 中性点保持在原点 | [JSON](examples/acid-base-front.json) |
| [C03 多孔球催化剂](../../topics/porous-catalyst/README.md) | 弱内扩散限制 | 球心与表面浓度差缩小 | [JSON](examples/porous-catalyst.json) |
| [C04 离子迁移与扩散](../../topics/nernst-planck/README.md) | 电荷从 +1 变为 −1 | 均匀初态产生左右镜像浓度场 | [JSON](examples/nernst-planck.json) |
| [C05 扩散双电层](../../topics/double-layer/README.md) | 表面电势降至 8 mV | 线性近似更接近非线性解 | [JSON](examples/double-layer.json) |
| [C06 电位阶跃](../../topics/cottrell/README.md) | 完全吸收 | 界面浓度为零，电荷随 √t 增大 | [JSON](examples/cottrell.json) |
| [C07 循环伏安](../../topics/cyclic-voltammetry/README.md) | −30 mV 回扫 | 表面浓度相同，扩散层与电流不同 | [JSON](examples/cyclic-voltammetry.json) |
| [C08 色谱迁移](../../topics/chromatography/README.md) | 选择性为 1 | 两峰共洗脱 | [JSON](examples/chromatography.json) |
| [C09 扩散 NMR](../../topics/diffusion-nmr/README.md) | 单组分 | 表观 D 与扩散权重无关 | [JSON](examples/diffusion-nmr.json) |
| [C10 氢原子轨道](../../topics/hydrogen-orbitals/README.md) | 2s 轨道 | 与 3d 的角向节点对照，辨认径向节点 | [JSON](examples/hydrogen-orbitals.json) |
| [C11 Morse 势](../../topics/morse-oscillator/README.md) | 增大约化质量 | 相邻振动能级间距减小 | [JSON](examples/morse-oscillator.json) |
| [C12 相分离](../../topics/cahn-hilliard/README.md) | 非对称平均组成 | 少数相形成分散结构 | [JSON](examples/cahn-hilliard.json) |

## 读数和图像的约定

- 横轴、纵轴和数值单位以当前图为准。鼠标移动或键盘聚焦画布后用方向键读数，Shift 加方向键可大幅移动。折线读数在相邻样本间插值，二维场读最近网格点。
- 曲线上方的色带提示沿横轴的相对变化。酸碱页显示指示剂的碱式比例，琥珀端为 0，青色端为 1。轨道页两个符号的色标随视野归一，跨图比较绝对值须用色标数字或 CSV。
- 联动台的基准只锁定 D，四种仪器的其他条件始终与当前相同。单个专题的基准锁定所有控制量。跨专题带入只传递物理意义和单位兼容的量。
- [Gray–Scott 斑图](../../topics/turing-patterns/README.md) 另提供一步反应收支核对和二维场数据。将其开放体系的净补给与 [Cahn–Hilliard](../../topics/cahn-hilliard/README.md) 的守恒组成对照。前者的参数分区是教学示意，场图由数值演化产生。
- 示例参数不代表特定分子实测值或真实仪器标定。用于作业或报告时，注明模型、几何、假设、参数、离散设置和版本。CSV 中的数值保留计算精度，页面读数按有效位数显示。

## 复现与维护

仓库根目录运行 `npm run verify` 检查模型、构建和目录。安装浏览器开发依赖后运行 `npm run capture` 重拍图像与示例，再运行 `npm run test:browser` 验证单文件、跨页联动、读数和导入导出。[开发与数据格式说明](../../site/README.md)
