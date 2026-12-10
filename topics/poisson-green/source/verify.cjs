// 运行：node topics/poisson-green/source/verify.cjs
// 从 index.html 抽取 <script id="core"> 的纯数学内核 PoissonCore，做独立数学与结构检查。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const match = html.match(/<script id="core">([\s\S]*?)<\/script>/);
assert(match, '缺少 <script id="core"> 数值内核');
const src = match[1];
const C = new Function(src + '\nreturn PoissonCore;')();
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
// 二维 / 三维连续 Laplace 的中心差分（步长 e，误差 O(e²)）
function lap2(f, x, y, e) { return (f(x + e, y) + f(x - e, y) + f(x, y + e) + f(x, y - e) - 4 * f(x, y)) / (e * e); }
function lap3(f, x, y, z, e) {
  return (f(x + e, y, z) + f(x - e, y, z) + f(x, y + e, z) + f(x, y - e, z) + f(x, y, z + e) + f(x, y, z - e) - 6 * f(x, y, z)) / (e * e);
}

/* ---------- 基本解 ---------- */
check('二维基本解：半径 ε 圆周外法向通量恒为 1（ε=0.01,0.3,2）', () => {
  for (const eps of [0.01, 0.3, 2]) {
    const h = eps * 1e-5;
    const dPhi = (C.fundamental2D(eps + h, 0) - C.fundamental2D(eps - h, 0)) / (2 * h);
    close(dPhi * 2 * PI * eps, 1, 1e-8);
  }
});
check('二维基本解在原点外调和：Δ Φ = 0', () => {
  for (const p of [[1, 0.5], [-0.7, 2], [0.3, -0.4]])
    close(lap2(C.fundamental2D, p[0], p[1], 1e-3), 0, 1e-4);
});
check('三维基本解：半径 ε 球面外法向通量恒为 1（ε=0.01,0.5,3）', () => {
  for (const eps of [0.01, 0.5, 3]) {
    const h = eps * 1e-5;
    const dPhi = (C.fundamental3D(eps + h, 0, 0) - C.fundamental3D(eps - h, 0, 0)) / (2 * h);
    close(dPhi * 4 * PI * eps * eps, 1, 1e-8);
  }
});
check('三维基本解在原点外调和，且 Φ = −1/(4π|x|) < 0', () => {
  for (const p of [[1, 0.5, 0.3], [-0.7, 2, 1], [0.3, -0.4, 0.8]]) {
    close(lap3(C.fundamental3D, p[0], p[1], p[2], 1e-2), 0, 1e-3);
    assert(C.fundamental3D(p[0], p[1], p[2]) < 0);
  }
  close(C.fundamental3D(0, 0, 2), -1 / (8 * PI), 1e-14);
});
check('反演点：二维、三维均满足 |ξ||ξ*| = 1 且与 ξ 同向', () => {
  const s2 = C.mirrorPoint(0.3, 0.4);
  close(Math.hypot(0.3, 0.4) * Math.hypot(s2[0], s2[1]), 1, 1e-14);
  close(s2[0] * 0.4 - s2[1] * 0.3, 0, 1e-14);
  const s3 = C.mirrorPoint(0.2, -0.3, 0.5);
  close(Math.hypot(0.2, 0.3, 0.5) * Math.hypot(s3[0], s3[1], s3[2]), 1, 1e-14);
  close(s3[0] / 0.2, s3[2] / 0.5, 1e-13);
});

