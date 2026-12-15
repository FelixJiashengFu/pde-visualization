require('../../../site/chemistry/verify.cjs')(__dirname, ({ solve, near, assert }) => {
  const a = solve().raw,
    b = solve({ potential: -75 }).raw;
  near(a.lambda * 1e9, 3.04, 0.01);
  near(a.lambda, 2 * solve({ salt: 40 }).raw.lambda, 1e-20);
  near(a.sigma, -b.sigma, 1e-14);
  near(a.cap, b.cap, 1e-14);
  near(
    (solve({ potential: 75.001 }).raw.sigma - solve({ potential: 74.999 }).raw.sigma) / 2e-6,
    a.cap,
    1e-8,
    '电荷导数'
  );
  near(a.field[0], a.u, 1e-14);
  near(a.sigma, -a.ions, 5e-8, '电中性');
  const i = 80;
  near(
    (a.field[i - 1] + a.field[i + 1] - 2 * a.field[i]) / 0.015 ** 2,
    Math.sinh(a.field[i]),
    5e-5,
    'Poisson–Boltzmann 残差'
  );
  assert(solve({ potential: 0 }).raw.field.every((v) => v === 0));
  assert(solve({ potential: 3 }).metrics[3][1] < 0.001);
});
