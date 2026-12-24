/* Full happy-path + pause + persistence + codex + board QA in a real browser. */
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const { chromium } = require(
  process.env.PLAYWRIGHT_CORE_PATH ||
    path.join(process.env.TEMP || '/tmp', 'pinyin-dev-tools', 'node_modules', 'playwright-core')
);

const ROOT = path.join(__dirname, '..');
const QA = path.join(ROOT, 'qa');
fs.mkdirSync(path.join(QA, 'intros'), { recursive: true });
const FILE = pathToFileURL(path.join(ROOT, '字里千秋.html')).href;
const shot = async (page, name, full = false) => page.screenshot({ path: path.join(QA, name), fullPage: full });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1']
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const logs = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') logs.push(`[${msg.type()}] ${msg.text()}`);
  });
  page.on('pageerror', (err) => logs.push(`[pageerror] ${err.message}\n${err.stack || ''}`));
  const check = (cond, msg) => {
    if (!cond) {
      console.log('FAIL:', msg);
      process.exitCode = 1;
    } else {
      console.log('ok  :', msg);
    }
  };
  const state = async () => page.evaluate(() => {
    const z = window.__ZILI__;
    return {
      screen: z.ui.screen,
      phase: z.store.activeRun?.phase || null,
      current: z.store.activeRun?.current ?? null,
      results: z.store.activeRun?.results?.length ?? null,
      board: z.store.leaderboard.length,
      last: z.store.lastResult ? { score: z.store.lastResult.totalScore, rank: z.store.leaderboard.findIndex((r) => r.id === z.store.lastResult.id) + 1 } : null
    };
  });
  const waitPhase = async (phase) => {
    await page.waitForFunction((p) => window.__ZILI__.store.activeRun && window.__ZILI__.store.activeRun.phase === p, phase, { timeout: 8000 });
  };
  const seqFor = async (i) => page.evaluate((idx) => window.__ZILI__.events[idx].hanTokens.flatMap((t) => t.letters.map((l) => l.key)).join(''), i);

  await page.goto(FILE, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(650);
  check((await state()).screen === 'home', 'home loads at clean start');
  await shot(page, 'home-1440.png');
  await page.screenshot({ path: path.join(QA, 'home-1440-full.png'), fullPage: true });

  // How-to dialog
  await page.locator('#helpBtn').click();
  await page.waitForTimeout(350);
  check(await page.locator('#howtoDialog').evaluate((d) => d.open), 'how-to dialog opens');
  await shot(page, 'howto.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  check(!(await page.locator('#howtoDialog').evaluate((d) => d.open)), 'how-to dialog closes on Escape');

  // Begin a fresh scroll
  await page.locator('.hero [data-action="new-run"]').click();
  await page.waitForTimeout(450);
  let s = await state();
  check(s.screen === 'play' && s.phase === 'intro' && s.current === 0, 'new run opens first opener');

  for (let i = 0; i < 21; i++) {
    await waitPhase('intro');
    s = await state();
    if (s.current !== i) check(false, `expected current ${i}, got ${s.current}`);
    if (i === 0) await shot(page, 'intro-01.png');
    await page.waitForTimeout(i === 0 ? 200 : 380);
    await page.screenshot({ path: path.join(QA, 'intros', `ev-${String(i + 1).padStart(2, '0')}.png`) });

    // Intro → typing via Enter (first event), button click (some others), mostly Enter.
    if (i === 2) {
      await page.locator('#beginTypingBtn').click();
    } else {
      await page.keyboard.press('Enter');
    }
    await waitPhase('typing');
    const seq = await seqFor(i);
    if (i === 0) {
      await page.keyboard.press('x');
      await page.waitForTimeout(120);
      check((await page.evaluate(() => window.__ZILI__.store.activeRun.errors)) === 1, 'wrong key is counted and does not advance');
      await shot(page, 'typing-01-wrong.png');
      await page.keyboard.type(seq, { delay: 4 });
    } else if (i === 5) {
      const cut = Math.floor(seq.length * 0.24);
      await page.keyboard.type(seq.slice(0, cut), { delay: 4 });
      await page.waitForTimeout(150);
      await shot(page, 'typing-mid-06.png');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      check(await page.locator('#pauseDialog').evaluate((d) => d.open), 'Esc opens pause dialog');
      const elapsed1 = await page.evaluate(() => window.__ZILI__.store.activeRun.elapsedMs);
      await shot(page, 'pause.png');
      await page.waitForTimeout(700);
      const elapsed2 = await page.evaluate(() => window.__ZILI__.store.activeRun.elapsedMs);
      check(Math.abs(elapsed2 - elapsed1) < 1, 'timer is frozen while paused');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(150);
      check((await state()).phase === 'typing', 'Esc resumes typing');
      check(!(await page.locator('#pauseDialog').evaluate((d) => d.open)), 'pause dialog closed after resume');
      await page.keyboard.type(seq.slice(cut), { delay: 4 });
    } else if (i === 8) {
      const cut = Math.floor(seq.length * 0.42);
      await page.keyboard.type(seq.slice(0, cut), { delay: 5 });
      await page.waitForTimeout(120);
      await shot(page, 'typing-mid-09.png');
      await page.keyboard.type(seq.slice(cut), { delay: 4 });
    } else {
      await page.keyboard.type(seq, { delay: 3 });
    }

    await waitPhase('done');
    await page.waitForTimeout(180);
    if (i === 0) await shot(page, 'done-01.png');
    if (i === 4) await shot(page, 'done-05.png');
    if (i === 20) await shot(page, 'done-21.png');
    if (i === 5) {
      const pauseState = await page.evaluate(() => ({ pointText: document.querySelector('.done-title strong').textContent, pauseBtn: !!document.querySelector('.pause-btn') }));
      check(!pauseState.pauseBtn, 'pause button hidden after completion');
    }
    await page.keyboard.press('Enter');
    await page.waitForTimeout(i === 20 ? 500 : 260);
    if (i < 20) {
      const st = await state();
      if (!(st.phase === 'intro' && st.current === i + 1)) check(false, `Enter should advance to intro ${i + 1}, got ${JSON.stringify(st)}`);
    }
  }

  s = await state();
  check(s.screen === 'result' && s.last && s.board === 1, 'finishing 21st event opens result and writes one record');
  check(s.last && s.last.rank === 1, 'new record is rank 1 on the local board');
  const resultData = await page.evaluate(() => {
    const z = window.__ZILI__;
    const r = z.store.lastResult;
    return {
      score: r.totalScore, domScore: Number(document.querySelector('.score-total strong').textContent),
      max: r.maxScore, sumPoints: r.events.reduce((a, e) => a + e.points, 0),
      lengths: r.events.length, limit: z.store.leaderboard.length, name: r.name,
      ls: Boolean(localStorage.getItem('ziliqianqiu.v2')), active: z.store.activeRun
    };
  });
  check(resultData.score === resultData.domScore && resultData.score === resultData.sumPoints, 'result DOM score equals sum of event points');
  check(resultData.max === 2100, 'result max score is 2100 for 21 chapters');
  check(resultData.lengths === 21 && resultData.active === null && resultData.ls, '21 results saved, active run cleared, localStorage populated');
  console.log('     result summary:', resultData);
  await shot(page, 'result.png');
  await page.screenshot({ path: path.join(QA, 'result-full.png'), fullPage: true });

  // Rename the record.
  await page.locator('#resultName').fill('听松客');
  await page.waitForTimeout(150);
  const renamed = await page.evaluate(() => ({ last: window.__ZILI__.store.lastResult.name, board: window.__ZILI__.store.leaderboard[0].name, hero: document.querySelector('.result-hero [data-record-name]').textContent }));
  check(renamed.last === '听松客' && renamed.board === '听松客' && renamed.hero === '听松客', 'renaming updates last result, leaderboard and all displayed names');
  await page.locator('#resultName').blur();

  // Leaderboard view + record dialog.
  await page.locator('.result-actions [data-action="nav"][data-screen="leaderboard"]').click();
  await page.waitForTimeout(500);
  check((await state()).screen === 'leaderboard', 'leaderboard screen opens from result');
  await shot(page, 'board.png');
  await page.screenshot({ path: path.join(QA, 'board-full.png'), fullPage: true });
  await page.locator('.podium-card__btn').first().click();
  await page.waitForTimeout(350);
  check(await page.locator('#recordDialog').evaluate((d) => d.open), 'record dialog opens');
  await shot(page, 'record-dialog.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  check(!(await page.locator('#recordDialog').evaluate((d) => d.open)), 'record dialog closes');

  // Codex view: default pinyin, A–Z groups, search, toggle, detail.
  await page.locator('[data-nav="codex"]').click();
  await page.waitForTimeout(500);
  check((await state()).screen === 'codex', 'codex screen opens');
  const codexInfo = await page.evaluate(() => {
    const links = [...document.querySelectorAll('.codex-link')];
    const panel = document.querySelector('#codexPanel');
    const labels = [...panel.querySelectorAll('.letter-run__label')].map((e) => e.textContent);
    const pys = [...panel.querySelectorAll('.char-card')].slice(0, 6).map((e) => ({ py: e.querySelector('.char-card__py').textContent, ch: e.querySelector('.char-card__ch').textContent }));
    const pyOpacities = [...panel.querySelectorAll('.char-card__py')].slice(0, 6).map((e) => getComputedStyle(e).opacity);
    return { count: links.length, labels, pys, pyOpacities, pyHidden: panel.classList.contains('is-hide-py'), active: document.querySelector('.codex-link.is-active .codex-link__title')?.textContent };
  });
  check(codexInfo.count === 21, 'codex lists 21 event categories');
  check(codexInfo.labels.join('') === [...codexInfo.labels].sort().join(''), 'letter groups are in A→Z order');
  check(codexInfo.labels.every((l, i) => i === 0 || l > codexInfo.labels[i - 1]), 'letter labels strictly ascending');
  check(codexInfo.pyHidden === false, 'codex pinyin is visible by default');
  check(codexInfo.pyOpacities.every((v) => Number(v) > 0.9), 'codex pinyin glyphs are actually visible by default');
  console.log('     first groups:', codexInfo.labels.slice(0, 12).join(' '), '| first cards:', codexInfo.pys.map((c) => c.ch + '(' + c.py + ')').join(' '));
  await shot(page, 'codex.png');
  await page.screenshot({ path: path.join(QA, 'codex-full.png'), fullPage: true });

  await page.locator('#codexSearch').fill('huo');
  await page.waitForTimeout(350);
  const searchInfo = await page.evaluate(() => ({
    summary: document.querySelector('.search-summary')?.innerText.replace(/\n+/g, ' | '),
    events: [...document.querySelectorAll('.search-event')].map((s) => s.querySelector('.search-event__head b')?.textContent),
    hasHuoChars: [...document.querySelectorAll('.search-event .char-card')].some((c) => c.querySelector('.char-card__ch').textContent === '火')
  }));
  check(searchInfo.hasHuoChars && searchInfo.events.length > 0, 'search by pinyin finds 火 across events');
  await shot(page, 'codex-search.png');
  await page.locator('.search-box__clear').click();
  await page.waitForTimeout(200);
  check((await page.locator('#codexSearch').inputValue()) === '', 'clear search resets input');

  await page.locator('[data-action="toggle-pinyin"]').click();
  await page.waitForTimeout(220);
  check((await page.locator('#codexPanel').evaluate((p) => p.classList.contains('is-hide-py'))), 'pinyin toggle hides codex pinyin');
  await shot(page, 'codex-hide-py.png');
  await page.locator('[data-action="toggle-pinyin"]').click();
  await page.waitForTimeout(200);
  check(!(await page.locator('#codexPanel').evaluate((p) => p.classList.contains('is-hide-py'))), 'pinyin toggle shows codex pinyin again');

  await page.locator('.char-card').first().click();
  await page.waitForTimeout(300);
  check(await page.locator('#charDialog').evaluate((d) => d.open), 'char detail opens');
  await shot(page, 'char-dialog.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  // A category click in the sidebar changes the codex content.
  const beforeTitle = await page.locator('.codex-event-head h2').innerText();
  await page.locator('.codex-link[data-event-id="writing"]').click();
  await page.waitForTimeout(250);
  const afterTitle = await page.locator('.codex-event-head h2').innerText();
  check(beforeTitle !== afterTitle && afterTitle === '文字的诞生', 'selecting another event changes codex category');

  // Reload: result and board persist, home offers a new scroll and a last score sheet.
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(500);
  const persisted = await page.evaluate(() => {
    const z = window.__ZILI__;
    return { screen: z.ui.screen, board: z.store.leaderboard.length, last: z.store.lastResult?.name, score: z.store.lastResult?.totalScore, active: !!z.store.activeRun, cta: document.querySelector('.hero [data-action]').textContent.replace(/\s+/g, ' ').trim() };
  });
  check(persisted.screen === 'home' && persisted.board === 1 && persisted.last === '听松客' && persisted.active === false, 'reload restores leaderboard and last result name');
  check(persisted.cta.includes('再展长卷'), 'home CTA offers another scroll after a finished run');
  console.log('     persisted:', persisted);

  // Empty home after clearing leaderboard: use confirm dialog flow.
  await page.locator('[data-nav="leaderboard"]').click();
  await page.waitForTimeout(350);
  await page.locator('[data-action="clear-board"]').click();
  await page.waitForTimeout(250);
  check(await page.locator('#confirmDialog').evaluate((d) => d.open), 'clear board asks for confirmation');
  await shot(page, 'confirm-clear.png');
  await page.locator('#confirmCancel').click();
  await page.waitForTimeout(200);
  check((await page.evaluate(() => window.__ZILI__.store.leaderboard.length)) === 1, 'cancel keeps leaderboard');
  await page.locator('[data-action="clear-board"]').click();
  await page.waitForTimeout(200);
  await page.locator('#confirmOk').click();
  await page.waitForTimeout(350);
  check((await page.evaluate(() => window.__ZILI__.store.leaderboard.length)) === 0, 'confirm clears leaderboard');
  check(await page.locator('.board-empty').isVisible(), 'board empty state appears');
  await shot(page, 'board-empty.png');
  check((await page.evaluate(() => window.__ZILI__.store.lastResult?.name)) === '听松客', 'last result card survives clearing the board');

  console.log('---- console errors/warnings:', logs.length);
  for (const line of logs) console.log(line);
  await browser.close();
})();
