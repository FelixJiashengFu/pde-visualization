const assert = require('node:assert/strict');
const { lab } = require('./template.cjs');

for (const D of [0.1, 0.8, 1.6, 3]) {
  for (const [t, scan, G] of [
    [0.1, 10, 20],
    [1, 100, 160],
    [10, 500, 400],
  ]) {
    const run = lab.solve({ D, t, scan, G });
    for (const [i, r] of run.entries()) {
      assert.equal(r.params.D, D);
      const error = Math.abs(r.inferred / D - 1);
      assert(error < (i === 2 ? 0.0007 : 1e-11), 'Round-trip ' + i + ' ' + error);
      assert(r.panel.lines.every((s) => s.x.every(Number.isFinite) && s.y.every(Number.isFinite)));
    }
  }
}
const p = { D: 0.8, t: 1, scan: 100, G: 160 };
const a = lab.solve(p),
  b = lab.solve({ ...p, D: 1.6 });
assert.equal(a[0].value, 50);
for (const i of [1, 2]) assert(Math.abs(b[i].value / a[i].value - Math.SQRT2) < 1e-12);
assert(Math.abs(b[3].value - a[3].value ** 2 / 100) < 1e-12);
for (const [i, v] of [
  [0, 29],
  [1, -1],
  [2, -2],
  [3, 0],
  [3, 101],
  [2, NaN],
])
  assert.equal(lab.infer(i, v, p), null);
for (const [control, value, affected] of [
  ['t', 2, [0, 1]],
  ['scan', 200, [2]],
  ['G', 100, [3]],
]) {
  const c = lab.solve({ ...p, [control]: value });
  for (let i = 0; i < 4; i++) assert.equal(c[i].value !== a[i].value, affected.includes(i));
}
console.log(
  'PASS diffusion studio: 48 inverse checks, scales, parameter isolation and invalid readings'
);
