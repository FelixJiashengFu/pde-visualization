import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

export const widths = [320, 375, 390, 414, 541, 670, 768, 880, 1024, 1100, 1440];

export async function fit(page, slug, checks = widths) {
  for (const width of checks) {
    await page.setViewportSize({ width, height: 900 });
    const over = await page.evaluate(async () => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return document.documentElement.scrollWidth - innerWidth;
    });
    assert(over <= 1, `${slug} overflows by ${over}px at ${width}px`);
  }
}
export async function audit(page, slug, { bestPractice = false } = {}) {
  if (page.context().browser()?.browserType().name() !== 'chromium') return;
  const path = fileURLToPath(new URL('../node_modules/axe-core/axe.min.js', import.meta.url));
  if (!(await page.evaluate(() => typeof window.axe?.run === 'function')))
    await page.addScriptTag({ path });
  const findings = await page.evaluate(async (extra) => {
    const rules = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
    if (extra) rules.push('best-practice');
    const report = await window.axe.run(document, { runOnly: { type: 'tag', values: rules } });
    return report.violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]);
  }, bestPractice);
  assert.deepEqual(findings, [], slug + ' accessibility: ' + JSON.stringify(findings));
}
