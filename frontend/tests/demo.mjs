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
  const status = text => page.locator('.media-controls [role=status], .practice-guide').filter({ hasText: text }).waitFor();
  for (const order of ['AB', 'BA']) {
    await page.goto('/research/practice?order=' + order);
    let copy;
    for (const layout of order) {
      await button('Live Camera').press('Enter');
      const notice = page.locator('#media-explanation');
      assert.equal(await notice.locator('p').count(), layout === 'A' ? 1 : 6);
      const wording = (await notice.innerText()).replace(/\s+/g, ' ');
      copy ??= wording;
      assert.equal(wording, copy);
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Live Camera');
      await button('Live Camera').press('Enter');
      await button('Start Camera').press('Enter');
      await status('Simulation active');
      await button('Stop Camera').press('Enter');
      await status('Simulation stopped');
      if (layout === order[0]) await button('Next layout').press('Enter');
    }
    assert.equal(await page.evaluate(() => tracks.length), 0);
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
  }
  await page.goto('/privacy');
  for (const mode of ['Upload Photo', 'Live Camera', 'Quick Preview']) {
    await button(mode).press('Enter');
    await page.getByRole('heading', { name: mode }).waitFor();
  }
  assert.equal(await page.evaluate(() => tracks.length), 0);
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

  for (const action of ['Stop Camera', 'Quick Preview', 'Hide tab', 'Privacy Center']) {
    await button('Live Camera').click();
    await button('Start Camera').click();
    await page.waitForFunction(() => document.querySelector('video')?.videoWidth > 0);
    assert.equal(await page.evaluate(() => tracks.filter(t => t.readyState === 'live').length), 1);
    if (action === 'Privacy Center') await page.getByRole('link', { name: action }).click();
    else if (action === 'Hide tab') {
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, value: true });
        document.dispatchEvent(new Event('visibilitychange'));
        delete document.hidden;
      });
      await status('Mannequin');
    } else await button(action).click();
    await page.waitForFunction(() => tracks.length && tracks.every(t => t.readyState === 'ended'));
  }
  await page.goBack();
  await page.evaluate(() => { window.deny = true; });
  await button('Live Camera').click();
  await button('Start Camera').click();
  await status('Mannequin');
  // Exercise mixed sizes without writing to the database.
  await page.goto('/shop');
  const jacketVariants = page.waitForResponse(response => response.url().includes('/api/variants/product/'));
  await page.getByRole('link', { name: /Onyx Jacket/ }).first().click();
  const small = (await (await jacketVariants).json()).find(item => item.size === 'S');
  await page.locator('.variant-card').filter({ hasText: 'Size: S' }).click();
  await page.locator('.btn-try-on').click();
  await page.getByRole('button', { name: /Stone Formal Trousers/ }).first().click();
  const options = page.getByRole('combobox', { name: /Stone Formal Trousers/ });
  assert.match(await options.locator('option:checked').innerText(), /^S /);
  const large = await options.locator('option').filter({ hasText: /^L / }).getAttribute('value');
  await options.selectOption(large);
  await page.getByText('S • Black', { exact: true }).waitFor();

  const top = page.getByRole('slider', { name: 'Top', exact: true });
  const initial = await top.inputValue();
  await button('Upload Photo').click();
  const photoPicker = page.waitForEvent('filechooser');
  await button('Choose Photo').click();
  await (await photoPicker).setFiles(fileURLToPath(new URL('../public/models/female.png', import.meta.url)));
  await status('Shoulders detected');
  await page.waitForFunction(y => document.querySelector('input[aria-label="Top"]').value !== y, initial);
  const detected = await top.inputValue();
  await top.press('ArrowLeft');
  assert.notEqual(await top.inputValue(), detected);
  await button('Reset Position').click();
  assert.equal(await top.inputValue(), detected);
  await button('Remove Photo').click();
  await status('Mannequin');
  await page.waitForFunction(y => document.querySelector('input[aria-label="Top"]').value === y, initial);

  const posted = [];
  await page.route('http://localhost:8090/api/cart/add', route => {
    posted.push(route.request().postDataJSON().variantId);
    return route.fulfill({ json: { items: [] } });
  });
  await page.evaluate(() => localStorage.setItem('userToken', 'demo-mock'));
  await button('Add both items to cart').click();
  await page.getByText('Outfit added to cart!', { exact: true }).waitFor();
  assert.deepEqual(posted, [small.id, Number(large)]);
  assert.deepEqual(issues, []);
  console.log('Catalog, pairing, photo, camera controls and local-only request checks passed.');
} finally {
  await browser.close();
}
