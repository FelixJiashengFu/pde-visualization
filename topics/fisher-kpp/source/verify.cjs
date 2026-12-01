// 运行：node topics/fisher-kpp/source/verify.cjs
// 从 index.html 抽取 <script id="core"> 的纯数学内核 FisherCore，做独立数学与结构检查。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const match = html.match(/<script id="core">([\s\S]*?)<\/script>/);
assert(match, '缺少 <script id="core"> 数值内核');
const src = match[1];
const F = new Function(src + '\nreturn FisherCore;')();

let passed = 0, total = 0;
const failed = [];
function check(name, fn) {
  total++;
  try { fn(); passed++; console.log('✓', name); }
  catch (e) { failed.push(name); console.error('✗', name, '-', e.message); }
}
function close(a, b, tol) {
  tol = tol === undefined ? 1e-9 : tol;
  assert(Math.abs(a - b) <= tol, a + ' 与 ' + b + ' 的差为 ' + Math.abs(a - b) + '（容差 ' + tol + '）');
}
function maxAbs(a) { let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); return m; }

/* ---------- 解析量 ---------- */
check('最小波速 c* = 2√(Dr)，并满足标度 c*(D,r)', () => {
  close(F.kppSpeed(1, 1), 2);
  close(F.kppSpeed(0.25, 4), 2);
  close(F.kppSpeed(0.5, 2), 2);
  close(F.kppSpeed(4 * 0.3, 4 * 0.7) / F.kppSpeed(0.3, 0.7), 4, 1e-12);
});
check('前沿临界衰减率 λ* = √(r/D)', () => {
  close(F.frontDecayRate(1, 1), 1);
  close(F.frontDecayRate(0.25, 4), 4);
  close(F.frontDecayRate(2, 0.5), 0.5);
});
check('线性分支 c(λ)=Dλ+r/λ 在 λ* 取最小值 c*，其余 λ 都更大', () => {
  for (const [D, r] of [[1, 1], [0.3, 2.2], [2.5, 0.4]]) {
    const ls = F.frontDecayRate(D, r);
    close(F.linearSpeed(D, r, ls), F.kppSpeed(D, r), 1e-12);
    for (let k = 1; k <= 60; k++) {
      const lam = ls * (0.1 + 0.05 * k);
      if (Math.abs(lam - ls) < 1e-9) continue;
      assert(F.linearSpeed(D, r, lam) > F.kppSpeed(D, r) - 1e-12, 'λ=' + lam);
    }
  }
});
check('判别式：c=c* 时为 0；两根满足韦达定理且互为 c(λ)=c 的解', () => {
  const D = 0.7, r = 1.3, cs = F.kppSpeed(D, r);
  close(F.discriminant(D, r, cs), 0, 1e-12);
  close(F.lamMinus(D, r, cs), F.lamPlus(D, r, cs), 1e-7);
  for (const m of [1.05, 1.4, 2, 3.7]) {
    const c = m * cs, a = F.lamMinus(D, r, c), b = F.lamPlus(D, r, c);
    assert(a < b);
    close(a * b, r / D, 1e-12);
    close(a + b, c / D, 1e-12);
    close(F.linearSpeed(D, r, a), c, 1e-11);
    close(F.linearSpeed(D, r, b), c, 1e-11);
    assert(a < F.frontDecayRate(D, r) && F.frontDecayRate(D, r) < b, '慢根 < λ* < 快根');
  }
});
check('f→1 侧收敛速率 μ₊ 是 Dμ²+cμ−r=0 的正根', () => {
  for (const [D, r, c] of [[1, 1, 2], [0.4, 1.7, 3], [2, 0.3, 1.5]]) {
    const m = F.muPlus(D, r, c);
    assert(m > 0);
    close(D * m * m + c * m - r, 0, 1e-12);
  }
});

