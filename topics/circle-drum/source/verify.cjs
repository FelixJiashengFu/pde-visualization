// 运行：node topics/circle-drum/source/verify.cjs
// 从 index.html 抽取 <script id="core"> 的纯数学内核 CircleDrumCore，做独立的数学与结构检查。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const topicDir = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(topicDir, 'index.html'), 'utf8');
const match = html.match(/<script id="core">([\s\S]*?)<\/script>/);
assert(match, '缺少 <script id="core"> 数值内核');
const X = new Function(match[1] + '\nreturn CircleDrumCore;')();

let passed = 0;
const results = [];
function check(name, fn) {
  try {
    fn();
    passed++;
    results.push({ name, status: 'passed' });
    console.log('✓', name);
  } catch (error) {
    results.push({ name, status: 'failed', error: error.message });
    console.error('✗', name, '-', error.message);
  }
}
function close(a, b, tolerance = 1e-9) {
  assert(Math.abs(a - b) <= tolerance, a + ' 与 ' + b + ' 的差为 ' + Math.abs(a - b));
}

const PI = Math.PI;
const J = X.besselJ;
const Z = X.besselJZero;
// 5 点差分：一阶 / 二阶导数（截断误差 O(h^4)）
const d1 = (f, x, h) => (-f(x + 2 * h) + 8 * f(x + h) - 8 * f(x - h) + f(x - 2 * h)) / (12 * h);
const d2 = (f, x, h) => (-f(x + 2 * h) + 16 * f(x + h) - 30 * f(x) + 16 * f(x - h) - f(x - 2 * h)) / (12 * h * h);
// 独立参考：J_m(x) = (1/2π)∫₀^{2π} cos(mθ − x sinθ) dθ（梯形法在周期光滑函数上指数收敛）
function refJ(m, x, N = 2048) {
  const h = 2 * PI / N;
  let s = 0;
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) * h;
    s += Math.cos(m * t - x * Math.sin(t));
  }
  return (s * h) / (2 * PI);
}
// 圆盘上的二重积分 ∫∫ f r dr dθ（极坐标中点法）
function integrateDisc(f, nr = 320, nt = 256) {
  const dr = 1 / nr, dth = 2 * PI / nt;
  let s = 0;
  for (let i = 0; i < nr; i++) {
    const r = (i + 0.5) * dr;
    for (let j = 0; j < nt; j++) s += f(r, (j + 0.5) * dth) * r;
  }
  return s * dr * dth;
}
const REF = [
  [0, [2.4048255577, 5.5200781103, 8.6537279129, 11.7915344391]],
  [1, [3.8317059702, 7.0155866698, 10.1734681351]],
  [2, [5.1356223018, 8.4172441404]],
  [3, [6.3801618952]]
];

check('J₀(0)=1，且 J_m(0)=0（m ≥ 1）', () => {
  close(J(0, 0), 1, 0);
  for (const m of [1, 2, 3, 4]) close(J(m, 0), 0, 0);
});

check('Bessel 方程 r²J″+rJ′+(r²−m²)J=0 的差分残差 < 1e−6', () => {
  let worst = 0, where = null;
  for (let m = 0; m <= 3; m++) {
    for (const x of [0.5, 1, 2.4, 5.1, 8.6, 11.8, 16, 19.5, 20]) {
      const h = 0.02, j = J(m, x);
      const jp = d1(t => J(m, t), x, h);
      const jpp = d2(t => J(m, t), x, h);
      const terms = [x * x * jpp, x * jp, (x * x - m * m) * j];
      const scale = Math.max(...terms.map(Math.abs), 1e-30);
      const rel = Math.abs(terms[0] + terms[1] + terms[2]) / scale;
      if (rel > worst) { worst = rel; where = 'm=' + m + ', x=' + x; }
    }
  }
  assert(worst < 1e-6, '归一化残差 ' + worst.toExponential(2) + ' 出现在 ' + where);
});

check('J_m 与积分表示 (1/2π)∫cos(mθ−x sinθ)dθ 相差 < 1e−11（x ∈ (0,20]）', () => {
  let worst = 0, where = null;
  for (let m = 0; m <= 3; m++) {
    for (let x = 0.25; x <= 20.0001; x += 0.25) {
      const e = Math.abs(J(m, x) - refJ(m, x));
      if (e > worst) { worst = e; where = 'm=' + m + ', x=' + x.toFixed(2); }
    }
  }
  assert(worst < 1e-11, '最大差 ' + worst.toExponential(3) + ' 出现在 ' + where);
});