/* ---------- 半平面 ---------- */
check('半平面 G 在 y=0 上恒为 0', () => {
  for (const xs of [-5, -0.3, 0, 1.7, 40]) close(C.halfPlaneGreen(xs, 0, 0.6, 1.3), 0, 1e-14);
});
check('半平面 G 对称：G(x;ξ) = G(ξ;x)，且在内部 < 0', () => {
  const p = [0.4, 0.9], q = [-1.1, 2.3];
  close(C.halfPlaneGreen(p[0], p[1], q[0], q[1]), C.halfPlaneGreen(q[0], q[1], p[0], p[1]), 1e-14);
  for (const t of [[0.1, 0.1], [3, 5], [-2, 0.5]]) assert(C.halfPlaneGreen(t[0], t[1], 0.5, 1) < 0);
});
check('半平面 G 在源点外调和；奇点处与基本解同阶（G−Φ 在源附近有界）', () => {
  const f = (x, y) => C.halfPlaneGreen(x, y, 0.5, 1);
  for (const p of [[1.2, 0.7], [-0.4, 2.2], [0.5, 0.2]]) close(lap2(f, p[0], p[1], 1e-3), 0, 1e-4);
  close(C.halfPlaneGreen(0.5 + 1e-6, 1, 0.5, 1) - C.fundamental2D(1e-6, 0), -C.fundamental2D(0, 2), 1e-9);
});
check('Poisson 核 = −∂G/∂η|_{η=0}（边界外法向导数），且 ∫ K ds = 1', () => {
  const x = 0.7, y = 1.4, s = -0.3, h = 1e-6;
  const dG = (C.halfPlaneGreen(x, y, s, h) - C.halfPlaneGreen(x, y, s, 0)) / h;   // ∂G/∂η
  close(-dG, C.halfPlaneKernel(x, y, s), 1e-5);
  // 代换 s = x + y tanφ 后被积函数为常数 1/π，用 Simpson 对 s 直接积分检验：截取 [−L,L] 并补尾项
  const L = 400, n = 400000, hh = 2 * L / n;
  let sum = C.halfPlaneKernel(x, y, x - L) + C.halfPlaneKernel(x, y, x + L);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * C.halfPlaneKernel(x, y, x - L + i * hh);
  const integral = sum * hh / 3;
  const tail = 2 * (1 / PI) * Math.atan(y / L);                                  // ∫_{|s−x|>L} K ds
  close(integral + tail, 1, 1e-8);
});
check('半平面 Poisson 积分复现调和函数：g(s)=1/(1+s²) ⇒ u=(y+1)/(x²+(y+1)²)', () => {
  const x = 0.5, y = 0.8, L = 300, n = 300000, hh = 2 * L / n;
  const g = (s) => 1 / (1 + s * s);
  let sum = g(-L) * C.halfPlaneKernel(x, y, -L) + g(L) * C.halfPlaneKernel(x, y, L);
  for (let i = 1; i < n; i++) { const s = -L + i * hh; sum += (i % 2 ? 4 : 2) * g(s) * C.halfPlaneKernel(x, y, s); }
  close(sum * hh / 3, (y + 1) / (x * x + (y + 1) * (y + 1)), 1e-7);
});

