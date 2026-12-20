// Run against the local seed catalog. Uses an isolated browser with simulated video.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const origin = 'http://localhost:5173';
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
});

try {
  const page = await browser.newPage({ baseURL: origin });
  page.setDefaultTimeout(15000);
  const issues = [];
  page.on('pageerror', error => issues.push(error.message));
  await page.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (['blob:', 'data:'].includes(url.protocol)) return route.continue();
    if (![origin, 'http://localhost:8090'].includes(url.origin) || request.method() !== 'GET') {
      issues.push(request.method() + ' ' + url.origin + url.pathname);
      return route.abort();
    }
    return route.continue();
  });
  await page.addInitScript(() => {
    window.tracks = [];
    const capture = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async options => {
      if (window.deny) throw new DOMException('Denied', 'NotAllowedError');
      const stream = await capture(options);
      window.tracks.push(...stream.getTracks());
      return stream;
    };
  });

  const button = name => page.getByRole('button', { name, exact: true });
  const status = text => page.locator('.media-controls [role=status]').filter({ hasText: text }).waitFor();
  await page.goto('/shop');
  await page.getByRole('link', { name: /Black Top/ }).first().press('Enter');
  await page.locator('.variant-card').first().press('Enter');
  await page.locator('.btn-try-on').press('Enter');
  await status('Mannequin');
  await page.getByRole('button', { name: /Cream Skirt/ }).first().press('Enter');
  await button('Add both items to cart').waitFor();
  await button('Remove').click();
  await button('Live Camera').click();
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => tracks.length), 0);

  await button('Upload Photo').click();
  const picker = page.waitForEvent('filechooser');
  await button('Choose Photo').click();
  await (await picker).setFiles(fileURLToPath(new URL('../public/models/female.png', import.meta.url)));
  await status('Shoulders detected');
  await button('Remove Photo').click();
  await status('Mannequin');

  for (const action of ['Stop Camera', 'Quick Preview', 'Privacy Center']) {
    await button('Live Camera').click();
    await button('Start Camera').click();
    await page.waitForFunction(() => document.querySelector('video')?.videoWidth > 0);
    assert.equal(await page.evaluate(() => tracks.filter(t => t.readyState === 'live').length), 1);
    if (action === 'Privacy Center') await page.getByRole('link', { name: action }).click();
    else await button(action).click();
    await page.waitForFunction(() => tracks.length && tracks.every(t => t.readyState === 'ended'));
  }
  await page.goBack();
  await page.evaluate(() => { window.deny = true; });
  await button('Live Camera').click();
  await button('Start Camera').click();
  await status('Mannequin');
  assert.deepEqual(issues, []);
  console.log('Catalog, pairing, photo, camera controls and local-only request checks passed.');
} finally {
  await browser.close();
}
