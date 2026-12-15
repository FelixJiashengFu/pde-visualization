require('../../../site/chemistry/verify.cjs')(__dirname, ({ solve, near, math, assert }) => {
  for (const {
    raw: { a, b, t, H },
  } of [solve(), solve({ L: 50, alpha: 1.3, u: 5 }), solve({ phase: 100 })]) {
    for (const s of [a, b]) {
      const x = math.lin(0, 1.5 * s.tR, 6001),
        flux = x.map(s.flux);
      near(math.trap(x, flux), 1, 1e-10, '首达分布归一化');
      near(
        math.trap(
          x,
          flux.map((v, i) => x[i] * v)
        ),
        s.tR,
        1e-9,
        '保留时间'
      );
      near(
        math.trap(
          x,
          flux.map((v, i) => (x[i] - s.tR) ** 2 * v)
        ),
        s.sd ** 2,
        1e-9,
        '峰方差'
      );
      near(s.inside(s.tR * s.v, t), 0, 1e-11, '出口吸收');
      near(s.D, (s.v * H) / 2, 1e-12);
    }
  }
  near(solve({ alpha: 1 }).raw.rs, 0, 0);
  near(solve({ L: 200 }).raw.rs, 2 * solve({ L: 50 }).raw.rs, 1e-12);
  assert(solve({ u: 1.6 }).raw.H < solve({ u: 0.5 }).raw.H);
});
