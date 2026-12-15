// 运行：node topics/turing-patterns/source/verify.cjs
// 从 index.html 抽取 <script id="core"> 的纯数学内核 TuringCore，做独立的数学与结构检查。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const match = html.match(/<script id="core">([\s\S]*?)<\/script>/);
assert(match, '缺少 <script id="core"> 数值内核');
const T = new Function(match[1] + '\nreturn TuringCore;')();

let passed = 0;
let total = 0;
const failures = [];
function check(name, fn) {
  total++;
  try { fn(); passed++; console.log('✓', name); }
  catch (e) { failures.push(name); console.error('✗', name, '-', e.message); }
}
function close(a, b, tol) {
  tol = tol === undefined ? 1e-9 : tol;
  assert(Math.abs(a - b) <= tol, a + ' 与 ' + b + ' 的差为 ' + Math.abs(a - b));
}
function sum(a) { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s; }
function maxAbs(a) { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i])); return m; }

// Schnakenberg 的典型图灵参数：a=0.1, b=0.9 ⇒ (u0,v0)=(1,0.9)
const SCH = T.schnakenberg(0.1, 0.9);

// ---------- 随机数与初值 ----------
check('mulberry32：同种子逐项复现，不同种子序列不同', () => {
  const a = T.mulberry32(42), b = T.mulberry32(42), c = T.mulberry32(43);
  let diff = 0;
  for (let i = 0; i < 200; i++) { const x = a(), y = b(), z = c(); assert.equal(x, y); if (x !== z) diff++; }
  assert(diff > 190);
});
check('mulberry32：取值在 [0,1)，均值≈1/2、方差≈1/12', () => {
  const r = T.mulberry32(7); let s = 0, s2 = 0; const N = 40000;
  for (let i = 0; i < N; i++) { const x = r(); assert(x >= 0 && x < 1); s += x; s2 += x * x; }
  close(s / N, 0.5, 0.01); close(s2 / N - (s / N) * (s / N), 1 / 12, 0.003);
});
check('randomField：幅度不超过 amp、均值≈0、同种子可复现', () => {
  const f = T.randomField(40, 30, 5, 0.25), g = T.randomField(40, 30, 5, 0.25);
  const st = T.fieldStats(f);
  assert(st.min >= -0.25 && st.max <= 0.25);
  close(st.mean, 0, 0.02);
  for (let i = 0; i < f.length; i++) assert.equal(f[i], g[i]);
});
check('seedField / seedLine：只含 u∈{0.5,1}、v∈[0,0.65]，同种子复现，且确有核', () => {
  const s = T.seedField(60, 60, 11), s2 = T.seedField(60, 60, 11);
  let nuc = 0;
  for (let q = 0; q < s.u.length; q++) {
    assert(s.u[q] === 1 || s.u[q] === 0.5);
    assert(s.v[q] >= 0 && s.v[q] <= 0.65 + 1e-12);
    assert.equal(s.u[q], s2.u[q]); assert.equal(s.v[q], s2.v[q]);
    if (s.u[q] === 0.5) { nuc++; assert(s.v[q] >= 0.35); } else assert.equal(s.v[q], 0);
  }
  assert(nuc > 20 && nuc < 3600 * 0.9);
  const l = T.seedLine(256, 23);
  assert(l.u.length === 256 && T.fieldStats(l.v).max > 0.34 && T.fieldStats(l.u).min === 0.5);
});

