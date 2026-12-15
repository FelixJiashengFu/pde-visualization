module.exports = function orbitals({ lin, trap, range, choice, plot, line, fmt }) {
  const states = [
    ['1s', 1, 0],
    ['2s', 2, 0],
    ['2pᶻ', 2, 1],
    ['3s', 3, 0],
    ['3pᶻ', 3, 1],
    ['3d · z²', 3, 2],
    ['3d · xz', 3, 2],
    ['4f · z³', 4, 3],
    ['4f · z(3x² − z²)', 4, 3],
  ];
  const controls = [
    choice(
      'orbital',
      '实轨道',
      states.map((s) => s[0]),
      6
    ),
    choice('view', '显示量', ['波函数 ψ', '概率密度 |ψ|²']),
    range('Z', '核电荷数 Z', '', 1, 6, 1, 1),
    range('angle', '截面内旋转', '°', 0, 180, 1, 0),
    range('zoom', '视野倍率', '×', 0.6, 2.2, 0.05, 1.3),
  ];
  function factorial(n) {
    return n > 1 ? n * factorial(n - 1) : 1;
  }
  function radial(n, l, Z) {
    const scale = (2 * Z) / n,
      k = n - l - 1,
      alpha = 2 * l + 1;
    const A = Math.sqrt((scale ** 3 * factorial(k)) / (2 * n * factorial(n + l)));
    return (r) => {
      const rho = r * scale;
      let low = 1,
        high = 1 + alpha - rho;
      for (let i = 2; i <= k; i++) {
        const next = ((2 * i - 1 + alpha - rho) * high - (i - 1 + alpha) * low) / i;
        low = high;
        high = next;
      }
      return A * Math.exp(-rho / 2) * rho ** l * (k === 0 ? 1 : high);
    };
  }
  // Arguments x,z are direction cosines (unit sphere); the plotted plane is y=0.
  function angular(orbital, x, z) {
    const l = states[orbital][2],
      norm = 1 / Math.sqrt(4 * Math.PI);
    if (l === 0) return norm;
    if (l === 1) return norm * Math.sqrt(3) * z;
    if (l === 2)
      return norm * Math.sqrt(5) * (orbital === 5 ? (3 * z * z - 1) / 2 : Math.sqrt(3) * x * z);
    return orbital === 7
      ? (norm * Math.sqrt(7) * (5 * z ** 3 - 3 * z)) / 2
      : norm * Math.sqrt(35 / 8) * z * (3 * x * x - z * z);
  }
  function section({ orbital, Z, angle, view, zoom }, size = 221) {
    const [, n, l] = states[orbital],
      R = radial(n, l, Z),
      extent = (2.55 * n * n) / (Z * zoom);
    const theta = (angle * Math.PI) / 180,
      c = Math.cos(theta),
      s = Math.sin(theta);
    const values = new Float64Array(size * size);
    let max = 0;
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const x = extent * ((2 * i) / (size - 1) - 1),
          z = extent * (1 - (2 * j) / (size - 1)),
          r = Math.sqrt(x * x + z * z);
        const psi = R(r) * angular(orbital, (x * c + z * s) / (r || 1), (z * c - x * s) / (r || 1));
        const val = view ? psi * psi : psi;
        values[j * size + i] = val;
        max = Math.max(max, Math.abs(val));
      }
    return {
      size,
      values,
      min: view ? 0 : -max,
      max,
      domain: [-extent, extent],
      power: view ? 0.3 : 0.6,
      label: view ? '|ψ|² / a₀⁻³' : 'ψ / a₀⁻³ᐟ²',
      palette: view ? 'density' : 'phase',
    };
  }
  function solve(p) {
    const { orbital, Z } = p,
      [name, n, l] = states[orbital],
      R = radial(n, l, Z);
    const r = lin(0, (16 * n * n) / Z, 12801),
      P = r.map((u) => (u * R(u)) ** 2),
      mean = trap(
        r,
        P.map((v, i) => v * r[i])
      );
    const norm = trap(r, P),
      end = 2401;
    return {
      primary: plot(name + ' · 过核截面', '横坐标 / a₀', '纵坐标 / a₀', [], { field: section(p) }),
      secondary: plot(
        '半径区间内的概率',
        '半径 r / a₀',
        '径向概率密度 / a₀⁻¹',
        [line('r² |R|²', r.slice(0, end), P.slice(0, end))],
        { cursor: mean, zero: true }
      ),
      metrics: [
        ['能量', (-13.605693 * Z * Z) / (n * n), 'eV'],
        ['平均半径', mean, 'a₀'],
        ['径向节点', n - l - 1, '个'],
        ['角向节点', l, '个'],
      ],
      check: [
        '径向归一化偏差',
        Math.abs(norm - 1),
        '',
        '在 0 到 16n²a₀/Z 上积分 r²|R|²。实球谐函数在完整立体角上的平方积分为 1。',
      ],
      note: `此态 n = ${n}，ℓ = ${l}。${p.view ? '平方后正负号消失，节面仍然可见。' : '青色和琥珀色区分波函数的正负号，与电荷无关。'} 平均半径的理论值为 ${fmt((3 * n * n - l * (l + 1)) / (2 * Z))} a₀。`,
      raw: { norm, mean, n, l },
    };
  }
  return {
    controls,
    sweep: 'angle',
    presets: [
      ['3d · xz', {}],
      ['2s 径向节点', { orbital: 1, zoom: 1 }],
      ['2p 密度', { orbital: 2, view: 1 }],
      ['4f 六瓣', { orbital: 8, angle: 12 }],
    ],
    solve,
    radial,
    angular,
    section,
    states,
  };
};
