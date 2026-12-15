require('../../../site/chemistry/verify.cjs')(__dirname, ({ model, solve, near, math, assert }) => {
  for (const q of [-0.01, -1e-6, 0, 1e-6, 0.01]) {
    const h = model.hydrogen(q);
    near(h - 1e-14 / h, q, 1e-16, '电荷平衡');
  }
  for (const [x, v] of [
    [0, 1],
    [1, 0.15729920705028513],
    [2, 0.004677734981047266],
    [3, 2.209049699858544e-5],
  ])
    near(math.erfc(x), v, 2e-15);
  near(solve({ acid: 1 }).raw.pos, 0, 1e-12);
  near(solve({ t: 4 }).raw.pos, 2 * solve({ t: 1 }).raw.pos, 1e-10);
  near(solve({ base: 2, acid: 1 }).raw.pos, -solve().raw.pos, 1e-10);
  for (const { raw } of [solve(), solve({ acid: 10, base: 0.1 }), solve({ acid: 0.1, base: 10 })]) {
    assert(
      raw.pHs.every((ph, i) => i === 0 || ph >= raw.pHs[i - 1] - 1e-8),
      'pH 沿 x 应单调增加'
    );
    assert(raw.color.every((v) => v >= 0 && v <= 1));
  }
});
