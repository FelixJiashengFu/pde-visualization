# 页面构建与数据格式

站点使用静态 HTML。旧专题保留原有实现，化学专题共用界面，构建后每个实验只需一个文件。主程序不需要 npm 运行时依赖、远程脚本或模型服务。

## 修改位置

| 内容 | 编辑位置 | 构建结果 |
| --- | --- | --- |
| 专题分类、编号顺序、标题、关键词、三个关联入口 | [catalog.json](catalog.json) | 目录、切换窗口、页尾 |
| 首页、学习路线、卡片示意图、轨道点云 | [home.cjs](home.cjs)、[home.js](home.js)、[home.css](home.css)、[tiles.cjs](tiles.cjs)、[orbital.js](orbital.js) | 根目录 `index.html` |
| 通用导航、收藏、快捷搜索和窄屏公式 | [frame.cjs](frame.cjs)、[frame.js](frame.js)、[frame.css](frame.css)、[legacy.js](legacy.js)、[legacy.css](legacy.css) | 全部专题 |
| 每个化学实验的数值方法与讲义 | `topics/<slug>/source/model.cjs` 和 `lesson.cjs` | 对应页面与说明 |
| 化学实验界面、坐标变换、探针和导出 | [chemistry/](chemistry/) | 12 个专题 |
| 跨模型反推与条件联动 | [studio/](studio/) | `studio/index.html` |
| 截图与预设导出 | [capture-atlas.cjs](../scripts/capture-atlas.cjs) | 首页与联动台截图、化学专题预览和对照 JSON |

`npm run build` 是统一构建的最后一步。直接维护的原专题在 `topics/<slug>/index.html` 编辑。不要修改标有 `atlas:head`、`atlas:start` 和 `atlas:end` 的公共块。带有原始构建入口的专题先按本专题说明重建，再运行统一构建。校验时在临时目录执行原生成器，叠加同一导航，并对比分发文件。

```bash
# Node.js 24 与 Python 3。以下两步不需要安装浏览器或 npm 依赖。
npm run build
npm run verify

# 断网运行现有专题，测试目录、交互、文件恢复和无障碍规则
npm ci
npx playwright install chromium
npm run test:browser

# 更新截图和示例后应检查图像与变更列表
npm run capture
npm run test:atlas

# 可选的跨引擎测试
npx playwright install firefox webkit
PDE_BROWSER=firefox npm run test:atlas
PDE_BROWSER=webkit npm run test:atlas
```

## 计算与校验

[化学模型](chemistry/math.cjs) 使用工厂函数共享常量、误差函数、求积和画图数据结构。每个模型声明 `controls`、`presets`、可播放的 `sweep` 以及 `solve(parameters)`。两张图、四项读数和一项收支或误差检查都来自这次计算。构建器把工厂函数直接内联。KaTeX 只在构建期生成原生 MathML。

新增专题时，登记小写短横线 slug、可检索的中英文词、关联页和独立验证方法。在 [tiles.cjs](tiles.cjs) 添加概念图，或复用化学模型曲线。目录卡片图省略轴标，供导航使用。点击预览可查看实际界面。首页的氢原子点云从径向概率与角分布采样，颜色记录实波函数符号，轨道页则是二维截面。

[共享校验](chemistry/verify.cjs) 逐一检查预设、滑块端点和图形数据。专题自身的 `verify.cjs` 负责提供独立的物理检验与可解释的容差。[联动实验核验](studio/verify.cjs) 检查正向与反向计算、单位、比例关系以及哪些读数应随哪个参数变化。

## 数据与链接

- URL 使用 `modelVersion=1`、各控件的键名与可选的 `ref`。基准值按该版本的控件顺序排列。`v` 是 Morse 振动量子数。若参数意义、单位、选项顺序或控件顺序变化，需升级版本并提供迁移方法。
- JSON 包含格式 `pde-visualization/lab`、版本、专题、参数、基准、控制量、读数、检验和链接。导入只使用经校验的已知参数与基准，忽略文件里的计算结果和网址。格式、专题、范围、步长或版本不匹配时不会覆盖当前实验。
- CSV 使用 UTF-8 和一行表头。`run` 区分当前与基准，`panel` 区分参数、观测量和两张图。折线把坐标写进 `x,y`，二维场在每个格点额外给出 `value`。同一个电势可能对应正扫和回扫，需结合 `series` 区分。图形导出为 PNG。
- 联动实验台的 `baseline` 只保存对照 D。手工输入保留在当前页面和主动导出的 CSV 中。关联专题跳转时使用目标模型的参数顺序与约束。
- 在线目录提供 HTML 下载，本地目录的「文件位置」展示已保存的路径。单个专题下载后独立计算。脱离目录的文件使用在线关联链接。保留仓库目录结构即可在断网时跨专题跳转。收藏、布局和最近浏览只存储在当前浏览器，禁止存储时退回页面内存。

[化学实验指南与对照文件](../docs/chemistry/README.md) · [返回项目](../README.md)
