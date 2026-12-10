// 运行：node topics/heat-reflection-duhamel/source/verify.cjs
// 从 index.html 抽取 <script id="core"> 的纯数学内核 HalfLineHeatCore，做独立数值与结构检查。
// "独立"指：对照量用与页面不同的算法得到（高精度数值积分、有限差分残差、Crank–Nicolson 差分解）。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const topicDir = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(topicDir, 'index.html'), 'utf8');
const match = html.match(/<script id="core">([\s\S]*?)<\/script>/);
assert(match, '缺少 <script id="core"> 数值内核');
const src = match[1];
const C = new Function(src + '\nreturn HalfLineHeatCore;')();
const PI = Math.PI, SQ2PI = Math.sqrt(2 * PI);

let passed = 0, total = 0;
function check(name, fn) {
  total++;
  try { fn(); passed++; console.log('✓', name); }
  catch (e) { console.error('✗', name, '-', e.message); }
}
function close(a, b, tol, what) {
  assert(Math.abs(a - b) <= tol, (what ? what + '：' : '') + a + ' 与 ' + b + ' 的差为 ' + Math.abs(a - b) + '（容差 ' + tol + '）');
}
const rate = (e1, e2) => Math.log2(e1 / e2);

/* ---------- 误差函数与热核 ---------- */
check('erf 与 (2/√π)∫e^{−s²}ds 的高精度 Simpson 积分一致（6 个点，差 < 1e-13）', () => {
  for (const x of [0.3, 1, 2.5, 2.999, 3.001, 4.5]) {
    const ref = C.simpson((s) => (2 / Math.sqrt(PI)) * Math.exp(-s * s), 0, x, 40000);
    close(C.erf(x), ref, 1e-13, 'x=' + x);
  }
});
check('erf 在级数与连分式的分界 x=3 处连续，且 erf 为奇函数', () => {
  close(C.erfSeries(3), 1 - C.erfcCF(3), 1e-15);
  for (const x of [0.2, 1.7, 3.5]) close(C.erf(-x), -C.erf(x), 0);
});
check('erfc 的远尾相对精度：erfc(4)、erfc(6) 与 e^{−x²}/(x√π) 渐近展开一致', () => {
  for (const x of [4, 6]) {
    const asym = (Math.exp(-x * x) / (x * Math.sqrt(PI))) * (1 - 1 / (2 * x * x) + 3 / (4 * x ** 4) - 15 / (8 * x ** 6) + 105 / (16 * x ** 8));
    assert(Math.abs(C.erfc(x) / asym - 1) < (x === 4 ? 2e-4 : 2e-6), 'x=' + x);
  }
});
check('热核对 z 积分为 1（t = 0.01, 1, 5）', () => {
  for (const t of [0.01, 1, 5]) {
    const L = 12 * Math.sqrt(t);
    close(C.simpson((z) => C.S(z, t), -L, L, 4000), 1, 1e-10, 't=' + t);
  }
});

