require('../../../site/chemistry/verify.cjs')(__dirname, ({ solve, near, model, assert }) => {
  const { states, angular, radial } = model;
  for (const [orbital, [, n, l]] of states.entries()) {
    const { raw, primary } = solve({ orbital });
    near(raw.norm, 1, 1e-8, '径向概率');
    near(raw.mean, (3 * n * n - l * (l + 1)) / 2, 1e-6, '平均半径');
    // Integrate on the whole unit sphere, not just the displayed plane.
    let norm = 0;
    for (let i = 0; i < 600; i++) {
      const z = (i + 0.5) / 300 - 1;
      for (let j = 0; j < 24; j++) {
        const x = Math.sqrt(1 - z * z) * Math.cos((j * Math.PI) / 12);
        norm += (angular(orbital, x, z) ** 2 * Math.PI) / 12 / 300;
      }
    }
    near(norm, 1, 5e-5, '球谐归一化');
    const squares = solve({ orbital, view: 1 }).primary.field.values;
    primary.field.values.forEach((v, i) => near(v * v, squares[i], 1e-16, '密度'));
    assert(squares.every((v) => v >= 0));
  }
  near(radial(1, 0, 1)(1), 2 / Math.E, 1e-14);
  near(radial(2, 0, 1)(2), 0, 1e-14);
  near(angular(6, 0, 1), 0, 1e-14);
  near(solve({ Z: 2 }).raw.mean, solve().raw.mean / 2, 1e-12);
});
