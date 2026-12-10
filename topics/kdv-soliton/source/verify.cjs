// 运行：node topics/kdv-soliton/source/verify.cjs
// 从 index.html 抽取 <script id="core"> 的纯数学内核 KdvCore，做独立数学与结构检查。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const match = html.match(/<script id="core">([\s\S]*?)<\/script>/);
assert(match, '缺少 <script id="core"> 数值内核');
const src = match[1];
const K = new Function(src + '\nreturn KdvCore;')();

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

// 通用有限差分：对任意 f(x,t) 计算 u_t + 6 u u_x + u_xxx（O(h^4) 中心格式）
function kdvResidual(f, x, t) {
  const h = 2e-3;
  const ut = (-f(x, t + 2 * h) + 8 * f(x, t + h) - 8 * f(x, t - h) + f(x, t - 2 * h)) / (12 * h);
  const ux = (-f(x + 2 * h, t) + 8 * f(x + h, t) - 8 * f(x - h, t) + f(x - 2 * h, t)) / (12 * h);
  const h3 = 4e-3;
  const uxxx = (-f(x + 3 * h3, t) + 8 * f(x + 2 * h3, t) - 13 * f(x + h3, t) + 13 * f(x - h3, t) - 8 * f(x - 2 * h3, t) + f(x - 3 * h3, t)) / (8 * h3 * h3 * h3);
  return { r: ut + 6 * f(x, t) * ux + uxxx, scale: Math.abs(ut) + 6 * Math.abs(f(x, t) * ux) + Math.abs(uxxx) };
}
function trapz(xs, us) { let s = 0; for (let i = 0; i < xs.length - 1; i++) s += .5 * (us[i] + us[i + 1]) * (xs[i + 1] - xs[i]); return s; }
function maxErr(a, b) { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; }