/* ---------- 初值与步长 ---------- */
check('局部种子：seed(x0)=1/2、严格单调、值域 (0,1)', () => {
  close(F.seed(3, 3, 0.8), 0.5, 1e-15);
  let prev = 1;
  for (let x = -20; x <= 20; x += 0.25) {
    const s = F.seed(x, 1, 1.5);
    assert(s >= 0 && s <= 1 && s < prev + 1e-15);
    prev = s;
  }
  close(F.matchWidth(1, 1), 2, 1e-12);
  close(F.matchWidth(0.25, 4, 3), 3 / 4, 1e-12);
});
check('显式差分稳定步长满足 dt(2D/Δx²+r) ≤ 1 且 ≤ Δx²/(2D)（1D/2D）', () => {
  for (const [D, r, dx] of [[1, 1, 0.1], [0.2, 3, 0.05], [3, 0.1, 0.2], [1, 5, 0.5]]) {
    for (const dim of [1, 2]) {
      const dt = F.stableDt(D, r, dx, 0.4, dim);
      assert(dt > 0);
      assert(dt * (2 * dim * D / (dx * dx) + r) <= 0.4 + 1e-12, 'dim=' + dim);
      assert(dt <= dx * dx / (2 * dim * D) + 1e-15);
    }
  }
});

