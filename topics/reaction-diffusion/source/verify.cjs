require('../../../site/chemistry/verify.cjs')(__dirname, ({ solve, near, math }) => {
  for (const p of [{ t: 0 }, { t: 2 }, { t: 12, D: 3 }, { kf: 0, kr: 0 }]) {
    const { primary, raw } = solve(p);
    const [a, b, c] = primary.lines;
    near(raw.mass, raw.expected, raw.expected * 6e-7, '有限窗总量');
    near(math.trap(a.x, a.y) / raw.mass, raw.a, 1e-12);
    a.y.forEach((v, i) => near(v + b.y[i], c.y[i], 1e-14));
    const variance =
      math.trap(
        c.x,
        c.y.map((v, i) => v * c.x[i] ** 2)
      ) / raw.mass;
    near(variance, raw.width ** 2, 2e-5 * raw.width ** 2, '二阶矩');
  }
  near(solve({ kf: 1, kr: 0, t: 1 }).raw.a, 1 / Math.E, 1e-14);
  near(solve({ kf: 0, kr: 0 }).raw.a, 1, 0);
  near(solve({ kf: 2, kr: 1, t: 12 }).raw.a, 1 / 3, 1e-12);
  // Independently differentiate A at x=0 on a time stencil.
  const at = (t) => solve({ t }).primary.lines[0].y[250];
  const {
    primary: {
      lines: [a, b],
    },
  } = solve({ t: 2 });
  const h = a.x[251] - a.x[250],
    dxx = (a.y[249] + a.y[251] - 2 * a.y[250]) / (h * h);
  near((at(2.001) - at(1.999)) / 0.002, 1000 * dxx - 0.45 * a.y[250] + 0.15 * b.y[250], 1e-5);
});