check('J_m 的十个零点与标准零点表相差 ≤ 1e−9', () => {
  let worst = 0, where = null, count = 0;
  for (const [m, values] of REF) {
    values.forEach((value, i) => {
      count++;
      const e = Math.abs(Z(m, i + 1) - value);
      if (e > worst) { worst = e; where = 'm=' + m + ', n=' + (i + 1); }
    });
  }
  assert.equal(count, 10);
  assert(worst <= 1e-9, '最大差 ' + worst.toExponential(3) + ' 出现在 ' + where);
});

check('零点处 |J_m(λ_mn)| < 1e−9', () => {
  let worst = 0;
  for (let m = 0; m <= 3; m++) for (let n = 1; n <= 3; n++) worst = Math.max(worst, Math.abs(J(m, Z(m, n))));
  assert(worst < 1e-9, '最大 ' + worst.toExponential(3));
});

check('固定 m 时 λ_mn 随 n 严格递增', () => {
  for (let m = 0; m <= 3; m++) {
    for (let n = 2; n <= 4; n++) assert(Z(m, n) > Z(m, n - 1) + 1, 'm=' + m + ', n=' + n);
  }
});

check('固定 n 时 λ_mn 随 m 严格递增，且 λ_mn > m', () => {
  for (let n = 1; n <= 3; n++) {
    for (let m = 1; m <= 3; m++) assert(Z(m, n) > Z(m - 1, n), 'n=' + n + ', m=' + m);
  }
  for (let m = 0; m <= 3; m++) for (let n = 1; n <= 3; n++) assert(Z(m, n) > m, 'm=' + m + ', n=' + n);
});

check('节圆半径 r_k=λ_mk/λ_mn 处径向因子为零', () => {
  let worst = 0;
  for (const [m, n] of [[0, 4], [1, 3], [2, 3], [3, 2]]) {
    const lam = Z(m, n);
    for (const rk of X.nodeRadii(m, n)) worst = Math.max(worst, Math.abs(J(m, lam * rk)));
  }
  assert(worst < 1e-9, '最大 ' + worst.toExponential(3));
});

check('节圆条数 = n−1，半径在 (0,1) 内且严格递增', () => {
  for (let m = 0; m <= 3; m++) {
    for (let n = 1; n <= 4; n++) {
      const radii = X.nodeRadii(m, n);
      assert.equal(radii.length, n - 1, 'm=' + m + ', n=' + n);
      for (let k = 0; k < radii.length; k++) {
        assert(radii[k] > 0 && radii[k] < 1, 'r=' + radii[k]);
        close(radii[k], Z(m, k + 1) / Z(m, n), 1e-12);
        if (k) assert(radii[k] > radii[k - 1], 'm=' + m + ', n=' + n + ', k=' + k);
      }
      assert.equal(X.nodalLineCount(m, n).circles, n - 1);
      assert.equal(X.nodalLineCount(m, n).diameters, m);
      assert.equal(X.nodalLineCount(m, n).total, m + n - 1);
    }
  }
});

check('节径：cos(mθ)=0 的方向恰好 m 条，在 [0,π) 内互不相同', () => {
  for (let m = 1; m <= 4; m++) {
    const angles = X.angularNodes(m);
    assert.equal(angles.length, m);
    const mod = angles.map(a => ((a % PI) + PI) % PI).sort((a, b) => a - b);
    for (let k = 0; k < mod.length; k++) {
      assert(Math.abs(Math.cos(m * angles[k])) < 1e-14, 'm=' + m + ', θ=' + angles[k]);
      if (k) assert(mod[k] - mod[k - 1] > 1e-6, 'm=' + m + ' 的节径重复');
    }
    assert(mod[0] >= -1e-12 && mod[m - 1] < PI - 1e-12);
  }
});

check('边界上 u(1,θ,t)=0（全部测试 θ,t,c）', () => {
  let worst = 0;
  for (const [m, n] of [[0, 1], [1, 2], [2, 1], [3, 2]]) {
    for (const th of [0, 0.7, 2.1, 4.4, 5.9]) {
      for (const t of [0, 0.31, 1.2]) for (const c of [1, 1.7]) worst = Math.max(worst, Math.abs(X.modeValue(m, n, 1, th, t, c)));
    }
  }
  assert(worst < 1e-9, '最大 ' + worst.toExponential(3));
});

