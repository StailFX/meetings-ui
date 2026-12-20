import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, type Locator } from 'playwright-core';
import { build } from 'vite';

// Sample the painted center line, avoiding rounded corners and DOM assumptions.
async function brightness(target: Locator) {
  const png = await target.screenshot();
  return target.page().evaluate(async data => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + data;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const row = context.getImageData(0, Math.floor(image.height / 2), image.width, 1).data;
    return Array.from({ length: image.width }, (_, x) =>
      (row[x * 4] + row[x * 4 + 1] + row[x * 4 + 2]) / 3);
  }, png.toString('base64'));
}

test('display components in Chrome', async t => {
  const bundle = await build({
    configFile: false,
    logLevel: 'error',
    build: { write: false, rollupOptions: { input: 'tests/display.fixture.tsx' } },
  });
  assert('output' in bundle);
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  await page.addScriptTag({ type: 'module', content: bundle.output[0].code });

  await t.test('spinner animates only with motion enabled', async () => {
    const spinner = page.getByRole('status', { name: 'Loading' });
    const running = () => spinner.evaluate(el =>
      el.getAnimations({ subtree: true }).some(animation => animation.playState === 'running'));
    assert.equal(await running(), true);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await running(), false);
  });

  for (const name of ['white', 'black']) {
    await t.test('mark has visible detail on ' + name, async () => {
      const row = await brightness(page.getByRole('group', { name }));
      assert(Math.max(...row) - Math.min(...row) > 50, 'expected contrasting mark strokes');
    });
  }

  await t.test('painted progress follows the clamped percentage', async () => {
    const pixels = (value: number) => brightness(page.getByRole('progressbar', { name: String(value), exact: true }));
    const empty = await pixels(-1);
    for (const [value, fraction] of [[25, 0.25], [110, 1]]) {
      const row = await pixels(value);
      const changed = row.filter((pixel, x) => Math.abs(pixel - empty[x]) > 30).length;
      assert(Math.abs(changed / empty.length - fraction) < 0.03, 'unexpected fill for ' + value);
    }
  });
});
