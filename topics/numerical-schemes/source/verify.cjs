// 运行：node source/verify.cjs
// 从 ../index.html 抽取 <script id="core"> 的纯数学内核 NumericalCore，做独立数学与结构检查。
// 全部通过时输出 PASS n/n 并以退出码 0 结束。
const fs = require('node:fs');
const path = require('node:path');

const topicDir = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(topicDir, 'index.html'), 'utf8');
const match = html.match(/<script id="core">([\s\S]*?)<\/script>/);
if (!match) {
  console.error('✗ 缺少 <script id="core"> 数值内核');
  process.exit(1);
}
const NC = new Function(match[1] + '\nreturn NumericalCore;')();
const PI = Math.PI;

let passed = 0;
const failures = [];
function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log('✓', name);
  } catch (error) {
    failures.push({ name, message: error.message });
    console.error('✗', name, '-', error.message);
  }
}
function close(a, b, tolerance = 1e-12) {
  if (!(Math.abs(a - b) <= tolerance)) {
    throw new Error(a + ' 与 ' + b + ' 的差为 ' + Math.abs(a - b));
  }
}
function assert(cond, message) {
  if (!cond) throw new Error(message || '断言失败');
}
function inRange(v, lo, hi, name) {
  assert(v >= lo && v <= hi, name + ' = ' + v + ' 不在 [' + lo + ', ' + hi + ']');
}
function maxAbs(u) {
  let m = 0;
  for (let i = 0; i < u.length; i++) {
    if (!Number.isFinite(u[i])) return Infinity;
    if (Math.abs(u[i]) > m) m = Math.abs(u[i]);
  }
  return m;
}
function gridSum(u) {
  let s = 0;
  for (let i = 0; i < u.length; i++) s += u[i];
  return s;
}

/* ================= 1. 热方程 FTCS ================= */
check('FTCS：G(0)=1，G(π)=1−4r', () => {
  for (const r of [0.1, 0.45, 0.8]) {
    close(NC.ftcsGrowth(r, 0), 1, 1e-15);
    close(NC.ftcsGrowth(r, PI), 1 - 4 * r, 1e-15);
  }
});
check('FTCS：r=0.5 时 max|G|=1（θ=π 处 G=−1）', () => {
  close(NC.maxGrowth('ftcs', 0.5, 2000), 1, 1e-12);
  close(NC.ftcsGrowth(0.5, PI), -1, 1e-15);
});
check('FTCS：r=0.5001 时 max|G|=1.0004>1', () => {
  const worst = NC.maxGrowth('ftcs', 0.5001, 2000);
  close(worst, 1.0004, 1e-12);
  assert(worst > 1, '临界值之外应当失稳');
});
check('FTCS：r=0.25 时 G(π)=0（零点）', () => {
  close(NC.ftcsGrowth(0.25, PI), 0, 1e-15);
  close(NC.maxGrowth('ftcs', 0.25, 2000), 1, 1e-12);
});

