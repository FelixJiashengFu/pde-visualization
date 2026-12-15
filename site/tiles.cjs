// Small, axis-free diagrams for navigation only. Quantitative plots and
// standalone previews live in each lesson. No third-party image service.
const { model } = require('./chemistry/template.cjs');
const math = require('./chemistry/math.cjs')();
const { lin } = math;
const inks = ['#5ae2cc', '#ffb973', '#90bfff', '#dfa8ff'];
const num = (v) => String(+v.toFixed(1));
function tile(t) {
  let artwork = '';
  const id = 'ink-' + t.code;
  const xy = (x, y) => num(x) + ',' + num(y);
  const path = (points, ink = 0, width = 1.7, opacity = 1, dash = '', fill = 'none') => {
    artwork += `<path d="M${points.join(' ')}" stroke="${inks[ink]}" stroke-width="${width}" opacity="${num(opacity)}"${dash ? ' stroke-dasharray="' + dash + '"' : ''} fill="${fill}"/>`;
  };
  const trace = (fn, color, width, alpha, dash, n = 121) =>
    path(
      lin(0, 1, n).map((x) => xy(336 * x, fn(x))),
      color,
      width,
      alpha,
      dash
    );
  const circle = (x, y, r, color = 0, fill = 'none', opacity = 0.8) => {
    artwork += `<circle cx="${num(x)}" cy="${num(y)}" r="${num(r)}" stroke="${inks[color]}" fill="${fill}" opacity="${num(opacity)}"/>`;
  };
  const sin = Math.sin,
    cos = Math.cos,
    exp = Math.exp,
    pi = Math.PI;
  const bell = (x, m, s) => exp(-((x - m) ** 2) / (s * s));
  const curve = (n, fn) => lin(0, 1, n).map(fn);
  if (t.group === 'chemistry') {
    const m = model(t)(math),
      p = Object.fromEntries(m.controls.map((c) => [c.key, c.value]));
    const { primary: q } = m.solve(p);
    if (q.field && t.slug === 'cahn-hilliard') {
      const { size, values } = q.field;
      for (let j = 0; j < 24; j++) {
        const profile = curve(size, (x, i) => xy(x * 336, 10 + j * 4.9 - 9 * values[j * size * 2 + i]));
        path([...profile, '336,140', '0,140'], j < 12 ? 0 : 2, 1, 0.65, '', '#0c1b27');
      }
    } else if (q.field) {
      // Iso-amplitude contours for the displayed xz plane of the 3d orbital.
      const { radial, angular } = m,
        R = radial(3, 2, 1);
      const peak = R(6) * angular(6, Math.SQRT1_2, Math.SQRT1_2);
      for (let j = 0; j < 4; j++)
        for (let n = 1; n <= 8; n++) {
          const fraction = n / 9,
            lo = math.bisect((r) => R(r) - fraction * R(6), 0, 6),
            hi = math.bisect((r) => R(r) - fraction * R(6), 6, 42);
          const profile = curve(66, (u, i) => {
            const r = lo + (hi - lo) * Math.sin(pi * u) ** 2;
            const theta =
              (j * pi) / 2 +
              pi / 4 +
              (i < 33 ? 1 : -1) *
                0.5 *
                Math.acos(
                  Math.min(1, (fraction * peak) / (R(r) * angular(6, Math.SQRT1_2, Math.SQRT1_2)))
                );
            return xy(168 + 5.8 * r * cos(theta), 66 + 5.8 * r * sin(theta));
          });
          path(profile, j % 2, 1, 0.3 + n * 0.08, '', inks[j % 2] + '15');
        }
    } else {
      const xx = q.lines.flatMap((l) => l.x),
        yy = q.lines.flatMap((l) => l.y);
      const [left, right] = q.x || [Math.min(...xx), Math.max(...xx)];
      const [low, high] = q.y || [Math.min(0, ...yy), Math.max(...yy)];
      const x = (u) => 12 + (312 * (u - left)) / (right - left);
      const y = (u) => 112 - (92 * (u - low)) / (high - low || 1);
      q.lines.forEach((s, i) => {
        let points = [];
        for (let k = 0; k < s.x.length; k += Math.max(1, Math.floor(s.x.length / 150)))
          points.push(xy(x(s.x[k]), y(s.y[k])));
        points.push(xy(x(s.x.at(-1)), y(s.y.at(-1))));
        if (i === 0 && low === 0 && !q.segments)
          artwork += `<path d="M${points.join(' ')} L324,112 12,112Z" fill="url(#${id})"/>`;
        path(points, i, i === 0 ? 2.4 : 1.8, 1, s.dash ? '5 5' : '');
      });
      if (q.segments)
        for (const s of q.segments)
          path([xy(x(s.from), y(s.y)), xy(x(s.to), y(s.y))], 2, s.active ? 2 : 1, s.active ? 1 : 0.6);
      if (q.cursor !== undefined && q.cursor >= left && q.cursor <= right) {
        const u = x(q.cursor);
        path([xy(u, 16), xy(u, 118)], 2, 1, 0.65, '3 4');
      }
      if (q.point) circle(x(q.point[0]), y(q.point[1]), 3, 0, 'white', 1);
      if (q.disc) for (let i = 0; i <= 7; i++) circle(81, 54, 4 + i * 3, 0, 'none', 0.25 + 0.095 * i);
    }
  } else
    switch (t.slug) {
      case 'damped-wave':
        for (let j = 0; j < 9; j++)
          trace(
            (x) => 66 - 45 * exp(-0.15 * j) * sin(4 * pi * x) * cos(0.38 * j),
            j > 4 ? 1 : 0,
            j === 0 ? 2.3 : 1,
            0.95 - 0.08 * j
          );
        break;
      case 'maxwell-euler':
        trace((x) => 64 + 40 * sin(10 * pi * x) * bell(x, 0.5, 0.27), 0, 2.5);
        trace((x) => 64 + 40 * cos(10 * pi * x) * bell(x, 0.5, 0.27), 1, 1.6);
        break;
      case 'wave-dalembert':
        for (let k = -1; k <= 1; k++)
          trace(
            (x) => 105 - (k ? 51 : 82) * bell(x, 0.5 + k * 0.245, 0.104),
            k === 1 ? 1 : k === 0 ? 2 : 0,
            k ? 2.6 : 1.3,
            k ? 1 : 0.7,
            k ? '' : '4 4'
          );
        break;
      case 'circle-drum':
        for (let k = 0; k < 12; k++) {
          const a = (pi * k) / 6;
          const petal = curve(60, (u) =>
            xy(
              168 + (12 + 31 * sin(pi * u) ** 0.7) * cos(a + (u - 0.5) * 0.48),
              65 + (12 + 31 * sin(pi * u) ** 0.7) * sin(a + (u - 0.5) * 0.48)
            )
          );
          path(petal, k % 2, 1, 0.9, '', inks[k % 2] + '49');
        }
        [10, 47, 57].forEach((r) => circle(168, 65, r, 2));
        break;
      case 'first-order-characteristics':
        for (let i = 0; i <= 20; i++)
          path(
            [xy(i * 18 - 15, 122), xy(i * 18 - 15 + 53 * sin(i * 0.47), 9)],
            i < 10 ? 0 : 1,
            1.2,
            0.84
          );
        break;
      case 'wave-huygens':
        for (let j = 0; j < 9; j++) circle(168, 66, 8 + j * 6, j % 2 ? 2 : 0, 'none', 0.95 - j * 0.055);
        [0, 1, 2, 3, 4, 5].forEach((j) => {
          circle(168 + 48 * cos((pi * j) / 3), 66 + 48 * sin((pi * j) / 3), 12, 1);
        });
        break;
      case 'heat-equation':
        for (let i = 0; i < 10; i++)
          trace(
            (x) => 114 - (100 / Math.sqrt(1 + i)) * bell(x, 0.5, 0.095 * Math.sqrt(i + 1)),
            i < 1 ? 1 : 0,
            1.6,
            1 - i * 0.066
          );
        break;
      case 'fisher-kpp':
        for (let i = 0; i < 7; i++)
          trace(
            (x) => 110 - 88 / (1 + exp((x - 0.145 - i * 0.112) * 32)),
            i < 5 ? 0 : 1,
            1.8,
            0.36 + i * 0.1
          );
        break;
      case 'heat-reflection-duhamel':
        trace((x) => 68 - 48 * (bell(x, 0.72, 0.15) - bell(x, 0.28, 0.15)), 0, 2.5);
        trace((x) => 68 - 48 * (bell(x, 0.72, 0.15) + bell(x, 0.28, 0.15)), 1, 1.5, 0.9, '6 4');
        path(['168,5', '168,125'], 2, 1, 0.8, '3 3');
        break;
      case 'laplace-rectangles-cuboids':
        for (let i = 0; i < 13; i++)
          trace((x) => 64 + i * 3.5 - 49 * sin(2 * pi * x) * exp(-0.22 * i), i % 4 ? 0 : 2, 1.4, 0.9);
        break;
      case 'harmonic-functions':
        for (let i = 1; i <= 8; i++)
          circle(168 + (54 * (i - 1)) / 8, 65, (54 * (9 - i)) / 8, i % 3 ? 0 : 2);
        circle(222, 65, 3, 1, inks[1]);
        break;
      case 'hopf-maximum-principle':
        for (let i = 1; i <= 6; i++)
          trace((x) => 110 - 93 * exp(-i * ((x - 0.5) * 2) ** 2), i === 1 ? 1 : 0, 1.5, 1 - i * 0.06);
        break;
      case 'poisson-green':
        for (let sign of [-1, 1])
          for (let i = 0; i < 8; i++)
            circle(168 + sign * (40 + i * 2), 66, 4 + i * 6, sign === 1 ? 0 : 1, 'none', 1 - i * 0.08);
        path(['168,5', '168,127'], 2, 1, 0.8, '3 3');
        break;
      case 'weak-solutions-sobolev':
        trace((x) => 105 - 80 * sin(pi * x), 0, 2.4);
        for (const n of [2, 4, 8])
          path(
            curve(n + 1, (x) => xy(x * 336, 105 - 80 * sin(pi * x))),
            1,
            1.5,
            0.75
          );
        for (let i = 1; i < 8; i++) circle(42 * i, 105 - 80 * sin((pi * i) / 8), 2.5, 1, inks[1]);
        break;
      case 'burgers-equation':
        for (let i = 1; i <= 6; i++)
          trace(
            (x) => 65 + 43 * Math.tanh(i * i * 1.8 * (x - 0.5)),
            i === 6 ? 1 : 0,
            1.6,
            0.5 + i * 0.08
          );
        break;
      case 'kdv-soliton':
        for (let j = 0; j < 9; j++)
          trace(
            (x) =>
              112 -
              j * 5 -
              55 / Math.cosh(17 * (x - 0.18 - 0.07 * j)) ** 2 -
              22 / Math.cosh(11 * (x - 0.52 - 0.024 * j)) ** 2,
            j === 4 ? 1 : 0,
            1.5,
            0.48 + j * 0.05
          );
        break;
      case 'turing-patterns':
        for (let i = 0; i < 12; i++)
          for (let j = 0; j < 5; j++) {
            const x = 12 + 28 * i + 6 * sin(i * 22 + j),
              y = 10 + 27 * j + 6 * cos(j * 2 + i);
            circle(x, y, 6 + 2 * sin(i + j), 0, inks[0] + '56', 0.75);
            circle(x, y, 2 + sin(i + j), 0, inks[0], 0.97);
          }
        break;
      case 'power-series-radius':
        for (const r of [16, 29, 42, 55]) circle(168, 66, r, 0);
        for (let i = 0; i < 7; i++)
          path(
            ['168,66', xy(168 + 55 * cos((pi * 2 * i) / 7), 66 + 55 * sin((pi * 2 * i) / 7))],
            2,
            1,
            0.7
          );
        circle(196, 32, 3, 1, inks[1], 1);
        break;
      case 'fourier-series':
        for (const n of [1, 4, 18])
          trace(
            (x) => {
              let s = 0;
              for (let k = 1; k < 2 * n; k += 2) s += sin(4 * pi * x * k) / k;
              return 66 - 41 * s;
            },
            n === 18 ? 0 : n === 4 ? 1 : 2,
            n === 18 ? 2 : 1.1,
            n === 18 ? 1 : 0.7,
            '',
            280
          );
        break;
      case 'laplace-iterative':
        for (const k of [1, 2, 9])
          trace((x) => Math.min(115, 17 + 100 * k * x), k === 1 ? 2 : k === 2 ? 0 : 1, 2.1);
        break;
      case 'numerical-schemes':
        for (const r of [0.24, 0.44, 0.5, 0.7])
          trace(
            (x) => 110 - 66 * Math.abs(1 - 4 * r * sin((pi * x) / 2) ** 2),
            r > 0.5 ? 1 : 0,
            1.9,
            0.9
          );
        path(['0,44', '336,44'], 2, 1, 0.7, '4 5');
        break;
      default:
        throw new Error('Missing diagram ' + t.slug);
    }
  return `<svg class="tile" aria-hidden="true" viewBox="0 0 336 132" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#58edd0" stop-opacity=".23"/><stop offset="1" stop-color="#58edd0" stop-opacity=".01"/></linearGradient></defs>
    ${artwork}</svg>`;
}
module.exports = tile;
