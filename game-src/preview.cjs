/* Produce crisp final screenshots, including a mid-scroll state at event 06. */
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
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(FILE, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(650);
  await page.screenshot({ path: path.join(QA, 'final-home.png') });
  await page.screenshot({ path: path.join(QA, 'final-home-full.png'), fullPage: true });

  // Seed a believable paused mid-run at event 06 ("思想的星空"), with 22 Hanzi done
  // and the 23rd ("什") one key into its pinyin.
  await page.evaluate(() => {
    const z = window.__ZILI__;
    const evs = z.events;
    const now = Date.now();
    const results = evs.slice(0, 5).map((ev) => {
      const elapsedMs = Math.round(ev.stats.limitMs * 0.62);
      const savedPct = (1 - elapsedMs / ev.stats.limitMs) * 100;
      return { eventId: ev.id, elapsedMs, limitMs: ev.stats.limitMs, limitSec: ev.stats.limitSec, savedPct, points: Math.floor(savedPct + 1e-9), accuracy: 97.8, attempts: ev.stats.letterCount, errors: 3 };
    });
    const target = evs[5];
    const run = {
      id: 'preview-run', current: 5, phase: 'paused', elapsedMs: Math.round(target.stats.limitMs * 0.34), timerStart: null,
      hanPos: 22, letterIndex: 1, attempts: 70, errors: 2, overtimeNotified: false, results: results, startedAt: now - 500000
    };
    z.store.activeRun = run;
    localStorage.setItem('ziliqianqiu.v2', JSON.stringify(z.store));
  });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(QA, 'final-home-continue.png') });
  await page.locator('.hero-actions [data-action="continue-run"]').click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(QA, 'final-pause.png') });
  await page.locator('#resumeBtn').click();
  await page.waitForTimeout(520);
  await page.screenshot({ path: path.join(QA, 'final-gameplay.png') });
  const metrics = await page.evaluate(() => {
    const story = document.querySelector('#storyText');
    const tokens = [...story.querySelectorAll('.hanzi-token')];
    const py = [...story.querySelectorAll('.hanzi-token__py')];
    const badPy = py.filter((p) => {
      const card = p.closest('.hanzi-token').getBoundingClientRect();
      const r = p.getBoundingClientRect();
      return r.left < card.left - 0.5 || r.right > card.right + 0.5;
    }).length;
    const units = [...story.querySelectorAll('.story-unit')].map((u) => u.getBoundingClientRect());
    const rows = new Set(units.map((r) => Math.round(r.bottom / 20))).size;
    return { storyHeight: Math.round(story.getBoundingClientRect().height), tokenCount: tokens.length, badPy, rows, firstTokenWidth: Math.round(tokens[0].getBoundingClientRect().width * 10) / 10, scrollHeight: document.documentElement.scrollHeight, viewport: innerHeight };
  });
  console.log('gameplay metrics:', metrics);

  await page.locator('#brandBtn').click();
  await page.waitForTimeout(3000);
  await page.locator('[data-nav="codex"]').click();
  await page.waitForTimeout(450);
  await page.locator('.codex-link[data-event-id="fire"]').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(QA, 'final-codex.png') });
  await page.screenshot({ path: path.join(QA, 'final-codex-full.png'), fullPage: true });

  console.log('errors:', errors.length, errors.join('\n'));
  await browser.close();
})();
