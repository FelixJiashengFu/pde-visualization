// Capture live experiment panels and their readouts with the network disabled.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const root = path.resolve(__dirname, '../..');
const readouts = [];
const captureOrigin = 'https://pde-visualization.test';

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE });
  try {
    const context = await browser.newContext({
      viewport: { width: 1120, height: 1100 },
      locale: 'zh-CN',
      offline: true,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    const requests = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => {
      if (!request.isNavigationRequest() || new URL(request.url()).origin !== captureOrigin) {
        requests.push(request.url());
      }
    });

    async function open(slug, section) {
      const url = `${captureOrigin}/topics/${slug}/`;
      await page.route(url, (route) => route.fulfill({
        path: path.join(root, 'topics', slug, 'index.html'),
        contentType: 'text/html; charset=utf-8',
      }), { times: 1 });
      await page.goto(`${url}#${section}`);
      await page.evaluate(() => document.fonts.ready);
    }

    async function range(id, value) {
      await page.locator(id).evaluate((input, value) => {
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }, String(value));
    }

    async function record(name, selectors, figure) {
      const values = {};
      for (const selector of selectors) {
        const value = (await page.locator(selector).innerText()).replace(/\s+/g, ' ').trim();
        assert.ok(value && value !== '–' && value !== '—', `${name} did not populate ${selector}`);
        values[selector.slice(1)] = value;
      }
      readouts.push({ name, values });
      if (figure) {
        await page.locator(figure).screenshot({
          path: path.join(__dirname, 'images', `${name}.png`),
          animations: 'disabled',
        });
      }
    }

    await open('fourier-series', 'exp1');
    await page.selectOption('#f-pre', 'square');
    await page.selectOption('#f-type', 'full');
    await range('#f-N', 80);
    await page.selectOption('#f-sum', 'partial');
    await record('fourier-partial', ['#f-status'], '#exp1');
    await page.locator('#f-main').screenshot({
      path: path.join(__dirname, 'images', 'fourier-cover.png'),
    });
    await page.selectOption('#f-sum', 'fejer');
    await record('fourier-fejer', ['#f-status'], '#exp1');

    await open('heat-reflection-duhamel', 'exp1');
    await page.selectOption('#r-bc', 'dirichlet');
    await page.selectOption('#r-kind', 'box');
    await range('#r-d', 0.5);
    await range('#r-t', 0.25);
    await record('heat-dirichlet', ['#r-status'], '#exp1');
    await page.selectOption('#r-bc', 'neumann');
    await record('heat-neumann', ['#r-status']);
    await page.selectOption('#c-bc', 'dirichlet');
    await page.selectOption('#c-src', 'on');
    await range('#c-T', 1);
    await page.selectOption('#c-h', '0.05');
    await record('heat-cn', ['#c-status', '#c-e0', '#c-e3', '#c-rate'], '#exp3');

    await open('laplace-iterative', 'exp2');
    await range('#n2', 32);
    await page.selectOption('#metric2', 'err');
    await page.locator('#wopt2').click();
    await record('laplace-sor', ['#status2'], '#exp2');

    await open('kdv-soliton', 'exp');
    await page.selectOption('#mode', 'two');
    await range('#k1', 2);
    await range('#k2', 1);
    await range('#delta', 0);
    await record('kdv-collision', ['#shift-status'], '#structure .plot');

    assert.deepEqual(errors, [], 'Page errors');
    assert.deepEqual(requests, [], 'Unexpected network requests');
    await fs.writeFile(path.join(__dirname, 'readouts.json'),
      JSON.stringify({ chromium: browser.version(), readouts }, null, 2) + '\n');
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
