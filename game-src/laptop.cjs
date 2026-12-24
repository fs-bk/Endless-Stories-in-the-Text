const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const { chromium } = require(
  process.env.PLAYWRIGHT_CORE_PATH ||
    path.join(process.env.TEMP || '/tmp', 'pinyin-dev-tools', 'node_modules', 'playwright-core')
);
const ROOT = path.join(__dirname, '..');
const QA = path.join(ROOT, 'qa');
const FILE = pathToFileURL(path.join(ROOT, '字里千秋.html')).href;

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1']
  });
  for (const [label, w, h] of [['l1366', 1366, 768], ['l1280', 1280, 720], ['l1920', 1920, 1080], ['l1024', 1024, 768]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await page.goto(FILE, { waitUntil: 'load' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(QA, `${label}-home.png`) });
    const home = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, sh: document.documentElement.scrollHeight, vh: innerHeight }));
    await page.locator('.hero [data-action="new-run"]').first().click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(QA, `${label}-intro.png`) });
    const intro = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, sh: document.documentElement.scrollHeight, vh: innerHeight, opener: Math.round(document.querySelector('.opener').getBoundingClientRect().height) }));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(QA, `${label}-typing.png`) });
    const typing = await page.evaluate(() => {
      const card = document.querySelector('.typing-card').getBoundingClientRect();
      const kb = document.querySelector('#keyboard').getBoundingClientRect();
      const st = document.querySelector('#storyText').getBoundingClientRect();
      return { sw: document.documentElement.scrollWidth, iw: innerWidth, sh: document.documentElement.scrollHeight, vh: innerHeight, cardBottom: Math.round(card.bottom), keyboardTop: Math.round(kb.top), keyboardBottom: Math.round(kb.bottom), storyHeight: Math.round(st.height) };
    });
    console.log(label, JSON.stringify({ home, intro, typing, errs }));
    await page.waitForTimeout(600);
    const seq = await page.evaluate(() => window.__ZILI__.events[0].hanTokens.flatMap((t) => t.letters.map((l) => l.key)).join(''));
    // Type only 60% to see mid-state without finishing.
    await page.keyboard.type(seq.slice(0, 80), { delay: 2 });
    await page.waitForTimeout(120);
    await page.screenshot({ path: path.join(QA, `${label}-typing-mid.png`) });
    await ctx.close();
  }
  await browser.close();
})();
