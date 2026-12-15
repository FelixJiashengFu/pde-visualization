import frame from '../site/frame.cjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const topicRoot = join(root, 'topics');
const topics = readdirSync(topicRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();
const topicSet = new Set(topics);
const commands = process.argv.slice(2);
const allowed = ['--math', '--site', '--build'];
const read = (path) => readFileSync(join(root, path), 'utf8');
const matches = (text, pattern) => [...text.matchAll(pattern)].map((match) => match[1]);

assert(commands.every((command) => allowed.includes(command)), 'Usage: node scripts/verify.mjs [--math] [--site] [--build]');
assert(topics.length > 0, 'topics/ 中至少应有一个专题');

function attr(attributes, name) {
  return attributes.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1] ?? '';
}

function verifyNavigation(file) {
  const html = read(file).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const from = join(root,file);
  for (const [,href] of html.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/gi)) {
    if (/^(https?:|mailto:)/i.test(href)) continue;
    const [path,hash] = href.split('#');
    const clean = decodeURIComponent(path.split('?')[0]);
    const target = clean ? resolve(dirname(from),clean) : from;
    assert(target.startsWith(resolve(root)+sep) && statSync(target,{throwIfNoEntry:false}),
      file+' 链接指向不存在的文件 '+href);
    if (hash && target.endsWith('.html')) {
      const destination = target===from ? html : readFileSync(target,'utf8');
      assert(destination.includes('id="'+hash+'"'),file+' 链接锚点不存在 '+href);
    }
  }
}

function verifySite() {
  const catalog = read('index.html');
  const groups = [...catalog.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/gi)]
    .filter(([, attrs]) => attr(attrs, 'class').split(/\s+/).includes('group'));
  const registered = new Set();
  const categories = new Set();

  for (const [, attrs, content] of groups) {
    const id = attr(attrs, 'id');
    assert(id && !categories.has(id), `首页分类 ID 缺失或重复：${id}`);
    categories.add(id);
    assert(catalog.includes(`href="#${id}"`), `首页导航缺少分类 #${id}`);
    const cards = [...content.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/gi)]
      .filter(([, attrs]) => attr(attrs, 'class').split(/\s+/).includes('card'));
    const count = Number(content.match(/class="group-count"[^>]*>\s*(\d+)/)?.[1]);
    assert.equal(count, cards.length, `首页静态分类计数 #${id}`);

    for (const [, attrs, card] of cards) {
      const links = matches(card, /<a\b([^>]*)>/gi)
        .filter((attrs) => !/(?:^|\s)download(?:\s|=|$)/i.test(attrs))
        .map((attrs) => attr(attrs, 'href').match(/^topics\/([a-z0-9-]+)\/index\.html$/)?.[1])
        .filter(Boolean);
      assert.equal(links.length, 1, `#${id} 的每张卡片需要一条专题入口链接`);
      const [slug] = links;
      assert(topicSet.has(slug), `找不到专题：${slug}`);
      assert(!registered.has(slug), `专题卡片重复：${slug}`);
      registered.add(slug);
      assert(attr(attrs, 'data-search').trim(), `缺少专题搜索关键词：${slug}`);
      assert(card.includes(`href="topics/${slug}/README.md"`), `缺少专题说明链接：${slug}`);
      assert(card.includes(`src="topics/${slug}/preview.png"`), `缺少专题预览图：${slug}`);
    }
  }

  assert.deepEqual(registered, topicSet, '首页应登记每个专题且只登记一次');
  assert.equal(Number(catalog.match(/id="topic-count"[^>]*>\s*(\d+)/)?.[1]), topics.length, '首页静态专题总数');
  for (const slug of topics) {
    for (const file of ['index.html', 'README.md', 'preview.png', 'source/README.md', 'source/verify.cjs']) {
      const path = join(topicRoot, slug, file);
      assert(statSync(path, { throwIfNoEntry: false })?.isFile(), `缺少专题文件：topics/${slug}/${file}`);
    }
  }
  for(const file of ['index.html','studio/index.html',...topics.map(slug=>'topics/'+slug+'/index.html')]) {
    verifyNavigation(file);
  }
  const groupsData = JSON.parse(read('site/catalog.json'));
  const chemistry = groupsData.find(g=>g.id==='chemistry').items;
  for(const item of chemistry) {
    const snapshot = JSON.parse(read('docs/chemistry/examples/'+item.slug+'.json'));
    assert.equal(snapshot.topic,item.slug);
    const url = new URL(snapshot.url);
    assert.equal(url.pathname,'/pde-visualization/topics/'+item.slug+'/index.html');
    assert.equal(url.searchParams.get('modelVersion'),String(snapshot.version));
    for(const [key,value] of Object.entries(snapshot.parameters)) assert.equal(url.searchParams.get(key),String(value));
    assert.equal(url.searchParams.get('ref'),Object.values(snapshot.baseline).join(','));
    assert(read('docs/chemistry/README.md').includes('(examples/'+item.slug+'.json)'));
  }
  for (const file of ['README.md', 'README.en.md']) {
    const docs = read(file);
    const counts = matches(docs,/(\d+) (?:个专题|topics\b)/g);
    assert(counts.length && counts.every(n=>Number(n)===topics.length),file+' 专题数不一致');
    const categoryCounts = matches(docs,/(\d+) (?:类|个方向|categories\b)/g);
    assert(categoryCounts.length && categoryCounts.every(n=>Number(n)===categories.size),file+' 分类数不一致');
    const links = new Set(matches(docs, /\]\((?:\.\/)?topics\/([a-z0-9-]+)\/README\.md\)/g));
    assert.deepEqual(links, topicSet, `${file} 的专题说明链接必须覆盖 topics/`);
    const badge = docs.match(/badge\/(?:offline|%E7%A6%BB%E7%BA%BF%E5%8F%AF%E7%94%A8)-(\d+)%20%2F%20(\d+)-/);
    if (badge) assert.deepEqual(badge.slice(1).map(Number), [topics.length, topics.length], `${file} 的单文件专题徽章计数`);
  }
  console.log(`PASS site: ${topics.length} topics in ${categories.size} categories`);
}