/* ---------- 反射法 ---------- */
const box = C.profile('box', 0.5), gau = C.profile('gauss', 0.5);
// 独立对照：直接在 y 上数值卷积 ∫ S(x−y,t) φ_ext(y) dy，φ_ext 为奇 / 偶延拓
function convolveExt(x, t, p, sgn) {
  const R = p.kind === 'box' ? p.b : p.x0 + 10 * p.sig, a = p.kind === 'box' ? p.a : 0;
  const right = C.simpson((y) => C.S(x - y, t) * C.phi(y, p), a, R, 6000);
  const mirror = C.simpson((y) => C.S(x - y, t) * sgn * C.phi(-y, p), -R, -a, 6000);
  return right + mirror;
}
check('方块初温：反射公式与奇 / 偶延拓的直接数值卷积一致（差 < 1e-10）', () => {
  for (const [bc, sgn] of [['dirichlet', -1], ['neumann', 1]])
    for (const t of [0.05, 0.4, 2]) for (const x of [0.1, 0.8, 2.3]) close(C.half(x, t, box, bc), convolveExt(x, t, box, sgn), 1e-10, bc + ' t=' + t + ' x=' + x);
});
check('截断高斯初温：误差函数闭式与直接数值卷积一致（差 < 1e-10）', () => {
  for (const [bc, sgn] of [['dirichlet', -1], ['neumann', 1]])
    for (const t of [0.02, 0.5, 3]) for (const x of [0, 0.4, 1.5]) close(C.half(x, t, gau, bc), convolveExt(x, t, gau, sgn), 1e-10, bc + ' t=' + t + ' x=' + x);
});
check('Dirichlet：所有时刻 u(0,t)=0（方块与高斯）', () => {
  for (const p of [box, gau, C.profile('box', 0), C.profile('gauss', 0)]) for (const t of [1e-3, 0.1, 1, 10]) close(C.half(0, t, p, 'dirichlet'), 0, 1e-15);
});
check('Neumann：所有时刻 uₓ(0,t)=0（中心差分 < 1e-9）', () => {
  const d = 1e-5;
  for (const p of [box, gau]) for (const t of [0.01, 0.3, 4]) close((C.half(d, t, p, 'neumann') - C.half(-d, t, p, 'neumann')) / (2 * d), 0, 1e-9);
});
check('反射解代回热方程：u_t − u_xx 的差分残差 < 1e-6（两种端点、两种初温）', () => {
  const dt = 1e-4, dx = 1e-3;
  for (const p of [box, gau]) for (const bc of ['dirichlet', 'neumann']) for (const [x, t] of [[0.3, 0.2], [1.1, 0.6], [2.5, 1.5]]) {
    const u = (xx, tt) => C.half(xx, tt, p, bc);
    const ut = (u(x, t + dt) - u(x, t - dt)) / (2 * dt);
    const uxx = (u(x + dx, t) - 2 * u(x, t) + u(x - dx, t)) / (dx * dx);
    close(ut - uxx, 0, 1e-6, p.kind + ' ' + bc + ' (' + x + ',' + t + ')');
  }
});
check('t→0 时解回到初温（t=1e-6，离开跳跃点）', () => {
  for (const x of [0.2, 0.9, 1.3, 2]) close(C.half(x, 1e-6, box, 'dirichlet'), C.phi(x, box), 1e-12);
});

/* ---------- 热量 Q(t) ---------- */
const numQ = (t, p, bc) => C.simpson((x) => C.half(x, t, p, bc), 0, (p.kind === 'box' ? p.b : p.x0 + 6 * p.sig) + 10 * Math.sqrt(t) + 2, 8000);
check('方块 + Dirichlet：Q(t) 的误差函数闭式与对解的数值积分一致（差 < 1e-9）', () => {
  for (const t of [0.01, 0.3, 3, 30]) close(C.heatQ(t, box, 'dirichlet'), numQ(t, box, 'dirichlet'), 1e-9, 't=' + t);
});
check('高斯 + Dirichlet：页面的 600 段 Q(t) 与 8000 段积分一致（差 < 1e-7）', () => {
  for (const t of [0.01, 0.3, 3, 30]) close(C.heatQ(t, gau, 'dirichlet'), numQ(t, gau, 'dirichlet'), 1e-7, 't=' + t);
});
check('Dirichlet 热量平衡 dQ/dt = −uₓ(0,t)（时间中心差分，相对差 < 1e-6）', () => {
  for (const p of [box, gau]) for (const t of [0.05, 0.5, 5]) {
    const dt = 1e-4 * t;
    // 方块用 Q 的闭式；高斯用固定积分区间的高精度数值积分（避免积分节点随 t 移动带来的噪声）
    const Q = p.kind === 'box' ? (tt) => C.heatQ(tt, p, 'dirichlet') : (tt) => C.simpson((x) => C.half(x, tt, p, 'dirichlet'), 0, 30, 12000);
    const dQ = (Q(t + dt) - Q(t - dt)) / (2 * dt);
    const ux = C.ux0(t, p, 'dirichlet');
    assert(Math.abs(dQ + ux) <= 1e-6 * Math.abs(ux) + 1e-9, p.kind + ' t=' + t + '：dQ/dt=' + dQ + '，−uₓ=' + -ux);
  }
});
check('Dirichlet 大时间渐近 Q(t)√(πt)/M₁ → 1（t=10⁴，相对差 < 1e-3）', () => {
  for (const p of [box, gau]) { const t = 1e4; assert(Math.abs((C.heatQ(t, p, 'dirichlet') * Math.sqrt(PI * t)) / C.M1(p) - 1) < 1e-3, p.kind); }
});
check('Neumann 热量守恒：对解数值积分得到的 Q(t) 等于 Q(0)（差 < 1e-9）', () => {
  for (const p of [box, gau]) for (const t of [0.01, 1, 20]) close(numQ(t, p, 'neumann'), C.Q0(p), 1e-9, p.kind + ' t=' + t);
});
check('Q(0) 与 M₁ 的闭式与直接积分一致', () => {
  close(C.Q0(gau), C.simpson((y) => C.phi(y, gau), 0, 5, 8000), 1e-12);
  close(C.M1(gau), C.simpson((y) => y * C.phi(y, gau), 0, 5, 8000), 1e-12);
  close(C.M1(box), C.simpson((y) => y, box.a, box.b, 10), 1e-14);
});

