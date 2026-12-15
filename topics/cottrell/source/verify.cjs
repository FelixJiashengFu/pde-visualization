require('../../../site/chemistry/verify.cjs')(__dirname, ({ solve, near, assert, math }) => {
  const a = solve({ mode: 0, t: 1 }).raw,
    b = solve({ mode: 0, t: 4 }).raw;
  near(a.current, 2 * b.current, 1e-12);
  near(2 * a.q, b.q, 1e-12);
  near(a.surface, 0, 1e-12);
  near(a.current, math.F * 3 * Math.sqrt(0.8e-9 / Math.PI), 1e-12, 'Cottrell SI 单位');
  for (const k of [1, 30, 400]) {
    const r = solve({ k, t: 1 }).raw;
    assert(r.current < a.current && r.surface > 0);
    near(r.current, math.F * 3 * r.surface * k * 1e-6, 1e-13, 'Robin 界面');
    near(r.deficit, r.q, 5e-6);
    near(
      (solve({ k, t: 1.0001 }).raw.q - solve({ k, t: 0.9999 }).raw.q) / 0.0002,
      r.current,
      1e-7,
      '电荷导数'
    );
  }
  near(math.erfcx(1000), 0.0005641893014533876, 1e-17);
});