/* ---------- 圆盘 ---------- */
check('圆盘 G 在单位圆周上恒为 0（多个源点、多个边界角）', () => {
  for (const s of [[0.3, 0.2], [-0.6, 0.5], [0.9, 0]])
    for (let k = 0; k < 12; k++) close(C.diskGreen(Math.cos(k * PI / 6), Math.sin(k * PI / 6), s[0], s[1]), 0, 1e-13);
});
check('圆盘 G 对称、内部为负、源在圆心时退化为基本解', () => {
  close(C.diskGreen(0.3, -0.2, -0.5, 0.4), C.diskGreen(-0.5, 0.4, 0.3, -0.2), 1e-13);
  for (const p of [[0.1, 0.1], [-0.5, 0.6], [0.8, -0.1]]) assert(C.diskGreen(p[0], p[1], 0.2, 0.3) < 0);
  close(C.diskGreen(0.4, 0.3, 0, 0), C.fundamental2D(0.4, 0.3), 1e-14);
});
check('圆盘 G 在源点外调和；与基本解之差在源附近有界', () => {
  const f = (x, y) => C.diskGreen(x, y, 0.3, 0.2);
  for (const p of [[-0.4, 0.1], [0.5, -0.5], [0.1, 0.7]]) close(lap2(f, p[0], p[1], 1e-3), 0, 1e-4);
  const d = C.diskGreen(0.3 + 1e-7, 0.2, 0.3, 0.2) - C.fundamental2D(1e-7, 0);
  const r = Math.hypot(0.3, 0.2), rs = 1 / r;                                     // |ξ|，|ξ*|
  close(d, -Math.log(r * (rs - r)) / (2 * PI), 1e-6);                              // 极限 −(1/2π)log(|ξ||ξ*−ξ|)
});
check('圆盘 Poisson 核 = ∂G/∂r_ξ|_{r=1}，且 ∫K dθ = 2π·(1/2π) = 1', () => {
  const x = 0.3, y = -0.4, th = 0.9, h = 1e-6;
  const xi = (r) => [r * Math.cos(th), r * Math.sin(th)];
  const a = xi(1 - h);
  const dGdr = (0 - C.diskGreen(x, y, a[0], a[1])) / h;                           // ∂G/∂r（G(边界)=0）
  close(dGdr, C.diskKernel(x, y, th), 1e-5);
  let I = 0, n = 2000;
  for (let k = 0; k < n; k++) I += C.diskKernel(x, y, 2 * PI * k / n);
  close(I * 2 * PI / n, 1, 1e-12);
});
check('圆盘 Poisson 积分复现调和函数 u=x²−y² 与 u=x³−3xy²', () => {
  const pts = [[0.2, 0.3], [-0.5, 0.1], [0.0, -0.7]], n = 4000;
  for (const p of pts) {
    let I1 = 0, I2 = 0;
    for (let k = 0; k < n; k++) {
      const th = 2 * PI * k / n, c = Math.cos(th), s = Math.sin(th), K = C.diskKernel(p[0], p[1], th);
      I1 += K * (c * c - s * s); I2 += K * (c * c * c - 3 * c * s * s);
    }
    I1 *= 2 * PI / n; I2 *= 2 * PI / n;
    close(I1, p[0] * p[0] - p[1] * p[1], 1e-11);
    close(I2, p[0] ** 3 - 3 * p[0] * p[1] * p[1], 1e-11);
  }
});
check('体积表示：圆盘 Δu=1、u|∂=0 ⇒ u(x)=∫G·1 dξ = (|x|²−1)/4', () => {
  const N = 300, hx = 2 / N, x = 0.3, y = 0.2;
  let s = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const px = -1 + (i + 0.5) * hx, py = -1 + (j + 0.5) * hx;
    if (px * px + py * py < 1) s += C.diskGreen(x, y, px, py);
  }
  close(s * hx * hx, (x * x + y * y - 1) / 4, 2e-3);
});

/* ---------- 球 ---------- */
check('球 G 在单位球面上恒为 0', () => {
  for (const s of [[0.3, 0.2, -0.4], [0, 0, 0.8], [-0.5, 0.5, 0.1]])
    for (const d of [[1, 0, 0], [0, -1, 0], [0.6, 0.0, 0.8], [-0.48, 0.6, 0.64]])
      close(C.sphereGreen(d[0], d[1], d[2], s[0], s[1], s[2]), 0, 1e-13);
});
check('球 G 对称、内部为负、球心源包括常数修正、源外调和', () => {
  close(C.sphereGreen(0.3, 0.1, -0.2, -0.4, 0.5, 0.2), C.sphereGreen(-0.4, 0.5, 0.2, 0.3, 0.1, -0.2), 1e-13);
  assert(C.sphereGreen(0.1, 0.2, 0.1, 0.3, -0.2, 0.4) < 0);
  close(C.sphereGreen(0.4, 0.3, 0.2, 0, 0, 0), C.fundamental3D(0.4, 0.3, 0.2) + 1 / (4 * PI), 1e-14);
  close(C.sphereGreen(0, 0, 1, 0, 0, 0), 0, 1e-14);
  close(C.sphereGreen(0.4, 0.3, 0.2, 1e-8, 0, 0), C.sphereGreen(0.4, 0.3, 0.2, 0, 0, 0), 1e-8);
  const f = (x, y, z) => C.sphereGreen(x, y, z, 0.3, 0.2, -0.1);
  close(lap3(f, -0.3, 0.4, 0.2, 1e-2), 0, 1e-3);
});