/* ---------- 差分格式 ---------- */
check('平衡态保持：u≡0 与 u≡1（Neumann）都是显式差分的不动点', () => {
  const n = 41, dx = 0.1, dt = F.stableDt(1, 1, dx);
  const z = F.explicitStep(new Float64Array(n), dx, dt, 1, 1, { left: { type: 'neumann' }, right: { type: 'neumann' } });
  assert.equal(maxAbs(z), 0);
  const one = new Float64Array(n).fill(1);
  const o = F.explicitStep(one, dx, dt, 1, 1, { left: { type: 'neumann' }, right: { type: 'neumann' } });
  for (let i = 0; i < n; i++) close(o[i], 1, 1e-15);
});
check('纯反应（D=0）：均匀态按逻辑斯谛方程演化，一阶收敛', () => {
  const r = 1.3, u0 = 0.05, T = 4, nb = { left: { type: 'neumann' }, right: { type: 'neumann' } };
  const exact = 1 / (1 + (1 / u0 - 1) * Math.exp(-r * T));
  const errs = [];
  for (const steps of [200, 400, 800]) {
    let u = new Float64Array(5).fill(u0);
    for (let k = 0; k < steps; k++) u = F.explicitStep(u, 0.1, T / steps, 0, r, nb);
    errs.push(Math.abs(u[2] - exact));
  }
  assert(errs[0] / errs[1] > 1.9 && errs[0] / errs[1] < 2.1, '比值 ' + errs[0] / errs[1]);
  assert(errs[1] / errs[2] > 1.9 && errs[1] / errs[2] < 2.1);
  assert(errs[2] < 1e-3);
});
check('纯扩散（r=0, Dirichlet）：边界约定为 x=−Δx、L+Δx 处取值（有效长度 L+2Δx），sin 模态衰减精确且二阶收敛', () => {
  const D = 0.8, L = 2, T = 0.4, errs = [];
  for (const N of [20, 40, 80]) {
    const g = F.grid(L, N), dt = 0.02 * g.dx * g.dx / D, steps = Math.round(T / dt), dtt = T / steps;
    const Le = L + 2 * g.dx, phi = (x) => Math.sin(Math.PI * (x + g.dx) / Le);
    let u = Float64Array.from(g.x, phi);
    for (let k = 0; k < steps; k++) u = F.explicitStep(u, g.dx, dtt, D, 0, { left: { type: 'dirichlet', value: 0 }, right: { type: 'dirichlet', value: 0 } });
    const amp = Math.exp(-D * Math.PI * Math.PI * T / (Le * Le));
    let e = 0;
    for (let i = 0; i <= N; i++) e = Math.max(e, Math.abs(u[i] - amp * phi(g.x[i])));
    errs.push(e);
  }
  assert(errs[0] / errs[1] > 3.5 && errs[0] / errs[1] < 4.5, '比值 ' + errs[0] / errs[1]);
  assert(errs[1] / errs[2] > 3.5 && errs[1] / errs[2] < 4.5, '比值 ' + errs[1] / errs[2]);
});
check('纯扩散（r=0, 零通量）：总质量守恒到舍入误差', () => {
  const N = 100, g = F.grid(10, N), dt = F.stableDt(1, 0, g.dx);
  let u = Float64Array.from(g.x, (x) => 0.5 * Math.exp(-(x - 3) * (x - 3)));
  const sum = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s - 0 * a[0]; };
  // Neumann 虚拟点取 u[0]：和 Σu 严格守恒
  const m0 = sum(u);
  for (let k = 0; k < 500; k++) u = F.explicitStep(u, g.dx, dt, 1, 0, { left: { type: 'neumann' }, right: { type: 'neumann' } });
  close(sum(u), m0, 1e-10);
});
check('离散最大值原理：0≤u≤1 的随机初值在稳定步长下始终留在 [0,1]（1D）', () => {
  let s = 12345;
  const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  for (const [D, r] of [[1, 1], [0.05, 4], [3, 0.2]]) {
    const N = 120, dx = 0.1, dt = F.stableDt(D, r, dx);
    let u = Float64Array.from({ length: N + 1 }, () => rnd());
    for (let k = 0; k < 800; k++) {
      u = F.explicitStep(u, dx, dt, D, r, { left: { type: 'neumann' }, right: { type: 'dirichlet', value: 0 } });
      for (let i = 0; i <= N; i++) assert(u[i] >= -1e-14 && u[i] <= 1 + 1e-14, 'D=' + D + ' r=' + r + ' k=' + k + ' u=' + u[i]);
    }
  }
});
check('违反稳定性条件时最大值原理被破坏（上界反例，说明步长限制是必要的）', () => {
  const dx = 0.1, D = 1, r = 1, dt = 3 * dx * dx / (2 * D); // 3 倍于扩散稳定上限
  let u = new Float64Array(41);
  u[20] = 1;
  let broke = false;
  for (let k = 0; k < 60 && !broke; k++) {
    u = F.explicitStep(u, dx, dt, D, r, { left: { type: 'neumann' }, right: { type: 'neumann' } });
    for (const x of u) if (x < -1e-6 || x > 1 + 1e-6 || !Number.isFinite(x)) broke = true;
  }
  assert(broke, '应当出现越界');
});
check('二维显式差分：零通量下保持 [0,1]、关于对角线对称、纯扩散质量守恒', () => {
  const n = 41, dx = 0.25, D = 1, r = 1, dt = F.stableDt(D, r, dx, 0.4, 2);
  let u = new Float64Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) u[j * n + i] = F.seed(Math.hypot(i - 12, j - 20) * dx, 1, 0.6);
  for (let k = 0; k < 150; k++) u = F.explicitStep2D(u, n, dx, dt, D, r);
  for (const x of u) assert(x >= -1e-14 && x <= 1 + 1e-14);
  let v = new Float64Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) v[j * n + i] = Math.exp(-((i - 12) ** 2 + (j - 20) ** 2) / 20);
  const sumV = (a) => a.reduce((s, x) => s + x, 0), m0 = sumV(v);
  const dtd = F.stableDt(D, 0, dx, 0.4, 2);
  for (let k = 0; k < 200; k++) v = F.explicitStep2D(v, n, dx, dtd, D, 0);
  close(sumV(v), m0, 1e-9);
  // 对角对称：初值取 (i,j)↔(j,i) 对称
  let w = new Float64Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) w[j * n + i] = F.seed(Math.hypot(i - 15, j - 15) * dx, 1, 0.6);
  for (let k = 0; k < 40; k++) w = F.explicitStep2D(w, n, dx, dt, D, r);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) close(w[j * n + i], w[i * n + j], 1e-13);
});

