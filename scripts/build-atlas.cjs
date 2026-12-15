// Builds the entire site without npm packages, a framework or a network.
const { readFileSync, writeFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
const { root, topics, bySlug, groups, read } = require('../site/common.cjs');
const { wrapLesson, strip } = require('../site/frame.cjs');
const { build } = require('../site/chemistry/template.cjs');
const { home, routes } = require('../site/home.cjs');
const { notes, sourceNotes } = require('../site/chemistry/docs.cjs');

const check = process.argv.includes('--check');
let files = 0;
function output(file, text) {
  const path = join(root, file);
  const previous = existsSync(path) ? readFileSync(path, 'utf8').replaceAll('\r\n', '\n') : null;
  if (check) assert(previous === text, file + ' is stale. Run npm run build.');
  else if (previous !== text) writeFileSync(path, text);
  files++;
}
assert.equal(new Set(topics.map((t) => t.slug)).size, topics.length);
assert.equal(new Set(topics.map((t) => t.code)).size, topics.length);
for (const [, , chain] of routes) for (const id of chain.split(' ')) assert(bySlug[id], id);
for (const t of topics) {
  const folder = 'topics/' + t.slug;
  const chemical = t.group === 'chemistry';
  assert.equal(new Set(t.related).size, 3, t.slug);
  for (const s of t.related) assert(bySlug[s] && s !== t.slug, t.slug + ' → ' + s);
  let page;
  if (chemical) {
    page = build(t);
    output(folder + '/README.md', notes(t));
    output(folder + '/source/README.md', sourceNotes(t));
  } else {
    // Existing single-file lessons are hand-maintained or use a subject-specific
    // generator. Only the three marked blocks are owned by this final pass.
    const original = read(folder + '/index.html');
    page = strip(original);
    assert(page.includes('<body>') && !page.includes('<!-- atlas:'), folder + ' damaged build markers');
  }
  const wrapped = wrapLesson(page, t.slug);
  assert(strip(wrapped) === page && wrapped.includes('id="pv-finder"'), t.slug);
  output(folder + '/index.html', wrapped);
}
output('index.html', home());
output('docs/assets/logo.svg', require('../site/common.cjs').logo);
output('studio/index.html', require('../site/studio/template.cjs').build());

// Keep the existing vector overview usable in both READMEs and old links.
const path = 'docs/assets/hero-preview.svg';
const bars = groups
  .map((g, i) => {
    const y = 141 + 25 * i,
      width = g.items.length * 11;
    return `    <text x="772" y="${y}" font-size="12.5" fill="#cfdbe8">${g.name}</text>
    <rect x="944" y="${y - 11}" width="${width}" height="13" rx="6" fill="${i === 0 ? '#73e0c4' : '#67b7ff'}" fill-opacity="0.85"/>
    <text x="${952 + width}" y="${y}" font-size="12" fill="#eaf2fb">${g.items.length}</text>`;
  })
  .join('\n');
const graphic = read(path)
  .replace(/\d+ 类 \d+ 个专题的目录/, groups.length + ' 类 ' + topics.length + ' 个专题的目录')
  .replace(/\d+ 个专题 · \d+ 个分类/, topics.length + ' 个专题 · ' + groups.length + ' 个分类')
  .replace(/\d+ 个脚本全部通过 ✓/, topics.length + ' 个专题核验脚本')
  .replace(/\d+ 个专题核验脚本/, topics.length + ' 个专题核验脚本')
  .replace(
    /(<line x1="772" y1="120".*?\/>)[\s\S]*?(?=    <!-- RIGHT 2:)/,
    (_, line) => line + '\n' + bars + '\n\n'
  );
output(path, graphic);
console.log(
  `${check ? 'Checked' : 'Built'} ${files} files · ${topics.length} offline lessons · ${groups.length} groups`
);