/* ---------- 矩形级数格林函数 ---------- */
check('矩形 G 级数：边界上恒为 0（精确，因每项含 sin）', () => {
  const a = 2, b = 1.3;
  for (const t of [0, 0.4, 1.1, 1.9]) {
    close(C.rectGreenSeries(t, 0, 0.7, 0.5, a, b, 40, 40), 0, 1e-13);
    close(C.rectGreenSeries(t, b, 0.7, 0.5, a, b, 40, 40), 0, 1e-13);
  }
  close(C.rectGreenSeries(0, 0.5, 0.7, 0.5, a, b, 40, 40), 0, 1e-13);
  close(C.rectGreenSeries(a, 0.5, 0.7, 0.5, a, b, 40, 40), 0, 1e-13);
});
check('矩形 G 级数：对称 G(x;ξ)=G(ξ;x)，且 Δ_x G = 0 于源点外', () => {
  const a = 1.5, b = 1, M = 120, N = 120;
  close(C.rectGreenSeries(0.3, 0.4, 1.1, 0.7, a, b, M, N), C.rectGreenSeries(1.1, 0.7, 0.3, 0.4, a, b, M, N), 1e-13);
  const f = (x, y) => C.rectGreenSeries(x, y, 0.4, 0.5, a, b, 200, 200);
  close(lap2(f, 1.1, 0.7, 0.02), 0, 5e-3);
});
check('矩形 G 级数随截断收敛：M=N=40 与 120 的差 < 2e-3 且 G<0', () => {
  const a = 1, b = 1, g1 = C.rectGreenSeries(0.7, 0.3, 0.4, 0.5, a, b, 40, 40), g2 = C.rectGreenSeries(0.7, 0.3, 0.4, 0.5, a, b, 120, 120);
  assert(g1 < 0 && g2 < 0);
  assert(Math.abs(g1 - g2) < 2e-3, '差 ' + Math.abs(g1 - g2));
});
check('矩形 G：与基本解同奇性，G − Φ 在源附近有界（光滑部分取值与正方形中心的镜像和一致）', () => {
  // 正方形中心源：G(x) − Φ(x−ξ) 在 x→ξ 的极限 = 常数 R(ξ)，两个不同距离的取值应相互趋近
  const a = 1, b = 1, M = 400, N = 400;
  const r1 = C.rectGreenSeries(0.5 + 0.02, 0.5, 0.5, 0.5, a, b, M, N) - C.fundamental2D(0.02, 0);
  const r2 = C.rectGreenSeries(0.5 + 0.01, 0.5, 0.5, 0.5, a, b, M, N) - C.fundamental2D(0.01, 0);
  close(r1, r2, 2e-3);
});
check('矩形 G 的快速网格版与逐点级数完全一致（同一级数）', () => {
  const a = 1.4, b = 0.9, M = 25, N = 25, nx = 15, ny = 11, xi = 0.5, eta = 0.3;
  const g = C.rectGreenGrid(xi, eta, a, b, M, N, nx, ny);
  let worst = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
    worst = Math.max(worst, Math.abs(g[j * nx + i] - C.rectGreenSeries(a * i / (nx - 1), b * j / (ny - 1), xi, eta, a, b, M, N)));
  assert(worst < 1e-12, '最大差 ' + worst);
});
check('矩形 f≡1 的级数解：中心值 = −0.0736713533（单位正方形 Δu=1）', () => {
  close(C.rectUnitSolution(0.5, 0.5, 1, 1, 201, 201), -0.0736713533, 1e-6);
});
check('矩形 f≡1：级数解边界为 0、内部 ≤ 0（极值原理），Δu=1（离散）', () => {
  const a = 1.3, b = 0.8, M = 151, N = 151;
  close(C.rectUnitSolution(0, 0.4, a, b, M, N), 0, 1e-13);
  close(C.rectUnitSolution(0.6, b, a, b, M, N), 0, 1e-13);
  const f = (x, y) => C.rectUnitSolution(x, y, a, b, M, N);
  assert(f(0.5, 0.3) < 0);
  close(lap2(f, 0.65, 0.4, 0.02), 1, 1e-3);
});
check('矩形 f≡1 的网格版与逐点版一致', () => {
  const a = 1.2, b = 1, M = 41, N = 41, nx = 13, ny = 9;
  const g = C.rectUnitGrid(a, b, M, N, nx, ny);
  let worst = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
    worst = Math.max(worst, Math.abs(g[j * nx + i] - C.rectUnitSolution(a * i / (nx - 1), b * j / (ny - 1), a, b, M, N)));
  assert(worst < 1e-12, '最大差 ' + worst);
});
check('矩形 Green 表示：∫∫G(x;ξ)dξ（中点求积）逼近 f≡1 级数解', () => {
  const a = 1, b = 1, n = 40, x = 0.3, y = 0.6;
  let s = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
    s += C.rectGreenSeries(x, y, (i + 0.5) / n, (j + 0.5) / n, a, b, 60, 60);
  close(s / (n * n), C.rectUnitSolution(x, y, a, b, 201, 201), 3e-3);
});