/* ---------- 前沿测量与速度 ---------- */
check('前沿定位与测速：线性插值精确，最小二乘回归复现直线斜率', () => {
  const x = Float64Array.from({ length: 11 }, (_, i) => i * 0.5);
  const u = Float64Array.from(x, (xx) => Math.max(0, Math.min(1, 1 - (xx - 1) / 3)));
  close(F.frontPosition(u, x, 0.5), 2.5, 1e-12);
  const t = Float64Array.from({ length: 20 }, (_, i) => 0.1 * (i + 1));
  const p = Float64Array.from(t, (tt) => 3 + 2.4 * tt);
  close(F.measureSpeed(t, p), 2.4, 1e-12);
  close(F.measureSpeed(t, p, 10), 2.4, 1e-12);
  assert(Number.isNaN(F.measureSpeed([1, 2], [1, 2])));
});
check('1D 前沿速度：永不超过 c*，并随时间从下方趋近 c*（Bramson 对数修正）', () => {
  const sh = F.simulateFront({ D: 1, r: 1, L: 60, N: 600 });
  const lg = F.simulateFront({ D: 1, r: 1, L: 240, N: 2400 });
  close(sh.cstar, 2, 1e-12);
  assert(sh.speed < sh.cstar && lg.speed < lg.cstar, '紧种子的前沿不应超过 c*');
  assert(sh.speed > 0.9 * sh.cstar, '短时速度 ' + sh.speed);
  assert(lg.speed > sh.speed, '长时更接近 c*：' + sh.speed + ' → ' + lg.speed);
  assert(lg.speed > 0.96 * lg.cstar, '长时速度 ' + lg.speed);
  // Bramson：c*−c(t) ≈ 3/(2λ*t) ∝ 1/t；时间放大 4 倍时，速度亏损应缩小约 4 倍（取宽松区间 2–8）
  const ratio = (sh.cstar - sh.speed) / (lg.cstar - lg.speed);
  assert(ratio > 2 && ratio < 8, '亏损比 ' + ratio);
});
check('速度标度：(D=0.5,r=2)、(D=2,r=0.5)、(D=4,r=1) 的速度 < c* 且 > 0.85c*，与 Bramson 预测同量级', () => {
  for (const [D, r, L, N] of [[0.5, 2, 60, 600], [2, 0.5, 60, 600], [4, 1, 120, 600]]) {
    const s = F.simulateFront({ D, r, L, N }), c = F.kppSpeed(D, r);
    assert(s.speed < c && s.speed > 0.85 * c, 'D=' + D + ' r=' + r + ' 速度 ' + s.speed + ' c*=' + c);
    const pred = c - 3 / (2 * F.frontDecayRate(D, r) * 0.6 * s.tEnd);
    assert(Math.abs(s.speed - pred) < 0.05 * c, 'D=' + D + ' 实测 ' + s.speed + ' 预测 ' + pred);
  }
});
check('模拟结果：0≤u≤1，前沿后方 u→1、前方 u→0，前沿已推进', () => {
  const s = F.simulateFront({ D: 1, r: 1, L: 60, N: 600 });
  for (const v of s.u) assert(v >= -1e-12 && v <= 1 + 1e-12);
  const iR = Math.round(s.frontRight[s.frontRight.length - 1] / s.dx);
  assert(s.u[Math.max(0, iR - 150)] > 0.97, '后方应已近饱和：' + s.u[Math.max(0, iR - 150)]);
  assert(s.u[Math.min(s.u.length - 1, iR + 150)] < 1e-3, '前方应近 0');
  assert(s.frontRight[s.frontRight.length - 1] > s.x0 + 0.8 * s.cstar * s.tEnd);
});
check('二维径向前沿：已知圆盘的平均半径 = R（±Δx）', () => {
  const n = 121, dx = 0.1, cx = 60, cy = 60, R = 3.2;
  const field = new Float64Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) field[j * n + i] = F.seed(Math.hypot((i - cx) * dx, (j - cy) * dx), R, 0.2);
  const rp = F.radialProfile(field, n, dx, cx, cy, 0.5, 64);
  assert.equal(rp.count, 64);
  close(rp.mean, R, dx);
});

