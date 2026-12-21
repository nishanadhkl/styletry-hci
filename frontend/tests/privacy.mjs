import assert from 'node:assert/strict';

// Uses the Pages suite's network guard and Chromium fake camera.
export async function checkPrivacy(page, base) {
  const button = name => page.getByRole('button', { name, exact: true });
  const press = name => button(name).press('Enter');
  const camera = state => page.locator('[data-capture="' + state + '"]').waitFor();
  const request = async () => { await press('Live Camera'); await press('Start Camera'); };
  await page.addInitScript(() => {
    window.requests = [];
    window.tracks = [];
    const capture = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async constraints => {
      window.requests.push(constraints);
      if (window.deny) throw new DOMException('Denied', 'NotAllowedError');
      if (window.delay) await new Promise(resolve => { window.grant = resolve; });
      const stream = await capture(constraints);
      stream.addTrack(stream.getVideoTracks()[0].clone());
      window.tracks.push(...stream.getTracks());
      return stream;
    };
  });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(base + '#/privacy');
  await page.reload();
  const stages = page.locator('.pipeline button');
  const titles = new Set();
  for (const stage of await stages.all()) {
    await stage.press('Enter');
    assert.equal(await stage.getAttribute('aria-pressed'), 'true');
    titles.add(await page.locator('.pipeline h3').innerText());
  }
  assert.equal(titles.size, 4);
  await page.locator('.technical summary').press('Enter');
  await page.getByText(/Safari on Mac/).waitFor();
  await page.goto(base + '#/research');
  await page.locator('.technical summary').press('Space');
  await page.getByText(/One point each/).waitFor();
  assert.equal(await page.locator('main :is(input, textarea, form)').count(), 0);
  let copy;
  for (const order of ['AB', 'BA']) {
    await page.goto(base + '#/research/practice?order=' + order);
    for (const layout of order) {
      const next = layout === order[0] ? 'Next layout' : 'Finish comparison';
      assert(await button(next).isDisabled());
      await press('Live Camera');
      const dialog = page.getByRole('dialog');
      assert.equal(await dialog.locator('.label-grid').count(), Number(layout === 'B'));
      assert(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth &&
        [...d.querySelectorAll('button')].every(b => b.getBoundingClientRect().bottom <= innerHeight)));
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.tagName), 'SUMMARY');
      await page.keyboard.press('Enter');
      await dialog.getByText(/immediate memory erasure/).waitFor();
      const text = (await dialog.innerText()).replace(/\s+/g, ' ');
      copy ??= text;
      assert.equal(text, copy);
      await page.keyboard.press('Escape');
      assert(await button('Live Camera').evaluate(b => b === document.activeElement));
      await request();
      assert(await button(next).isDisabled());
      await press('Stop Camera');
      assert(await button(next).isEnabled());
      await press(next);
    }
    await page.getByRole('heading', {name:'What changed between notices?'}).waitFor();
    assert(await page.evaluate(() => document.activeElement.tagName === 'H1'));
    await page.getByText('Check the distinction').press('Enter');
    await page.getByText(/ends the fitting room/).waitFor();
    await press('Restart comparison');
    await page.getByText('Practice 1 of 2', {exact:false}).waitFor();
    for (const next of ['Next layout', 'Finish comparison']) {
      await press('Live Camera');
      await press('Cancel');
      await press(next);
    }
  }
  assert.equal(await page.evaluate(() => requests.length + localStorage.length + sessionStorage.length), 0);

  await page.goto(base + '#/try/blackTop');
  await camera('off');
  await press('Live Camera');
  await press('Cancel');
  assert.equal(await page.evaluate(() => requests.length), 0);
  await page.evaluate(() => { window.delay = true; });
  await request();
  await camera('requesting');
  await page.waitForFunction(() => !!window.grant);
  await press('Stop Camera');
  await camera('off');
  await page.evaluate(() => { window.delay = false; window.grant(); });
  await page.waitForFunction(() => tracks.length === 2 && tracks.every(t => t.readyState === 'ended'));
  await request();
  await camera('live');
  await page.evaluate(() => {
    const track = tracks.at(-1);
    Object.defineProperty(track, 'muted', { value: true, configurable: true });
    track.dispatchEvent(new Event('mute'));
  });
  await camera('muted');
  await page.evaluate(() => {
    const track = tracks.at(-1);
    delete track.muted;
    track.dispatchEvent(new Event('unmute'));
  });
  await camera('live');
  await page.evaluate(() => tracks.at(-1).dispatchEvent(new Event('ended')));
  await camera('ended');
  for (const action of ['Stop Camera', 'Upload Photo', 'pagehide', 'navigate']) {
    await request();
    await camera('live');
    if (action === 'pagehide') await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    else if (action === 'navigate') await page.getByRole('link', { name: 'Privacy Center' }).click();
    else await press(action);
    await page.waitForFunction(() => tracks.every(t => t.readyState === 'ended') && !document.querySelector('video')?.srcObject);
    if (action === 'Upload Photo') await press('Cancel');
  }
  await page.goto(base + '#/try/blackTop');
  await page.evaluate(() => { window.deny = true; });
  await request();
  await camera('denied');
  assert(await page.evaluate(() => requests.length === 7 && requests.every(r => r.audio === false)));
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
  console.log('Privacy checks passed: pipeline, identical notices, no practice capture, late grant, interruptions, denial and multi-track cleanup.');
}
