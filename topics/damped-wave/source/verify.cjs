// 运行：node topics/damped-wave/source/verify.cjs
// CI 入口：运行 tests/check.js 的 18 项数值检查（模态解与有限差分两个独立求解器交叉验证），
// 再核对单文件页面 ../index.html 的结构、离线性与内嵌 MathJax 的许可证声明。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');

const topicDir = path.join(__dirname, '..');
let passed = 0, total = 0;
function check(name, fn) {
  total++;
  try { fn(); passed++; console.log('✓', name); }
  catch (e) { console.error('✗', name, '-', e.message); }
}

/* ---------- 18 项数值检查（tests/check.js，结果同时写入 tests/report.json） ---------- */
const run = spawnSync(process.execPath, [path.join(__dirname, 'tests', 'check.js')], { cwd: __dirname, encoding: 'utf8' });
process.stdout.write(run.stdout || '');
process.stderr.write(run.stderr || '');
const report = JSON.parse(fs.readFileSync(path.join(__dirname, 'tests', 'report.json'), 'utf8'));
for (const r of report) check(r.check + '（' + r.detail + '）', () => assert(r.pass, '未通过'));
check('tests/check.js 正常结束且共 18 项', () => {
  assert.equal(run.status, 0, '退出码 ' + run.status);
  assert.equal(report.length, 18, '检查项数 ' + report.length);
});

/* ---------- 单文件页面 ---------- */
const html = fs.readFileSync(path.join(topicDir, 'index.html'), 'utf8');
check('单文件页面内联了 engine.js 的同一份数值内核', () => {
  const engine = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
  const flat = (s) => s.replace(/\r\n/g, '\n');
  assert(flat(html).includes(flat(engine).trim()), '页面里的内核与 source/engine.js 不一致，需重新运行 tests/build_standalone.js');
});
check('单文件离线：没有外部脚本、样式、图片或字体请求', () => {
  assert(!/<script[^>]+src\s*=/i.test(html), '存在 <script src>');
  assert(!/<link[^>]+href\s*=\s*["']https?:/i.test(html), '存在外部 link');
  assert(!/<img[^>]+src\s*=\s*["']https?:/i.test(html), '存在外部图片');
  assert(!/@import|url\(\s*["']?https?:/i.test(html), '存在外部 @import / url()');
});
check('内嵌的 MathJax 附有 Apache-2.0 许可证全文', () => {
  const flat = (s) => s.replace(/\s+/g, ' ').trim();
  assert(flat(html).includes(flat(fs.readFileSync(path.join(__dirname, 'mathjax', 'LICENSE'), 'utf8'))), '缺少 mathjax/LICENSE 全文');
});
check('已登记到根目录的双曲型分类', () => {
  const root = fs.readFileSync(path.resolve(topicDir, '../..', 'index.html'), 'utf8');
  assert(root.slice(root.indexOf('id="hyperbolic"'), root.indexOf('id="parabolic"')).includes('topics/damped-wave/index.html'));
});

console.log(passed === total ? 'PASS ' + passed + '/' + total : 'FAIL ' + passed + '/' + total);
process.exit(passed === total ? 0 : 1);
