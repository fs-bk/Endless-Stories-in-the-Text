/* Render every track through Web Audio and measure its output level. */
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require(
  process.env.PLAYWRIGHT_CORE_PATH ||
    path.join(process.env.TEMP || '/tmp', 'pinyin-dev-tools', 'node_modules', 'playwright-core')
);
const ROOT = path.join(__dirname, '..');
const FILE = pathToFileURL(path.join(ROOT, '字里千秋.html')).href;

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required']
  });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const logs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`[${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}\n${e.stack || ''}`));
  await page.goto(FILE, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(400);
  // A real click unlocks the user gesture requirement for audio.
  await page.locator('#helpBtn').click();
  await page.waitForTimeout(150);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);

  const ids = await page.evaluate(() => window.__ZILI__.events.map((e) => e.id));
  const results = [];
  for (const id of ids) {
    await page.evaluate((tid) => window.__ZILI__.music.setScene(tid, true), id);
    await page.waitForTimeout(180);
    let maxRms = 0;
    let maxPeak = 0;
    let sumRms = 0;
    let n = 0;
    for (let i = 0; i < 10; i++) {
      await page.waitForTimeout(150);
      const lv = await page.evaluate(() => window.__ZILI__.music.getLevel());
      maxRms = Math.max(maxRms, lv.rms);
      maxPeak = Math.max(maxPeak, lv.peak);
      sumRms += lv.rms;
      n++;
    }
    const st = await page.evaluate(() => window.__ZILI__.music.getState());
    results.push({ id, title: st.title, state: st.audioState, audible: st.audible, error: st.error, avgRms: +(sumRms / n).toFixed(4), maxRms: +maxRms.toFixed(4), maxPeak: +maxPeak.toFixed(4) });
  }
  console.log(JSON.stringify(results, null, 2));
  const silent = results.filter((r) => r.maxRms < 0.005 || r.maxPeak < 0.01);
  const clipping = results.filter((r) => r.maxPeak >= 0.98);
  const errored = results.filter((r) => r.error || r.state !== 'running' || !r.audible);
  console.log('silent:', silent.map((r) => r.id), '| clipping:', clipping.map((r) => r.id), '| errored:', errored.map((r) => r.id + ':' + (r.error || r.state)));
  console.log('rms range:', Math.min(...results.map((r) => r.avgRms)), '→', Math.max(...results.map((r) => r.avgRms)), '| peak max:', Math.max(...results.map((r) => r.maxPeak)));
  console.log('console errors/warnings:', logs.length);
  for (const l of logs) console.log(l);
  await browser.close();
  if (silent.length || clipping.length || errored.length || logs.length) process.exitCode = 1;
})();