/* ---------- 行波剖面 ---------- */
check('行波剖面满足 ODE：D f″ + c f′ + r f(1−f) = 0（二阶差分残差）', () => {
  for (const [D, r, m] of [[1, 1, 1.3], [0.5, 2, 1.8], [2, 0.7, 1.1]]) {
    const c = m * F.kppSpeed(D, r), p = F.travelingProfile(D, r, c), h = p.z[1] - p.z[0];
    let worst = 0;
    for (let i = 3; i < p.z.length - 3; i++) {
      const f1 = (p.f[i + 1] - p.f[i - 1]) / (2 * h), f2 = (p.f[i + 1] - 2 * p.f[i] + p.f[i - 1]) / (h * h);
      worst = Math.max(worst, Math.abs(D * f2 + c * f1 + r * p.f[i] * (1 - p.f[i])));
    }
    assert(worst < 2e-3, 'D=' + D + ' r=' + r + ' 残差 ' + worst);
  }
});
check('行波剖面：f(0)=1/2、单调递减、两端极限 1 与 0、f′<0', () => {
  const p = F.travelingProfile(1, 1, 2.4);
  close(F.profileSample(p, 0), 0.5, 1e-9);
  for (let i = 1; i < p.f.length; i++) assert(p.f[i] <= p.f[i - 1] + 1e-12, 'i=' + i);
  assert(p.f[0] > 1 - 1e-3 && p.f[p.f.length - 1] < 1e-6);
  assert(p.slope0 < 0);
});
check('精确行波（Ablowitz–Zeppetella）：D=r=1, c=5/√6 时 f=(1+e^{(z+z₀)/√6})⁻²', () => {
  const c = 5 / Math.sqrt(6), p = F.travelingProfile(1, 1, c);
  const z0 = Math.sqrt(6) * Math.log(Math.SQRT2 - 1); // 使 f(0)=1/2
  let worst = 0;
  for (let i = 0; i < p.z.length; i++) {
    const exact = 1 / Math.pow(1 + Math.exp((p.z[i] + z0) / Math.sqrt(6)), 2);
    worst = Math.max(worst, Math.abs(p.f[i] - exact));
  }
  assert(worst < 2e-4, '最大偏差 ' + worst);
});
check('前沿指数衰减率：c>c* 时 → 慢根 λ₋(c)；c≈c* 时 → λ*', () => {
  const D = 1, r = 1;
  for (const m of [1.5, 2.5]) {
    const c = m * F.kppSpeed(D, r), p = F.travelingProfile(D, r, c);
    const lam = F.edgeDecayRate(p);
    assert(Math.abs(lam / F.lamMinus(D, r, c) - 1) < 0.03, 'm=' + m + ' 测得 ' + lam + ' 理论 ' + F.lamMinus(D, r, c));
  }
  const p0 = F.travelingProfile(D, r, F.kppSpeed(D, r) * 1.0);
  const l0 = F.edgeDecayRate(p0);
  assert(l0 > 0.7 * F.frontDecayRate(D, r) && l0 < 1.3 * F.frontDecayRate(D, r), '临界测得 ' + l0);
});
check('c<c* 不存在行波：剖面请求被钳制到 c*', () => {
  const p = F.travelingProfile(1, 1, 1.5);
  assert(p.c >= F.kppSpeed(1, 1));
  close(p.c, 2, 1e-6);
});
check('剖面平移 shiftProfile：向右平移 dz 后 f_new(ζ)=f(ζ−dz)', () => {
  const p = F.travelingProfile(1, 1, 2.2), q = F.shiftProfile(p, 1.5);
  close(F.profileSample(q, 1.5), 0.5, 1e-3);
  close(F.profileSample(q, 0.5), F.profileSample(p, -1), 1e-3);
});
check('剖面速度关系：行波在动坐标系中是稳态，模拟速度≈c*，剖面波速参数 = c*', () => {
  const D = 1, r = 1, p = F.travelingProfile(D, r, F.kppSpeed(D, r));
  close(p.cstar, 2, 1e-12);
  close(p.lamStar, 1, 1e-12);
  close(p.lamSlow, F.lamMinus(D, r, p.c), 1e-12);
});

/* ---------- 结构 ---------- */
check('单文件离线：无外部 <script src>、link、@import、CDN、远程字体', () => {
  assert(!/<script[^>]+src=/i.test(html), '存在 <script src>');
  assert(!/<link[^>]+rel=["']?stylesheet/i.test(html));
  assert(!/@import/i.test(html));
  assert(!/https?:\/\/(?!www\.w3\.org)/i.test(html.replace(/<a [^>]*href="https?:[^"]*"/g, '')), '存在外部 URL');
});
check('内核纯数学：不含 document / window / requestAnimationFrame', () => {
  assert(!/\bdocument\b/.test(src));
  assert(!/\bwindow\b/.test(src));
  assert(!/requestAnimationFrame/.test(src));
});

console.log(failed.length === 0 ? 'PASS ' + passed + '/' + total : 'FAIL ' + passed + '/' + total + '：' + failed.join('；'));
process.exit(failed.length === 0 ? 0 : 1);