// ---------- 离散拉普拉斯 ----------
check('五点拉普拉斯：常数场为 0；周期与 Neumann 下总和守恒（Σ ΔU = 0）', () => {
  const nx = 17, ny = 11, c = new Float64Array(nx * ny).fill(3.7);
  assert(maxAbs(T.laplacian5(c, nx, ny, null, 'periodic')) < 1e-13);
  assert(maxAbs(T.laplacian5(c, nx, ny, null, 'neumann')) < 1e-13);
  const f = T.randomField(nx, ny, 9, 1);
  close(sum(T.laplacian5(f, nx, ny, null, 'periodic')), 0, 1e-11);
  close(sum(T.laplacian5(f, nx, ny, null, 'neumann')), 0, 1e-11);
});
check('五点拉普拉斯：傅里叶模态是精确特征向量，特征值 −(4−2cos θx−2cos θy)', () => {
  const nx = 32, ny = 24, mx = 3, my = 2, f = new Float64Array(nx * ny);
  const tx = 2 * Math.PI * mx / nx, ty = 2 * Math.PI * my / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) f[j * nx + i] = Math.cos(tx * i) * Math.cos(ty * j);
  const lam = -(4 - 2 * Math.cos(tx) - 2 * Math.cos(ty)), L = T.laplacian5(f, nx, ny, null, 'periodic');
  for (let q = 0; q < f.length; q++) close(L[q], lam * f[q], 1e-12);
});
check('五点拉普拉斯：二阶收敛（h 减半误差约降 4 倍，周期正弦）', () => {
  function err(N) {
    const h = 2 * Math.PI / N, f = new Float64Array(N);
    for (let i = 0; i < N; i++) f[i] = Math.sin(2 * i * h); // ny=1：x 向二阶差分 + y 向恒为 0
    const L = T.laplacian5(f, N, 1, null, 'periodic'); let e = 0;
    for (let i = 0; i < N; i++) e = Math.max(e, Math.abs(L[i] / (h * h) + 4 * f[i]));
    return e;
  }
  const r = err(64) / err(128), r2 = err(128) / err(256);
  assert(r > 3.8 && r < 4.2 && r2 > 3.9 && r2 < 4.1, '比值 ' + r + ', ' + r2);
});
check('Neumann 拉普拉斯：镜像边界对线性函数的边界通量为 0，且与周期版在内部点一致', () => {
  const nx = 12, ny = 1, f = new Float64Array(nx);
  for (let i = 0; i < nx; i++) f[i] = i * i;
  const Ln = T.laplacian5(f, nx, ny, null, 'neumann'), Lp = T.laplacian5(f, nx, ny, null, 'periodic');
  close(Ln[0], f[1] - f[0], 1e-12); close(Ln[nx - 1], f[nx - 2] - f[nx - 1], 1e-12);
  for (let i = 1; i < nx - 1; i++) close(Ln[i], Lp[i] , 1e-12 + 0); // 内部点：左右邻居 + 上下（ny=1 时 y 向抵消）
});

