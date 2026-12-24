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
const shot = async (page, name, full = false) => page.screenshot({ path: path.join(QA, name), fullPage: full });

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1']
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const logs = [];
  page.on('console', (msg) => logs.push(`[${msg.type()}] ${msg.text()}`));
  page.on('pageerror', (err) => logs.push(`[pageerror] ${err.message}\n${err.stack || ''}`));
  await page.goto(FILE, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  await page.locator('[data-action="new-run"]').first().click();
  await page.waitForTimeout(600);
  console.log('after new-run:', await page.evaluate(() => ({ screen: window.__ZILI__.ui.screen, phase: window.__ZILI__.store.activeRun?.phase, current: window.__ZILI__.store.activeRun?.current })));
  console.log('opener title:', await page.locator('.opener__title').innerText());
  await shot(page, 'intro-01.png');
  await page.screenshot({ path: path.join(QA, 'intro-01-full.png'), fullPage: true });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  console.log('after Enter:', await page.evaluate(() => ({ phase: window.__ZILI__.store.activeRun?.phase, elapsed: window.__ZILI__.store.activeRun?.elapsedMs })));
  await shot(page, 'typing-01.png');
  console.log('timer:', await page.locator('#timerTime').innerText(), '| feed:', (await page.locator('#liveFeed').innerText()).replace(/\n+/g, ' '));
  // wrong key
  await page.keyboard.press('x');
  await page.waitForTimeout(200);
  console.log('after wrong:', await page.evaluate(() => ({ attempts: window.__ZILI__.store.activeRun?.attempts, errors: window.__ZILI__.store.activeRun?.errors, hint: document.querySelector('#liveHint')?.textContent })));
  await shot(page, 'typing-01-wrong.png');
  const seq = await page.evaluate(() => window.__ZILI__.events[0].hanTokens.flatMap((t) => t.letters.map((l) => l.key)).join(''));
  console.log('letters:', seq.length);
  await page.keyboard.type(seq, { delay: 4 });
  await page.waitForTimeout(600);
  console.log('after typing:', await page.evaluate(() => ({ phase: window.__ZILI__.store.activeRun?.phase, results: window.__ZILI__.store.activeRun?.results, hanPos: window.__ZILI__.store.activeRun?.hanPos })));
  console.log('done bar:', (await page.locator('#doneBar').innerText()).replace(/\n+/g, ' | '));
  await shot(page, 'done-01.png');
  await shot(page, 'done-01-full.png', true);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  console.log('after done Enter:', await page.evaluate(() => ({ phase: window.__ZILI__.store.activeRun?.phase, current: window.__ZILI__.store.activeRun?.current })));
  console.log('title now:', await page.title());
  await shot(page, 'intro-02.png');
  console.log('console log count:', logs.length);
  for (const line of logs) console.log(line);
  await browser.close();
})();
