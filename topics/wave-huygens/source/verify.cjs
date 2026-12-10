// 运行：node topics/wave-huygens/source/verify.cjs
// 从 index.html 抽取 <script id="core"> 的纯数学内核 WaveHuygensCore，做独立数学与结构检查。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const match = html.match(/<script id="core">([\s\S]*?)<\/script>/);
assert(match, '缺少 <script id="core"> 数学内核');
const C = new Function(match[1] + '\nreturn WaveHuygensCore;')();

let passed = 0, total = 0;
const failed = [];
function check(name, fn) {
  total++;
  try { fn(); passed++; console.log('✓ ' + name); }
  catch (e) { failed.push(name); console.log('✗ ' + name + ' — ' + e.message); }
}
function close(a, b, tol, what) {
  assert(Math.abs(a - b) <= tol, (what || '') + ' ' + a + ' 与 ' + b + ' 的差为 ' + Math.abs(a - b) + ' > ' + tol);
}

const SIG = 0.35, c = 1;
const u0 = function (s) { return C.gaussianPulse(s, SIG); };
const fOut = function (s) { return 0.5 * s * u0(s); };       // 三维 Gaussian 初值对应的外行波 f(s)=s·u0(s)/2
const ts480 = []; for (let i = 0; i <= 480; i++) ts480.push(10 * i / 480);

// 径向波动方程残差 u_tt − c²(u_rr + (2/r)u_r)（中心差分）；dim=2 时用 (1/r)u_r
function radialResidual(u, r, t, h, cc, dim) {
  const utt = (u(r, t + h) - 2 * u(r, t) + u(r, t - h)) / (h * h);
  const urr = (u(r + h, t) - 2 * u(r, t) + u(r - h, t)) / (h * h);
  const ur = (u(r + h, t) - u(r - h, t)) / (2 * h);
  return utt - cc * cc * (urr + (dim - 1) / r * ur);
}
function runGrid(N, nu, T, sigma, cc) {
  const g = C.makeGrid2D({ N: N, L: 6, c: cc || 1, nu: nu, sigma: sigma });
  while (g.t < T - 1e-9 && !g.diverged) C.step2D(g);
  return g;
}
function axisErr(g, sigma, rMax) {
  const N = g.N, j0 = (N - 1) / 2; let e2 = 0, n = 0, pk = 0;
  for (let i = j0 + 1; i < N; i++) {
    const r = (i - j0) * g.dx; if (r > rMax) break;
    const ex = C.exact2D(r, g.t, sigma, g.c); pk = Math.max(pk, Math.abs(ex));
    e2 += Math.pow(g.u[j0 * N + i] - ex, 2); n++;
  }
  return Math.sqrt(e2 / n) / pk;
}
function diagErr(g, sigma, rMax) {
  const N = g.N, j0 = (N - 1) / 2; let e2 = 0, n = 0, pk = 0;
  for (let k = 1; k <= j0; k++) {
    const r = k * Math.SQRT2 * g.dx; if (r > rMax) break;
    const ex = C.exact2D(r, g.t, sigma, g.c); pk = Math.max(pk, Math.abs(ex));
    e2 += Math.pow(g.u[(j0 + k) * N + j0 + k] - ex, 2); n++;
  }
  return Math.sqrt(e2 / n) / pk;
}