function verifyBuilds() {
  const atlas = spawnSync(process.execPath, ['scripts/build-atlas.cjs','--check'], { cwd:root,stdio:'inherit' });
  if (atlas.error) throw atlas.error;
  assert.equal(atlas.status,0,'目录、导航或化学模型与源码不一致');
  const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  const builds = [
    ['damped-wave', process.execPath, 'source/tests/build_standalone.js', ['index.html']],
    ['harmonic-functions', python, 'source/build.py', ['index.html']],
    ['hopf-maximum-principle', process.execPath, 'source/build.js', ['index.html']],
    ['maxwell-euler', process.execPath, 'source/build.mjs', ['index.html', 'source/index.html']],
  ];
  const scratch = mkdtempSync(join(tmpdir(), 'pde-build-'));
  try {
    for (const [slug, tool, entry, outputs] of builds) {
      const source = join(topicRoot, slug);
      const staging = join(scratch, slug);
      cpSync(source, staging, { recursive: true });
      const run = spawnSync(tool, [join(staging, entry)], { cwd: dirname(join(staging, entry)), encoding: 'utf8' });
      if (run.error) throw run.error;
      assert.equal(run.status, 0, `${slug} 构建失败\n${run.stdout}${run.stderr}`);

      for (const file of outputs) {
        const normalized = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
        assert(
          (file === 'index.html'
            ? frame.wrapLesson(normalized(join(staging, file)), slug)
            : normalized(join(staging, file))) === normalized(join(source, file)),
          `topics/${slug}/${file} 与源码不一致，运行 ${tool === process.execPath ? 'node' : tool} topics/${slug}/${entry} 后运行 npm run build`,
        );
      }
      console.log(`PASS build: ${slug}`);
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
  const nativeLessons = spawnSync(process.execPath, ['scripts/build-native-lessons.cjs', '--check'], { cwd: root, stdio: 'inherit' });
  if (nativeLessons.error) throw nativeLessons.error;
  assert.equal(nativeLessons.status, 0, '原生 MathML 专题构建验证失败');
  console.log('PASS build: laplace-rectangles-cuboids and power-series-radius');
}

function verifyMath() {
  const studio = spawnSync(process.execPath, ['site/studio/verify.cjs'], {cwd:root,stdio:'inherit'});
  if(studio.error) throw studio.error;
  assert.equal(studio.status,0,'联动实验核验失败');
  const failures = [];
  for (const slug of topics) {
    const file = `topics/${slug}/source/verify.cjs`;
    console.log(process.env.GITHUB_ACTIONS ? `::group::${slug}` : `\n=== ${slug} ===`);
    const run = spawnSync(process.execPath, [file], { cwd: root, stdio: 'inherit' });
    if (run.status !== 0) {
      failures.push(slug);
      console.error(run.error?.message ?? `FAIL ${file} (exit ${run.status ?? run.signal})`);
    }
    if (process.env.GITHUB_ACTIONS) console.log('::endgroup::');
  }
  console.log(`\n${topics.length - failures.length}/${topics.length} topic verifiers passed`);
  if (failures.length) throw new Error(`专题验证失败：${failures.join(', ')}`);
}

let failed = false;
for (const [flag, verify] of [['--site', verifySite], ['--build', verifyBuilds], ['--math', verifyMath]]) {
  if (commands.length && !commands.includes(flag)) continue;
  try {
    verify();
  } catch (error) {
    failed = true;
    console.error(`${flag}: ${error.message}`);
  }
}
process.exitCode = failed ? 1 : 0;