/* ================= 2. 对流：迎风 / 中心 / LW ================= */
check('迎风格式：|G|² = 1 − 4C(1−C)sin²(θ/2) 恒等式', () => {
  for (const C of [0.2, 0.5, 0.9, 1.2]) {
    for (const theta of [0.1, 1.0, 2.5, 3.1]) {
      const lhs = NC.upwindGrowth(C, theta) ** 2;
      const rhs = 1 - 4 * C * (1 - C) * Math.sin(theta / 2) ** 2;
      close(lhs, rhs, 1e-13);
    }
  }
});
check('迎风格式：|G|≤1 ⇔ 0≤C≤1', () => {
  close(NC.maxGrowth('upwind', 0.5, 2000), 1, 1e-12);
  close(NC.maxGrowth('upwind', 1.0, 2000), 1, 1e-12);
  const bad = NC.maxGrowth('upwind', 1.2, 2000);
  close(bad, 1.4, 1e-9);
  assert(bad > 1, 'C>1 应当失稳');
  close(NC.maxGrowth('upwind', 0.5001, 2000), 1, 1e-12);
});
check('迎风格式：C=1 时 G=e^(−iθ)（精确平移）', () => {
  for (const theta of [0.3, 1.4, 2.9]) {
    const g = NC.growthComplex('upwind', 1, theta);
    close(g.re, Math.cos(theta), 1e-14);
    close(g.im, -Math.sin(theta), 1e-14);
    close(NC.phaseSpeed('upwind', 1, theta), 1, 1e-14);
  }
});
check('中心差分：|G|² = 1 + C²sin²θ，0<θ<π 时严格大于 1', () => {
  for (const C of [0.3, 0.8]) {
    for (const theta of [0.1, 1.0, 2.0, 3.0]) {
      close(NC.centralGrowth(C, theta) ** 2, 1 + C * C * Math.sin(theta) ** 2, 1e-14);
      assert(NC.centralGrowth(C, theta) > 1, 'θ∈(0,π) 时应当增长');
    }
    close(NC.centralGrowth(C, 0), 1, 1e-15);
    close(NC.centralGrowth(C, PI), 1, 1e-14);
    close(NC.maxGrowth('central', C, 2000), Math.sqrt(1 + C * C), 1e-4);
  }
});
check('中心差分：θ=π/2 处 |G|=√(1+C²) 为最大值', () => {
  close(NC.centralGrowth(0.8, PI / 2), Math.sqrt(1.64), 1e-15);
  close(NC.worstTheta('central', 0.8, 2000).theta, PI / 2, 1e-3);
});
check('LW：|G|² = 1 − 4C²(1−C²)sin⁴(θ/2) 且 C≤1 时稳定', () => {
  for (const C of [0.3, 0.8, 1.0]) {
    for (const theta of [0.2, 1.1, 2.2, 3.0]) {
      const lhs = NC.lwGrowth(C, theta) ** 2;
      const rhs = 1 - 4 * C * C * (1 - C * C) * Math.sin(theta / 2) ** 4;
      close(lhs, rhs, 1e-13);
    }
    assert(NC.maxGrowth('lw', C, 2000) <= 1 + 1e-12, 'C≤1 时应当稳定');
  }
  assert(NC.maxGrowth('lw', 1.05, 2000) > 1, 'C>1 时应当失稳');
});
check('LW：C=1 时 G=e^(−iθ)，C=1/√2 时 G(π)=0', () => {
  for (const theta of [0.4, 1.6, 2.7]) {
    const g = NC.growthComplex('lw', 1, theta);
    close(g.re, Math.cos(theta), 1e-13);
    close(g.im, -Math.sin(theta), 1e-13);
  }
  close(NC.lwGrowth(1 / Math.SQRT2, PI), 0, 1e-14);
});
check('LW：稳定但有相位误差（C=0.8 在 θ=π/2 慢于真解）', () => {
  const ratio = NC.phaseSpeed('lw', 0.8, PI / 2);
  inRange(ratio, 0.85, 0.99, 'c_num/c');
  assert(NC.phaseSpeed('lw', 1, PI / 2) > 1 - 1e-14, 'C=1 时相位应精确');
  assert(NC.phaseSpeed('lw', 0.8, 1.2) < 1, '低波数也应略慢');
});

/* ================= 3. Crank–Nicolson ================= */
check('CN：对任意 r 稳定，G(0)=1 且 G(π)=(1−2r)/(1+2r)', () => {
  for (const r of [0.05, 0.5, 10, 1000]) {
    close(NC.maxGrowth('cn', r, 2000), 1, 1e-12);
    close(NC.cnGrowth(r, 0), 1, 1e-15);
    close(NC.cnGrowth(r, PI), (1 - 2 * r) / (1 + 2 * r), 1e-14);
  }
});
check('CN：三对角求解对模态的作用恰为 G·u', () => {
  const n = 40, r = 0.7, m = 3, theta = m * PI / n;
  const u = new Float64Array(n + 1);
  for (let j = 0; j <= n; j++) u[j] = Math.sin(m * PI * j / n);
  const v = NC.heatStep(u, r, 'cn');
  const G = NC.cnGrowth(r, theta);
  let err = 0;
  for (let j = 1; j < n; j++) err = Math.max(err, Math.abs(v[j] - G * u[j]));
  assert(err < 1e-13, '最大偏差 ' + err);
});
check('FTCS：单步对模态的作用恰为 G·u', () => {
  const n = 40, r = 0.4, m = 5, theta = m * PI / n;
  const u = new Float64Array(n + 1);
  for (let j = 0; j <= n; j++) u[j] = Math.sin(m * PI * j / n);
  const v = NC.heatStep(u, r, 'ftcs');
  const G = NC.ftcsGrowth(r, theta);
  let err = 0;
  for (let j = 1; j < n; j++) err = Math.max(err, Math.abs(v[j] - G * u[j]));
  assert(err < 1e-13, '最大偏差 ' + err);
});