check('Gaussian 脉冲：峰值 1、偶对称、σ 处为 e^{-1/2}', () => {
  close(C.gaussianPulse(0, 0.7), 1, 1e-15);
  close(C.gaussianPulse(0.3, 0.5), C.gaussianPulse(-0.3, 0.5), 1e-15);
  close(C.gaussianPulse(0.5, 0.5), Math.exp(-0.5), 1e-15);
  close(C.gaussianPulseDeriv(0.4, 0.5), (C.gaussianPulse(0.4 + 1e-6, 0.5) - C.gaussianPulse(0.4 - 1e-6, 0.5)) / 2e-6, 1e-8);
});
check('二维 CFL 界：ν_max = 1/√2，dt_max = Δx/(c√2)', () => {
  const r = C.cflLimit2D(0.1, 0.1, 2);
  close(r.nuMax, Math.SQRT1_2, 1e-14); close(r.dtMax, 0.1 / (2 * Math.SQRT2), 1e-14);
  close(C.NU_MAX_2D, Math.SQRT1_2, 1e-15);
  assert(C.cflLimit2D(0.1, 0.2, 1).dtMax > C.cflLimit2D(0.1, 0.1, 1).dtMax, '各向异性网格界应放宽');
});
check('三维：f(r−ct)/r 代入径向波动方程，残差 < 1e-6', () => {
  const u = function (r, t) { return C.sphericalWave(function (s) { return u0(s); }, r, t, 1.3); };
  for (const [r, t] of [[1.5, 0.7], [2.5, 1.9], [4, 2.8], [3, 2.0]]) assert(Math.abs(radialResidual(u, r, t, 1e-4, 1.3, 3)) < 1e-6, '(r,t)=' + r + ',' + t);
});
check('三维：振幅 1/r 衰减（峰值 × 半径 = f 的峰值）', () => {
  const f = function (s) { return u0(s); };
  for (const R of [1, 2, 4, 8]) close(C.sphericalWave(f, R, R / c, c) * R, 1, 1e-12);
  close(C.sphericalWave(f, 6, 3, 2) / C.sphericalWave(f, 3, 1.5, 2), 0.5, 1e-12);
});
check('三维 IVP：u(r,0)=u0(r) 且 u_t(r,0)=0', () => {
  for (const r of [0.2, 0.8, 1.5, 3]) {
    close(C.ivp3D(u0, r, 0, 1), u0(r), 1e-12);
    const h = 1e-5; close((C.ivp3D(u0, r, h, 1) - C.ivp3D(u0, r, 0, 1)) / h, 0, 1e-3);
  }
});
check('三维 IVP：外行部分正是 f(r−ct)/r，f(s)=s·u0(s)/2', () => {
  for (const [r, t] of [[3, 3], [4, 5], [2.5, 4.5]]) close(C.ivp3D(u0, r, t, 1), C.sphericalWave(fOut, r, t, 1), 1e-12);
});
check('三维 IVP：满足径向波动方程，残差 < 1e-6', () => {
  const u = function (r, t) { return C.ivp3D(u0, r, t, 1); };
  for (const [r, t] of [[1.2, 0.9], [2.5, 2.2], [3.3, 3], [5, 4.8]]) assert(Math.abs(radialResidual(u, r, t, 1e-3, 1, 3)) < 1e-6, '(r,t)=' + r + ',' + t);
});
check('三维 IVP：原点正则，u(0,t)=u0(ct)+ct·u0′(ct)', () => {
  for (const t of [0.3, 0.8, 1.5]) {
    const ex = u0(t) + t * C.gaussianPulseDeriv(t, SIG);
    close(C.ivp3D(u0, 0, t, 1), ex, 1e-8);
    close(C.ivp3D(u0, 1e-4, t, 1), ex, 1e-6);
  }
});
check('三维：紧支集脉冲壳后为零，高斯初值尾部 |u| < 1e-10', () => {
  const compact = r => Math.max(0, 1 - r * r) ** 4;
  assert(Math.abs(C.ivp3D(compact, 3, 3.5, c)) > 0.01, '壳内应有信号');
  assert(C.ivp3D(compact, 3, 4.1, c) === 0, '壳外应严格归零');
  let m = 0;
  for (const r0 of [2, 3, 5]) for (let t = (r0 + 7 * SIG) / c; t <= 12; t += 0.05) m = Math.max(m, Math.abs(C.ivp3D(u0, r0, t, 1)));
  assert(m < 1e-10, 'max|u| = ' + m);
});
check('一维 d\'Alembert：初值、波动方程残差、零初速的高斯尾部', () => {
  close(C.dalembert1D(u0, 0.7, 0, 2), u0(0.7), 1e-15);
  const u = function (x, t) { return C.dalembert1D(u0, x, t, 1.4); };
  const h = 1e-3, x = 1.1, t = 0.6;
  const res = (u(x, t + h) - 2 * u(x, t) + u(x, t - h)) / (h * h) - 1.4 * 1.4 * (u(x + h, t) - 2 * u(x, t) + u(x - h, t)) / (h * h);
  assert(Math.abs(res) < 1e-6, '残差 ' + res);
  let m = 0; for (let tt = (3 + 7 * SIG); tt < 12; tt += 0.05) m = Math.max(m, Math.abs(C.dalembert1D(u0, 3, tt, 1)));
  assert(m < 1e-10, '一维尾部 ' + m);
});
check('缩放 Bessel I0e/I1e 与幂级数一致（相对误差 < 1e-6）', () => {
  const I0 = function (x) { let s = 0, t = 1; for (let k = 0; k < 300; k++) { s += t; t *= x * x / 4 / ((k + 1) * (k + 1)); } return s; };
  const I1 = function (x) { let s = 0, t = x / 2; for (let k = 0; k < 300; k++) { s += t; t *= x * x / 4 / ((k + 1) * (k + 2)); } return s; };
  for (const x of [0.2, 1, 3.5, 4, 9, 25, 40]) {
    close(C.i0e(x) / (I0(x) * Math.exp(-x)), 1, 1e-6, 'i0e(' + x + ')');
    close(C.i1e(x) / (I1(x) * Math.exp(-x)), 1, 1e-6, 'i1e(' + x + ')');
  }
});
check('二维精确解：t→0 回到初值，且 t=0 与 t=1e-6 连续', () => {
  for (const r of [0, 0.4, 1.1]) { close(C.exact2D(r, 0, SIG, 1), u0(r), 1e-15); close(C.exact2D(r, 1e-6, SIG, 1), u0(r), 1e-6); }
});
check('二维精确解：满足柱对称波动方程（相对残差 < 1e-3）', () => {
  const u = function (r, t) { return C.exact2D(r, t, SIG, 1.2); };
  for (const [r, t] of [[2, 2.2], [3, 4], [1, 1.6], [4, 5]]) {
    const h = 0.01, utt = (u(r, t + h) - 2 * u(r, t) + u(r, t - h)) / (h * h);
    const res = radialResidual(u, r, t, h, 1.2, 2);
    assert(Math.abs(res) < 1e-3 * Math.max(1e-2, Math.abs(utt)), '(r,t)=' + r + ',' + t + ' 残差 ' + res + ' 对 u_tt ' + utt);
  }
});
check('二维尾巴渐近：u·(ct)²/σ² → −1（t=40 偏差 < 1.5%，t=80 < 0.4%）', () => {
  close(C.exact2D(3, 40, SIG, 1) * 1600 / (SIG * SIG), -1, 0.015);
  close(C.exact2D(3, 80, SIG, 1) * 6400 / (SIG * SIG), -1, 0.004);
  close(C.exact2D(0, 40, SIG, 2) * 6400 / (SIG * SIG), -1, 0.01);
});
check('Huygens 对比：二维尾部 RMS/峰值 > 1%，三维与一维 < 1e-8（定量）', () => {
  for (const r0 of [2, 3, 5]) {
    const tPass = (r0 + 7 * SIG) / c, i0 = ts480.findIndex(function (t) { return t >= tPass; });
    const rel = {};
    for (const k of ['1d', '2d', '3d']) { const y = C.radialTrace(k, r0, ts480, { sigma: SIG, c: c }); rel[k] = C.rms(y, i0, y.length) / C.maxAbs(y); }
    assert(rel['2d'] > 0.01, '二维 ' + rel['2d']); assert(rel['3d'] < 1e-8, '三维 ' + rel['3d']); assert(rel['1d'] < 1e-8, '一维 ' + rel['1d']);
    assert(rel['2d'] / rel['3d'] > 1e5, '比值不够大');
  }
});
check('二维网格 vs 精确解：t=3 轴向相对 L2 误差 < 1.5%（N=121）', () => {
  const g = runGrid(121, 0.5, 3, 0.5, 1);
  const e = axisErr(g, 0.5, 5); assert(e < 0.015, 'e=' + e);
});
check('网格加密：误差随 N 下降，近似二阶（61→121→241，比值 > 3）', () => {
  const e = [61, 121, 241].map(function (N) { return axisErr(runGrid(N, 0.5, 3, 0.5, 1), 0.5, 5); });
  assert(e[0] / e[1] > 3 && e[1] / e[2] > 3, '误差 ' + e.join(', '));
  assert(e[2] < 0.003, 'N=241 误差 ' + e[2]);
});
check('波前速度：网格峰值位置与精确解峰值位置差 ≤ 2Δx', () => {
  const g = runGrid(161, 0.5, 3, 0.35, 1), N = 161, j0 = 80;
  let bi = 0, bv = -Infinity, br = 0, bev = -Infinity;
  for (let i = j0; i < N - 1; i++) { const v = g.u[j0 * N + i]; if (v > bv) { bv = v; bi = (i - j0) * g.dx; } }
  for (let r = 0.5; r < 5.5; r += 0.005) { const v = C.exact2D(r, 3, 0.35, 1); if (v > bev) { bev = v; br = r; } }
  assert(Math.abs(bi - br) <= 2 * g.dx, '网格 ' + bi + ' 精确 ' + br);
  assert(Math.abs(br - 3) < 0.4, '精确峰位应在 ct 附近：' + br);
});
check('CFL 界内稳定：ν = 0.5 与 0.70 到 t=12 振幅有界（含边界反射）', () => {
  for (const nu of [0.5, 0.7]) { const g = runGrid(121, nu, 12, 0.35, 1); assert(!g.diverged && g.maxAbs < 0.5, 'ν=' + nu + ' max=' + g.maxAbs); }
});
check('超出 CFL 界：ν = 0.8 发散（>1e6），ν = 0.72 也放大（>10），界内 ν=0.70 不放大', () => {
  assert(runGrid(121, 0.8, 6, 0.35, 1).maxAbs > 1e6, 'ν=0.8');
  assert(runGrid(121, 0.72, 10, 0.35, 1).maxAbs > 10, 'ν=0.72');
  assert(runGrid(121, 0.7, 10, 0.35, 1).maxAbs < 0.5, 'ν=0.70');
});
check('时间居中的离散能量守恒：相对漂移 < 1e-10（ν = 0.5, 0.7，含边界反射）', () => {
  for (const nu of [0.5, 0.7]) {
    const g = C.makeGrid2D({ N: 101, L: 6, c: 1.2, nu: nu, sigma: 0.4 }), E0 = C.energy2D(g); let d = 0;
    for (let k = 0; k < 400; k++) { C.step2D(g); d = Math.max(d, Math.abs(C.energy2D(g) / E0 - 1)); }
    assert(d < 1e-10, 'ν=' + nu + ' 漂移 ' + d);
  }
});
check('朴素能量 ½Σ(u_t²+c²|∇u|²)ΔxΔy：ν = 0.5 到 t=10 漂移 < 2%', () => {
  const g = C.makeGrid2D({ N: 121, L: 6, c: 1, nu: 0.5, sigma: 0.35 }), E0 = C.energyNaive2D(g); let d = 0;
  while (g.t < 10) { C.step2D(g); d = Math.max(d, Math.abs(C.energyNaive2D(g) / E0 - 1)); }
  assert(d < 0.02, '漂移 ' + d);
  assert(E0 > 0.5 && E0 < 5, 'E0 = ' + E0);
});
check('超 CFL：朴素能量指数增长（ν = 0.8，t ≤ 6 内超 1e6 倍）', () => {
  const g = C.makeGrid2D({ N: 101, L: 6, c: 1, nu: 0.8, sigma: 0.35 }), E0 = C.energyNaive2D(g); let m = 0;
  while (g.t < 6 && !g.diverged) { C.step2D(g); m = Math.max(m, C.energyNaive2D(g) / E0); }
  assert(m > 1e6, 'max E/E0 = ' + m);
});
check('径向对称性：网格关于 x↔y 与镜像精确对称（< 1e-13）', () => {
  const g = runGrid(101, 0.6, 2.5, 0.4, 1), N = 101; let m = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = g.u[j * N + i];
    m = Math.max(m, Math.abs(a - g.u[i * N + j]), Math.abs(a - g.u[j * N + (N - 1 - i)]), Math.abs(a - g.u[(N - 1 - j) * N + i]));
  }
  assert(m < 1e-13, 'max 不对称 ' + m);
});
check('各向同性：轴向与对角线对精确径向解的误差 < 3%，且加密后下降', () => {
  const g1 = runGrid(81, 0.5, 3, 0.5, 1), g2 = runGrid(161, 0.5, 3, 0.5, 1);
  const a1 = axisErr(g1, 0.5, 4.5), d1 = diagErr(g1, 0.5, 4.5), a2 = axisErr(g2, 0.5, 4.5), d2 = diagErr(g2, 0.5, 4.5);
  assert(a2 < 0.03 && d2 < 0.03, '161: ' + a2 + ', ' + d2);
  assert(a2 < a1 / 2.5 && d2 < d1 / 2.5, '81→161: ' + [a1, a2, d1, d2].join(', '));
});
check('radialTrace / radialProfile 与底层公式一致', () => {
  const ts = [0.5, 2, 4.5], p = { sigma: SIG, c: 1.1 };
  const a = C.radialTrace('2d', 3, ts, p), b = C.radialTrace('3d', 3, ts, p), d = C.radialTrace('1d', 3, ts, p);
  ts.forEach(function (t, i) {
    close(a[i], C.exact2D(3, t, SIG, 1.1), 1e-15); close(b[i], C.ivp3D(u0, 3, t, 1.1), 1e-15); close(d[i], C.dalembert1D(u0, 3, t, 1.1), 1e-15);
  });
  const pr = C.radialProfile('3d', [1, 2, 3], 1.5, p);
  close(pr[1], C.ivp3D(u0, 2, 1.5, 1.1), 1e-15);
});
check('单文件：无外部脚本、字体与公式库', () => {
  assert(!/<script[^>]+src=/i.test(html), '页面引用了外部脚本');
  assert(!/<link[^>]+href="?https?:/i.test(html), '页面引用了外部样式');
  assert(!/MathJax|katex|cdn\.|googleapis|https?:\/\/[^"' )]*\.(js|css|woff2?)/i.test(html), '页面引用了 CDN 或外部资源');
  assert(!/@import|url\(\s*["']?https?:/i.test(html), 'CSS 引用外部资源');
});
check('数学内核不依赖 DOM，且导出约定函数', () => {
  assert(!/document\.|window\.|requestAnimationFrame|getElementById/.test(match[1]), 'core 中出现了 DOM 调用');
  for (const k of ['gaussianPulse', 'sphericalWave', 'dalembert1D', 'step2D', 'energy2D', 'radialTrace', 'cflLimit2D']) assert(typeof C[k] === 'function', '缺少 ' + k);
});

console.log('PASS ' + passed + '/' + total);
if (failed.length) { console.log('FAILED: ' + failed.join('；')); process.exit(1); }
