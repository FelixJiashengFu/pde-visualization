// Capture the actual downloaded pages, including their native experiment JSON.
// Deliberately separate from npm run build: font rendering varies across systems.
const { chromium } = require('playwright');
const { mkdir, readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { root, chemistry } = require('../site/common.cjs');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE || undefined });
  try {
    const folder = join(root, 'docs', 'chemistry', 'examples');
    await mkdir(folder, { recursive: true });
    const context = await browser.newContext({
      offline: true,
      reducedMotion: 'reduce',
      locale: 'zh-CN',
      viewport: { width: 1440, height: 1200 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage(),
      errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push('unexpected ' + r.url());
    });
    const open = async (file) => {
      await page.goto(pathToFileURL(join(root, file)).href);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      });
    };
    await open('index.html');
    const first = await page.locator('.card').first().boundingBox();
    await page.screenshot({
      path: join(root, 'docs', 'assets', 'atlas.png'),
      clip: { x: 0, y: 0, width: 1440, height: Math.ceil(first.y + first.height + 10) },
    });
    await page.setViewportSize({ width: 1440, height: 1350 });
    await open('studio/index.html');
    const grid = await page.locator('.instrument-grid').boundingBox();
    await page.screenshot({
      path: join(root, 'docs', 'assets', 'studio.png'),
      clip: {
        x: 0,
        y: 0,
        width: 1440,
        height: Math.ceil(grid.y + grid.height + 16),
      },
    });
    await page.setViewportSize({ width: 1440, height: 1200 });
    for (const topic of chemistry) {
      const base = join('topics', topic.slug);
      await open(join(base, 'index.html'));
      await page.locator('#readings b').first().waitFor();
      const bounds = await page.locator('.studio').boundingBox();
      await page.screenshot({
        path: join(root, base, 'preview.png'),
        clip: {
          x: 0,
          y: 0,
          width: 1440,
          height: Math.ceil(bounds.y + bounds.height + 10),
        },
      });
      await page.locator('#pin').click();
      await page.locator('[data-preset="1"]').click();
      await page.locator('#export').click();
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.locator('[data-format=json]').click(),
      ]);
      const output = join(folder, topic.slug + '.json');
      await download.saveAs(output);
      const data = JSON.parse(await readFile(output, 'utf8'));
      assert.equal(data.topic, topic.slug);
      assert(data.baseline);
      assert.match(data.url, /^https:\/\/felixjiashengfu\.github\.io\/pde-visualization\//);
      console.log('Captured ' + topic.slug);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
