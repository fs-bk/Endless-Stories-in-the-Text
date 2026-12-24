const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const { chromium } = require(
  process.env.PLAYWRIGHT_CORE_PATH ||
    path.join(process.env.TEMP || '/tmp', 'pinyin-dev-tools', 'node_modules', 'playwright-core')
);
const ROOT = path.join(__dirname, '..');
const QA = path.join(ROOT, 'qa');
fs.mkdirSync(QA, { recursive: true });
const FILE = pathToFileURL(path.join(ROOT, '字里千秋.html')).href;

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1', '--autoplay-policy=no-user-gesture-required']
  });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`[${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}\n${e.stack || ''}`));
  await page.goto(FILE, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(QA, 'v2-home.png') });
  console.log('home text:', (await page.locator('.hero-actions').innerText()).replace(/\n+/g, ' | '));
  await page.locator('.hero [data-action="new-run"]').click();
  await page.waitForTimeout(500);
  console.log('after start:', await page.evaluate(() => ({ phase: window.__ZILI__.store.activeRun?.phase, music: window.__ZILI__.music.getState(), ev: window.__ZILI__.store.activeRun?.current })));
  console.log('journey chip:', (await page.locator('.bgm-chip').innerText()).replace(/\n+/g, ' | '), '| class:', await page.locator('.bgm-chip').getAttribute('class'));
  await page.screenshot({ path: path.join(QA, 'v2-intro-01.png') });
  await page.screenshot({ path: path.join(QA, 'v2-intro-01-full.png'), fullPage: true });
  await page.waitForTimeout(1300);
  console.log('music level intro:', await page.evaluate(() => window.__ZILI__.music.getLevel()));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(600);
  console.log('typing:', await page.evaluate(() => ({ phase: window.__ZILI__.store.activeRun?.phase, music: window.__ZILI__.music.getState(), level: window.__ZILI__.music.getLevel() })));
  console.log('scroll info:', await page.evaluate(() => {
    const s = document.querySelector('#storyText'); const kb = document.querySelector('#keyboard');
    return { storyClient: s.clientHeight, storyScroll: s.scrollHeight, storyTop: Math.round(s.scrollTop), keyboardBottom: Math.round(kb.getBoundingClientRect().bottom), pageH: document.documentElement.scrollHeight, vh: innerHeight };
  }));
  await page.screenshot({ path: path.join(QA, 'v2-typing-01.png') });
  console.log('state colors:', await page.evaluate(() => {
    const q = (s) => getComputedStyle(document.querySelector(s));
    return {
      donePy: document.querySelector('.hanzi-token.is-done') ? q('.hanzi-token.is-done .hanzi-token__py').color : null,
      currentPy: q('.hanzi-token.is-current .hanzi-token__py').color,
      upcomingPy: q('.hanzi-token.is-upcoming .hanzi-token__py').color,
      doneCh: document.querySelector('.hanzi-token.is-done') ? q('.hanzi-token.is-done .hanzi-token__ch').color : null,
      currentCh: q('.hanzi-token.is-current .hanzi-token__ch').color,
      upcomingCh: q('.hanzi-token.is-upcoming .hanzi-token__ch').color,
      pySize: q('.hanzi-token__py').fontSize,
      pyWeight: q('.hanzi-token__py').fontWeight,
      legend: [...document.querySelectorAll('.legend-item')].map((e) => e.textContent.trim())
    };
  }));
  // Type some characters and check that the current token is kept in view.
  const seq = await page.evaluate(() => window.__ZILI__.events[0].hanTokens.flatMap((t) => t.letters.map((l) => l.key)).join(''));
  await page.keyboard.type(seq.slice(0, 55), { delay: 3 });
  await page.waitForTimeout(200);
  console.log('after 55 keys:', await page.evaluate(() => {
    const s = document.querySelector('#storyText'); const cur = document.querySelector('.hanzi-token.is-current'); const sr = s.getBoundingClientRect(); const cr = cur.getBoundingClientRect();
    return { hanPos: window.__ZILI__.store.activeRun.hanPos, scrollTop: s.scrollTop, scrollH: s.scrollHeight, clientH: s.clientHeight, curVisible: cr.top >= sr.top - 1 && cr.bottom <= sr.bottom + 1, curRow: document.querySelector('.hanzi-token.is-current').textContent };
  }));
  await page.screenshot({ path: path.join(QA, 'v2-typing-01-mid.png') });
  console.log('errors/warnings:', logs.length);
  for (const l of logs) console.log(l);
  await browser.close();
})();
