require('../../../site/chemistry/verify.cjs')(__dirname, ({ model, params, near, solve, assert }) => {
  for (const v of [0, 2, 7]) {
    const p = params({ v }),
      r = solve({ v }).raw,
      c = model.constants(p);
    for (const x of r.turn) near(c.potential(x), r.E, 1e-9, '转折点');
    near(c.potential(0), 0, 0);
    const errors = [300, 600, 1200].map((n) => Math.abs(model.discrete(p, n) - r.E));
    near(errors[0] / errors[1], 4, 0.04, '空间二阶');
    near(errors[1] / errors[2], 4, 0.02, '空间二阶');
    assert(r.numeric > 0 && r.E < p.depth && r.spacing < r.harmonic);
  }
  const a = solve({ mass: 1 }).raw,
    b = solve({ mass: 4 }).raw;
  near(a.harmonic / b.harmonic, 2, 1e-13, '同位素尺度');
  assert(a.levels.every((E, i) => i < 2 || E - a.levels[i - 1] < a.levels[i - 1] - a.levels[i - 2]));
  for (const mass of [0.5, 15])
    for (const a of [1, 2.5]) {
      const { levels, E, numeric } = solve({ mass, a, v: 7, depth: 25000 }).raw;
      assert(levels.at(-1) < 25000 && levels.at(-1) > E);
      near(numeric / E, 1, 0.003, '极限参数能级');
    }
});