/* ---------- 五点差分 ---------- */
check('五点 Laplace 差分对 ≤3 次多项式精确（各向异性网格 dx≠dy）', () => {
  const nx = 9, ny = 7, dx = 0.25, dy = 0.4, u = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * dx, y = j * dy; u[j * nx + i] = x * x * x + 2 * y * y * y + x * y - 3 * x * x + y * y; }
  const L = C.laplacian5(u, nx, ny, dx, dy);
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const x = i * dx, y = j * dy;
    close(L[j * nx + i], 6 * x + 12 * y - 6 + 2, 1e-9);
  }
});
check('五点差分截断误差 O(h²)：u=sin πx sin πy，h 减半误差降为约 1/4', () => {
  const err = (n) => {
    const h = 1 / n, u = new Float64Array((n + 1) * (n + 1));
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) u[j * (n + 1) + i] = Math.sin(PI * i * h) * Math.sin(PI * j * h);
    const L = C.laplacian5(u, n + 1, n + 1, h, h);
    return Math.abs(L[(n / 2) * (n + 1) + n / 4] + 2 * PI * PI * u[(n / 2) * (n + 1) + n / 4]);
  };
  const r = err(16) / err(32);
  assert(r > 3.8 && r < 4.2, '比值 ' + r);
});
check('SOR 求解 Δu=1：离散残差 Δ_h u − 1 < 1e-9，边界为 0，u ≤ 0', () => {
  const s = C.poisson5Point(1, 1 / 16);
  const L = C.laplacian5(s.u, s.nx, s.ny, s.dx, s.dy);
  let res = 0, umax = -Infinity;
  for (let j = 1; j < s.ny - 1; j++) for (let i = 1; i < s.nx - 1; i++) res = Math.max(res, Math.abs(L[j * s.nx + i] - 1));
  for (let k = 0; k < s.u.length; k++) umax = Math.max(umax, s.u[k]);
  assert(res < 1e-9, '残差 ' + res);
  close(s.residual, res, 1e-15); assert(umax <= 1e-14);
  for (let i = 0; i < s.nx; i++) { close(s.u[i], 0, 0); close(s.u[(s.ny - 1) * s.nx + i], 0, 0); }
  close(s.u[8 * s.nx + 8], -0.0736713533, 1e-3);
});
check('五点差分二阶收敛：f=−2π²sin πx sin πy，误差比 h=1/8→1/16→1/32 约为 4', () => {
  const f = (x, y) => -2 * PI * PI * Math.sin(PI * x) * Math.sin(PI * y);
  const err = (h) => {
    const s = C.poisson5Point(f, h, { tol: 1e-14 });
    let e = 0;
    for (let j = 0; j < s.ny; j++) for (let i = 0; i < s.nx; i++)
      e = Math.max(e, Math.abs(s.u[j * s.nx + i] - Math.sin(PI * i * h) * Math.sin(PI * j * h)));
    return e;
  };
  const e1 = err(1 / 8), e2 = err(1 / 16), e3 = err(1 / 32);
  assert(e1 / e2 > 3.7 && e1 / e2 < 4.3, 'r1=' + e1 / e2);
  assert(e2 / e3 > 3.8 && e2 / e3 < 4.2, 'r2=' + e2 / e3);
});
check('五点差分与级数解一致：f≡1，h=1/32 时与 rectUnitSolution 最大差 < 2e-4', () => {
  const s = C.poisson5Point(1, 1 / 32, { tol: 1e-14 });
  let e = 0;
  for (let j = 0; j < s.ny; j++) for (let i = 0; i < s.nx; i++)
    e = Math.max(e, Math.abs(s.u[j * s.nx + i] - C.rectUnitSolution(i * s.dx, j * s.dy, 1, 1, 201, 201)));
  assert(e < 2e-4, '最大差 ' + e);
});
check('离散极大值原理：f≥0 ⇒ u≤0；f≤0 ⇒ u≥0；线性叠加 u(f+g)=u(f)+u(g)', () => {
  const h = 1 / 16, p = C.poisson5Point((x, y) => x + y, h), n = C.poisson5Point((x, y) => -(x + y), h);
  const f1 = (x, y) => Math.sin(3 * x) * y, f2 = (x, y) => x * x - y;
  const a = C.poisson5Point(f1, h), b = C.poisson5Point(f2, h), c = C.poisson5Point((x, y) => f1(x, y) + f2(x, y), h);
  for (let k = 0; k < p.u.length; k++) { assert(p.u[k] <= 1e-13 && n.u[k] >= -1e-13); close(n.u[k], -p.u[k], 1e-10); close(c.u[k], a.u[k] + b.u[k], 1e-9); }
});
check('矩形边长缩放：Δu=1 的解标度 u(λx)→λ²：a=b=2 的中心值 = 4×单位正方形中心值', () => {
  close(C.rectUnitSolution(1, 1, 2, 2, 201, 201), 4 * C.rectUnitSolution(0.5, 0.5, 1, 1, 201, 201), 1e-6);
  const s = C.poisson5Point(1, 1 / 16, { a: 2, b: 2 });
  assert(s.nx === 33 && s.ny === 33);
});

/* ---------- 结构 ---------- */
check('单文件离线：无外部脚本 / 样式 / CDN / 字体请求', () => {
  assert(!/<script[^>]+src\s*=/i.test(html), '存在 <script src>');
  assert(!/<link[^>]+href\s*=\s*["']https?:/i.test(html), '存在外部 link');
  assert(!/@import|url\(\s*["']?https?:/i.test(html), '存在外部 @import / url()');
  assert(!/<(?!a\b)[a-z][^>]*\b(?:src|href)\s*=\s*["']https?:\/\//i.test(html), '存在自动加载的外部资源');
});
check('内核不依赖 DOM：无 document / window / requestAnimationFrame', () => {
  assert(!/\bdocument\b/.test(src)); assert(!/\bwindow\b/.test(src)); assert(!/requestAnimationFrame/.test(src));
});

console.log(passed === total ? 'PASS ' + passed + '/' + total : 'FAIL ' + passed + '/' + total);
process.exit(passed === total ? 0 : 1);