// ---------- 均匀态与雅可比 ----------
check('Schnakenberg：均匀态 f=g=0，闭式 u0=a+b、v0=b/(a+b)²', () => {
  for (const [a, b] of [[0.1, 0.9], [0.2, 0.5], [0.05, 1.4]]) {
    const S = T.schnakenberg(a, b);
    close(a - S.u0 + S.u0 * S.u0 * S.v0, 0, 1e-12);
    close(b - S.u0 * S.u0 * S.v0, 0, 1e-12);
  }
});
check('Schnakenberg：雅可比与中心差分吻合（误差 < 1e-8），tr/det 自洽', () => {
  const f = (u, v) => 0.1 - u + u * u * v, g = (u, v) => 0.9 - u * u * v, e = 1e-6;
  close(SCH.fu, (f(SCH.u0 + e, SCH.v0) - f(SCH.u0 - e, SCH.v0)) / (2 * e), 1e-8);
  close(SCH.fv, (f(SCH.u0, SCH.v0 + e) - f(SCH.u0, SCH.v0 - e)) / (2 * e), 1e-8);
  close(SCH.gu, (g(SCH.u0 + e, SCH.v0) - g(SCH.u0 - e, SCH.v0)) / (2 * e), 1e-8);
  close(SCH.gv, (g(SCH.u0, SCH.v0 + e) - g(SCH.u0, SCH.v0 - e)) / (2 * e), 1e-8);
  close(SCH.tr, SCH.fu + SCH.gv, 1e-14); close(SCH.det, SCH.fu * SCH.gv - SCH.fv * SCH.gu, 1e-14);
  assert(SCH.tr < 0 && SCH.det > 0, '无扩散时应稳定');
});
check('Gray–Scott 非平凡均匀态：残差为 0；(F+k)² > F/4 时不存在', () => {
  for (const [F, k] of [[0.03, 0.05], [0.04, 0.055], [0.02, 0.03], [0.05, 0.04]]) {
    const S = T.grayScottSteadyState(F, k);
    assert(S, '(' + F + ',' + k + ') 应存在非平凡态');
    close(-S.u * S.v * S.v + F * (1 - S.u), 0, 1e-12);
    close(S.u * S.v * S.v - (F + k) * S.v, 0, 1e-12);
    assert(S.v > 0 && S.u > 0 && S.u < 1);
  }
  assert.equal(T.grayScottSteadyState(0.03, 0.062), null);
  assert.equal(T.grayScottSteadyState(0.01, 0.062), null);
});
check('Gray–Scott 雅可比与中心差分吻合；折叠点 (0.04,0.06) 处 det J≈0', () => {
  const F = 0.03, k = 0.05, S = T.grayScottSteadyState(F, k), e = 1e-6;
  const f = (u, v) => -u * v * v + F * (1 - u), g = (u, v) => u * v * v - (F + k) * v;
  close(S.fu, (f(S.u + e, S.v) - f(S.u - e, S.v)) / (2 * e), 1e-8);
  close(S.fv, (f(S.u, S.v + e) - f(S.u, S.v - e)) / (2 * e), 1e-8);
  close(S.gu, (g(S.u + e, S.v) - g(S.u - e, S.v)) / (2 * e), 1e-8);
  close(S.gv, (g(S.u, S.v + e) - g(S.u, S.v - e)) / (2 * e), 1e-8);
  const fold = T.grayScottSteadyState(0.04, 0.06);
  close(fold.det, 0, 1e-12);
});
check('Gray–Scott 平凡态 (1,0)：显式欧拉一步保持不动，扰动 ε 衰减快于 e^{-Fdt}', () => {
  const nx = 16, ny = 16, n = nx * ny, p = { nx, ny, dt: 1, Du: 0.16, Dv: 0.08, F: 0.03, k: 0.062, bc: 'periodic' };
  const r = T.grayScottStep(new Float64Array(n).fill(1), new Float64Array(n), p);
  for (let q = 0; q < n; q++) { assert.equal(r.u[q], 1); assert.equal(r.v[q], 0); }
  // 只扰动 v：线性化 v_t = Dv Δv −(F+k) v，均匀扰动一步乘以 1 − dt(F+k)
  const v0 = new Float64Array(n).fill(1e-6), r2 = T.grayScottStep(new Float64Array(n).fill(1), v0, p);
  close(r2.v[5] / 1e-6, 1 - 1 * (0.03 + 0.062), 1e-6);
});

