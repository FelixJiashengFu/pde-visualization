const { bySlug } = require('../common.cjs');
const { model } = require('./template.cjs');
const math = require('./math.cjs')();
const references = require('./references.cjs');
function notes(t) {
  const content = require('../../topics/' + t.slug + '/source/lesson.cjs');
  const { controls, presets, solve } = model(t)(math);
  const p = Object.fromEntries(controls.map((c) => [c.key, c.value]));
  const { metrics, check } = solve(p);
  const base = 'https://felixjiashengfu.github.io/pde-visualization/topics/' + t.slug + '/';
  const links = presets.map(
    ([name, params]) => `[${name}](${base}?${new URLSearchParams({ modelVersion: 1, ...p, ...params })})`
  );
  return `# ${t.code} · ${t.title}

[在线实验](${base}) · [单文件 HTML](index.html) · [可编辑源码](source/) · [数学核验](source/verify.cjs) · [返回目录](../../README.md)

${content.prompt}

![${t.title}默认实验的浏览器截图](preview.png)

## 复现实验

${links.join(' · ')}

使用预设、滑块或数字框修改参数，点「锁定当前结果作对照」保存基准。切换预设会保留基准。「重置」同时清空基准。复制链接或导出实验 JSON 可以恢复两组参数。CSV 记录曲线、网格和读数，PNG 可用于实验笔记。

| 参数 | 变量 | 范围或选项 | 默认值 | 单位 |
| --- | --- | --- | --- | --- |
${controls.map((c) => `| ${c.label} | \`${c.key}\` | ${c.options ? c.options.join(' / ') : c.min + ' – ' + c.max + '，步长 ' + c.step} | ${c.options ? c.options[c.value] : c.value} | ${c.unit || '—'} |`).join('\n')}

## 模型与条件

${content.steps.map(([title, tex, description]) => `### ${title}\n\n$$\n${tex}\n$$\n\n${description}`).join('\n\n')}

## 默认读数与核验

| 观测量 | 默认读数 | 单位 |
| --- | ---: | --- |
${[...metrics, check].map(([name, value, unit]) => `| ${name} | ${math.fmt(value, 6)} | ${unit || '—'} |`).join('\n')}

${check[3]}

${content.method}

**适用范围**　${content.limit}

## 动手验证

${content.task[0]}

<details><summary>核对答案</summary>

${content.task[1]}

</details>

## 继续学习

${t.related.map((s, i) => `- [${bySlug[s].title}](../${s}/README.md)　${content.bridges[i]}`).join('\n')}

## 参考资料

${content.refs.map((k) => `- [${references[k][0]}](${references[k][1]})`).join('\n')}
`;
}
function sourceNotes(t) {
  return `# ${t.title} · 源码

- [model.cjs](model.cjs) 定义参数、预设与计算方法。浏览器和 Node 调用同一份工厂函数。
- [lesson.cjs](lesson.cjs) 提供推导、边界条件、练习、局限和参考资料键。
- [verify.cjs](verify.cjs) 给出专题专有的物理与数值检验。共享校验另测默认参数、所有预设、参数端点与非有限值。
- [共享实验界面](../../../site/chemistry/) 和 [目录元数据](../../../site/catalog.json) 由构建器内联。勿直接编辑生成的专题页和上级 README。

在仓库根目录执行以下命令。

\`\`\`bash
node topics/${t.slug}/source/verify.cjs
npm run build
npm run verify
\`\`\`

安装开发依赖与 Chromium 后可用 \`npm run capture\` 重拍预览，\`npm run test:browser\` 检验交互与单文件离线运行。详见[构建与数据格式](../../../site/README.md)。
`;
}
module.exports = { notes, sourceNotes };
