// 运行：node topics/harmonic-functions/source/verify.cjs
// CI 入口：运行 tests/math.cjs 的 12 项数学检查（Poisson 核、平均值性质、Green 恒等式与能量），
// 再核对单文件页面的离线性与目录登记。
// tests/browser.cjs 需要 Playwright 和浏览器，CI 不运行；结果保存在 tests/browser-results.json，见 source/README.md。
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

/* ---------- 12 项数学检查（tests/math.cjs，任一失败即抛错退出） ---------- */
const run = spawnSync(process.execPath, [path.join(__dirname, 'tests', 'math.cjs')], { encoding: 'utf8' });
process.stderr.write(run.stderr || '');
const results = JSON.parse(fs.readFileSync(path.join(__dirname, 'tests', 'math-results.json'), 'utf8'));
for (const r of results.results) check(r.name, () => assert.equal(run.status, 0, 'tests/math.cjs 退出码 ' + run.status));
check('tests/math.cjs 正常结束且 12 项全部通过', () => {
  assert.equal(run.status, 0, '退出码 ' + run.status);
  assert(/Mathematical checks: 12\/12 passed\./.test(run.stdout || ''), (run.stdout || '').trim());
});

/* ---------- 单文件页面 ---------- */
check('单文件离线：没有外部脚本、样式、图片或字体请求', () => {
  const html = fs.readFileSync(path.join(topicDir, 'index.html'), 'utf8');
  assert(!/<script[^>]+src\s*=/i.test(html), '存在 <script src>');
  assert(!/<link[^>]+href\s*=\s*["']https?:/i.test(html), '存在外部 link');
  assert(!/<img[^>]+src\s*=\s*["']https?:/i.test(html), '存在外部图片');
  assert(!/@import|url\(\s*["']?https?:/i.test(html), '存在外部 @import / url()');
});
check('已登记到根目录的椭圆型分类', () => {
  const root = fs.readFileSync(path.resolve(topicDir, '../..', 'index.html'), 'utf8');
  assert(root.slice(root.indexOf('id="elliptic"'), root.indexOf('id="nonlinear"')).includes('topics/harmonic-functions/index.html'));
});

console.log(passed === total ? 'PASS ' + passed + '/' + total : 'FAIL ' + passed + '/' + total);
process.exit(passed === total ? 0 : 1);
