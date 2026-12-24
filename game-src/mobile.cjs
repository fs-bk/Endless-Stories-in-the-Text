/* Responsive QA at 390×844 and 768×1024, including a full run. */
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

async function runViewport(browser, label, viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile: viewport.width < 500, hasTouch: viewport.width < 500 });
  const page = await context.newPage();
  const logs = [];
  page.on('console', (msg) => { if (msg.type() === 'error' || msg.type() === 'warning') logs.push(`[${msg.type()}] ${msg.text()}`); });
  page.on('pageerror', (err) => logs.push(`[pageerror] ${err.message}\n${err.stack || ''}`));
  const check = (cond, msg) => { console.log((cond ? 'ok  : ' : 'FAIL: ') + `[${label}] ` + msg); if (!cond) process.exitCode = 1; };
  const shot = async (name, full = false) => page.screenshot({ path: path.join(QA, `${label}-${name}.png`), fullPage: full });
  const noOverflow = async (where) => {
    const info = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: innerWidth,
      vv: Math.round(visualViewport.width),
      cw: document.documentElement.clientWidth,
      bodySw: document.body.scrollWidth
    }));
    check(info.sw <= Math.min(info.vv, info.cw) + 1, `${where}: no horizontal overflow (scrollWidth ${info.sw} vs viewport ${Math.min(info.vv, info.cw)})`);
  };
  const state = async () => page.evaluate(() => ({ screen: window.__ZILI__.ui.screen, phase: window.__ZILI__.store.activeRun?.phase || null, current: window.__ZILI__.store.activeRun?.current ?? null, board: window.__ZILI__.store.leaderboard.length, last: window.__ZILI__.store.lastResult?.totalScore ?? null }));
  const waitPhase = async (phase) => page.waitForFunction((p) => window.__ZILI__.store.activeRun && window.__ZILI__.store.activeRun.phase === p, phase, { timeout: 8000 });
  const seqFor = async (i) => page.evaluate((idx) => window.__ZILI__.events[idx].hanTokens.flatMap((t) => t.letters.map((l) => l.key)).join(''), i);

  await page.goto(FILE, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(600);
  await shot('home', false);
  await shot('home-full', true);
  await noOverflow('home');

  // How-to modal
  await page.locator('#helpBtn').click();
  await page.waitForTimeout(350);
  const howto = await page.locator('#howtoDialog').boundingBox();
  check(howto && howto.x >= 0 && howto.x + howto.width <= viewport.width + 1, 'how-to dialog fits viewport');
  await shot('howto', false);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);

  await page.locator('.hero [data-action="new-run"]').click();
  await waitPhase('intro');
  await page.waitForTimeout(520);
  await shot('intro-01', false);
  await shot('intro-01-full', true);
  await noOverflow('intro');

  await page.keyboard.press('Enter');
  await waitPhase('typing');
  await page.waitForTimeout(520);
  await shot('typing-01', false);
  await noOverflow('typing');
  const kbInfo = await page.evaluate(() => {
    const keys = [...document.querySelectorAll('.key')];
    const keyboard = document.querySelector('#keyboard')?.getBoundingClientRect();
    const clipped = keys.filter((k) => { const r = k.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 0.5; }).length;
    return { keyCount: keys.length, clipped, keyboardWidth: keyboard ? Math.round(keyboard.width) : 0 };
  });
  check(kbInfo.keyCount === 26 && kbInfo.clipped === 0, `on-screen keyboard fits (${JSON.stringify(kbInfo)})`);
  const seq0 = await seqFor(0);
  await page.keyboard.type(seq0.slice(0, 22), { delay: 3 });
  await page.waitForTimeout(150);
  await shot('typing-mid', false);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(320);
  await shot('pause', false);
  const pauseBox = await page.locator('#pauseDialog').boundingBox();
  check(pauseBox && pauseBox.x >= 0 && pauseBox.x + pauseBox.width <= viewport.width + 1, 'pause dialog fits viewport');
  await page.locator('#resumeBtn').click();
  await page.waitForTimeout(150);
  await page.keyboard.type(seq0.slice(22), { delay: 2 });
  await waitPhase('done');
  await page.waitForTimeout(450);
  await shot('done-01', false);
  await noOverflow('done');
  await page.keyboard.press('Enter');
  await waitPhase('intro');
  await page.waitForTimeout(250);

  // Finish the remaining events quickly.
  for (let i = 1; i < 21; i++) {
    await waitPhase('intro');
    await page.keyboard.press('Enter');
    await waitPhase('typing');
    const seq = await seqFor(i);
    await page.keyboard.type(seq, { delay: 1 });
    await waitPhase('done');
    if (i === 10) {
      await page.waitForTimeout(200);
      await shot('typing-done-long', false);
      await noOverflow('long event done');
    }
    await page.keyboard.press('Enter');
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(450);
  const st = await state();
  check(st.screen === 'result' && st.board === 1 && st.last != null, 'result screen after 21 events');
  await shot('result', false);
  await shot('result-full', true);
  await noOverflow('result');

  await page.locator('[data-nav="leaderboard"]').click();
  await page.waitForTimeout(420);
  await shot('board', false);
  await shot('board-full', true);
  await noOverflow('board');
  await page.locator('.podium-card__btn').first().click();
  await page.waitForTimeout(320);
  const recordBox = await page.locator('#recordDialog').boundingBox();
  check(recordBox && recordBox.x >= 0 && recordBox.x + recordBox.width <= viewport.width + 1, 'record dialog fits viewport');
  await shot('record', false);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);

  await page.locator('[data-nav="codex"]').click();
  await page.waitForTimeout(450);
  await shot('codex', false);
  await shot('codex-full', true);
  await noOverflow('codex');
  const codexWidth = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('#codexPanel .char-card')];
    const bad = cards.filter((c) => { const r = c.getBoundingClientRect(); return r.left < -0.5 || r.right > innerWidth + 0.5; }).length;
    const panel = document.querySelector('#codexPanel').getBoundingClientRect();
    return { cards: cards.length, bad, panelRight: Math.round(panel.right), vw: innerWidth };
  });
  check(codexWidth.bad === 0, `codex cards fit inside viewport (${JSON.stringify(codexWidth)})`);
  await page.locator('#codexSearch').fill('shi');
  await page.waitForTimeout(350);
  await shot('codex-search', false);
  await noOverflow('codex search');
  await page.locator('.search-box__clear').click();
  await page.waitForTimeout(200);
  await page.locator('#codexIndex .codex-link[data-event-id="genes"]').click();
  await page.waitForTimeout(300);
  await shot('codex-genes', false);
  await noOverflow('codex genes');

  console.log(`---- [${label}] console errors/warnings: ${logs.length}`);
  for (const line of logs) console.log(line);
  await context.close();
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--allow-file-access-from-files', '--hide-scrollbars']
  });
  await runViewport(browser, 'm390', { width: 390, height: 844 });
  await runViewport(browser, 't768', { width: 768, height: 1024 });
  await browser.close();
})();
