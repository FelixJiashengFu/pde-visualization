const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const math = require('./math.cjs')();

module.exports = function verify(folder, verifyPhysics) {
  const slug = path.basename(path.dirname(folder));
  const model = require(path.join(folder, 'model.cjs'))(math);
  const { controls, presets, sweep } = model;
  const defaults = Object.fromEntries(controls.map((c) => [c.key, c.value]));
  const params = (overrides) => ({ ...defaults, ...overrides });
  const solve = (overrides, ...rest) => model.solve(params(overrides), ...rest);
  const near = (actual, expected, tol, what = '数值') =>
    assert(Math.abs(actual - expected) <= tol, `${what}: |${actual} − ${expected}| > ${tol}`);
  assert(controls.length === Object.keys(defaults).length && Object.hasOwn(defaults, sweep));
  for (const key of ['ref', 'modelVersion'])
    assert(!Object.hasOwn(defaults, key), 'Parameter shadows URL metadata ' + key);
  const cases = [{}, ...presets.map(([, vals]) => vals)];
  for (const edge of ['min', 'max']) {
    cases.push(Object.fromEntries(controls.map((c) => [c.key, c[edge]])));
    for (const c of controls) cases.push({ [c.key]: c[edge] });
  }
  const finite = (x) => assert(Number.isFinite(x), `${slug}: non-finite ${x}`);
  for (const overrides of cases) {
    const p = params(overrides);
    assert.deepEqual(Object.keys(p), Object.keys(defaults), '预设有未声明参数');
    for (const { key, min, max, step } of controls) {
      assert(p[key] >= min && p[key] <= max, key);
      const ticks = (p[key] - min) / step;
      near(ticks, Math.round(ticks), 1e-7, key);
    }
    const r = solve(overrides);
    for (const panel of [r.primary, r.secondary]) {
      assert(panel.xLabel && panel.yLabel && panel.title);
      assert(panel.field || panel.lines.length);
      for (const l of panel.lines) {
        assert(l.x.length > 0 && l.x.length === l.y.length);
        l.x.forEach(finite);
        l.y.forEach(finite);
      }
      if (panel.field) {
        const f = panel.field;
        assert.equal(f.values.length, f.size ** 2);
        f.values.forEach(finite);
        assert(f.max > f.min);
      }
    }
    assert.equal(r.metrics.length, 4);
    for (const row of [...r.metrics, r.check]) finite(row[1]);
    assert(!/NaN|undefined|Infinity/.test(r.note + r.check[3]));
  }
  verifyPhysics({ model, params, solve, near, math, assert });
  const page = path.join(folder, '..', 'index.html');
  if (fs.existsSync(page)) {
    const html = fs.readFileSync(page, 'utf8').replaceAll('\r\n', '\n');
    assert(
      html.includes(require(path.join(folder, 'model.cjs')).toString().replaceAll('\r\n', '\n')),
      '重新运行 npm run build'
    );
    assert(!/<script\b[^>]*\bsrc=|<link\b[^>]*stylesheet|@import\s/i.test(html), '发布页引用外部资源');
    assert(html.includes('<math') && !html.includes('<merror'), '缺少原生公式');
  }
  console.log(`PASS ${slug}: ${cases.length} preset / boundary runs and independent model checks`);
};