// ---------- 反应扩散步进 ----------
check('显式欧拉一步：总质量增量恒等于 dt·Σ[F(1−u) − (F+k)v]（反应项 uv² 抵消，精确）', () => {
  const nx = 24, ny = 20, n = nx * ny, s = T.seedField(nx, ny, 3);
  const p = { nx, ny, dt: 0.7, Du: 0.16, Dv: 0.08, F: 0.037, k: 0.061, bc: 'periodic' };
  const r = T.grayScottStep(s.u, s.v, p);
  let expect = 0;
  for (let q = 0; q < n; q++) expect += p.dt * (p.F * (1 - s.u[q]) - (p.F + p.k) * s.v[q]);
  close(sum(r.u) + sum(r.v) - sum(s.u) - sum(s.v), expect, 1e-10);
});
check('F=k=0 时 Σ(u+v) 在周期与 Neumann 下长时间守恒（200 步，相对误差 < 1e-12）', () => {
  for (const bc of ['periodic', 'neumann']) {
    const nx = 30, ny = 30, s = T.seedField(nx, ny, 4); let u = s.u, v = s.v;
    const p = { nx, ny, dt: 1, Du: 0.16, Dv: 0.08, F: 0, k: 0, bc };
    const m0 = sum(u) + sum(v);
    for (let t = 0; t < 200; t++) { const r = T.grayScottStep(u, v, p); u = r.u; v = r.v; }
    close((sum(u) + sum(v)) / m0, 1, 1e-12);
  }
});
check('线性化一致性：对稳定态的小扰动，一步增量与 I+dt(J−D·q) 的一步映射一致（误差 < 1e-12）', () => {
  const F = 0.03, k = 0.05, S = T.grayScottSteadyState(F, k), N = 64, m = 5, eps = 1e-7;
  const p = { nx: N, ny: 1, dt: 1, Du: 0.16, Dv: 0.08, F, k, bc: 'periodic' };
  const th = 2 * Math.PI * m / N, q = 2 - 2 * Math.cos(th);
  const u = new Float64Array(N), v = new Float64Array(N);
  for (let i = 0; i < N; i++) { const c = Math.cos(th * i); u[i] = S.u + eps * 0.6 * c; v[i] = S.v + eps * 0.8 * c; }
  const r = T.grayScottStep(u, v, p);
  const du = 1 + p.dt * (S.fu - p.Du * q), dv = p.dt * S.fv, eu = p.dt * S.gu, ev = 1 + p.dt * (S.gv - p.Dv * q);
  for (let i = 0; i < N; i++) {
    const c = Math.cos(th * i);
    close((r.u[i] - S.u) / eps, (du * 0.6 + dv * 0.8) * c, 1e-6);
    close((r.v[i] - S.v) / eps, (eu * 0.6 + ev * 0.8) * c, 1e-6);
  }
});
check('一维热扩散极限：u=0、F=k=0 时 v 的模态一步乘 1−dt·Dv·q（精确）', () => {
  const N = 48, m = 4, th = 2 * Math.PI * m / N, q = 2 - 2 * Math.cos(th);
  const u = new Float64Array(N), v = new Float64Array(N); // u=0 ⇒ uv²=0，反应项消失，只剩扩散
  for (let i = 0; i < N; i++) v[i] = 1e-4 * Math.cos(th * i);
  const p = { nx: N, ny: 1, dt: 1, Du: 0.16, Dv: 0.08, F: 0, k: 0, bc: 'periodic' };
  const r = T.grayScottStep(u, v, p);
  for (let i = 0; i < N; i++) close(r.v[i], (1 - p.Dv * q) * v[i], 1e-15);
});
check('Gray–Scott 长时间演化：600 步内 u∈[0,1+δ]、v≥0、无 NaN（斑点参数，dt=1 稳定）', () => {
  const nx = 48, ny = 48, s = T.seedField(nx, ny, 7); let u = s.u, v = s.v;
  const p = { nx, ny, dt: 1, Du: 0.16, Dv: 0.08, F: 0.03, k: 0.062, bc: 'periodic' };
  for (let t = 0; t < 600; t++) { const r = T.grayScottStep(u, v, p); u = r.u; v = r.v; }
  const su = T.fieldStats(u), sv = T.fieldStats(v);
  assert(isFinite(su.mean) && isFinite(sv.mean));
  assert(su.min >= -1e-9 && su.max <= 1 + 1e-9, 'u ∈ [' + su.min + ',' + su.max + ']');
  assert(sv.min >= -1e-9 && sv.max <= 1.2, 'v ∈ [' + sv.min + ',' + sv.max + ']');
});
check('扩散稳定性：Du·dt/Δx²=0.16 ≤ 1/4，二维最大 q=8 的放大因子 |1−dt·Du·q| = 0.28 ≤ 1', () => {
  const Du = 0.16, dt = 1;
  assert(4 * Du * dt <= 1 + 1e-12 || 8 * Du * dt <= 2); // 2D 最大 q=8：放大因子 1−8·0.16=−0.28
  assert(Math.abs(1 - dt * Du * 8) <= 1);
});
check('斑图确实形成：斑点参数 (0.03,0.062) 2000 步后 v 方差 > 5e-3、max v > 0.2（非均匀结构）', () => {
  const nx = 64, ny = 64, s = T.seedField(nx, ny, 7); let u = s.u, v = s.v;
  const p = { nx, ny, dt: 1, Du: 0.16, Dv: 0.08, F: 0.03, k: 0.062, bc: 'periodic' };
  for (let t = 0; t < 2000; t++) { const r = T.grayScottStep(u, v, p); u = r.u; v = r.v; }
  const sv = T.fieldStats(v);
  assert(sv.variance > 5e-3 && sv.max > 0.2, 'var v = ' + sv.variance + ', max v = ' + sv.max);
});
check('均匀态参数点 (F=0.032,k=0.071)：长时间后 v 熄灭（均值 < 初始种子均值的一半）', () => {
  const nx = 48, ny = 48, s = T.seedField(nx, ny, 7); let u = s.u, v = s.v;
  const m0 = T.fieldStats(v).mean;
  const p = { nx, ny, dt: 1, Du: 0.16, Dv: 0.08, F: 0.032, k: 0.071, bc: 'periodic' };
  for (let t = 0; t < 3000; t++) { const r = T.grayScottStep(u, v, p); u = r.u; v = r.v; }
  assert(T.fieldStats(v).mean < m0 / 2, 'mean v ' + T.fieldStats(v).mean + ' vs 初始 ' + m0);
});