check('m=0 的模态与 θ 无关（轴对称）', () => {
  for (const n of [1, 2, 3]) {
    for (const r of [0.2, 0.55, 0.9]) {
      const base = X.modeValue(0, n, r, 0, 0.4, 1);
      for (let th = 0; th < 2 * PI; th += 0.3) close(X.modeValue(0, n, r, th, 0.4, 1), base, 1e-12);
    }
  }
});

check('角向周期为 2π/m；m 为奇数时 θ→θ+π/m 变号', () => {
  for (const [m, n] of [[1, 1], [2, 1], [3, 2], [4, 1]]) {
    for (const [r, th, t] of [[0.4, 0.2, 0.7], [0.8, 1.9, 0.3]]) {
      const u = th2 => X.modeValue(m, n, r, th2, t, 1);
      close(u(th + 2 * PI / m), u(th), 1e-12);
      if (m % 2 === 1) close(u(th + PI / m), -u(th), 1e-12);
    }
  }
});

check('不同模态在圆盘上加权正交（|∫∫φφ r dr dθ| < 2e−4）', () => {
  const pairs = [[[0, 1], [0, 2]], [[0, 1], [0, 3]], [[1, 1], [1, 2]], [[1, 1], [1, 3]], [[2, 1], [2, 2]], [[0, 1], [2, 1]], [[1, 2], [3, 1]], [[2, 1], [3, 2]]];
  let worst = 0, where = null;
  for (const [a, b] of pairs) {
    const v = Math.abs(integrateDisc((r, th) => X.modeValue(a[0], a[1], r, th, 0, 1) * X.modeValue(b[0], b[1], r, th, 0, 1)));
    if (v > worst) { worst = v; where = '(' + a.join(',') + ') 与 (' + b.join(',') + ')'; }
  }
  assert(worst < 2e-4, '最大 ' + worst.toExponential(3) + ' 出现在 ' + where);
});

check('范数恒等式 ∫∫φ² = π J_{m+1}(λ)²（m=0）/ (π/2)J_{m+1}(λ)²（m>0）', () => {
  let worst = 0, where = null;
  for (const [m, n] of [[0, 1], [0, 2], [1, 1], [2, 1], [3, 2], [1, 3]]) {
    const lam = Z(m, n);
    const num = integrateDisc((r, th) => X.modeValue(m, n, r, th, 0, 1) ** 2, 400, 240);
    const exact = PI * J(m + 1, lam) ** 2 * (m === 0 ? 1 : 0.5);
    const rel = Math.abs(num - exact) / exact;
    if (rel > worst) { worst = rel; where = '(' + m + ',' + n + ')'; }
  }
  assert(worst < 2e-3, '最大相对误差 ' + worst.toExponential(3) + ' 出现在 ' + where);
});

check('模态满足 u_tt = c²Δu（差分残差 < 1e−6，含 m=3 与 c=2）', () => {
  const h = 1e-3;
  let worst = 0, where = null;
  for (const [m, n] of [[0, 1], [1, 2], [2, 1], [3, 2], [0, 3]]) {
    const lam = Z(m, n);
    for (const [r, th] of [[0.37, 0.4], [0.72, 1.3], [0.25, 2.2], [0.9, 0.9]]) {
      for (const c of [1, 2]) {
        const t = 0.37 / (c * lam);
        const u = (r2, th2, t2) => X.modeValue(m, n, r2, th2, t2, c);
        const utt = d2(t2 => u(r, th, t2), t, h);
        const urr = d2(r2 => u(r2, th, t), r, h);
        const ur = d1(r2 => u(r2, th, t), r, h);
        const uthh = d2(th2 => u(r, th2, t), th, h);
        const lap = urr + ur / r + uthh / (r * r);
        const scale = Math.max(Math.abs(utt), Math.abs(c * c * lap), 1e-12);
        const rel = Math.abs(utt - c * c * lap) / scale;
        if (rel > worst) { worst = rel; where = '(' + m + ',' + n + ') r=' + r + ' c=' + c; }
      }
    }
  }
  assert(worst < 1e-6, '相对残差 ' + worst.toExponential(2) + ' 出现在 ' + where);
});

