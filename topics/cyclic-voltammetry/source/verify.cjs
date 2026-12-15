require('../../../site/chemistry/verify.cjs')(__dirname, ({ solve, near, assert }) => {
  const a = solve().raw;
  near(a.E[a.ia] - a.E[a.ic], 57, 2, '可逆单电子峰间距 / mV');
  assert(a.cath < 0 && a.an > 0 && a.ia > 600 && a.ic < 600);
  near(-a.cath / a.ip, 1, 0.0004, 'Randles–Ševčík');
  near(solve({ scan: 400 }).raw.cath / a.cath, 2, 1e-12, '扫速平方根');
  near(solve({ C: 2 }).raw.cath / a.cath, 2, 1e-12, '浓度正比');
  const reverse = solve({ phase: 72.5 }).raw;
  near(a.E[a.index], reverse.E[reverse.index], 1e-10);
  near(a.layer[0], reverse.layer[0], 1e-14, '同电势表面浓度');
  assert(Math.abs(a.layer[5] - reverse.layer[5]) > 0.1, '扩散层保留扫描历史');
  for (const phase of [0, 25, 50, 75, 100]) {
    const p = solve({ phase }).raw;
    near(p.layer[0], p.red[p.index], 1e-12);
    assert(p.layer.every((z) => z >= 0 && z <= 1));
    near(p.layer.at(-1), p.red[0], 0.001);
  }
  const errors = [300, 600, 1200, 2400].map((n) => solve({}, n).check[1]);
  assert(
    errors.every((e, i) => !i || e < errors[i - 1] / 2),
    '电势步长加密'
  );
});