// ---------- 统计量 ----------
check('fieldStats：已知序列的 min/max/mean/方差；linePeaks 数周期余弦的峰数', () => {
  const s = T.fieldStats(new Float64Array([1, 2, 3, 4]));
  assert.equal(s.min, 1); assert.equal(s.max, 4); close(s.mean, 2.5, 1e-15); close(s.variance, 1.25, 1e-15);
  for (const m of [1, 3, 8]) {
    const a = new Float64Array(200); for (let i = 0; i < 200; i++) a[i] = Math.cos(2 * Math.PI * m * i / 200);
    assert.equal(T.linePeaks(a, 0.5), m);
  }
  assert.equal(T.linePeaks(new Float64Array(20).fill(1), 0.5), 0, '平台不应算峰');
});

// ---------- 线性稳定性：色散关系 ----------
check('色散关系：q=0 给出 J 的特征值（实根：和=tr、积=det；复根：实部=tr/2）', () => {
  let real = 0, cplx = 0;
  for (const J of [T.grayScottSteadyState(0.03, 0.05), T.grayScottSteadyState(0.04, 0.055), SCH, { fu: 1, fv: 2, gu: -3, gv: -4, tr: -3, det: 2 }]) {
    const [lo, hi] = T.sigmaBranches(0, 0.16, 0.08, J);
    if (J.tr * J.tr - 4 * J.det >= 0) { real++; close(lo + hi, J.tr, 1e-12); close(lo * hi, J.det, 1e-12); }
    else { cplx++; close(lo, J.tr / 2, 1e-12); close(hi, J.tr / 2, 1e-12); }
  }
  assert(real >= 1 && cplx >= 1, '应同时覆盖实根与复根情形');
});
check('色散关系：σ± 满足 σ²+[(Du+Dv)q−trJ]σ+c(q)=0，且与 2×2 矩阵 J−diag(D)q 的特征值一致', () => {
  const Du = 1, Dv = 12;
  for (const q of [0, 0.05, 0.2, 0.6, 1.4]) {
    const br = T.sigmaBranches(q, Du, Dv, SCH);
    const a = SCH.fu - Du * q, b = SCH.fv, c = SCH.gu, d = SCH.gv - Dv * q;
    const tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det;
    if (disc >= 0) {
      close(br[0], (tr - Math.sqrt(disc)) / 2, 1e-12); close(br[1], (tr + Math.sqrt(disc)) / 2, 1e-12);
    } else { close(br[0], tr / 2, 1e-12); close(br[1], tr / 2, 1e-12); }
    assert(br[0] <= br[1] + 1e-15);
  }
});
check('图灵判据：Schnakenberg d=12 存在失稳窗口，端点处 σ=0，窗内 σ>0，窗外 σ<0', () => {
  const w = T.unstableWindow(1, 12, SCH);
  assert(w && w.q1 > 0 && w.q2 > w.q1);
  close(T.growthRate(w.q1, 1, 12, SCH), 0, 1e-9); close(T.growthRate(w.q2, 1, 12, SCH), 0, 1e-9);
  assert(T.growthRate((w.q1 + w.q2) / 2, 1, 12, SCH) > 0);
  assert(T.growthRate(w.q1 * 0.5, 1, 12, SCH) < 0 && T.growthRate(w.q2 * 1.5, 1, 12, SCH) < 0);
  assert(T.growthRate(0, 1, 12, SCH) < 0, 'q=0（无扩散）仍稳定');
});
check('扩散比 d=1（Du=Dv）：均匀态永远稳定（无图灵失稳）', () => {
  assert.equal(T.unstableWindow(1, 1, SCH), null);
  for (let q = 0; q <= 4; q += 0.05) assert(T.growthRate(q, 1, 1, SCH) < 0);
});
check('临界扩散比 d_c：d<d_c 无窗口，d>d_c 有窗口；d=d_c 时窗口退化为 q_c', () => {
  const th = T.turingThreshold(SCH);
  assert(th && th.ratio > 1);
  close(th.ratio, 8.5, 0.2); // 解析值 ≈ 8.57
  assert.equal(T.unstableWindow(1, th.ratio * 0.95, SCH), null);
  const w = T.unstableWindow(1, th.ratio * 1.05, SCH);
  assert(w && w.q2 - w.q1 > 0);
  const w0 = T.unstableWindow(1, th.ratio * (1 + 1e-7), SCH);
  assert(w0 && w0.q2 - w0.q1 < 1e-2);
  close((w0.q1 + w0.q2) / 2, th.qc, 1e-2);
  // 二次判据：E² = 4 Du Dv det J 在 d=d_c 处成立
  const E = 1 * SCH.gv + th.ratio * SCH.fu;
  close(E * E, 4 * th.ratio * SCH.det, 1e-9);
});
check('窗口宽度随 d 单调增大（d=9,12,16,20）', () => {
  let prev = 0;
  for (const d of [9, 12, 16, 20]) { const w = T.unstableWindow(1, d, SCH); assert(w); assert(w.q2 - w.q1 > prev); prev = w.q2 - w.q1; }
});
check('最不稳定波数：黄金分割数值极值 与 σ′(k²)=0 的闭式解一致（误差 < 1e-6）', () => {
  for (const d of [9, 12, 16, 20]) {
    const a = T.mostUnstableK(1, d, SCH, 1.8), b = T.kMaxClosedForm(1, d, SCH);
    close(a.q, b.q, 1e-6); close(a.sigma, b.sigma, 1e-9); close(a.k, Math.sqrt(a.q), 1e-12);
  }
});
check('最不稳定波数：σ 在 q_max 处确为局部最大，且 σ(q_max) ≥ 邻域任意采样', () => {
  const m = T.mostUnstableK(1, 12, SCH, 1.8);
  assert(m.sigma > 0);
  for (let i = 0; i <= 2000; i++) assert(T.growthRate(1.8 * i / 2000, 1, 12, SCH) <= m.sigma + 1e-9);
  assert(m.q > T.unstableWindow(1, 12, SCH).q1 && m.q < T.unstableWindow(1, 12, SCH).q2);
});
check('dispersion 采样：与逐点 sigmaBranches 一致，端点 q=0 与 q=qmax', () => {
  const D = T.dispersion(1, 12, SCH, 1.5, 120);
  assert.equal(D.q.length, 121); close(D.q[0], 0, 0); close(D.q[120], 1.5, 1e-15);
  for (const i of [0, 17, 60, 120]) {
    const br = T.sigmaBranches(D.q[i], 1, 12, SCH);
    close(D.lower[i], br[0], 1e-15); close(D.upper[i], br[1], 1e-15);
  }
});
check('尺度不变性：σ 对 (Du,Dv,q) → (λDu,λDv,q/λ) 不变', () => {
  for (const lam of [0.16, 3]) for (const q of [0.1, 0.4, 1.1]) {
    const a = T.growthRate(q, 1, 12, SCH), b = T.growthRate(q / lam, lam, 12 * lam, SCH);
    close(a, b, 1e-12);
  }
});
check('线性理论对拍直接模拟：对 J−D·q 做欧拉积分，长时增长率 → σ(q)（误差 < 2e-3）', () => {
  const Du = 1, Dv = 12, m = T.mostUnstableK(Du, Dv, SCH, 1.8), ql = m.q;
  const A = [[SCH.fu - Du * ql, SCH.fv], [SCH.gu, SCH.gv - Dv * ql]];
  let x = [0.6, 0.8], logGrow = 0; const dt = 2e-3, T_END = 120, steps = T_END / dt;
  for (let s = 0; s < steps; s++) {
    x = [x[0] + dt * (A[0][0] * x[0] + A[0][1] * x[1]), x[1] + dt * (A[1][0] * x[0] + A[1][1] * x[1])];
    if (s % 100 === 99) { const n = Math.hypot(x[0], x[1]); logGrow += Math.log(n); x = [x[0] / n, x[1] / n]; }
  }
  const rate = (logGrow + Math.log(Math.hypot(x[0], x[1]))) / T_END;
  close(rate, m.sigma, 2e-3);
  assert(rate > 0);
});