check('单孤子满足 KdV：多组 c、多点 PDE 残差 < 1e-5', () => {
  for (const c of [0.5, 1, 2, 4]) for (const x of [-3, -0.7, 0.2, 1.6, 4]) for (const t of [0, 0.3]) {
    const f = (xx, tt) => K.soliton(xx, tt, c, 0.4);
    const q = kdvResidual(f, x, t);
    assert(Math.abs(q.r) < 1e-5, 'c=' + c + ' x=' + x + ' 残差 ' + q.r);
  }
});
check('单孤子峰值 = c/2，位于 x = x0 + c t', () => {
  for (const c of [0.8, 2, 5]) {
    close(K.soliton(1 + c * 0.7, 0.7, c, 1), c / 2, 1e-12);
    close(K.solitonAmplitude(c), c / 2, 1e-12);
    close(K.solitonCenter(0.7, c, 1), 1 + c * 0.7, 1e-12);
  }
});
check('单孤子以波速 c 平移：u(x + c Δt, t + Δt) = u(x, t)', () => {
  const c = 3.3;
  for (const x of [-2, 0.1, 1.4]) close(K.soliton(x + c * 0.9, 1.9, c, 0.2), K.soliton(x, 1.0, c, 0.2), 1e-12);
});
check('半高半宽：u(x0 ± w) = 峰值的一半', () => {
  for (const c of [0.6, 1, 3]) {
    const w = K.solitonHalfWidth(c);
    close(K.soliton(w, 0, c, 0), c / 4, 1e-12);
    close(K.soliton(-w, 0, c, 0), c / 4, 1e-12);
  }
});
check('孤子越高越窄越快：宽度 ∝ c^{-1/2}', () => {
  assert(K.solitonHalfWidth(4) < K.solitonHalfWidth(1));
  close(K.solitonHalfWidth(4) * 2, K.solitonHalfWidth(1), 1e-12);
  close(K.solitonB(4), 1, 1e-12);
});
check('守恒量解析式 I1=2√c, I2=(2/3)c^{3/2}, I3=-(2/5)c^{5/2}（数值积分对拍）', () => {
  const c = 1.7, xs = K.linspace(-40, 40, 40001);
  const u = Float64Array.from(xs, x => K.soliton(x, 0, c, 0));
  close(trapz(xs, u), K.solitonI1(c), 1e-8);
  close(trapz(xs, u.map(v => v * v)), K.solitonI2(c), 1e-8);
  const ux = Float64Array.from(xs, x => { const h = 1e-5; return (K.soliton(x + h, 0, c, 0) - K.soliton(x - h, 0, c, 0)) / (2 * h); });
  close(trapz(xs, Float64Array.from(xs, (x, i) => ux[i] * ux[i] - 2 * u[i] * u[i] * u[i])), K.solitonI3(c), 1e-6);
  assert(K.solitonI3(c) < 0);
});
check('周期谱求积 conservedQuantities 对孤子的 I1/I2/I3 与解析值一致', () => {
  const c = 2, g = K.periodicGrid(40, 512);
  const u = Float64Array.from(g.x, x => K.soliton(x, 0, c, 0));
  const Q = K.conservedQuantities(u, g.dx);
  close(Q.I1, K.solitonI1(c), 1e-9);
  close(Q.I2, K.solitonI2(c), 1e-9);
  close(Q.I3, K.solitonI3(c), 1e-7);
});
check('FFT 与朴素 DFT 一致（n=64）', () => {
  const n = 64, re = Float64Array.from({ length: n }, (_, i) => Math.sin(i * 0.37) + 0.2 * i % 3), im = Float64Array.from({ length: n }, (_, i) => Math.cos(i * 0.11));
  const D = K.dft(re, im, false), fr = Float64Array.from(re), fi = Float64Array.from(im);
  K.fft(fr, fi, false);
  assert(maxErr(fr, D.re) < 1e-10 && maxErr(fi, D.im) < 1e-10);
});
check('FFT 正逆变换往返恢复原信号，且满足 Parseval', () => {
  const n = 128, re = Float64Array.from({ length: n }, (_, i) => Math.sin(i * 0.9) * Math.exp(-i / 90)), im = new Float64Array(n), orig = Float64Array.from(re);
  let e0 = 0; for (const v of re) e0 += v * v;
  K.fft(re, im, false);
  let e1 = 0; for (let i = 0; i < n; i++) e1 += re[i] * re[i] + im[i] * im[i];
  close(e1 / n, e0, 1e-10);
  K.fft(re, im, true);
  assert(maxErr(re, orig) < 1e-12);
});
check('谱导数精确：d/dx sin(3x)+cos(5x)（非 2 的幂 n=100 走 DFT 分支）', () => {
  for (const n of [64, 100]) {
    const g = K.periodicGrid(Math.PI, n), u = Float64Array.from(g.x, x => Math.sin(3 * x) + Math.cos(5 * x));
    const d = K.spectralDerivative(u, g.dx);
    const ex = Float64Array.from(g.x, x => 3 * Math.cos(3 * x) - 5 * Math.sin(5 * x));
    assert(maxErr(d, ex) < 1e-10, 'n=' + n + ' 误差 ' + maxErr(d, ex));
  }
});
check('谱导数对孤子指数收敛：N=64 → 128 误差骤降', () => {
  const err = N => {
    const g = K.periodicGrid(20, N), u = Float64Array.from(g.x, x => K.soliton(x, 0, 1, 0));
    const d = K.spectralDerivative(u, g.dx), h = 1e-5;
    return maxErr(d, Float64Array.from(g.x, x => (K.soliton(x + h, 0, 1, 0) - K.soliton(x - h, 0, 1, 0)) / (2 * h)));
  };
  const e1 = err(64), e2 = err(128), e3 = err(256);
  assert(e2 < e1 / 50 && e3 < 1e-6, e1 + ' ' + e2 + ' ' + e3);
});
check('谱右端项在孤子上给出 u_t = -c u_x（与精确 RHS 一致）', () => {
  const c = 1.5, g = K.periodicGrid(30, 512), u = Float64Array.from(g.x, x => K.soliton(x, 0, c, 0));
  const h = 1e-5, ex = Float64Array.from(g.x, x => -c * (K.soliton(x + h, 0, c, 0) - K.soliton(x - h, 0, c, 0)) / (2 * h));
  const rhs = K.spectralRHS(u, g.dx);
  assert(maxErr(rhs, ex) < 1e-6, '误差 ' + maxErr(rhs, ex));
  // At N=12 the mode m=4 sits on the strict 2/3 cutoff. Squaring it
  // without filtering the inputs would fold its 8th harmonic back to -4.
  const grid = K.periodicGrid(Math.PI, 12);
  const unresolved = Float64Array.from(grid.x, x => Math.cos(4 * x));
  const linear = Float64Array.from(grid.x, x => -64 * Math.sin(4 * x));
  assert(maxErr(K.spectralRHS(unresolved, grid.dx), linear) < 1e-9, 'cutoff mode aliased');
});
check('二孤子（Hirota）满足 KdV：PDE 残差 < 1e-4·尺度', () => {
  for (const [k1, k2] of [[1.2, 0.8], [1.5, 0.7], [1, 0.5]]) for (const t of [-1, 0, 0.6]) for (const x of [-3, -1, 0.5, 2.4]) {
    const f = (xx, tt) => K.hirota2(xx, tt, k1, k2, 0.3, -0.5);
    const q = kdvResidual(f, x, t);
    assert(Math.abs(q.r) < 1e-4 * Math.max(1, q.scale), 'k=' + k1 + ',' + k2 + ' t=' + t + ' x=' + x + ' 残差 ' + q.r);
  }
});
check('Hirota 相互作用系数 A=((k1−k2)/(k1+k2))²：对称、∈[0,1)、k1=k2 时为 0', () => {
  close(K.Acoef(1.3, 0.4), K.Acoef(0.4, 1.3), 1e-15);
  close(K.Acoef(1, 1), 0, 1e-15);
  close(K.Acoef(3, 1), 0.25, 1e-15);
  for (const [a, b] of [[2, 0.1], [1, 0.9], [5, 3]]) { const A = K.Acoef(a, b); assert(A >= 0 && A < 1); }
});
check('极限情形：d2→-∞ 时二孤子退化为 c=k1² 的单孤子', () => {
  const k1 = 1.4, d1 = 0.7;
  for (const x of [-4, -1, 0.5, 2, 5]) for (const t of [0, 0.4]) {
    const two = K.hirota2(x, t, k1, 0.6, d1, -80);
    const one = K.soliton(x, t, k1 * k1, -d1 / k1);
    close(two, one, 1e-9);
  }
});
check('二孤子 I1 = 2(k1+k2)（数值积分）', () => {
  const k1 = 1.2, k2 = 0.7, xs = K.linspace(-60, 60, 24001);
  for (const t of [-2, 0, 2]) {
    const u = Float64Array.from(xs, x => K.hirota2(x, t, k1, k2, 0, 0));
    close(trapz(xs, u), 2 * (k1 + k2), 1e-6);
  }
});
check('二孤子 I2 = (2/3)(c1^{3/2}+c2^{3/2}) 守恒：碰撞前、中、后一致', () => {
  const k1 = 1.3, k2 = 0.7, xs = K.linspace(-80, 80, 32001), I = t => {
    const u = Float64Array.from(xs, x => K.hirota2(x, t, k1, k2, 0, 0));
    return trapz(xs, u.map(v => v * v));
  };
  const ex = (2 / 3) * (Math.pow(k1 * k1, 1.5) + Math.pow(k2 * k2, 1.5));
  for (const t of [-5, 0, 5]) close(I(t), ex, 1e-6);
});
check('碰撞后渐近相移：峰位净位移 = 2c·T + 解析相移（快 +，慢 −）', () => {
  const k1 = 1.3, k2 = 0.8, c1 = k1 * k1, c2 = k2 * k2, ps = K.phaseShift(k1, k2), T = 14;
  const xs = K.linspace(-60, 120, 36001);
  const peaks = t => K.findPeaks(Float64Array.from(xs), Float64Array.from(xs, x => K.hirota2(x, t, k1, k2, 0, 0)), { minHeight: 0.1, minDist: 1 });
  const pb = peaks(-T), pa = peaks(T);
  assert(pb.length === 2 && pa.length === 2, '峰数 ' + pb.length + ',' + pa.length);
  // 按 x 排序：碰撞前快波在左（pb[0]）、慢波在右；碰撞后快波在右（pa[1]）、慢波在左
  close(pa[1].x - pb[0].x - 2 * c1 * T, ps.fast, 5e-3);
  close(pa[0].x - pb[1].x - 2 * c2 * T, ps.slow, 5e-3);
  assert(ps.fast > 0 && ps.slow < 0);
  close(ps.fast * k1, -ps.slow * k2, 1e-12); // 动量型关系 k_fast·Δ_fast = −k_slow·Δ_slow
});
check('分离后各峰高度 ≈ ck/2：碰撞前后孤子形状不变', () => {
  const k1 = 1.3, k2 = 0.8, xs = K.linspace(-60, 120, 36001);
  for (const t of [-14, 14]) {
    const p = K.findPeaks(Float64Array.from(xs), Float64Array.from(xs, x => K.hirota2(x, t, k1, k2, 0, 0)), { minHeight: 0.1, minDist: 1 });
    const hs = p.map(q => q.u).sort((a, b) => a - b);
    close(hs[0], k2 * k2 / 2, 1e-4); close(hs[1], k1 * k1 / 2, 1e-4);
  }
});
check('二孤子碰撞中峰值不超过两振幅之和（非线性叠加 < 线性叠加）', () => {
  const k1 = 1.3, k2 = 0.8, xs = K.linspace(-30, 30, 6001);
  let m = 0;
  for (let t = -4; t <= 4; t += 0.25) for (const x of xs) m = Math.max(m, K.hirota2(x, t, k1, k2, 0, 0));
  assert(m < (k1 * k1 + k2 * k2) / 2, '峰值 ' + m);
  assert(m >= k1 * k1 / 2 - 1e-6 || m > 0.8 * k1 * k1 / 2);
});
check('周期域谱+RK4 推进单孤子：T=1 与精确解最大误差 < 1e-5', () => {
  const c = 2, g = K.periodicGrid(30, 256), u0 = Float64Array.from(g.x, x => K.soliton(x, 0, c, -5));
  const R = K.marchSpectral(u0, g.dx, 1, 3);
  const T = R.times[2], ex = Float64Array.from(g.x, x => K.soliton(x, T, c, -5));
  const e = maxErr(R.states[2], ex);
  assert(e < 1e-5, '误差 ' + e); close(T, 1, 1e-12);
});
check('谱+RK4 推进中 I1/I2/I3 守恒（相对漂移 < 1e-6）', () => {
  const g = K.periodicGrid(30, 256), u0 = Float64Array.from(g.x, x => K.soliton(x, 0, 2, -5));
  const R = K.marchSpectral(u0, g.dx, 1.5, 6);
  for (const name of ['I1', 'I2', 'I3']) {
    const a = R[name]; const d = Math.abs(a[a.length - 1] - a[0]) / Math.abs(a[0]);
    assert(d < 1e-6, name + ' 漂移 ' + d);
  }
});
check('谱+RK4 推进二孤子碰撞：与 Hirota 精确解最大误差 < 1e-4', () => {
  const k1 = 1.2, k2 = 0.8, g = K.periodicGrid(40, 512);
  const f = (x, t) => K.hirota2(x, t, k1, k2, 6, -6);   // 初始：快波在慢波左侧
  const u0 = Float64Array.from(g.x, x => f(x, 0));
  const R = K.marchSpectral(u0, g.dx, 3, 4);
  const e = maxErr(R.states[3], Float64Array.from(g.x, x => f(x, R.times[3])));
  assert(e < 1e-4, '误差 ' + e);
});
check('RK4 时间收敛阶 ≈ 4：dt 减半误差缩至 ≈1/16', () => {
  const g = K.periodicGrid(20, 128), u0 = Float64Array.from(g.x, x => K.soliton(x, 0, 1.5, 0)), T = 0.4;
  const run = n => { let u = Float64Array.from(u0); const dt = T / n; for (let i = 0; i < n; i++) u = K.rk4Step(u, dt, g.dx); return u; };
  const dtmax = K.stableDt(g.dx, 0.75), n0 = Math.ceil(T / dtmax * 1.5);
  const ref = run(n0 * 16);
  const e1 = maxErr(run(n0), ref), e2 = maxErr(run(2 * n0), ref);
  const order = Math.log2(e1 / e2);
  assert(order > 3.5 && order < 4.6, '阶 ' + order.toFixed(2) + '（' + e1 + ' → ' + e2 + '）');
});
check('findPeaks 抛物线插值定位孤子中心到 1e-3，并抑制近距重复峰', () => {
  const xs = K.linspace(-10, 10, 401), us = Float64Array.from(xs, x => K.soliton(x, 0, 2, 0.123));
  const p = K.findPeaks(xs, us, { minHeight: 0.1, minDist: 1 });
  assert(p.length === 1); close(p[0].x, 0.123, 1e-3); close(p[0].u, 1, 1e-4);
});
check('stableDt：随 dx 缩小至少按 dx³ 变小，且为正有限数', () => {
  const a = K.stableDt(0.2, 1), b = K.stableDt(0.1, 1);
  assert(a > 0 && isFinite(a) && b > 0);
  assert(b <= a / 7, a + ' → ' + b);
});
check('结构：单文件，无外部脚本、样式、CDN 链接', () => {
  assert(!/<script[^>]+\bsrc\s*=/i.test(html), '存在外部 <script src>');
  assert(!/<link[^>]+rel\s*=\s*["']?stylesheet/i.test(html), '存在外部样式表');
  assert(!/https?:\/\/(?!www\.w3\.org)[^\s"')]+\.(js|css|woff2?|ttf)\b/i.test(html), '存在外部资源 URL');
  assert(!/@import\s+url\(/i.test(html));
});
check('结构：内核纯数学，不含 document / window / requestAnimationFrame / fetch', () => {
  for (const w of ['document', 'window', 'requestAnimationFrame', 'fetch(', 'localStorage'])
    assert(!src.includes(w), '内核含 ' + w);
  assert((html.match(/<script id="core">/g) || []).length === 1);
});

console.log('\n' + (passed === total ? 'PASS ' : 'FAIL ') + passed + '/' + total);
process.exit(passed === total ? 0 : 1);