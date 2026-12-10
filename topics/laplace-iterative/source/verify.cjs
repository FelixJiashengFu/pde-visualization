// 运行：node topics/laplace-iterative/source/verify.cjs
// 从 index.html 抽取 <script id="core"> 的纯数学内核 LapIterCore，做独立数学与结构检查。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const match = html.match(/<script id="core">([\s\S]*?)<\/script>/);
assert(match, '缺少 <script id="core"> 数值内核');
const C = new Function(match[1] + '\nreturn LapIterCore;')();
const PI = Math.PI;

let passed = 0, total = 0;
function check(name, fn) {
  total++;
  try { fn(); passed++; console.log('✓', name); }
  catch (e) { console.error('✗', name, '-', e.message); }
}
function close(a, b, tol) {
  tol = tol === undefined ? 1e-9 : tol;
  assert(Math.abs(a - b) <= tol, a + ' 与 ' + b + ' 的差为 ' + Math.abs(a - b) + '（容差 ' + tol + '）');
}
function rel(a, b, tol) { assert(Math.abs(a - b) <= tol * Math.abs(b), a + ' 与 ' + b + ' 相对差 ' + Math.abs(a - b) / Math.abs(b) + '（容差 ' + tol + '）'); }
function fillGrid(N, fn) {
  const h = C.hOf(N), g = new Float64Array(C.size(N));
  for (let j = 0; j <= N + 1; j++) for (let i = 0; i <= N + 1; i++) g[C.idx(N, i, j)] = fn(i * h, j * h);
  return g;
}
function maxStencil(g, N, fn) {
  let m = 0;
  for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) m = Math.max(m, Math.abs(fn(C.laplacian5Stencil(g, N, i, j))));
  return m;
}
// 种子可复现的伪随机数
function lcg(seed) { let s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function norm2(g, N) { let s = 0; for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) s += g[C.idx(N, i, j)] ** 2; return Math.sqrt(s); }
// 对齐齐次问题（f=0、边界 0）的幂迭代：从随机正初值出发，返回窗口平均收缩率
function powerRate(stepFn, N, steps, window) {
  const rnd = lcg(12345), u = new Float64Array(C.size(N));
  for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) u[C.idx(N, i, j)] = 0.5 + rnd();
  const f = new Float64Array(C.size(N)); let cur = u, tmp = Float64Array.from(u), lg = 0, hist = [];
  for (let k = 0; k < steps; k++) {
    const r = stepFn(cur, f, N, tmp); if (r) { cur = r.u; tmp = r.tmp; }
    const nn = norm2(cur, N); lg += Math.log(nn); hist.push(Math.log(nn));
    for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) cur[C.idx(N, i, j)] /= nn;   // 归一化，避免下溢
  }
  // hist 已是每步 ‖u_{k+1}‖/‖u_k‖（归一化后），取最后 window 步的几何平均
  let s = 0; for (let k = steps - window; k < steps; k++) s += hist[k];
  return Math.exp(s / window);
}
const jacStep = function (cur, f, N, tmp) { C.jacobiStep(cur, f, N, tmp); return { u: tmp, tmp: cur }; };
const gsStepFn = function (cur, f, N) { C.gsStep(cur, f, N); };
const sorStepFn = function (w) { return function (cur, f, N) { C.sorStep(cur, f, N, w); }; };