// ---------- 参数分区（教学示意，只检查结构性质） ----------
check('parameterRegion：四个预设落在各自分区，区域集合完整，外部为均匀态', () => {
  for (const key of ['spots', 'stripes', 'waves', 'uniform']) {
    const P = T.PRESETS[key];
    assert.equal(T.parameterRegion(P.F, P.k), key, key + ' → ' + T.parameterRegion(P.F, P.k));
  }
  assert.deepEqual(Object.keys(T.REGIONS).sort(), ['edge', 'spots', 'stripes', 'uniform', 'waves']);
  assert.equal(T.parameterRegion(0.01, 0.06), 'uniform'); assert.equal(T.parameterRegion(0.08, 0.06), 'uniform');
  assert.equal(T.parameterRegion(0.03, 0.03), 'uniform'); assert.equal(T.parameterRegion(0.03, 0.09), 'uniform');
});
check('parameterRegion：扫描 (F,k) 网格，五种区域都出现，且 stripes/waves/spots 不占满整个窗口', () => {
  const cnt = {};
  for (let F = 0.008; F <= 0.075; F += 0.001) for (let k = 0.036; k <= 0.08; k += 0.001) {
    const r = T.parameterRegion(F, k); cnt[r] = (cnt[r] || 0) + 1;
    assert(T.REGIONS[r], '未知区域 ' + r);
  }
  for (const r of ['uniform', 'edge', 'spots', 'stripes', 'waves']) assert(cnt[r] > 10, r + ' 数量 ' + cnt[r]);
  assert(cnt.uniform > cnt.stripes + cnt.spots + cnt.waves, '均匀态应是多数');
});

