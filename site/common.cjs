const fs = require('node:fs');
const path = require('node:path');
const groups = require('./catalog.json');
const topics = groups.flatMap((group) =>
  group.items.map((item, i) => ({
    ...item,
    group: group.id,
    category: group.label,
    code: group.prefix + String(i + 1).padStart(2, '0'),
  }))
);
const bySlug = Object.fromEntries(topics.map((t) => [t.slug, t]));
const chemistry = topics.filter((t) => t.group === 'chemistry');
const root = path.resolve(__dirname, '..');
const repo = 'https://github.com/FelixJiashengFu/pde-visualization';
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n', '\n');
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const inline = (s) => s.replace(/<\/script/gi, '<\\/script');
const symbol = {
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  back: 'M20 12H4m6-6-6 6 6 6',
  external: 'M6 18 18 6M7 6h11v11',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  close: 'M5 5l14 14M5 19 19 5',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  search: 'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  bookmark: 'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z',
  flask: 'M9 3h6M10 3v7l-6 9q-.8 2 1.5 2h13q2.3 0 1.5-2l-6-9V3M8 14h8',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1',
  route: 'M4 7a2 2 0 1 0 0-4 2 2 0 1 0 0 4M6 5h11a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h13m-3-3 3 3-3 3',
  reset: 'M4 4v6h6M4 10a8.3 8.3 0 1 1 1 7',
  pin: 'm15 3 6 6-3 .5-4.5 5 .4 3L7 11l3-.2 5-5zM3 21l7-7',
  play: 'M6 4v16l13-8z',
  pause: 'M8 5v14m8-14v14',
  link: 'M10 8l2-2a5 5 0 0 1 7 7l-3 3m-2 0-2 2a5 5 0 0 1-7-7l3-3m1 7 6-6',
  check: 'M4 12l5 5L20 6',
  book: 'M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  clock: 'M12 3a9 9 0 1 0 .001 0M12 7v5l4 2',
  slider: 'M4 6h9m4 0h3M4 18h3m4 0h9M13 4h4v4h-4zM7 16h4v4H7z',
};
function icon(name) {
  if (!symbol[name]) throw new Error('Unknown icon ' + name);
  return `<svg class="pv-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${symbol[name]}"/></svg>`;
}
const emblem = `<svg viewBox="0 0 40 38" fill="none" width="38" height="36" aria-hidden="true"><g stroke="currentColor" stroke-linecap="round" stroke-width="2.4">${[0, 1, 2, 3].map((i) => `<path d="M2 ${15 + i * 5}C11 ${15 + i * 5} 10 ${3 + i * 5} 18 ${3 + i * 5}S25 ${24 + i * 3} 38 ${10 + i * 5}" opacity="${1 - i * 0.16}"/>`).join('')}</g></svg>`;
const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" role="img" aria-label="PDE Visualization">
  <rect width="48" height="48" rx="10" fill="#091722"/>
  <g transform="translate(4 5)" fill="none">${emblem.slice(emblem.indexOf('<g'), -6).replace('currentColor', '#60e6cf')}</g>
</svg>
`;
const favicon = '<link rel="icon" href="data:image/svg+xml,' + encodeURIComponent(logo) + '">';
const brand = (href) =>
  `<a class="pv-brand" href="${href}" aria-label="PDE Visualization 首页">${emblem}<span>PDE <small>Visualization</small></span></a>`;
const favorite = (t) =>
  `<button type="button" class="pv-favorite" data-save="${t.slug}" aria-pressed="false" aria-label="收藏${esc(t.title)}" title="收藏专题">${icon('bookmark')}</button>`;
module.exports = {
  groups,
  topics,
  chemistry,
  bySlug,
  root,
  repo,
  read,
  esc,
  inline,
  icon,
  brand,
  favorite,
  emblem,
  logo,
  favicon,
};
