import { fit, audit } from './browser-checks.mjs';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { join, resolve, sep, extname } from 'node:path';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import common from '../site/common.cjs';
import template from '../site/chemistry/template.cjs';
import chemistryMath from '../site/chemistry/math.cjs';

const { root, topics, chemistry } = common;
const engine = process.env.PDE_BROWSER || 'chromium';
const runner = { chromium, webkit, firefox }[engine];
assert(runner, 'PDE_BROWSER must be chromium, firefox or webkit');
const prefix = '/pde-visualization/';
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname === '/favicon.ico') return res.writeHead(204).end();
  const relative = decodeURIComponent(url.pathname.slice(prefix.length));
  const path = resolve(root, relative + (relative === '' || relative.endsWith('/') ? 'index.html' : ''));
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.png': 'image/png',
    '.md': 'text/markdown; charset=utf-8',
  };
  if (!url.pathname.startsWith(prefix) || !path.startsWith(root + sep) || !types[extname(path)])
    return res.writeHead(404).end();
  try {
    const data = await readFile(path);
    res.writeHead(200, { 'Content-Type': types[extname(path)] }).end(data);
  } catch {
    res.writeHead(404).end();
  }
});

const errors = [];
const math = chemistryMath();
const observe = (page) => {
  page.setDefaultTimeout(15000);
  page.on('pageerror', (error) => errors.push(page.url() + ' ' + error.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
  });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 250));
  });
};
async function downloaded(page, selector) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator(selector).click()]);
  return { name: file.suggestedFilename(), bytes: await readFile(await file.path()) };
}
async function catalog(page, home) {
  await page.goto(home);
  await fit(page, 'home');
  await audit(page, 'home', { bestPractice: true });
  const visible = page.locator('.card:visible');
  assert.equal(await visible.count(), topics.length);
  await page.locator('[data-orbital="8"]').click();
  assert.match(await page.locator('#orbital-link').getAttribute('href'), /orbital=8/);
  const cloud = page.locator('#cloud');
  await cloud.focus();
  await page.keyboard.press('ArrowRight');
  await page.locator('.hero-actions [data-chem]').click();
  assert.equal(await visible.count(), chemistry.length);
  await page.locator('.families [data-family="界面电化学"]').click();
  assert.equal(await visible.count(), 4);
  await page.reload();
  assert.equal(await visible.count(), 4);
  await page.keyboard.press('/');
  assert(
    await page.locator('#topic-search').evaluate((el) => el === document.activeElement),
    'Search shortcut'
  );
  await page.locator('#topic-search').fill('Randles Sevcik');
  assert.equal(await visible.count(), 1);
  await page.locator('button[data-layout=list]').click();
  assert.equal(await page.locator('#topics').getAttribute('data-layout'), 'list');
  await fit(page, 'list');
  await page.locator('[data-preview=cyclic-voltammetry]').click();
  await page.locator('#preview img').evaluate((img) => img.decode());
  await page.keyboard.press('Escape');
  await page.locator('[data-save=cyclic-voltammetry]').click();
  await page.locator('.home-saved').click();
  assert.equal(await visible.count(), 1);
  await visible.locator('.topic-entry').click();
  await page.locator('#readings b').first().waitFor();
  assert.equal(await page.locator('[data-save]').getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('/');
  await page.locator('#pv-query').fill('热核 卷积');
  assert((await page.locator('.pv-list a:visible').count()) >= 1);
  await page.keyboard.press('Escape');
  await page.locator('#pv-finder').waitFor({ state: 'hidden' });
  await page.locator('[data-switch]').click();
  await page.locator('#pv-query').fill('Fisher KPP');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForURL('**/fisher-kpp/index.html');
  await page.locator('.pv-top .pv-back').click();
  await page.locator('.library [data-view=recent]').click();
  assert.equal(await visible.count(), 2);
  await page.locator('#topic-clear').click();
  await page.locator('button[data-layout=grid]').click();
  await page.locator('[data-save=cyclic-voltammetry]').click();
  assert.equal(await page.locator('#saved-count').innerText(), '0');
  console.log(
    'PASS ' +
      engine +
      ' catalogue: 3D orbital selection, search, subgroups, preview, keyboard, layout, favourites and recent'
  );
}
async function lab(page, home, t) {
  const slug = t.slug,
    url = home + 'topics/' + slug + '/';
  const m = template.model(t)(math);
  const example = join(root, 'docs', 'chemistry', 'examples', slug + '.json');
  const expected = JSON.parse(await readFile(example, 'utf8'));
  await page.goto(url);
  const readings = page.locator('#readings b');
  assert.equal(await readings.count(), 4, slug);
  assert.equal(await page.locator('.math-display math').count(), 3, slug);
  assert.equal(await page.locator('.math-display merror').count(), 0, slug);
  await fit(page, slug);
  await audit(page, slug, { bestPractice: true });
  for (const canvas of ['primary', 'secondary']) {
    const target = page.locator('#' + canvas);
    const ink = await target.evaluate((el) => {
      const { width: w, height: h } = el;
      if (w < 100 || h < 100) return 0;
      const data = el.getContext('2d').getImageData(0, 0, w, h).data;
      let found = 0;
      for (let i = 0; i < data.length; i += 16) if (data[i + 1] > 130) found++;
      return found;
    });
    assert(ink > 50, slug + ' ' + canvas + ' should render a live plot');
    await target.focus();
    await page.keyboard.press('ArrowRight');
    assert.match(await page.locator('#' + canvas + '-probe').innerText(), /[0-9]/);
  }
  for (const [i, [name, values]] of m.presets.entries()) {
    await page.locator(`[data-preset="${i}"]`).click();
    const p = Object.assign(Object.fromEntries(m.controls.map((c) => [c.key, c.value])), values);
    const r = m.solve(p);
    const actual = await readings.allTextContents();
    r.metrics.forEach((row, j) => {
      const a = Number(actual[j]),
        v = row[1];
      // Transcendental functions can differ by a few ulps between engines.
      assert(
        Math.abs(a - v) < Math.max(1e-10, Math.abs(v) * 0.00053),
        slug + ' ' + name + ' ' + row[0] + ': ' + a + ' vs ' + v
      );
    });
  }
  await page.locator('#reset').click();
  await page.locator('#pin').click();
  await page.locator('[data-preset="1"]').click();
  assert(await page.locator('#comparison').isVisible());
  const before = await readings.allTextContents();
  const link = page.url();
  const query = new URL(link).searchParams;
  assert(query.get('ref'));
  assert.equal(query.get('modelVersion'), '1');
  for (const c of m.controls) assert.equal(query.get(c.key), String(expected.parameters[c.key]));
  await page.reload();
  assert.deepEqual(await readings.allTextContents(), before);
  assert(await page.locator('#comparison').isVisible());
  await page.locator('#export').click();
  const json = await downloaded(page, '[data-format=json]');
  const saved = JSON.parse(json.bytes.toString());
  assert.deepEqual(saved.parameters, expected.parameters);
  assert.deepEqual(saved.baseline, expected.baseline);
  const csv = await downloaded(page, '[data-format=csv]');
  assert(
    csv.bytes.includes('"baseline"') &&
      csv.bytes.includes('"secondary"') &&
      csv.bytes.includes('"primary"'),
    slug + ' CSV'
  );
  await page.keyboard.press('Escape');
  await page.locator('#reset').click();
  await page.locator('#export').click();
  await page.locator('#import-file').setInputFiles(example);
  await page.locator('#comparison').waitFor();
  assert.deepEqual(await readings.allTextContents(), before);
  await page.locator('#restore').click();
  assert(!(await page.locator('#comparison').isVisible()));
  const sweep = page.locator('#input-' + m.sweep);
  const start = await sweep.inputValue();
  await page.locator('#play').click();
  await page.waitForFunction(
    ([id, value]) => document.querySelector(id).value !== value,
    ['#input-' + m.sweep, start]
  );
  await page.locator('#play').click();
  assert.equal(await page.locator('#play').getAttribute('aria-pressed'), 'false');
  const png = await downloaded(page, '[data-image=primary]');
  assert(png.bytes.length > 1000 && png.bytes.toString('ascii', 1, 4) === 'PNG', slug + ' PNG');
  console.log(
    'PASS ' + engine + ' ' + slug + ': layouts, plots, presets, playback, baseline, URL, JSON, CSV, PNG'
  );
}
async function studio(page, home) {
  await page.goto(home);
  await page.locator('.studio-launch').click();
  await page.locator('#now-d').waitFor();
  await fit(page, 'studio');
  await audit(page, 'studio', { bestPractice: true });
  assert.equal(await page.locator('.instrument-grid canvas').count(), 4);
  assert.equal(await page.locator('#measurement-0').innerText(), '64.031');
  await page.locator('[data-d-value="0.8"]').click();
  assert.equal(await page.locator('#measurement-0').innerText(), '50');
  await page.locator('#pin-d').click();
  await page.locator('[data-d-value="1.6"]').click();
  await page.locator('#obs-0').fill('50');
  assert.match(await page.locator('#derived-0').innerText(), /D = 0.8/);
  await page.locator('#obs-3').fill('120');
  assert.equal(await page.locator('#obs-3').getAttribute('aria-invalid'), 'true');
  await page.locator('#reset-table').click();
  assert.equal(await page.locator('#obs-3').getAttribute('aria-invalid'), 'false');
  const csv = await downloaded(page, '#save-sheet');
  assert.equal(csv.bytes.toString().trim().split('\n').length, 5);
  const href = page.url();
  for (const [i, slug] of [
    'reaction-diffusion',
    'cottrell',
    'cyclic-voltammetry',
    'diffusion-nmr',
  ].entries()) {
    await page.goto(href);
    await page.locator('[data-open="' + i + '"]').click();
    await page.locator('#comparison').waitFor();
    assert(page.url().includes(slug));
    assert.equal(await page.locator('#input-D').inputValue(), '1.6');
    assert.match(await page.locator('#changes').innerText(), /0.8/);
    await page.locator('.to-studio').click();
    assert.equal(await page.locator('#input-D').inputValue(), '1.6');
  }
  console.log(
    'PASS ' +
      engine +
      ' studio: four-linked views, inversion, invalid data, CSV, transport to and from models'
  );
}
async function pattern(page, home) {
  await page.goto(home + 'topics/turing-patterns/index.html');
  const text = (id) => page.locator('#' + id).innerText();
  assert.equal(await text('pat-r-step'), '420');
  const canvas = page.locator('#pat-canvas');
  const image = () => canvas.evaluate((node) => node.toDataURL());
  const first = await image();
  await page.locator('#pat-view').selectOption('rate');
  assert.notEqual(await image(), first, 'change view while paused');
  assert.match(await text('pat-title'), /uv²/);
  await page.locator('#pat-step').click();
  assert.equal(await text('pat-r-step'), '421');
  assert(Number(await text('pat-budget')) < 1e-11);
  const saved = await downloaded(page, '#pat-export');
  const lines = saved.bytes.toString().trim().split(/\r?\n/);
  assert.equal(lines.length, 160 * 160 + 1);
  const row = lines[45].split(',').map(Number);
  assert.equal(row[5], 421);
  assert(Math.abs(row[4] - row[2] * row[3] * row[3]) < 1e-12);
  await page.locator('#pat-view').selectOption('v');
  await page.locator('#pat-reset').click();
  assert.equal(await text('pat-r-step'), '420');
  assert((await image()) === first, 'Reset should repaint the same fixed seed and step');
  console.log('PASS ' + engine + ' Gray–Scott: paused redraw, single step, budget and 25,600-cell CSV');
}
async function edges(page, home) {
  const url = home + 'topics/cottrell/';
  await page.goto(url + '?D=-999&ref=broken');
  assert(await page.locator('#lab-warning').isVisible());
  assert.equal(await page.locator('#input-D').inputValue(), '0.8');
  await page.locator('[data-preset="1"]').click();
  assert(await page.locator('#input-k').isDisabled());
  const box = page.locator('#number-D');
  await box.fill('1.5');
  await box.press('Enter');
  await page.locator('.bridge[data-transfer*="area"]').click();
  assert.equal(await page.locator('#input-D').inputValue(), '1.5');
  assert.match(page.url(), /cyclic-voltammetry/);
  await page.locator('#export').click();
  await page.locator('#import-file').setInputFiles(join(root, 'docs/chemistry/examples/cottrell.json'));
  await page.locator('#file-status:not(:empty)').waitFor();
  assert.equal(await page.locator('#input-D').inputValue(), '1.5');
  console.log('PASS bounds, incompatible JSON rejection, shared physical parameters');
}
const browser = await runner.launch(
  engine === 'chromium' ? { executablePath: process.env.CHROME_EXECUTABLE || undefined } : {}
);
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const home = 'http://127.0.0.1:' + server.address().port + prefix;
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  observe(page);
  await catalog(page, home);
  for (const t of chemistry) await lab(page, home, t);
  await studio(page, home);
  await pattern(page, home);
  await edges(page, home);
  await context.setOffline(true);
  await page.goto(pathToFileURL(join(root, 'index.html')).href);
  const localFile = page.locator('#card-cyclic-voltammetry .download-topic');
  await localFile.click();
  assert.equal(
    await page.locator('.pv-location input').inputValue(),
    join(root, 'topics/cyclic-voltammetry/index.html')
  );
  await page.keyboard.press('Escape');
  await page.locator('.pv-location').waitFor({ state: 'detached' });
  await page.locator('#card-cyclic-voltammetry .topic-entry').click();
  await page.locator('#readings b').first().waitFor();
  await page.locator('.pv-savefile').click();
  assert.equal(
    await page.locator('.pv-location input').inputValue(),
    join(root, 'topics/cyclic-voltammetry/index.html')
  );
  await page.keyboard.press('Escape');
  console.log('PASS ' + engine + ' local file location and direct navigation');
  for (const t of chemistry) {
    await page.goto(pathToFileURL(join(root, 'topics', t.slug, 'index.html')).href);
    await page.locator('#pin').click();
    await page.locator('[data-preset="1"]').click();
    assert(await page.locator('#comparison').isVisible(), t.slug + ' offline comparison');
  }
  assert.deepEqual(errors, []);
  console.log('PASS ' + engine + ' offline interaction and runtime checks');
} finally {
  await browser.close();
  server.close();
}