/* ---------- Duhamel 原理（整条直线） ---------- */
const still = { A: 1, xs: 0, sig: 0.3, v: 0, ton: Infinity };
const moving = { A: 1, xs: 0, sig: 0.3, v: -0.7, ton: 3 };
check('每一片的高斯闭式满足热方程，且 τ=0 时恢复热源形状', () => {
  const dt = 1e-4, dx = 1e-3, s = 0.4;
  for (const [x, t] of [[-0.5, 1], [0.7, 2.5], [2, 4]]) {
    const g = (xx, tt) => C.sliceLine(xx, tt, s, moving);
    const res = (g(x, t + dt) - g(x, t - dt)) / (2 * dt) - (g(x + dx, t) - 2 * g(x, t) + g(x - dx, t)) / (dx * dx);
    close(res, 0, 1e-6, '(' + x + ',' + t + ')');
  }
  for (const x of [-0.6, 0, 0.9]) close(C.sliceLine(x, s, s, moving), C.sourceAt(x, s, moving), 1e-15);
});
check('页面用的 400 段 Simpson 与 8000 段一致（差 < 1e-9，含移动、关闭的热源）', () => {
  for (const src of [still, moving]) for (const t of [0.3, 2, 8]) for (const x of [-6, -1.3, 0, 0.4, 3])
    close(C.duhamelLine(x, t, src, 400), C.duhamelLine(x, t, src, 8000), 1e-9, 't=' + t + ' x=' + x);
});
check('不动热源中心温度闭式 u(xs,t) = Aσ(√(σ²+2t) − σ)（差 < 1e-13），按 √t 增长', () => {
  for (const t of [0.1, 1, 8, 100]) close(C.duhamelLine(0, t, still, 400), C.centerGrowth(t, 1, 0.3), 1e-13, 't=' + t);
  const r = C.duhamelLine(0, 4e4, still, 400) / C.duhamelLine(0, 1e4, still, 400);
  assert(Math.abs(r - 2) < 0.005, '√t 增长：u(4×10⁴)/u(10⁴)=' + r);
});
check('总热量 = 已注入热量 Aσ√(2π)·min(t,τ)（相对差 < 1e-9）', () => {
  for (const [src, t] of [[still, 2], [moving, 2], [moving, 6]]) {
    const up = Math.min(t, src.ton), c = src.v * up / 2, L = 12 + Math.abs(src.v) * up + 8 * Math.sqrt(t);
    const mass = C.simpson((x) => C.duhamelLine(x, t, src, 400), c - L, c + L, 4000);
    close(mass / (src.A * src.sig * SQ2PI * up), 1, 1e-9, 't=' + t);
  }
});
check('切片中点和随 M 收敛到 Duhamel 积分，片宽小于 σ² 后误差比接近 4（二阶）', () => {
  const err = (M) => { let e = 0; for (let x = -8; x <= 8; x += 0.05) e = Math.max(e, Math.abs(C.duhamelMidpoint(x, 2, still, M) - C.duhamelLine(x, 2, still, 2000))); return e; };
  const e = [32, 64, 128, 256].map(err);
  for (let i = 1; i < e.length; i++) assert(e[i] < e[i - 1], '误差应单调下降：' + e.join(', '));
  const r = e[2] / e[3];
  assert(r > 3.6 && r < 4.4, 'M=128→256 的误差比 ' + r);
});
check('移动热源的热痕：中段高度接近 Aσ√(2π)/|v|（v=1，t=40，x=20，相对差 < 3%）', () => {
  const v1 = { A: 1, xs: 0, sig: 0.3, v: 1, ton: Infinity };
  const plateau = (0.3 * SQ2PI) / 1;
  assert(Math.abs(C.duhamelLine(20, 40, v1, 2000) / plateau - 1) < 0.03);
});