check('化学收支：自催化项在两个物种间等量转移', () => {
  const p={F:.03,k:.062};
  const q=T.reactionBudget([.5,1],[.5,0],p);
  close(q.rate,.0625);
  close(q.feed,.0075);
  close(q.loss,.023);
  close(q.net,-.0155);
});
check('周期边界下逐步核对两个物种的补给、转化与流失', () => {
  let {u,v}=T.seedField(32,32,7);
  const params={nx:32,ny:32,dt:.5,F:.03,k:.062,Du:.16,Dv:.08};
  for(let i=0;i<100;i++){
    const a=T.reactionBudget(u,v,params);
    const next=T.grayScottStep(u,v,params);
    close((sum(next.u)-sum(u))/1024,params.dt*(a.feed-a.rate),5e-14);
    close((sum(next.v)-sum(v))/1024,params.dt*(a.rate-a.loss),5e-14);
    const b=T.reactionBudget(next.u,next.v,params);
    close(b.total-a.total,params.dt*a.net,5e-14);
    u=next.u;v=next.v;
  }
});
// ---------- 结构 ----------
check('单文件：无外部脚本/样式/字体/CDN，必需控件与画布齐全', () => {
  assert(html.includes('lang="zh-CN"'));
  assert(!/<script[^>]+src=/i.test(html), '存在外部脚本引用');
  assert(!/<link[^>]+href=["']?https?:/i.test(html), '存在外部样式引用');
  assert(!/https?:\/\//i.test(html.replace(/<a\b[^>]*>/gi, '')), '存在外部资源 URL 引用');
  assert(!/cdn|mathjax|katex|googleapis/i.test(html), '存在外部资源关键字');
  for (const id of ['dsp-ratio', 'dsp-a', 'dsp-b', 'pat-preset', 'pat-F', 'pat-k', 'pat-Dv', 'pat-view', 'pat-seed', 'pat-step', 'pat-budget', 'pat-export',
    'st-play', 'st-reset', 'st-reseed', 'st-seed', 'st-profile', 'st-canvas']) {
    assert(html.includes('id="' + id + '"'), '缺少控件或画布 ' + id);
  }
});
check('数值内核不依赖 DOM（core 中无 document / window / requestAnimationFrame）', () => {
  const core = match[1];
  assert(!/\bdocument\b/.test(core), 'core 引用了 document');
  assert(!/\bwindow\b/.test(core), 'core 引用了 window');
  assert(!/requestAnimationFrame/.test(core), 'core 引用了 requestAnimationFrame');
  assert(/const TuringCore=/.test(core), '缺少 const TuringCore=');
});

console.log('\nPASS ' + passed + '/' + total);
process.exit(failures.length ? 1 : 0);