check('五点差分对 x²+y² 给出 −4（−Δ 的离散值）', () => {
  for (const N of [5, 12]) assert(maxStencil(fillGrid(N, (x, y) => x * x + y * y), N, (v) => Math.abs(v + 4)) < 1e-8);
});
check('f=0 时 x²+y² 的残差为 4（逐点，|f − A u|）', () => {
  const N = 9, g = fillGrid(N, (x, y) => x * x + y * y), r = C.residualField(g, new Float64Array(C.size(N)), N);
  for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) close(Math.abs(r[C.idx(N, i, j)]), 4, 1e-8);
});
check('五点差分对线性函数 a x + b y + c 残差为 0', () => {
  const N = 11; assert(maxStencil(fillGrid(N, (x, y) => 3 * x - 2 * y + 0.7), N, (v) => v) < 1e-9);
});
check('解析解 sin πx sinh πy / sinh π 是调和的：中心点截断误差 ≈ h²·π⁴u/6，h 减半 → 1/4', () => {
  const at = (N) => { const m = (N + 1) / 2; return C.laplacian5Stencil(C.exactGrid(N), N, m, m); };
  const a = at(15), b = at(31), c = at(63);
  assert(a / b > 3.9 && a / b < 4.1, '比值 ' + a / b); assert(b / c > 3.9 && b / c < 4.1, '比值 ' + b / c);
  const h = 1 / 64, u = C.exactSolution(0.5, 0.5); rel(c, -h * h * Math.pow(PI, 4) * u / 6, 5e-3);
});
check('离散精确解 sin(πx)sinh(λy)/sinh λ（cosh λh = 2−cos πh）满足差分方程，边界吻合', () => {
  for (const N of [6, 17, 40]) {
    const u = C.discreteSolution(N), z = new Float64Array(C.size(N));
    assert(C.residualNorm(u, z, N) < 1e-6 * C.residualNorm(C.boundaryGrid(N), z, N), '残差 ' + C.residualNorm(u, z, N));
    for (let i = 0; i <= N + 1; i++) { close(u[C.idx(N, i, N + 1)], Math.sin(PI * i * C.hOf(N)), 1e-12); close(u[C.idx(N, i, 0)], 0, 1e-12); }
  }
});
check('零初值的残差范数 = √((N+1)/2)/h²（只有顶行邻居带 sin πx）', () => {
  const N = 12, h = C.hOf(N);
  close(C.residualNorm(C.boundaryGrid(N), new Float64Array(C.size(N)), N) * h * h, Math.sqrt((N + 1) / 2), 1e-10);
});
check('Jacobi 特征模 sin(pπx)sin(qπy) 一步乘 (cos pπh + cos qπh)/2', () => {
  const N = 14, h = C.hOf(N), p = 3, q = 2, u = fillGrid(N, (x, y) => Math.sin(p * PI * x) * Math.sin(q * PI * y)), z = new Float64Array(C.size(N));
  const v = C.jacobiStep(u, z, N), mu = (Math.cos(p * PI * h) + Math.cos(q * PI * h)) / 2;
  for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) close(v[C.idx(N, i, j)], mu * u[C.idx(N, i, j)], 1e-12);
});
check('ρ_J = cos(πh)：与随机初值幂迭代一致（N=10）', () => {
  const N = 10; rel(powerRate(jacStep, N, 3000, 400), C.spectralRadiusJ(N), 1e-4);
});
check('ρ_GS = ρ_J² = cos²(πh)：与幂迭代一致（N=10）', () => {
  const N = 10, c = Math.cos(PI * C.hOf(N));
  close(C.spectralRadiusGS(N), c * c, 1e-15); rel(powerRate(gsStepFn, N, 3000, 400), C.spectralRadiusGS(N), 1e-4);
});
check('ρ_J = 1 − π²h²/2 + O(h⁴)：N=127 时相对差 < 1e-3', () => {
  const N = 127, h = C.hOf(N); rel(1 - C.spectralRadiusJ(N), PI * PI * h * h / 2, 1e-3);
});
check('ω* = 2/(1+sin πh) = 2/(1+√(1−ρ_J²))，且 1<ω*<2', () => {
  for (const N of [4, 16, 64]) {
    const mu = C.spectralRadiusJ(N), w = C.sorOptimalOmega(N);
    close(w, 2 / (1 + Math.sqrt(1 - mu * mu)), 1e-12); assert(w > 1 && w < 2);
  }
});
check('ρ_SOR(ω*) = ω* − 1 = (1−sin πh)/(1+sin πh)', () => {
  for (const N of [4, 16, 64]) {
    const w = C.sorOptimalOmega(N), s = Math.sin(PI * C.hOf(N));
    close(C.sorSpectralRadius(N, w), w - 1, 1e-12); close(w - 1, (1 - s) / (1 + s), 1e-12);
  }
});
check('ρ_SOR(ω) 在 ω* 处取最小；ω=1 时退化为 ρ_GS', () => {
  const N = 20, w = C.sorOptimalOmega(N), r = C.sorSpectralRadius(N, w);
  for (let x = 1; x < 2; x += 0.01) assert(C.sorSpectralRadius(N, x) >= r - 1e-12, 'ω=' + x);
  close(C.sorSpectralRadius(N, 1), C.spectralRadiusGS(N), 1e-12);
});
check('欠松弛 ω=1.3<ω*：公式与 SOR 幂迭代一致（N=10）', () => {
  const N = 10; rel(powerRate(sorStepFn(1.3), N, 3000, 400), C.sorSpectralRadius(N, 1.3), 2e-3);
});
check('过松弛 ω=1.9>ω*：ρ = ω−1 = 0.9，与长窗口平均收缩率一致（N=10）', () => {
  const N = 10; rel(powerRate(sorStepFn(1.9), N, 3000, 800), 0.9, 5e-3);
});
check('ρ_SOR(ω*) < ρ_GS < ρ_J（N = 4…128）', () => {
  for (const N of [4, 8, 16, 32, 64, 128]) {
    const a = C.sorSpectralRadius(N, C.sorOptimalOmega(N)), b = C.spectralRadiusGS(N), c = C.spectralRadiusJ(N);
    assert(a < b && b < c && c < 1, 'N=' + N);
  }
});
check('实测收敛率：Jacobi ≈ cos πh（N=16，相对 0.2%）', () => {
  const N = 16, r = C.iterate('jacobi', N, 1, { maxSteps: 2000, stopTol: 1e-8 }), L = r.err.length - 1;
  rel(C.fitRate(r.err, Math.floor(L / 2), L), C.spectralRadiusJ(N), 2e-3);
});
check('实测收敛率：Gauss–Seidel ≈ cos²πh（N=16，相对 0.2%）', () => {
  const N = 16, r = C.iterate('gs', N, 1, { maxSteps: 2000, stopTol: 1e-8 }), L = r.err.length - 1;
  rel(C.fitRate(r.err, Math.floor(L / 2), L), C.spectralRadiusGS(N), 2e-3);
});
check('实测收敛率：SOR(ω*) ≈ ω*−1（N=32，相对 3%；ω* 处约当块使实测略慢）', () => {
  const N = 32, w = C.sorOptimalOmega(N), r = C.iterate('sor', N, w, { maxSteps: 400, stopTol: 1e-9 }), L = r.err.length - 1;
  const m = C.fitRate(r.err, Math.floor(L / 2), L); rel(m, w - 1, 3e-2); assert(m >= w - 1 - 1e-9, '实测不应快于理论');
});
check('N=32：SOR 步数比 Jacobi 少 ≥10×，Jacobi/GS 实测与 ln tol/ln ρ 预测差 < 5%', () => {
  const N = 32, o = { tol: 1e-6, maxSteps: 20000, stopTol: 1e-6 };
  const j = C.iterate('jacobi', N, 1, o), g = C.iterate('gs', N, 1, o), s = C.iterate('sor', N, C.sorOptimalOmega(N), o);
  assert(j.hit / s.hit >= 10, '加速比 ' + j.hit / s.hit);
  rel(j.hit, C.predictedSteps(C.spectralRadiusJ(N), 1e-6), 5e-2); rel(g.hit, C.predictedSteps(C.spectralRadiusGS(N), 1e-6), 5e-2);
  assert(s.hit > C.predictedSteps(C.sorSpectralRadius(N, C.sorOptimalOmega(N)), 1e-6), 'SOR 实测应不少于渐近预测');
});
check('Gauss–Seidel 步数约为 Jacobi 的一半（比值 1.9–2.1，N=24）', () => {
  const N = 24, o = { tol: 1e-6, maxSteps: 20000, stopTol: 1e-6 };
  const q = C.iterate('jacobi', N, 1, o).hit / C.iterate('gs', N, 1, o).hit; assert(q > 1.9 && q < 2.1, '比值 ' + q);
});
check('N 加倍（h 减半）：Jacobi 步数 ×4，SOR 步数 ×2（O(N²) 对 O(N)）', () => {
  const o = { tol: 1e-6, maxSteps: 40000, stopTol: 1e-6 }, hit = (m, N) => C.iterate(m, N, m === 'sor' ? C.sorOptimalOmega(N) : 1, o).hit;
  const qj = hit('jacobi', 31) / hit('jacobi', 15), qs = hit('sor', 31) / hit('sor', 15);
  assert(qj > 3.6 && qj < 4.4, 'Jacobi 比值 ' + qj); assert(qs > 1.6 && qs < 2.4, 'SOR 比值 ' + qs);
});
check('收敛解与解析解的误差是 O(h²)：N=7,15,31,63 每次 h 减半误差 ÷4', () => {
  const e = [7, 15, 31, 63].map((N) => { const r = C.iterate('sor', N, C.sorOptimalOmega(N), { maxSteps: 3000, stopTol: 1e-13 }); return C.errorNorm(r.u, C.exactGrid(N), N, 'inf'); });
  for (let k = 0; k < 3; k++) { const q = e[k] / e[k + 1]; assert(q > 3.7 && q < 4.3, '比值 ' + q); }
});
check('SOR(ω=1.5) 的误差与残差逐步单调下降；Jacobi、GS 的误差也单调', () => {
  const o = { maxSteps: 150, stopTol: 1e-12 };
  const s = C.iterate('sor', 24, 1.5, o), j = C.iterate('jacobi', 24, 1, { maxSteps: 150 }), g = C.iterate('gs', 24, 1, { maxSteps: 150 });
  for (const r of [s]) for (let k = 1; k < r.res.length; k++) assert(r.res[k] < r.res[k - 1], 'SOR 残差 k=' + k);
  for (const r of [s, j, g]) for (let k = 1; k < r.err.length; k++) assert(r.err[k] < r.err[k - 1], '误差 k=' + k);
});
check('离散解是三种迭代的不动点；Jacobi 迭代值满足最大值原理（保持在 [0,1]）', () => {
  const N = 12, uh = C.discreteSolution(N), z = new Float64Array(C.size(N));
  const a = C.jacobiStep(uh, z, N), b = C.gsStep(Float64Array.from(uh), z, N), c = C.sorStep(Float64Array.from(uh), z, N, 1.7);
  for (let q = 0; q < uh.length; q++) { close(a[q], uh[q], 1e-12); close(b[q], uh[q], 1e-12); close(c[q], uh[q], 1e-12); }
  let u = C.boundaryGrid(N);
  for (let k = 0; k < 60; k++) { u = C.jacobiStep(u, z, N); for (const v of u) assert(v >= -1e-15 && v <= 1 + 1e-15); }
});
check('errorNorm / residualNorm：常数偏移 c 给出 cN（2 范数）、c（最大模），残差为 0', () => {
  const N = 9, u = C.discreteSolution(N), v = Float64Array.from(u); for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) v[C.idx(N, i, j)] += 0.25;
  close(C.errorNorm(v, u, N, '2'), 0.25 * N, 1e-12); close(C.errorNorm(v, u, N, 'inf'), 0.25, 1e-12); close(C.errorNorm(u, u, N, '2'), 0, 0);
});
check('单文件结构：无外部资源，≥3 个实验 canvas 与 status，内核不触碰 DOM', () => {
  assert(!/<(?!a\b)[a-z][^>]*\b(?:src|href)\s*=\s*["']https?:/i.test(html), '外部资源引用'); assert(!/@import|url\(\s*["']?https?:/i.test(html));
  assert((html.match(/<canvas /g) || []).length >= 6, 'canvas 数量'); assert((html.match(/class="status"/g) || []).length >= 3, 'status 数量');
  assert(!/\b(document|window|navigator|getElementById|requestAnimationFrame)\b/.test(match[1]), '内核含 DOM 依赖');
  assert(/<style>[\s\S]*--bg:#0b1020[\s\S]*--orange:#fb923c/.test(html), '缺少统一配色变量');
});

console.log(passed === total ? 'PASS ' + passed + '/' + total : 'FAIL ' + passed + '/' + total);
process.exit(passed === total ? 0 : 1);