/* ================= 4. 波动方程 ================= */
check('波动显式：ν≤1 时 |G|=1；ν=1.2 时 max|G|>3', () => {
  for (const nu of [0.3, 0.8, 1.0]) {
    close(NC.maxGrowth('wave', nu, 2000), 1, 1e-12);
    for (const theta of [0.2, 1.3, 2.9]) close(NC.waveCFLGrowth(nu, theta), 1, 1e-12);
  }
  const bad = NC.maxGrowth('wave', 1.2, 2000);
  assert(bad > 3, 'ν>1 时应当增长，得到 ' + bad);
  close(bad, 3.4719798993705915, 1e-6);
});
check('波动显式：放大因子满足特征方程 G²−2AG+1=0', () => {
  for (const nu of [0.4, 0.75, 1.1]) {
    for (const theta of [0.2, 1.1, 2.4]) {
      const A = 1 - 2 * nu * nu * Math.sin(theta / 2) ** 2;
      const g = NC.growthComplex('wave', nu, theta);
      const real = g.re * g.re - g.im * g.im - 2 * A * g.re + 1;
      const imag = 2 * g.re * g.im - 2 * A * g.im;
      assert(Math.hypot(real, imag) < 1e-12, '残差 ' + Math.hypot(real, imag));
    }
  }
});
check('波动显式：ν=1 时数值相速度恒为 1（θ∈[0.1,π]）', () => {
  let err = 0;
  for (let i = 1; i <= 40; i++) {
    const theta = PI * i / 40;
    err = Math.max(err, Math.abs(NC.wavePhaseSpeed(1, theta) - 1));
  }
  assert(err < 1e-12, '最大偏差 ' + err);
});
check('波动显式：ν=0.5 的相位速度在 θ=π 为 2/3、在 π/2 小于 1', () => {
  close(NC.wavePhaseSpeed(0.5, PI), 2 / 3, 1e-13);
  const half = NC.wavePhaseSpeed(0.5, PI / 2);
  close(half, 0.9202138246504635, 1e-12);
  assert(half < 1, '短波应当落后');
});
check('波动显式：θ→0 时 c_num/c→1（任意 ν）', () => {
  for (const nu of [0.2, 0.6, 0.95]) {
    close(NC.wavePhaseSpeed(nu, 1e-6), 1, 1e-9);
    close(NC.wavePhaseSpeed(nu, 1e-4), 1, 1e-6);
  }
});

