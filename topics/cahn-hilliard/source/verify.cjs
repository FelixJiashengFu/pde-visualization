require('../../../site/chemistry/verify.cjs')(__dirname, ({ model, solve, near, assert }) => {
  const { N, dt, advance } = model;
  const constant = new Float64Array(N * N).fill(0.35);
  advance(constant, 0.75, 100);
  assert(constant.every((z) => z === 0.35));
  // Test one Fourier mode against the discrete dispersion relation.
  const eps = 1e-6,
    j = 6,
    u = Float64Array.from({ length: N * N }, (_, i) => eps * Math.cos((2 * Math.PI * j * i) / N));
  const k2 = 4 * Math.sin((Math.PI * j) / N) ** 2;
  advance(u, 0.75, 1);
  near(u[0] / eps, 1 + dt * k2 * (1 - 0.75 * k2), 1e-12);
  for (const mean of [-0.4, 0, 0.25, 0.7]) {
    const r = solve({ mean, kappa: 0.55, t: 60 });
    near(r.raw.avg, mean, 1e-12, '组成守恒');
    assert(
      r.raw.e.every((val, i, e) => !i || val <= e[i - 1] + 1e-13),
      '离散能量不增'
    );
    assert(r.primary.field.values.every((v) => Math.abs(v) < 1.1));
  }
  const start = solve({ t: 12 }).primary.field.values;
  assert(solve({ mean: 0.7 }).raw.sd < 0.01);
  assert(solve().raw.sd > 0.4);
  assert.deepEqual(solve({ t: 12 }).primary.field.values, start, '固定种子可复现');
  assert.notDeepEqual(solve({ seed: 18, t: 12 }).primary.field.values, start);
});
