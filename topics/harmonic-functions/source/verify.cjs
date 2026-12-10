// 运行：node topics/harmonic-functions/source/verify.cjs
// CI 入口：运行 tests/math.cjs 的 12 项数学检查（Poisson 核、平均值性质、Green 恒等式与能量），
// 再核对单文件页面的离线性与目录登记。
// 专题浏览器检查见 tests/browser.cjs，整个网站的浏览器检查见 scripts/test-browser.mjs。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const topicDir = path.join(__dirname, '..');
let passed = 0, total = 0;
function check(name, fn) {
  total++;
  try { fn(); passed++; console.log('✓', name); }
  catch (e) { console.error('✗', name, '-', e.message); }
}

/* ---------- 12 项数学检查（tests/math.cjs，任一失败即抛错退出） ---------- */
const results = require('./tests/math.cjs');
for (const r of results) check(r.name, () => assert.equal(r.status, 'passed'));
check('tests/math.cjs 正常结束且 12 项全部通过', () => {
  assert.equal(results.length, 12);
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