check('波速 c 只缩放时间：u(r,θ,t/2;c=2) = u(r,θ,t;c=1)', () => {
  let worst = 0;
  for (const [m, n] of [[0, 1], [2, 1], [3, 2]]) {
    for (const [r, th] of [[0.3, 0.5], [0.8, 2.0], [0.62, 4.1]]) {
      for (const t of [0.11, 0.53, 1.27]) {
        worst = Math.max(worst, Math.abs(X.modeValue(m, n, r, th, t / 2, 2) - X.modeValue(m, n, r, th, t, 1)));
      }
    }
  }
  assert(worst < 1e-12, '最大差 ' + worst.toExponential(3));
});

check('频比：freqRatio(0,1)=1，且时间频率就是 ω=cλ', () => {
  close(X.freqRatio(0, 1), 1, 0);
  for (const [m, n] of [[1, 1], [2, 1], [0, 2]]) close(X.freqRatio(m, n), Z(m, n) / Z(0, 1), 1e-12);
  for (const [m, n] of [[0, 1], [1, 2], [2, 1]]) {
    for (const c of [0.7, 1, 1.6]) {
      const T = 2 * PI / (c * Z(m, n));
      const u = t => X.modeValue(m, n, 0.45, 0.8, t, c);
      close(u(T), u(0), 1e-12);
      close(u(T / 2), -u(0), 1e-12);
    }
  }
  assert(X.freqRatio(1, 1) > 1.5 && X.freqRatio(0, 2) > X.freqRatio(1, 1));
});

check('没有模态精确落在整数倍基频上（k=2…5，最近差 > 0.04）', () => {
  const rows = X.modeTable(3, 3);
  let best = null;
  for (const o of rows) for (const k of [2, 3, 4, 5]) {
    const gap = Math.abs(o.ratio - k);
    if (!best || gap < best.gap) best = { o, k, gap };
  }
  assert(best.gap > 0.04, '最近的 (' + best.o.m + ',' + best.o.n + ') 与 ' + best.k + ' 倍基频只差 ' + best.gap.toFixed(4));
  for (const o of rows) for (const k of [2, 3, 4, 5]) assert(Math.abs(o.ratio - k) > 1e-3, '(' + o.m + ',' + o.n + ') 落在 ' + k + ' 倍基频上');
});

check('modeTable 按 λ 升序、12 个模态、节线计数与公式一致', () => {
  const rows = X.modeTable(3, 3);
  assert.equal(rows.length, 12);
  for (let i = 1; i < rows.length; i++) assert(rows[i].lambda > rows[i - 1].lambda);
  for (const o of rows) {
    close(o.lambda, Z(o.m, o.n), 1e-12);
    close(o.ratio, o.lambda / Z(0, 1), 1e-12);
    assert.equal(o.circles, o.n - 1);
    assert.equal(o.diameters, o.m);
  }
});

check('单文件：无外部脚本/字体/公式库，必需控件与画布齐全', () => {
  assert(html.includes('lang="zh-CN"'));
  assert(html.includes('name="color-scheme" content="dark"'));
  assert(!/<script[^>]+src=/i.test(html), '存在外部脚本引用');
  assert(!/https?:\/\//i.test(html), '存在外部 URL 引用');
  assert(!/cdn|mathjax|katex|googleapis/i.test(html), '存在外部资源关键字');
  for (const id of ['d0-gal', 'd1-disc', 'd1-radial', 'd2-spec', 'd3-disc', 'd3-prof',
    'd1-mode', 'd1-c', 'd1-phase', 'd1-play', 'd1-reset', 'd2-view', 'd2-harm',
    'd3-phase', 'd3-play', 'd3-reset', 'd3-on-01', 'd3-on-11', 'd3-on-21', 'd3-on-12',
    'd3-w-01', 'd3-w-11', 'd3-w-21', 'd3-w-12', 'zero-table', 'ratio-table']) {
    assert(html.includes('id="' + id + '"'), '缺少控件或画布 ' + id);
  }
});

check('数值内核不依赖 DOM（core 中无 document / window / requestAnimationFrame）', () => {
  const core = match[1];
  assert(!/\bdocument\b/.test(core), 'core 引用了 document');
  assert(!/\bwindow\b/.test(core), 'core 引用了 window');
  assert(!/requestAnimationFrame/.test(core), 'core 引用了 requestAnimationFrame');
  assert(/const CircleDrumCore=/.test(core), '缺少 const CircleDrumCore=');
});

const failed = results.length - passed;
console.log('\nPASS ' + passed + '/' + results.length);
process.exit(failed ? 1 : 0);