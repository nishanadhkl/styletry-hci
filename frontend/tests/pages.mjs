import { checkPrivacy } from './privacy.mjs';
// Against a plain static server, with no API or history fallback.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:4173/styletry-hci/';
const browser = await chromium.launch({ channel: 'chrome', args: [
  '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
] });
try {
  const page = await browser.newPage();
  const issues = [];
  page.setDefaultTimeout(20000);
  page.on('pageerror', e => issues.push(e.message));
  page.on('response', r => { if (r.status() >= 400) issues.push(r.url()); });
  await page.route('**/*', route => {
    const req = route.request();
    if ((req.url().startsWith(base) && req.method() === 'GET') || /^(blob|data):/.test(req.url())) return route.continue();
    issues.push(req.url());
    return route.abort();
  });
  const button = name => page.getByRole('button', { name });
  const status = text => page.locator('.media-controls [role=status]').filter({ hasText: text }).waitFor();
  const fits = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url());
  await page.goto(base);
  await page.locator('.piece').first().waitFor();
  const links = await page.locator('.piece').evaluateAll(items => items.map(a => a.href));
  assert.equal(links.length, 12);
  await fits();
  for (const href of links) {
    await page.goto(href);
    await page.reload();
    await page.locator('canvas').waitFor();
    await page.waitForFunction(() => !document.body.innerText.includes('Loading model') &&
      !document.body.innerText.includes('Waiting for the garment'));
    assert.equal(await button(/cart/i).count(), 0);
    await fits();
  }
  await page.goto(base + '#/try/blackTop');
  await button(/Cream Skirt.*100\/100/).click();
  await button(/Run pose detection/).click();
  await status('Shoulders detected');
  await button('Remove Photo').click();
  await button('Live Camera').click();
  await button('Start Camera').click();
  await page.waitForFunction(() => document.querySelector('video')?.srcObject?.active);
  await button('Stop Camera').click();
  await status('Mannequin');
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ['/', '/shop', '/project', '/try/jacket', '/privacy', '/research', '/research/practice?order=BA']) {
    await page.goto(base + '#' + path);
    await page.reload();
    await page.locator('main').waitFor();
    if (path === '/project') {
      await page.getByRole('heading', { name: 'How StyleTry works' }).waitFor();
      assert.equal(await page.locator('.paths section').count(), 2);
    }
    await fits();
  }
  await button('Live Camera').press('Enter');
  await button('Start Camera').press('Enter');
  await page.locator('.sample img').evaluate(img => img.decode());
  await button('Stop Camera').press('Enter');
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
  await checkPrivacy(page, base);
  assert.deepEqual(issues, []);
  console.log('Pages passed: 12 deep links, pose sample, simulated camera, mobile, practice and same-site GETs.');
} finally {
  await browser.close();
}
