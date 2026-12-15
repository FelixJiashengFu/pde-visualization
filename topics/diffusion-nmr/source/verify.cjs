require('../../../site/chemistry/verify.cjs')(__dirname, ({ solve, near, assert }) => {
  for (const G of [0, 20, 100, 220, 600]) {
    const r = solve({ G }).raw;
    near(r.q[0], 0, 1e-10);
    near(r.q.at(-1), 0, 1e-10);
    near(r.integrated, r.b, r.b * 1e-6);
    assert(r.signal <= 1 && r.signal > 0 && r.fitted <= r.mean + 1e-12);
    near(solve({ fraction: 100, G }).raw.fitted, 1.2, 1e-11);
  }
  near(solve({ G: 0 }).raw.signal, 1, 0);
  near(solve({ G: 200 }).raw.b / solve({ G: 100 }).raw.b, 4, 1e-12);
  near(solve({ G: 220 }).raw.b * 1e-6, 1683.47, 0.5);
  assert(solve({ G: 400 }).raw.fitted < solve({ G: 100 }).raw.fitted);
});