/* ================= 5. 解析解与微分方程 ================= */
check('热方程解析解满足 u_t = k u_xx（差分残差）且边界为 0', () => {
  // 时间步 1e-6、空间步 1e-3：中心差分截断误差与舍入误差都远小于 1e-5（相对量）
  const ht = 1e-6, hx = 1e-3;
  for (const [x, t] of [[0.37, 0.05], [0.2, 0.1], [0.8, 0.02], [0.5, 0.05]]) {
    const u = (x, t) => NC.heatTriExact(x, t);
    const ut = (u(x, t + ht) - u(x, t - ht)) / (2 * ht);
    const uxx = (u(x + hx, t) - 2 * u(x, t) + u(x - hx, t)) / (hx * hx);
    assert(Math.abs(ut - uxx) / Math.max(1, Math.abs(uxx)) < 1e-5, '三角级数相对残差 ' + Math.abs(ut - uxx));
    const s = (x, t) => NC.heatSinExact(x, t);
    const st = (s(x, t + ht) - s(x, t - ht)) / (2 * ht);
    const sxx = (s(x + hx, t) - 2 * s(x, t) + s(x - hx, t)) / (hx * hx);
    assert(Math.abs(st - sxx) / Math.max(1, Math.abs(sxx)) < 1e-5, '正弦解相对残差 ' + Math.abs(st - sxx));
  }
  for (const t of [0.01, 0.05, 0.2]) {
    assert(Math.abs(NC.heatTriExact(0, t)) < 1e-12, '左边界非零');
    assert(Math.abs(NC.heatTriExact(1, t)) < 1e-12, '右边界非零');
    assert(Math.abs(NC.heatSinExact(0, t)) < 1e-12, 'sin 左边界非零');
    assert(Math.abs(NC.heatSinExact(1, t)) < 1e-12, 'sin 右边界非零');
  }
});
check('三角初值级数在 t=0 恢复初值，t>0 有界且峰值正确', () => {
  close(NC.heatTriExact(0.5, 0), 1, 1e-15);
  close(NC.heatTriExact(0.25, 0), 0.5, 1e-15);
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i <= 200; i++) {
    const v = NC.heatTriExact(i / 200, 0.08);
    lo = Math.min(lo, v); hi = Math.max(hi, v);
  }
  assert(lo > -1e-9 && hi < 0.5, '范围 ' + lo + '..' + hi);
});
check('对流精确解满足 u_t + c u_x = 0（差分残差）', () => {
  const h = 1e-5;
  const u = (x, t) => NC.exactSolution({ pde: 'advection', x, t, initial: NC.initFns.advSmooth });
  let res = 0;
  for (const [x, t] of [[0.3, 0.1], [0.6, 0.4], [0.9, 0.7]]) {
    const ut = (u(x, t + h) - u(x, t - h)) / (2 * h);
    const ux = (u(x + h, t) - u(x - h, t)) / (2 * h);
    res = Math.max(res, Math.abs(ut + ux));
  }
  assert(res < 1e-8, '残差 ' + res);
});
check('波动精确解（达朗贝尔）满足 u_tt = c²u_xx', () => {
  const h = 1e-4;
  const u = (x, t) => NC.exactSolution({ pde: 'wave', x, t, initial: NC.initFns.waveGauss });
  let res = 0;
  for (const [x, t] of [[0.3, 0.2], [0.5, 0.4], [0.7, 0.6]]) {
    const utt = (u(x, t + h) - 2 * u(x, t) + u(x, t - h)) / (h * h);
    const uxx = (u(x + h, t) - 2 * u(x, t) + u(x - h, t)) / (h * h);
    res = Math.max(res, Math.abs(utt - uxx));
  }
  assert(res < 1e-10, '残差 ' + res);
});

/* ================= 6. 格式的稳定性与收敛 ================= */
check('FTCS：稳定区数值解与解析解误差小（r=0.48）', () => {
  const n = 120, r = 0.48, dx = 1 / n, dt = r * dx * dx;
  const steps = Math.round(0.15 / dt);
  let st = NC.initialState('heat', n, 'tri');
  st.scheme = 'ftcs'; st.param = r;
  st = NC.advance1D(st, steps);
  const t = steps * dt;
  let err = 0;
  for (let j = 1; j < n; j++) err = Math.max(err, Math.abs(st.u[j] - NC.heatTriExact(j / n, t)));
  assert(err < 1e-4, '最大误差 ' + err);
});
check('FTCS：r=0.5 服从离散最大值原理；r=0.55 爆炸', () => {
  const n = 80;
  let st = NC.initialState('heat', n, 'tri');
  st.scheme = 'ftcs'; st.param = 0.5;
  st = NC.advance1D(st, 2000);
  for (let j = 0; j <= n; j++) {
    assert(st.u[j] >= -1e-12 && st.u[j] <= 1 + 1e-12, 'r=0.5 越界 ' + st.u[j]);
  }
  let bad = NC.initialState('heat', n, 'tri');
  bad.scheme = 'ftcs'; bad.param = 0.55;
  bad = NC.advance1D(bad, 300);
  assert(maxAbs(bad.u) > 1e3, 'r=0.55 应当爆炸，最大模 ' + maxAbs(bad.u));
});
check('对流格式保持离散总质量（迎风与 LW）', () => {
  for (const scheme of ['upwind', 'lw']) {
    const n = 120, C = 0.8;
    let st = NC.initialState('advection', n, 'step');
    st.scheme = scheme; st.param = C;
    const m0 = gridSum(st.u);
    st = NC.advance1D(st, 90);
    const m1 = gridSum(st.u);
    close(m1, m0, 1e-9);
  }
});
check('波动 ν=1：数值解与达朗贝尔精确解在网格点重合', () => {
  const n = 120, nu = 1, dt = nu / n;
  let st = NC.initialState('wave', n);
  st.scheme = 'wave'; st.param = nu;
  st = NC.advance1D(st, 120);
  assert(st.n === 120, '步数计数错误');
  let err = 0;
  for (let j = 0; j < n; j++) {
    const ex = NC.exactSolution({ pde: 'wave', x: j / n, t: st.n * dt, initial: NC.initFns.waveGauss });
    err = Math.max(err, Math.abs(st.u[j] - ex));
  }
  assert(err < 1e-12, '最大误差 ' + err);
});
check('收敛：Lax–Wendroff / FTCS / CN 的二阶斜率 ≥ 1.9', () => {
  const lw = NC.convergenceStudy('adv-lw');
  const ftcs = NC.convergenceStudy('heat-ftcs');
  const cn = NC.convergenceStudy('heat-cn');
  for (const [name, rows] of [['LW', lw], ['FTCS', ftcs], ['CN', cn]]) {
    const p = NC.fitSlope(rows);
    assert(p >= 1.9, name + ' 的拟合阶数 ' + p);
    for (let i = 1; i < rows.length; i++) {
      assert(rows[i].error < rows[i - 1].error, name + ' 误差未随网格下降');
    }
  }
});
check('收敛：迎风为一阶（0.8 ≤ p ≤ 1.2），误差单调下降', () => {
  const rows = NC.convergenceStudy('adv-upwind');
  const p = NC.fitSlope(rows);
  inRange(p, 0.8, 1.2, '迎风拟合阶数');
  for (let i = 1; i < rows.length; i++) assert(rows[i].error < rows[i - 1].error, '误差未下降');
});

