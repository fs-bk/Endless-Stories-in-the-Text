/* Generate the V2 preview screenshots used in README / delivery. */
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const { chromium } = require(
  process.env.PLAYWRIGHT_CORE_PATH ||
    path.join(process.env.TEMP || '/tmp', 'pinyin-dev-tools', 'node_modules', 'playwright-core')
);
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'previews');
fs.mkdirSync(OUT, { recursive: true });
const FILE = pathToFileURL(path.join(ROOT, '字里千秋.html')).href;

async function seedRun(page, current, phase, hanPos, letterIndex, elapsedRatio) {
  await page.evaluate(({ current, phase, hanPos, letterIndex, elapsedRatio }) => {
    const z = window.__ZILI__;
    const evs = z.events;
    const ratios = [0.72, 0.64, 0.58, 0.70, 0.61, 0.55, 0.67, 0.60, 0.53, 0.62, 0.57, 0.66, 0.59, 0.68, 0.54, 0.63, 0.56, 0.65, 0.58, 0.52];
    const results = evs.slice(0, current).map((ev, i) => {
      const savedPct = ratios[i % ratios.length] * 100;
      const elapsedMs = Math.round(ev.stats.limitMs * (1 - savedPct / 100));
      return { eventId: ev.id, elapsedMs, limitMs: ev.stats.limitMs, limitSec: ev.stats.limitSec, savedPct, points: Math.floor(savedPct + 1e-9), accuracy: 97.5, attempts: ev.stats.letterCount, errors: 4 };
    });
    const ev = evs[current];
    const run = {
      id: 'preview-run-' + current, current, phase, elapsedMs: Math.round(ev.stats.limitMs * elapsedRatio), timerStart: null,
      hanPos, letterIndex, attempts: Math.max(60, Math.round(hanPos * 3.2) + letterIndex), errors: 3, overtimeNotified: false,
      results, startedAt: Date.now() - 400000
    };
    z.store.activeRun = run;
    localStorage.setItem('ziliqianqiu.v2', JSON.stringify(z.store));
  }, { current, phase, hanPos, letterIndex, elapsedRatio });
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1']
  });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const shot = (name, full = false) => page.screenshot({ path: path.join(OUT, name), fullPage: full });
  await page.goto(FILE, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(700);
  await shot('home.png');

  // 1) New chapter opener: Marxism (act 13)
  await seedRun(page, 12, 'intro', 0, 0, 0);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(450);
  await page.locator('.hero-actions [data-action="continue-run"]').click();
  await page.waitForTimeout(650);
  await shot('opener.png');

  // 2) Music pause panel + gameplay at Space Age (act 16), with the reusable-rocket passage.
  await seedRun(page, 15, 'paused', 55, 2, 0.37);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(450);
  await page.locator('.hero-actions [data-action="continue-run"]').click();
  await page.waitForTimeout(550);
  await shot('pause.png');
  await page.locator('#resumeBtn').click();
  await page.waitForTimeout(900);
  await shot('gameplay.png');
  const gameplayInfo = await page.evaluate(() => {
    const s = document.querySelector('#storyText'); const cur = document.querySelector('.hanzi-token.is-current');
    const sr = s.getBoundingClientRect(); const cr = cur.getBoundingClientRect();
    return { title: document.querySelector('.typing-title').textContent, cur: cur.textContent, visible: cr.top >= sr.top - 1 && cr.bottom <= sr.bottom + 1, clearance: Math.round(sr.bottom - cr.bottom), audio: window.__ZILI__.music.getState() };
  });
  console.log('gameplay preview:', gameplayInfo);

  // 3) Codex single view and merged view
  await page.locator('#brandBtn').click();
  await page.waitForTimeout(350);
  await page.locator('[data-nav="codex"]').click();
  await page.waitForTimeout(450);
  await page.locator('.codex-link[data-event-id="fire"]').click();
  await page.waitForTimeout(300);
  await shot('codex-single.png');
  for (const id of ['electricity', 'space', 'global', 'home']) await page.locator(`input[data-codex-check="${id}"]`).check({ force: true });
  await page.waitForTimeout(250);
  await page.locator('[data-action="codex-merge-view"]').click();
  await page.waitForTimeout(500);
  await shot('codex.png');
  const du = page.locator('.char-card[data-char="都"]');
  console.log('merged 都 card count:', await du.count(), 'badge:', await du.locator('.char-card__multi').count());
  await du.click();
  await page.waitForTimeout(350);
  await shot('codex-readings.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  console.log('preview errors:', errors.length, errors.join('\n'));
  await browser.close();
})();