/* ---------- 实验三：反射法 + Duhamel 与 Crank–Nicolson 对拍 ---------- */
check('半直线 Duhamel 的时间积分已收敛：4000 段与 8000 段差 < 1e-10（远小于差分误差 1e-5）', () => {
  for (const bc of ['dirichlet', 'neumann']) for (const x of [0, 0.2, 1.5, 4]) close(C.exactHalf(x, 1.5, bc, true, 4000), C.exactHalf(x, 1.5, bc, true, 8000), 1e-10, bc + ' x=' + x);
});
for (const bc of ['dirichlet', 'neumann']) for (const srcOn of [true, false]) {
  check(`Crank–Nicolson 二阶收敛到反射法 + Duhamel 解（${bc}，热源${srcOn ? '开' : '关'}，T=1）`, () => {
    const r = C.exp3Errors(bc, srcOn, 1, [0.1, 0.05, 0.025], 4000).map((q) => q.err);
    const r1 = rate(r[0], r[1]), r2 = rate(r[1], r[2]);
    assert(r1 > 1.9 && r1 < 2.15 && r2 > 1.9 && r2 < 2.15, '收敛阶 ' + r1.toFixed(3) + ', ' + r2.toFixed(3));
    assert(r[2] < 5e-5, 'h=0.025 最大误差 ' + r[2]);
  });
}
check('页面可选的 T（0.5…2）上最后两级的收敛阶都在 [1.9, 2.15]', () => {
  for (const T of [0.5, 1.5, 2]) for (const bc of ['dirichlet', 'neumann']) {
    const r = C.exp3Errors(bc, true, T, [0.05, 0.025], 4000).map((q) => q.err);
    const q = rate(r[0], r[1]);
    assert(q > 1.9 && q < 2.15, bc + ' T=' + T + '：' + q);
  }
});
check('Neumann 差分解的离散热量 = Q(0) + 注入热量（差 < 1e-6）', () => {
  const s = C.EXP3.src, rateIn = s.A * s.sig * SQ2PI * 0.5 * C.erfc(-s.xs / (s.sig * Math.SQRT2));
  for (const T of [0.5, 2]) close(C.cnMass(C.exp3Grid('neumann', true, T, 0.05), 'neumann'), C.Q0(C.EXP3.init) + rateIn * T, 1e-6, 'T=' + T);
});
check('页面所述的截断与相容性前提成立：远端 x=14 的真解 < 1e-7，φ(0)、f(0) < 4e-6', () => {
  for (const bc of ['dirichlet', 'neumann']) assert(Math.abs(C.exactHalf(14, 2, bc, true, 4000)) < 1e-7, bc);
  assert(C.phi(0, C.EXP3.init) < 4e-6 && C.sourceAt(0, 0, C.EXP3.src) < 4e-6);
});

/* ---------- 单文件结构与登记 ---------- */
check('单文件离线：无外部脚本 / 样式 / CDN / 字体请求', () => {
  assert(!/<script[^>]+src\s*=/i.test(html), '存在 <script src>');
  assert(!/<link[^>]+href\s*=\s*["']https?:/i.test(html), '存在外部 link');
  assert(!/@import|url\(\s*["']?https?:/i.test(html), '存在外部 @import / url()');
  assert(!/(?:src|href)\s*=\s*["']https?:\/\//i.test(html.replace(/<a\b[^>]*>/gi, '')), '存在外部资源 src/href');
});
check('数值内核不依赖 DOM：无 document / window / requestAnimationFrame', () => {
  assert(!/\bdocument\b/.test(src) && !/\bwindow\b/.test(src) && !/requestAnimationFrame/.test(src));
});
check('三个实验的画布、控件与状态说明齐全', () => {
  for (const id of ['r-prof', 'r-heat', 'd-prof', 'd-map', 'c-prof', 'c-conv']) assert(html.includes('<canvas id="' + id + '"'), '缺少画布 ' + id);
  for (const id of ['r-bc', 'r-kind', 'r-d', 'r-t', 'd-t', 'd-on', 'd-v', 'd-m', 'c-bc', 'c-src', 'c-T', 'c-h']) assert(html.includes('id="' + id + '"'), '缺少控件 ' + id);
  for (const id of ['r-status', 'd-status', 'c-status']) assert(html.includes('id="' + id + '"'), '缺少状态说明 ' + id);
});
check('已登记到根目录的抛物型分类', () => {
  const root = fs.readFileSync(path.resolve(topicDir, '../..', 'index.html'), 'utf8');
  const sec = root.slice(root.indexOf('id="parabolic"'), root.indexOf('id="elliptic"'));
  assert(sec.includes('topics/heat-reflection-duhamel/index.html'), '抛物型分类里没有本专题卡片');
});

console.log(passed === total ? 'PASS ' + passed + '/' + total : 'FAIL ' + passed + '/' + total);
process.exit(passed === total ? 0 : 1);
