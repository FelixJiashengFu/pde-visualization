// 运行：node topics/first-order-characteristics/source/verify.cjs
// 从 index.html 抽取 <script id="core"> 的纯数学内核 CharCore，做独立数学与结构检查。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const match = html.match(/<script id="core">([\s\S]*?)<\/script>/);
assert(match, '缺少 <script id="core"> 数值内核');
const C = new Function(match[1] + '\nreturn CharCore;')();

let passed = 0;
const results = [];
function check(name, fn) {
  try { fn(); passed++; console.log('✓', name); }
  catch (e) { results.push(name); console.error('✗', name, '-', e.message); }
}
function close(a, b, tol) {
  tol = tol === undefined ? 1e-9 : tol;
  assert(Math.abs(a - b) <= tol, a + ' 与 ' + b + ' 的差为 ' + Math.abs(a - b));
}

check('常数波速：x = ξ + ct', () => {
  close(C.charX(2, 0.5, 1), 2.5);
  close(C.charX(-1, 0, 3), -3);
});
check('常数波速 t=0 还原初值', () => {
  for (const xi of [-3, -1, 0, 2.5]) close(C.charX(0.7, xi, 0), xi);
});
check('变系数 c(x)=x：x = ξe^t', () => {
  close(C.charX(function (x) { return x; }, 1, 1), Math.E, 1e-9);
  close(C.charX(function (x) { return x; }, 2, 0.5), 2 * Math.exp(0.5), 1e-9);
});
check('变系数 RK4 精度：与 exp 解差 < 1e-9', () => {
  close(C.charX(function (x) { return x; }, 1, 2), Math.exp(2), 1e-9);
});
check('特征映射在常斜率下单调', () => {
  let prev = -Infinity;
  for (let xi = -4; xi <= 4; xi += 0.25) { const v = C.charX(0.8, xi, 1); assert(v > prev); prev = v; }
});
check('正弦初值：最早交叠时刻 t* = 1', () => {
  close(C.shockTime(function (x) { return -Math.sin(x); }, function (x) { return -Math.cos(x); }, -8, 8, 4000), 1, 1e-8);
});
check('线性衰减初值：t* = 4', () => {
  close(C.shockTime(function (x) { return -x / 4; }, function () { return -0.25; }, -8, 8, 2000), 4, 1e-10);
});
check('单调增初值不交叠：t* = ∞', () => {
  const u0 = function (x) { return x + 0.5 * Math.sin(x); };
  const du0 = function (x) { return 1 + 0.5 * Math.cos(x); };
  assert.equal(C.shockTime(u0, du0, -8, 8, 2000), Infinity);
});
check('阶梯初值两支立即重叠，t=0 时仍只有初值', () => {
  assert.deepEqual(C.profileValues('step', 0, 0, 1.5), [0]);
  assert.deepEqual(C.profileValues('step', 0.1, 0.2, 1.5), [1.5, 0]);
  assert.deepEqual(C.profileValues('step', 0.4, 0.2, 1.5), [0]);
});
check('线性衰减按振幅聚焦，聚焦后线性分支反向', () => {
  assert.deepEqual(C.profileValues('linear', 0.1, 2, 2), []);
  assert(C.profileValues('linear', 0, 2, 2).length > 1);
  close(C.profileValues('linear', 1, 2.2, 2)[0], 5);
});
check('正弦折叠点的重复根只画一次，靠近折叠内侧有三支', () => {
  const edge = 1.4 * Math.sin(Math.acos(1 / 1.4)) - Math.acos(1 / 1.4);
  const [[left, right]] = C.overlapBands('sine', 1.4, 1, -1, 1);
  close(left, -edge); close(right, edge);
  assert.equal(C.profileValues('sine', edge, 1.4, 1).length, 2);
  assert.equal(C.profileValues('sine', edge - 1e-5, 1.4, 1).length, 3);
  assert.equal(C.profileValues('sine', edge + 1e-5, 1.4, 1).length, 1);
});
check('Rankine–Hugoniot：F=u²/2 的 [1,0] 激波速度 = 0.5', () => {
  close(C.rhSpeed(function (u) { return u * u / 2; }, 1, 0), 0.5);
});
check('Rankine–Hugoniot：F(u)=u³/3 的割线斜率', () => {
  close(C.rhSpeed(function (u) { return u * u * u / 3; }, 1, 0), 1 / 3);
});
check('Riemann 等状态不产生波；二次通量膨胀扇按 F′ 展开', () => {
  assert.deepEqual(C.riemann('quad', 1, 1), {s: null, dL: 1, dR: 1, shock: null, fan: null});
  assert.deepEqual(C.riemann('quad', 0, 1).fan, [0, 1]);
});
check('三次通量含凹、凸与跨拐点三种波形', () => {
  close(C.riemann('cubic', -1, -0.5).shock, 7 / 12);
  assert.deepEqual(C.riemann('cubic', 0.5, 1).fan, [0.25, 1]);
  const compound = C.riemann('cubic', -1, 1);
  close(compound.shock, 0.25);
  assert.deepEqual(compound.fan, [0.25, 1]);
  assert.deepEqual(C.riemann('cubic', 1, -1), compound);
});
check('Lax 熵条件：压缩阶梯成立', () => {
  const r = C.laxEntropy(function (u) { return u * u / 2; }, 1, 0);
  close(r.s, 0.5); close(r.dL, 1); close(r.dR, 0);
  assert.equal(r.ok, true);
});
check('Lax 熵条件：稀疏阶梯不成立', () => {
  const r = C.laxEntropy(function (u) { return u * u / 2; }, -0.4, 1.2);
  assert.equal(r.ok, false);
});
check('t < t* 时每个 x 只有一条特征线', () => {
  const u0 = function (x) { return -Math.sin(x); };
  for (let x = -5; x <= 5; x += 0.5) assert.equal(C.branches(u0, x, 0.6, -8, 8, 2000).length, 1);
});
check('t > t* 时出现多值分支', () => {
  const u0 = function (x) { return -Math.sin(x); };
  let multi = 0;
  for (let x = -3; x <= 3; x += 0.25) if (C.branches(u0, x, 1.6, -8, 8, 2500).length > 1) multi++;
  assert(multi > 0, '多值分支数为 ' + multi);
});
check('fieldAt 在多值区返回多个 u 值', () => {
  const u0 = function (x) { return -Math.sin(x); };
  const vals = C.fieldAt(u0, 0, 1.8);
  assert(vals.length > 1, '分支数 ' + vals.length);
  for (const v of vals) assert(Math.abs(v) <= 1.0001);
});
check('t = 0 时剖面还原初值', () => {
  const u0 = function (x) { return -Math.sin(x); };
  for (const x of [-2, -0.5, 0, 1.5]) close(C.fieldAt(u0, x, 0)[0], u0(x), 1e-6);
});
check('特征斜率等于 u₀(ξ)：剖面值落在初值范围', () => {
  const u0 = function (x) { return -Math.sin(x); };
  for (let x = -4; x <= 4; x += 0.7) {
    const vals = C.fieldAt(u0, x, 0.5);
    assert(vals.length >= 1);
    for (const v of vals) assert(v >= -1.0001 && v <= 1.0001);
  }
});
check('单文件：无外部脚本、字体与公式库', () => {
  assert(!/<script[^>]+src=/i.test(html), '页面引用了外部脚本');
  assert(!/<link[^>]+href="https?:/i.test(html), '页面引用了外部样式');
  assert(!/MathJax|cdn\./i.test(html), '页面引用了 CDN');
});
check('数值内核不依赖 DOM', () => {
  assert(!/document\.|window\.|requestAnimationFrame/.test(match[1]), 'core 中出现了 DOM 调用');
});

console.log(passed + '/' + (passed + results.length) + ' 项检查通过');
if (results.length) process.exit(1);
