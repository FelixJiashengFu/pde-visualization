// This pure factory runs unchanged in both the downloaded lessons and Node checks.
module.exports = function chemistryMath() {
  const F = 96485.33212,
    R = 8.314462618;
  const lin = (lo, hi, n = 301) => Array.from({ length: n }, (_, i) => lo + ((hi - lo) * i) / (n - 1));
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  function trap(x, y) {
    let total = 0;
    for (let i = 1; i < x.length; i++) total += ((x[i] - x[i - 1]) * (y[i] + y[i - 1])) / 2;
    return total;
  }
  function bisect(f, a, b, count = 60) {
    const sign = Math.sign(f(a));
    if (!sign) return a;
    if (Math.sign(f(b)) === sign) throw new RangeError('区间内未夹住根');
    for (let i = 0; i < count; i++) {
      const mid = (a + b) / 2;
      if (Math.sign(f(mid)) === sign) a = mid;
      else b = mid;
    }
    return (a + b) / 2;
  }
  // erfcx(x) = exp(x²) erfc(x), x >= 0. Power series near zero, then
  // the continued fraction of Γ(1/2, x²); scaling avoids overflow.
  function erfcx(x) {
    if (x < 0) throw new RangeError('erfcx expects a nonnegative argument');
    const z = x * x;
    if (x < 1.4) {
      let term = x,
        s = term;
      for (let i = 1; i <= 32; i++) {
        term *= (2 * z) / (2 * i + 1);
        s += term;
      }
      return Math.exp(z) - (2 * s) / Math.sqrt(Math.PI);
    }
    let b = z + 0.5,
      c = 1e200,
      d = 1 / b,
      h = d;
    for (let i = 1; i <= 120; i++) {
      const a = -i * (i - 0.5);
      b += 2;
      d = 1 / (a * d + b);
      c = b + a / c;
      h *= d * c;
      if (Math.abs(d * c - 1) < 2e-15) break;
    }
    return (x * h) / Math.sqrt(Math.PI);
  }
  const erfc = (x) => (x < 0 ? 2 - erfc(-x) : Math.exp(-x * x) * erfcx(x));
  const range = (key, label, unit, min, max, step, value) => ({
    key,
    label,
    unit,
    min,
    max,
    step,
    value,
  });
  const choice = (key, label, options, value = 0) => ({
    ...range(key, label, '', 0, options.length - 1, 1, value),
    options,
  });
  const diffusion = (value = 1) => range('D', '扩散系数 D', '10⁻⁹ m²/s', 0.1, 3, 0.05, value);
  const line = (name, x, y, options = {}) => ({
    name,
    x,
    y: typeof y === 'function' ? x.map(y) : Array.from(y),
    ...options,
  });
  const plot = (title, xLabel, yLabel, lines, options = {}) => ({
    title,
    xLabel,
    yLabel,
    lines,
    ...options,
  });
  function fmt(x, digits = 4) {
    if (typeof x === 'string') return x;
    if (!Number.isFinite(x)) throw new RangeError('计算结果超出数值范围');
    if (x === 0) return '0';
    return Math.abs(x) < 1e-3 || Math.abs(x) >= 1e5
      ? x.toExponential(digits - 1)
      : String(+x.toPrecision(digits));
  }
  return { F, R, lin, sum, trap, bisect, erfcx, erfc, range, choice, diffusion, line, plot, fmt };
};
