// 运行：node topics/maxwell-euler/source/verify.cjs
// CI 入口：直接调用 physics.js 的 runChecks()（页面"数值自检"表格用的是同一套 47 项检查），
// 再运行 tests/standalone_check.js 核对单文件构建，并检查内嵌 MathJax 的许可证声明。
// 与 tests/check.js 不同，本脚本不改写 tests/report.json，在本地反复运行也不会弄脏工作区。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');

const topicDir = path.join(__dirname, '..');
const PHYS = require(path.join(__dirname, 'physics.js'));
let passed = 0, total = 0;
function check(name, fn) {
  total++;
  try { fn(); passed++; console.log('✓', name); }
  catch (e) { console.error('✗', name, '-', e.message); }
}

/* ---------- 47 项物理与数值检查 ---------- */
const res = PHYS.runChecks();
for (const c of res.checks) check(c.group + ' · ' + c.name + '（相对误差 ' + c.rel.toExponential(2) + '，容差 ' + c.tol.toExponential(1) + '）', () => assert(c.pass, '得到 ' + c.value + '，期望 ' + c.expected));
check('runChecks() 共 47 项', () => assert.equal(res.nTotal, 47, '检查项数 ' + res.nTotal));

/* ---------- 单文件构建 ---------- */
check('tests/standalone_check.js：脚本标签闭合、内核与 17 个交互部件齐全、内联 MathJax 无提前结束的 </script>', () => {
  const run = spawnSync(process.execPath, [path.join(__dirname, 'tests', 'standalone_check.js')], { encoding: 'utf8' });
  assert.equal(run.status, 0, (run.stdout || '') + (run.stderr || ''));
});
check('内嵌的 MathJax 附有 Apache-2.0 许可证全文', () => {
  const html = fs.readFileSync(path.join(topicDir, 'index.html'), 'utf8');
  const flat = (s) => s.replace(/\s+/g, ' ').trim();
  assert(flat(html).includes(flat(fs.readFileSync(path.join(__dirname, 'mathjax', 'LICENSE'), 'utf8'))), '缺少 mathjax/LICENSE 全文');
});
check('已登记到根目录的双曲型分类', () => {
  const root = fs.readFileSync(path.resolve(topicDir, '../..', 'index.html'), 'utf8');
  assert(root.slice(root.indexOf('id="hyperbolic"'), root.indexOf('id="parabolic"')).includes('topics/maxwell-euler/index.html'));
});

console.log(passed === total ? 'PASS ' + passed + '/' + total : 'FAIL ' + passed + '/' + total);
process.exit(passed === total ? 0 : 1);