/* ================= 7. 页面结构 ================= */
check('页面为单文件离线页：无外部脚本、样式、字体或 CDN', () => {
  assert(html.includes('<html lang="zh-CN">'), '缺少 lang="zh-CN"');
  assert(html.includes('name="color-scheme" content="dark"'), '缺少 color-scheme');
  assert(!/<script[^>]+src=/i.test(html), '存在外部脚本');
  assert(!/<link[^>]+rel="stylesheet"/i.test(html), '存在外部样式表');
  assert(!/@import/i.test(html), '存在 @import');
  assert(!/https?:\/\//i.test(html.replace(/<a\b[^>]*>/gi, '')), '存在外部资源 URL');
  assert(html.includes('--bg:#0b1020'), '缺少配色变量 --bg');
  assert(html.includes('--cyan:#2dd4bf'), '缺少配色变量 --cyan');
});
check('页面包含四组实验的画布、控件与读数', () => {
  const ids = ['hero-G', 'n1-G', 'n1-max', 'n2-u', 'n2-hist', 'n3-phase', 'n3-wave', 'n4-conv',
    'n1-scheme', 'n1-param', 'n1-theta', 'n1-play', 'n1-reset',
    'n2-scheme', 'n2-param', 'n2-ic', 'n2-N', 'n2-play', 'n2-reset',
    'n3-nu', 'n3-theta', 'n3-play', 'n3-reset', 'n4-case',
    'n1-status', 'n2-status', 'n3-status', 'n4-status'];
  for (const id of ids) assert(html.includes('id="' + id + '"'), '缺少 ' + id);
  assert(html.includes('id="core"'), '缺少核心脚本');
  assert(html.includes('const NumericalCore='), '核心对象名不符');
});
check('README 与 source/README 存在且互相链接', () => {
  const readme = fs.readFileSync(path.join(topicDir, 'README.md'), 'utf8');
  const sourceReadme = fs.readFileSync(path.join(topicDir, 'source', 'README.md'), 'utf8');
  assert(readme.includes('index.html'), 'README 缺少页面链接');
  assert(readme.includes('source/verify.cjs'), 'README 缺少验证脚本命令');
  assert(sourceReadme.includes('verify.cjs'), 'source/README 缺少命令');
  assert(sourceReadme.includes('NumericalCore'), 'source/README 缺少内核说明');
});

console.log('\nPASS ' + passed + '/' + (passed + failures.length));
if (failures.length) {
  console.error('\n失败项：');
  for (const f of failures) console.error('- ' + f.name + '：' + f.message);
  process.exitCode = 1;
} else {
  process.exitCode = 0;
}
