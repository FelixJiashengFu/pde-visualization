require('../../../site/chemistry/verify.cjs')(__dirname, ({ model, params, near, assert, math }) => {
  for (const z of [-4, -0.01, 0, 0.01, 4])
    near(model.bernoulli(-z), Math.exp(z) * model.bernoulli(z), 1e-13);
  const state = (p, N, s) => model.state(params(p), N, s);
  const a = state({}),
    b = state({ charge: 1 });
  for (const x of [a, b, state({ charge: 3, voltage: 100, D: 3, t: 8 })]) {
    near(math.sum(x.c) / x.N, 1, 2e-9, '离子总量');
    assert(x.c.every((v) => v >= 0));
    near(x.flux[0], 0, 0);
    near(x.flux[x.N], 0, 0);
  }
  a.c.forEach((v, i) => near(v, b.c[a.N - 1 - i], 1e-11, '反号镜像'));
  state({ voltage: 0 }).c.forEach((v) => near(v, 1, 1e-11));
  const eq = state({ D: 3, t: 8 });
  eq.c.forEach((v, i) => near(v, eq.eq[i], 2e-9, '长时间极限'));
  // At fixed cell count, backward Euler has first-order time error.
  const probe = (n) => state({}, 60, n).c[0];
  const q = (probe(120) - probe(240)) / (probe(240) - probe(480));
  assert(q > 1.95 && q < 2.05, '时间加密比 ' + q);
});
