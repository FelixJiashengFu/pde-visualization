// 运行：node source/verify.cjs —— 从 index.html 抽取 BurgersCore 做独立数学与结构检查
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const topicDir = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(topicDir, 'index.html'), 'utf8');
const match = html.match(/<script id="core">([\s\S]*?)<\/script>/);
assert(match, '缺少 <script id="core"> 数值内核');
const B = new Function(match[1] + '\nreturn BurgersCore;')();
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
  assert(Math.abs(a - b) <= tolerance, `${a} 与 ${b} 的差为 ${Math.abs(a - b)}`);
}

check('t=0 时特征线位置等于初始标记 ξ', () => {
  for (const xi of [-3, -0.4, 0, 1.2, 3]) close(B.charX(B.presets.compression.f, xi, 0), xi);
});
check('压缩正弦在 t<1 时特征映射单调', () => {
  for (let xi = -6; xi <= 6; xi += 0.03) assert(B.charSlope(B.presets.compression.df, xi, 0.8) > 0);
});
check('压缩正弦的最早交叠时刻为 t*=1', () => close(B.shockTime(B.presets.compression), 1, 1e-8));
check('非对称压缩的最早交叠时刻为 t*=1/1.7', () => close(B.shockTime(B.presets.asymmetric), 1 / 1.7, 1e-8));
check('线性稀疏初值不产生特征线交叠', () => assert.equal(B.shockTime(B.presets.expansion), Infinity));
check('特征线反演满足 x=ξ+t u₀(ξ)', () => {
  const p = B.presets.compression;
  for (const [x, t] of [[-1.4, 0.3], [0.4, 0.4], [2.1, 0.7]]) {
    const state = B.classicalAt(p, x, t);
    close(B.charX(p.f, state.xi, t), x, 1e-11);
    close(state.u, p.f(state.xi), 1e-11);
  }
});
check('对称压缩在激波形成前保持 u(0,t)=0', () => {
  const state = B.classicalAt(B.presets.compression, 0, 0.6);
  close(state.xi, 0, 1e-12);
  close(state.u, 0, 1e-12);
});
check('特征线交叠后不再返回单值古典解', () => {
  assert.equal(B.classicalAt(B.presets.compression, 0, 1.1), null);
});
check('t=0 的粘性激波极限恢复两侧初值', () => {
  close(B.exactViscous(-2, 0, 0.05, 1.5, -0.5), 1.5, 1e-12);
  close(B.exactViscous(2, 0, 0.05, 1.5, -0.5), -0.5, 1e-12);
});
check('t=0 的 Cole–Hopf 势函数与对数导数恢复阶梯初值', () => {
  const nu = 0.05, uL = 1.5, uR = -0.5, c = (uL + uR) / 2;
  close(B.logColeHopf(-1, 0, nu, uL, uR), -uL * -1 / (2 * nu), 1e-12);
  close(B.logColeHopf(1, 0, nu, uL, uR), -uR / (2 * nu), 1e-12);
  close(B.logColeHopf(0, 0, nu, uL, uR), 0, 1e-12);
  close(B.coleHopfLogDerivative(-1, 0, nu, uL, uR), -uL / (2 * nu), 1e-12);
  close(B.coleHopfLogDerivative(1, 0, nu, uL, uR), -uR / (2 * nu), 1e-12);
  close(B.coleHopfLogDerivative(0, 0, nu, uL, uR), -c / (2 * nu), 1e-12);
  const values = B.normalizedColeHopf(401, 0, nu, uL, uR);
  assert(values.every(Number.isFinite));
  close(Math.max(...values), 1, 1e-12);
  assert(Math.min(...values) >= 0);
});
check('粘性激波以 (uL+uR)/2 的速度平移', () => {
  const speed = (1.5 - 0.5) / 2;
  close(B.exactViscous(speed * 0.7, 0.7, 0.05, 1.5, -0.5), speed, 1e-12);
});
check('粘性激波解析解满足 Burgers PDE（差分残差）', () => {
  const nu = 0.07, uL = 1.5, uR = -0.5, h = 1e-4;
  const u = (x, t) => B.exactViscous(x, t, nu, uL, uR);
  let residual = 0;
  for (const [x, t] of [[-0.8, 0.2], [0.65, 0.5], [1.4, 0.9]]) {
    const ut = (u(x, t + h) - u(x, t - h)) / (2 * h);
    const ux = (u(x + h, t) - u(x - h, t)) / (2 * h);
    const uxx = (u(x + h, t) - 2 * u(x, t) + u(x - h, t)) / (h * h);
    residual = Math.max(residual, Math.abs(ut + u(x, t) * ux - nu * uxx));
  }
  assert(residual < 2e-6, `最大残差 ${residual}`);
});
check('压缩初值产生单调下降的粘性剖面', () => {
  let previous = Infinity;
  for (let x = -4; x <= 4; x += 0.02) {
    const value = B.exactViscous(x, 0.6, 0.04, 1.5, -0.5);
    assert(value <= previous + 1e-12);
    previous = value;
  }
});
check('Cole–Hopf 势函数满足 u=−2ν ∂x log φ', () => {
  const h = 1e-5, nu = 0.06, uL = 1.5, uR = -0.5;
  for (const [x, t] of [[-1.1, 0.3], [0.2, 0.7], [1.3, 0.4]]) {
    const derivative = (B.logColeHopf(x + h, t, nu, uL, uR) - B.logColeHopf(x - h, t, nu, uL, uR)) / (2 * h);
    close(-2 * nu * derivative, B.exactViscous(x, t, nu, uL, uR), 2e-8);
  }
});
check('归一化 Cole–Hopf 势函数有限且最大值为 1', () => {
  const values = B.normalizedColeHopf(401, 0.5, 0.04, 1.5, -0.5);
  assert(values.every(Number.isFinite));
  close(Math.max(...values), 1, 1e-12);
  assert(Math.min(...values) >= 0);
});
check('Godunov 通量覆盖激波、稀疏波和跨零情形', () => {
  close(B.godunovFlux(2, 1), 2);
  close(B.godunovFlux(-1, -2), 2);
  close(B.godunovFlux(1, 2), 0.5);
  close(B.godunovFlux(-2, -1), 0.5);
  close(B.godunovFlux(-1, 1), 0);
});
check('常状态在有限体积格式中保持不变', () => {
  const u = new Float64Array(30).fill(0.7);
  const next = B.fvStep(u, 0.2, 0.01, 0.03, 0.7, 0.7);
  assert([...next].every(value => Math.abs(value - 0.7) < 1e-14));
});
check('有限体积解在 CFL 约束下保持有界', () => {
  const result = B.solveViscous({ N: 80, nu: 0.05, uL: 1.5, uR: -0.5, t: 0.7, L: 5 });
  assert(result.u.every(value => value >= -0.500001 && value <= 1.500001));
  assert(result.cfl <= 0.450001);
});
check('有限体积在界面参数极值下满足联合稳定性并有界', () => {
  for (const nu of [0.005, 0.05, 0.2]) {
    for (const t of [0.05, 0.7, 1.2]) {
      for (const N of [40, 80, 160]) {
        const result = B.solveViscous({ N, nu, uL: 1.5, uR: -0.5, t, L: 5 });
        assert(result.u.every(Number.isFinite), `N=${N}, ν=${nu}, t=${t} 出现非有限值`);
        assert(result.u.every(value => value >= -0.500001 && value <= 1.500001), `N=${N}, ν=${nu}, t=${t} 越过初值范围`);
        const dx = 10 / N;
        assert(result.cfl + 2 * nu * result.dt / (dx * dx) <= 0.900001, `N=${N}, ν=${nu}, t=${t} 违反联合稳定性约束`);
      }
    }
  }
});
check('有限体积 L¹ 误差随网格加密单调下降', () => {
  const errors = [40, 80, 160].map(N => B.l1Error(B.solveViscous({ N, nu: 0.05, uL: 1.5, uR: -0.5, t: 0.7, L: 5 }), 0.05, 1.5, -0.5));
  assert(errors[0] > errors[1] && errors[1] > errors[2], `误差序列 ${errors}`);
  assert(errors[2] < errors[0] * 0.7, `粗网格误差 ${errors[0]}，细网格误差 ${errors[2]}`);
});
check('单文件页面包含全部实验控件且无外部脚本依赖', () => {
  assert(html.includes('lang="zh-CN"'));
  assert(!/<script[^>]+src=/i.test(html));
  for (const id of ['b1-profile', 'b1-time', 'b1-xi', 'b1-play', 'b1-u', 'b1-xt', 'b2-nu', 'b2-time', 'b2-preset', 'b2-u', 'b2-phi', 'b3-nu', 'b3-time', 'b3-u', 'b3-err']) {
    assert(html.includes(`id="${id}"`), `缺少控件或画布 ${id}`);
  }
});
check('专题已接入根目录与总 README', () => {
  const root = fs.readFileSync(path.resolve(topicDir, '../..', 'index.html'), 'utf8');
  const readme = fs.readFileSync(path.resolve(topicDir, '../..', 'README.md'), 'utf8');
  assert(root.includes('topics/burgers-equation/index.html'));
  assert(root.includes('id="nonlinear"'));
  assert(readme.includes('topics/burgers-equation/README.md'), 'README 未链接本专题说明');
  // 不写死专题总数，也不依赖表格排版：README 声明的收录数、专题总表中链接到的专题说明数、
  // topics/ 下的专题目录数与根目录卡片数四者一致，且不少于 10
  const declared = Number((readme.match(/收录\s*\**\s*(\d+)\s*个专题/) || [])[1]);
  const linked = new Set([...readme.matchAll(/^\|.*\]\(topics\/([a-z0-9-]+)\/README\.md\)/gm)].map((m) => m[1])).size;
  const topicsRoot = path.resolve(topicDir, '..');
  const dirs = fs.readdirSync(topicsRoot).filter((d) => fs.existsSync(path.join(topicsRoot, d, 'index.html'))).length;
  assert(declared >= 10, 'README 未声明收录数');
  assert.equal(linked, declared, 'README 声明的收录数与专题总表行数不一致');
  assert.equal(dirs, declared, 'topics/ 专题目录数与 README 收录数不一致');
  const cards = (root.match(/<article class="card"/g) || []).length;
  assert.equal(cards, declared, '根目录卡片数与 README 收录数不一致');
});
check('README（中英）、根目录与首屏图里写死的专题数、分类数和离线数彼此一致', () => {
  const repo = path.resolve(topicDir, '../..');
  const read = (p) => fs.readFileSync(path.join(repo, p), 'utf8');
  const root = read('index.html'), zh = read('README.md'), en = read('README.en.md'), hero = read('docs/assets/hero-preview.svg');
  const n = (root.match(/<article class="card"/g) || []).length;
  const all = (text, re) => [...text.matchAll(re)].map((m) => Number(m[1]));
  // 1) 总数：所有 "N 个专题" / "N topics" / 徽章数字 / 首页静态计数
  const totals = [
    ...all(zh, /(\d+)\s*\**\s*个专题/g), ...all(en, /(\d+)\s*\**\s*topics\b/g), ...all(hero, /(\d+)\s*个专题/g),
    ...all(zh, /badge\/%E4%B8%93%E9%A2%98-(\d+)-/g), ...all(en, /badge\/topics-(\d+)-/g),
    ...all(root, /id="topic-count">(\d+)</g),
  ];
  assert(totals.length >= 12, '找到的总数声明太少：' + totals.length);
  totals.forEach((v) => assert.equal(v, n, '某处写的专题总数为 ' + v + '，实际卡片数 ' + n));
  // 2) 分类：根目录 6 个分类的卡片数 = README 分类小标题里的数字 = 该小节表格行数 = 首页静态分组计数
  const ids = ['hyperbolic', 'parabolic', 'elliptic', 'nonlinear', 'analysis', 'numerical'];
  const bounds = ids.map((id) => root.indexOf(`id="${id}"`)).concat(root.indexOf('id="no-results"'));
  const perCat = ids.map((_, i) => (root.slice(bounds[i], bounds[i + 1]).match(/<article class="card"/g) || []).length);
  const staticCat = ids.map((_, i) => Number((root.slice(bounds[i], bounds[i + 1]).match(/class="group-count">(\d+) 个专题/) || [])[1]));
  assert.deepEqual(staticCat, perCat, '首页静态分组计数与卡片数不一致');
  for (const [text, re] of [[zh, /^### .*（(\d+)）\s*$/gm], [en, /^### .*\((\d+)\)\s*$/gm]]) {
    const heads = [...text.matchAll(re)];
    assert.deepEqual(heads.map((m) => Number(m[1])), perCat, 'README 分类小标题的数字与首页分类卡片数不一致');
    heads.forEach((m, i) => {
      const end = i + 1 < heads.length ? heads[i + 1].index : text.indexOf('\n---', m.index);
      const rows = (text.slice(m.index, end).match(/^\|.*\]\(topics\/[a-z0-9-]+\/README\.md\)/gm) || []).length;
      assert.equal(rows, perCat[i], '"' + m[0].trim() + '" 小节的表格行数为 ' + rows);
    });
  }
  const svgCats = all(hero, /<text[^>]*font-weight="700"[^>]*>(\d+)<\/text>/g);
  assert.deepEqual(svgCats, perCat, '首屏图里各分类的数字与首页不一致');
  // 3) 离线数：徽章 "离线可用 a / b" 中 b = 总数，a = 总数 − 总表里标 🌐 的专题数
  const online = (zh.match(/^\|.*🌐.*\]\(topics\//gm) || []).length;
  for (const [text, re] of [[zh, /%E7%A6%BB%E7%BA%BF%E5%8F%AF%E7%94%A8-(\d+)%20%2F%20(\d+)-/], [en, /badge\/offline-(\d+)%20%2F%20(\d+)-/]]) {
    const m = text.match(re);
    assert(m, '缺少离线徽章');
    assert.deepEqual([Number(m[1]), Number(m[2])], [n - online, n], '离线徽章与 🌐 标注不一致');
  }
});

const failed = results.length - passed;
console.log(`\n${passed} 项通过，${failed} 项失败`);
process.exit(failed ? 1 : 0);
