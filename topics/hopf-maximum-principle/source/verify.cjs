// 运行：node topics/hopf-maximum-principle/source/verify.cjs
// 本专题没有数值 PDE 求解器；页面的两条曲线直接画解析式 v(r)=e^{−αr²}−e^{−αR²} 与 Δv(r)=2αe^{−αr²}(2αr²−n)。
// 这里用与页面不同的方法（三维有限差分 Laplacian、径向公式、数值法向导数）独立核对这些解析式与证明中的每个不等式，
// 并检查单文件页面的结构、离线性与第三方库许可证声明。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const topicDir = path.join(__dirname, '..');
const built = fs.readFileSync(path.join(topicDir, 'index.html'), 'utf8');
const source = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

let passed = 0, total = 0;
function check(name, fn) {
  total++;
  try { fn(); passed++; console.log('✓', name); }
  catch (e) { console.error('✗', name, '-', e.message); }
}
function close(a, b, tol, what) { assert(Math.abs(a - b) <= tol, (what ? what + '：' : '') + a + ' 与 ' + b + ' 差 ' + Math.abs(a - b)); }

// 页面约定：n=3，R=1，ρ=0.5，球心 y=0
const R = 1, RHO = 0.5, N = 3;
const v = (alpha, r) => Math.exp(-alpha * r * r) - Math.exp(-alpha * R * R);
const lapFormula = (alpha, r, n) => 2 * alpha * Math.exp(-alpha * r * r) * (2 * alpha * r * r - n);
const v3 = (alpha, x, y, z) => v(alpha, Math.hypot(x, y, z));

