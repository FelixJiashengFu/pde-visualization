import {fit,audit,widths} from './browser-checks.mjs';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { copyFile, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const pageErrors = new WeakMap();

function observe(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  pageErrors.set(page, errors);
}

async function verifyCatalog(browser) {
  const prefix = '/pde-visualization/';
  const mediaTypes = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://127.0.0.1').pathname;
    const file = resolve(root, path.slice(prefix.length));
    if (!path.startsWith(prefix) || !file.startsWith(root + sep) || !mediaTypes[extname(file)]) {
      response.writeHead(404).end();
      return;
    }
    try {
      const data = await readFile(file);
      response.writeHead(200, { 'Content-Type': mediaTypes[extname(file)] }).end(data);
    } catch {
      response.writeHead(404).end();
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const catalogURL = `http://127.0.0.1:${server.address().port}${prefix}index.html`;
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  observe(page);
  try {
    await page.goto(catalogURL);
    const cards = page.locator('article.card');
    const visibleCards = page.locator('article.card:visible');
    const topicHrefs = await cards.evaluateAll((items) => items.map((card) =>
      card.querySelector('a[href$="/index.html"]:not([download])').getAttribute('href')));
    assert(topicHrefs.length > 0, 'The catalogue should list topics');
    assert.equal(Number(await page.locator('#topic-count').textContent()), topicHrefs.length);

    await page.locator('#topic-search').fill('fisher kpp');
    assert.equal(await visibleCards.count(), 1);
    assert.match(await visibleCards.first().innerText(), /Fisher/i);
    await page.locator('#topic-category').selectOption('hyperbolic');
    assert.equal(await visibleCards.count(), 0);
    assert(await page.locator('#no-results').isVisible(), 'The empty search state should be visible');
    await page.locator('#topic-clear').click();
    assert.equal(await visibleCards.count(), topicHrefs.length);

    const shared = new URL(catalogURL);
    shared.searchParams.set('q', 'KPP');
    shared.searchParams.set('category', 'parabolic');
    await page.goto(shared.href);
    assert.equal(await page.locator('#topic-search').inputValue(), 'KPP');
    assert.equal(await page.locator('#topic-category').inputValue(), 'parabolic');
    assert.equal(await visibleCards.count(), 1);
    const downloadEvent = page.waitForEvent('download');
    await visibleCards.first().locator('.download-topic').click();
    const download = await downloadEvent;
    assert.equal(download.suggestedFilename(), 'fisher-kpp.html');
    const downloaded = await readFile(await download.path());
    const lesson = await readFile(join(root, 'topics/fisher-kpp/index.html'));
    assert(downloaded.equals(lesson), 'The downloaded file should match the lesson entry point');

    const fisher = visibleCards.first().locator('a[href="topics/fisher-kpp/index.html"]:not([download])');
    await fisher.click();
    assert.match(page.url(), /\/topics\/fisher-kpp\/index\.html$/);

    await page.goto(catalogURL);
    for (const width of [1365, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert(overflow <= 1, `Catalogue overflows by ${overflow}px at ${width}px`);
    }
    assert.deepEqual(pageErrors.get(page), [], 'JavaScript errors in catalogue navigation');
    console.log(`PASS catalogue: ${topicHrefs.length} topics, search, category, reset, shared URL, link, download, three viewport widths`);
    return topicHrefs;
  } finally {
    await page.close();
    await new Promise((done) => server.close(done));
  }
}

async function verifyOffline(browser, topicHrefs) {
  const staging = await mkdtemp(join(tmpdir(), 'pde-offline-'));
  const context = await browser.newContext({ offline: true, viewport: { width: 1100, height: 800 } });
  const failures = [];
  try {
    for (const href of topicHrefs) {
      const slug = href.split('/')[1];
      const file = join(staging, `${slug}.html`);
      await copyFile(join(root, href), file);
      const url = pathToFileURL(file).href;
      const page = await context.newPage();
      observe(page);
      const dependencies = new Set();
      page.on('request', (request) => {
        const address = request.url();
        if (address !== url && /^(?:https?|file):/i.test(address)) dependencies.add(address);
      });
      try {
        await page.goto(url, { waitUntil: 'load' });
        assert((await page.title()).trim(), 'Missing page title');
        assert(await page.locator('h1').first().isVisible(), 'Missing visible lesson heading');
        // Allow initial rendering and font loading to settle before checking runtime errors.
        await page.evaluate(async () => {
          await window.MathJax?.startup?.promise;
          await document.fonts.ready;
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });

        if (slug === 'laplace-rectangles-cuboids') {
          const center = page.locator('#centerValue');
          const before = await center.textContent();
          assert(Number.isFinite(Number(before)) && before.trim(), 'The rectangle heatmap should calculate a centre value');
          await page.locator('#mode').selectOption({ index: 1 });
          assert.notEqual(await center.textContent(), before, 'Switching geometry should recalculate the centre');
        }
        if (['laplace-rectangles-cuboids', 'power-series-radius'].includes(slug)) {
          assert(await page.locator('math').count() > 0, 'Offline formula markup is missing');
        }
        assert.equal(await page.locator('merror, [data-mml-node="merror"]').count(), 0, 'Formula rendering error');
        // Exercise shared navigation on the downloaded file and verify that
        // optional links never request assets in order to initialize a lesson.
        assert.equal(await page.locator('#pv-top').count(),1);
        assert.equal(await page.locator('.pv-list a').count(),topicHrefs.length);
        await fit(page,slug,[...widths].reverse());
        await audit(page,slug);
        await page.setViewportSize({ width: 320, height: 850 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(overflow <= 1, `Lesson overflows by ${overflow}px at 320px`);
        assert.deepEqual([...dependencies], [], 'Standalone file loaded ancillary resources');
        assert.deepEqual(pageErrors.get(page), [], 'Standalone file threw a JavaScript error');
        console.log(`PASS offline: ${slug}`);
      } catch (error) {
        failures.push(slug);
        console.error(`FAIL offline: ${slug}\n${error.message}`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await context.close();
    await rm(staging, { recursive: true, force: true });
  }
  assert.equal(failures.length, 0, `Offline smoke failures: ${failures.join(', ')}`);
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_EXECUTABLE || undefined,
});
try {
  const topics = await verifyCatalog(browser);
  await verifyOffline(browser, topics);
} finally {
  await browser.close();
}
