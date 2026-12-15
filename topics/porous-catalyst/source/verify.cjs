require('../../../site/chemistry/verify.cjs')(__dirname, ({ solve, near, model, assert }) => {
  near(model.eta(0), 1, 0);
  near(model.eta(1), 0.939105856497994, 1e-13);
  near(solve({ k: 0 }).raw.flux, 0, 0);
  for (const phi of [0.01, 0.1, 1, 5, 20, 50]) {
    const f = (r) => model.ratio(r, phi);
    near(f(1), 1, 1e-12);
    const h = 1e-5;
    near((3 * (f(1 + h) - f(1 - h))) / (2 * h * phi ** 2), model.eta(phi), 2e-6, '表面梯度');
    assert(f(0) < f(0.7) && f(0.7) < 1);
  }
  const a = solve({ radius: 100, De: 0.5 }).raw,
    b = solve({ radius: 200, De: 2 }).raw;
  near(a.eff, b.eff, 1e-13, '相似准则');
  near(a.volume, a.eff, 1e-6);
});