check('页面使用的常数与公式：R=1，ρ=0.5，n=3，v 与 Δv 的解析式、r*=√(n/2α) 判据', () => {
  assert(source.includes('var R = 1, RHO = 0.5, N = 3;'), '常数声明改变了');
  assert(source.includes('Math.exp(-alpha*r*r) - Math.exp(-alpha*R*R)'), '缺少 v(r) 解析式');
  assert(source.includes('2*alpha*Math.exp(-alpha*r*r)*(2*alpha*r*r - N)'), '缺少 Δv(r) 解析式');
  assert(source.includes('var rs = Math.sqrt(N/(2*alpha));') && source.includes('var ok = rs < RHO;'), '缺少 r* 判据');
  assert(/<input type="range" id="alpha" min="0\.5" max="20" step="0\.5"/.test(source), 'α 滑块范围改变了');
});
check('Δv 解析式与三维七点有限差分 Laplacian 一致（相对差 < 1e-5）', () => {
  const h = 2.5e-4;
  for (const alpha of [2, 6, 8, 15]) for (const [x, y, z] of [[0.3, 0.1, 0.2], [0.55, -0.2, 0.1], [0.1, 0.6, -0.5]]) {
    const c = v3(alpha, x, y, z);
    const lap = (v3(alpha, x + h, y, z) + v3(alpha, x - h, y, z) + v3(alpha, x, y + h, z) + v3(alpha, x, y - h, z) + v3(alpha, x, y, z + h) + v3(alpha, x, y, z - h) - 6 * c) / (h * h);
    const f = lapFormula(alpha, Math.hypot(x, y, z), 3);
    assert(Math.abs(lap - f) <= 1e-5 * Math.max(1, Math.abs(f)), 'α=' + alpha + '：' + lap + ' vs ' + f);
  }
});
check('一般维数 n=2,3,4：Δv 解析式与径向公式 v″+(n−1)v′/r 一致', () => {
  const h = 1e-4;
  for (const n of [2, 3, 4]) for (const alpha of [3, 9]) for (const r of [0.2, 0.5, 0.8]) {
    const d1 = (v(alpha, r + h) - v(alpha, r - h)) / (2 * h), d2 = (v(alpha, r + h) - 2 * v(alpha, r) + v(alpha, r - h)) / (h * h);
    close(d2 + ((n - 1) / r) * d1, lapFormula(alpha, r, n), 1e-5 * Math.max(1, Math.abs(lapFormula(alpha, r, n))), 'n=' + n);
  }
});
check('障碍函数的边界性质：v(R)=0，球内 v>0，外法向导数 ∂νv(R) = −2αR e^{−αR²} < 0', () => {
  for (const alpha of [0.5, 6, 8, 20]) {
    close(v(alpha, R), 0, 1e-15);
    for (const r of [0, 0.3, 0.7, 0.99]) assert(v(alpha, r) > 0, 'α=' + alpha + ' r=' + r);
    const h = 1e-6, dn = (v(alpha, R + h) - v(alpha, R - h)) / (2 * h), exact = -2 * alpha * R * Math.exp(-alpha * R * R);
    close(dn, exact, 1e-8, 'α=' + alpha);
    assert(exact < 0);
  }
});
check('Δv>0 当且仅当 r>r*=√(n/2α)；在含内球面的 ρ≤r<R 上 Δv>0 当且仅当 α>n/(2ρ²)=6（α=6 时只在 r=ρ 上为 0）', () => {
  for (let alpha = 0.5; alpha <= 20 + 1e-9; alpha += 0.5) {
    const rs = Math.sqrt(N / (2 * alpha));
    for (let r = 0.01; r < R; r += 0.01) if (Math.abs(r - rs) > 1e-9) assert((lapFormula(alpha, r, N) > 0) === (r > rs), 'α=' + alpha + ' r=' + r);
    let annulusOk = true;
    for (let r = RHO; r < R; r += 0.001) if (!(lapFormula(alpha, r, N) > 0)) annulusOk = false;
    assert.equal(annulusOk, alpha > N / (2 * RHO * RHO), 'α=' + alpha);
    assert.equal(rs < RHO, alpha > 6, '页面判据 r*<ρ 与 α>6 等价，α=' + alpha);
  }
});
check('证明的数值演示：u=x₁（Δu=0，在 x₀=(1,0,0) 取严格最大），w=u−u(x₀)+εv 满足 w≤0 于 ∂A、Δw>0 于 A，并推出 ∂νu(x₀)>0', () => {
  const alpha = 8, delta = R - RHO;                       // 在 ∂B_ρ 上 u−u(x₀) ≤ ρ−R = −δ
  const eps = delta / v(alpha, RHO);                       // 取 ε 使 εv ≤ δ 在 ∂B_ρ 上成立
  for (let k = 0; k < 400; k++) {
    const th = Math.acos(1 - (2 * (k + 0.5)) / 400), ph = k * 2.39996;
    const dir = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
    const wIn = RHO * dir[0] - R + eps * v(alpha, RHO), wOut = R * dir[0] - R + eps * v(alpha, R);
    assert(wIn <= 1e-12 && wOut <= 1e-12, 'w 在 ∂A 上应 ≤ 0');
  }
  for (let r = RHO + 0.01; r < R; r += 0.01) assert(eps * lapFormula(alpha, r, N) > 0, 'Δw=εΔv 应 > 0');
  const bound = -eps * (-2 * alpha * R * Math.exp(-alpha * R * R));
  assert(bound > 0 && 1 >= bound, '∂νu(x₀)=1 ≥ −ε∂νv(x₀)=' + bound + ' > 0');
});
check('单文件离线：无外部脚本 / 样式 / 字体，也不残留 vendor/ 本地引用', () => {
  assert(!/(?:src|href)\s*=\s*["']https?:\/\//i.test(built), '存在外部 src/href');
  assert(!/@import|url\(\s*["']?https?:/i.test(built), '存在外部 @import / url()');
  assert(!/\b(?:src|href)="vendor\/|url\(fonts\//i.test(built), '残留本地 vendor 引用');
  assert((built.match(/url\(data:font\/woff2;base64,/g) || []).length === 20, '应内嵌 20 个 KaTeX 字体');
});
check('单文件页面与源码页一致：定理条件、3D 交互与两张曲线的代码都在', () => {
  for (const s of ['C^2(B_R(y))', 'function init3D()', 'function drawV()', 'function drawL()', 'function updateStatus()', 'var R = 1, RHO = 0.5, N = 3;']) assert(built.includes(s), '缺少 ' + s);
});
check('内嵌的 KaTeX 与 Three.js 在单文件里附有完整的 MIT 许可证文本（版权行 + 许可声明）', () => {
  const flat = (s) => s.replace(/\s+/g, ' ').trim();
  const page = flat(built);
  for (const f of ['KATEX-LICENSE.txt', 'THREE-LICENSE.txt']) {
    const text = flat(fs.readFileSync(path.join(__dirname, 'vendor', f), 'utf8'));
    assert(page.includes(text), '单文件页缺少 vendor/' + f + ' 的全文');
  }
});
check('已登记到根目录的椭圆型分类', () => {
  const root = fs.readFileSync(path.resolve(topicDir, '../..', 'index.html'), 'utf8');
  const sec = root.slice(root.indexOf('id="elliptic"'), root.indexOf('id="nonlinear"'));
  assert(sec.includes('topics/hopf-maximum-principle/index.html'));
});

console.log(passed === total ? 'PASS ' + passed + '/' + total : 'FAIL ' + passed + '/' + total);
process.exit(passed === total ? 0 : 1);
