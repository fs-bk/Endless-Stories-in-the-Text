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
  await page.waitForTimeout(900);
  console.log('title:', await page.title());
  console.log('app children:', await page.evaluate(() => document.querySelector('#app').children.length));
  console.log('scroll size:', await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight, vw: innerWidth, vh: innerHeight })));
  console.log('store:', await page.evaluate(() => { try { return { activeRun: !!window.__ZILI__.store.activeRun, screen: window.__ZILI__.ui.screen, ls: !!localStorage.getItem('ziliqianqiu.v1') }; } catch (e) { return String(e); } }));
  await page.screenshot({ path: path.join(QA, 'home-1440.png'), fullPage: false });
  await page.screenshot({ path: path.join(QA, 'home-1440-full.png'), fullPage: true });
  console.log('console log count:', logs.length);
  for (const line of logs) console.log(line);
  await browser.close();
})();
