/* Edge-case QA: mid-run reload, nav-away pause, new-run confirm, restart,
 * overtime scoring, full codex ordering, and multi-record leaderboard tie-breaks.
 */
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
  page.on('console', (msg) => { if (msg.type() === 'error' || msg.type() === 'warning') logs.push(`[${msg.type()}] ${msg.text()}`); });
  page.on('pageerror', (err) => logs.push(`[pageerror] ${err.message}\n${err.stack || ''}`));
  const check = (cond, msg) => { console.log((cond ? 'ok  : ' : 'FAIL: ') + msg); if (!cond) process.exitCode = 1; };
  const shot = async (name, full = false) => page.screenshot({ path: path.join(QA, name), fullPage: full });
  const z = (fn, arg) => page.evaluate(fn, arg);
  const waitPhase = async (phase) => page.waitForFunction((p) => window.__ZILI__.store.activeRun && window.__ZILI__.store.activeRun.phase === p, phase, { timeout: 8000 });
  const cleanReload = async () => {
    await page.goto(FILE, { waitUntil: 'load' });
    await z(() => localStorage.clear());
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(500);
  };
  const remainingSeq = async () => z(() => {
    const zz = window.__ZILI__;
    const r = zz.store.activeRun;
    const ev = zz.events[r.current];
    let out = '';
    for (let h = r.hanPos; h < ev.hanTokens.length; h++) {
      const letters = ev.hanTokens[h].letters;
      const start = h === r.hanPos ? r.letterIndex : 0;
      for (let i = start; i < letters.length; i++) out += letters[i].key;
    }
    return out;
  });
  const seqOf = async (i) => z((idx) => window.__ZILI__.events[idx].hanTokens.flatMap((t) => t.letters.map((l) => l.key)).join(''), i);
  const runInfo = async () => z(() => {
    const r = window.__ZILI__.store.activeRun;
    return r ? { id: r.id, current: r.current, phase: r.phase, hanPos: r.hanPos, letterIndex: r.letterIndex, attempts: r.attempts, errors: r.errors, elapsedMs: r.elapsedMs, results: r.results.length, overtime: r.overtimeNotified } : null;
  });

  /* ───────── 1. Reload mid-typing keeps position and pauses the clock ───────── */
  await cleanReload();
  await page.locator('.hero [data-action="new-run"]').click();
  await waitPhase('intro');
  await page.keyboard.press('Enter');
  await waitPhase('typing');
  const seq0 = await seqOf(0);
  await page.keyboard.type(seq0.slice(0, 31), { delay: 3 });
  await page.waitForTimeout(100);
  const beforeReload = await runInfo();
  await page.waitForTimeout(500);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(500);
  const afterReload = await runInfo();
  const homeInfo = await z(() => ({ cta: document.querySelector('.hero-actions [data-action]').textContent.replace(/\s+/g, ' ').trim(), mini: document.querySelector('.hero-mini-note').textContent.replace(/\s+/g, ' ').trim() }));
  check(afterReload && afterReload.phase === 'paused' && afterReload.hanPos === beforeReload.hanPos && afterReload.letterIndex === beforeReload.letterIndex && afterReload.attempts === beforeReload.attempts, 'reload mid-typing keeps typed position and pauses');
  check(homeInfo.cta.includes('继续长卷') && homeInfo.mini.includes('第 01 幕'), 'home offers to continue the saved scroll');
  await shot('edge-home-continue.png');
  await page.locator('.hero-actions [data-action="continue-run"]').click();
  await page.waitForTimeout(500);
  check((await runInfo()).phase === 'paused' && await page.locator('#pauseDialog').evaluate((d) => d.open), 'continuing a saved run opens the pause dialog before resuming');
  const frozen1 = await runInfo();
  await page.waitForTimeout(600);
  const frozen2 = await runInfo();
  check(frozen1.elapsedMs === frozen2.elapsedMs, 'timer stays frozen after reload until explicitly resumed');
  await shot('edge-pause-after-reload.png');
  await page.locator('#resumeBtn').click();
  await page.waitForTimeout(180);
  check((await runInfo()).phase === 'typing' && !(await page.locator('#pauseDialog').evaluate((d) => d.open)), 'resume continues the saved typing');
  const rest0 = await remainingSeq();
  await page.keyboard.type(rest0, { delay: 2 });
  await waitPhase('done');
  const firstDone = await z(() => window.__ZILI__.store.activeRun.results[0]);
  check(firstDone.attempts === 31 + rest0.length && firstDone.errors === 0, 'reloaded attempt stats stay consistent');
  check(firstDone.points > 0 && firstDone.savedPct > 0, 'reloaded run can still score normally');
  await page.keyboard.press('Enter');
  await waitPhase('intro');
  check((await runInfo()).current === 1, 'Enter after reloaded event advances normally');

  /* ───────── 2. Leaving via nav auto-pauses; returning opens pause dialog ───────── */
  await page.keyboard.press('Enter');
  await waitPhase('typing');
  const seq1 = await seqOf(1);
  await page.keyboard.type(seq1.slice(0, 17), { delay: 2 });
  await page.waitForTimeout(100);
  const beforeNav = await runInfo();
  await page.locator('[data-nav="codex"]').click();
  await page.waitForTimeout(450);
  check((await z(() => window.__ZILI__.ui.screen)) === 'codex', 'header nav goes to codex');
  const pausedOnCodex = await runInfo();
  check(pausedOnCodex.phase === 'paused' && pausedOnCodex.hanPos === beforeNav.hanPos, 'leaving play via nav auto-pauses and preserves typing');
  check(!(await page.locator('#pauseDialog').evaluate((d) => d.open)), 'pause dialog is not forced on top of codex');
  await page.locator('[data-nav="journey"]').click();
  await page.waitForTimeout(500);
  check((await z(() => window.__ZILI__.ui.screen)) === 'play' && await page.locator('#pauseDialog').evaluate((d) => d.open), 'journey nav returns to the paused run with dialog');
  await shot('edge-return-from-codex.png');
  await page.locator('#resumeBtn').click();
  await page.waitForTimeout(180);
  const afterResumeNav = await runInfo();
  check(afterResumeNav.phase === 'typing' && afterResumeNav.hanPos === beforeNav.hanPos, 'resuming after nav preserves same character position');
  const rest1 = await remainingSeq();
  await page.keyboard.type(rest1, { delay: 2 });
  await waitPhase('done');
  await page.keyboard.press('Enter');
  await waitPhase('intro');
  check((await runInfo()).current === 2, 'second event advances to third after nav-pause detour');

  /* ───────── 3. Switching to a new scroll asks first ───────── */
  await page.locator('#brandBtn').click();
  await page.waitForTimeout(450);
  const oldId = (await runInfo()).id;
  await page.locator('.hero-mini-note [data-action="new-run"]').click();
  await page.waitForTimeout(300);
  check(await page.locator('#confirmDialog').evaluate((d) => d.open), 'starting over with an active run asks for confirmation');
  await shot('edge-newrun-confirm.png');
  await page.locator('#confirmCancel').click();
  await page.waitForTimeout(220);
  check((await runInfo()).id === oldId && (await z(() => window.__ZILI__.ui.screen)) === 'home', 'canceling new-run keeps the active run');
  await page.locator('.hero-mini-note [data-action="new-run"]').click();
  await page.waitForTimeout(220);
  await page.locator('#confirmOk').click();
  await page.waitForTimeout(450);
  const newRun = await runInfo();
  check(newRun.id !== oldId && newRun.current === 0 && newRun.phase === 'intro', 'confirming new-run starts a fresh run at the first opener');

  /* ───────── 4. Restart current event, then run out of time on purpose ───────── */
  await page.keyboard.press('Enter');
  await waitPhase('typing');
  await page.keyboard.type(seq0.slice(0, 20), { delay: 2 });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.locator('#restartEventBtn').click();
  await page.waitForTimeout(250);
  const restarted = await runInfo();
  check(restarted.phase === 'typing' && restarted.hanPos === 0 && restarted.letterIndex === 0 && restarted.attempts === 0 && restarted.elapsedMs === 0, 'restart event clears progress and elapsed time');
  await page.waitForTimeout(100);
  // Fast-forward to 300 ms before the limit, then let the real timer cross it.
  const limitMs = await z(() => window.__ZILI__.events[0].stats.limitMs);
  await z(([lm]) => {
    const r = window.__ZILI__.store.activeRun;
    r.elapsedMs = lm - 300;
    r.timerStart = performance.now();
  }, [limitMs]);
  await page.waitForTimeout(700);
  const overtimeState = await z(() => ({
    cls: document.querySelector('#timerBox').className,
    label: document.querySelector('#timerLabel').textContent,
    time: document.querySelector('#timerTime').textContent,
    notif: window.__ZILI__.store.activeRun.overtimeNotified,
    phase: window.__ZILI__.store.activeRun.phase
  }));
  check(overtimeState.phase === 'typing' && overtimeState.cls.includes('is-overtime') && overtimeState.notif && overtimeState.label === '已超时' && overtimeState.time.startsWith('+'), 'overtime switches the timer into + overtime state and does not stop play');
  await shot('edge-overtime-typing.png');
  await page.keyboard.type(seq0, { delay: 2 });
  await waitPhase('done');
  const overResult = await z(() => ({ r: window.__ZILI__.store.activeRun.results[0], summary: document.querySelector('.done-summary').textContent, pointsText: document.querySelector('.done-title strong').textContent }));
  check(overResult.r.points === 0 && overResult.pointsText.includes('0 分') && overResult.summary.includes('超时'), 'overtime event completes with 0 points and explains the overtime');
  await shot('edge-overtime-done.png');
  await page.keyboard.press('Enter');
  await waitPhase('intro');
  check((await runInfo()).current === 1, 'Enter still advances after an overtime event');

  /* ───────── 5. Leave from pause dialog to home, then resume via Continue ───────── */
  await page.keyboard.press('Enter');
  await waitPhase('typing');
  const seq1b = await seqOf(1);
  await page.keyboard.type(seq1b.slice(0, 9), { delay: 2 });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.locator('#leavePlayBtn').click();
  await page.waitForTimeout(400);
  check((await z(() => window.__ZILI__.ui.screen)) === 'home' && (await runInfo()).phase === 'paused', 'leave from pause saves and returns home');
  await page.locator('.hero-actions [data-action="continue-run"]').click();
  await page.waitForTimeout(500);
  check(await page.locator('#pauseDialog').evaluate((d) => d.open), 'continue after leave opens pause dialog');
  await page.locator('#resumeBtn').click();
  await page.waitForTimeout(200);
  check((await runInfo()).phase === 'typing' && (await runInfo()).hanPos > 0, 'progress after leave-and-return is intact');

  /* ───────── 6. Every codex category renders exactly in pinyin A→Z order ───────── */
  await cleanReload();
  await page.locator('[data-nav="codex"]').click();
  await page.waitForTimeout(400);
  const allSorting = await z(() => {
    const zz = window.__ZILI__;
    const results = [];
    for (const btn of [...document.querySelectorAll('.codex-link')]) {
      btn.click();
      const ev = zz.events.find((e) => e.id === btn.dataset.eventId);
      const panel = document.querySelector('#codexPanel');
      const domItems = [...panel.querySelectorAll('.letter-run')].flatMap((run) => [...run.querySelectorAll('.char-card')].map((card) => ({ ch: card.querySelector('.char-card__ch').textContent, py: card.querySelector('.char-card__py').textContent, letter: run.querySelector('.letter-run__label').textContent })));
      const expected = ev.codex.map((c) => ({ ch: c.ch, py: c.py, letter: c.initial }));
      const labels = [...panel.querySelectorAll('.letter-run__label')].map((e) => e.textContent);
      results.push({ id: ev.id, title: ev.title, count: domItems.length, expected: expected.length, same: JSON.stringify(domItems) === JSON.stringify(expected), labelsSorted: labels.every((l, i) => i === 0 || l > labels[i - 1]), allPyVisible: [...panel.querySelectorAll('.char-card__py')].every((e) => e.textContent.length > 0) });
    }
    return results;
  });
  check(allSorting.length === 21 && allSorting.every((r) => r.same && r.count === r.expected && r.labelsSorted && r.allPyVisible), 'all 21 codex categories match compiled pinyin-sorted order and initial-letter runs');
  console.log('     codex total DOM chars:', allSorting.reduce((a, r) => a + r.count, 0));
  const firstLabels = await z(() => [...document.querySelectorAll('#codexPanel .letter-run__label')].map((e) => e.textContent));
  console.log('     first category labels:', firstLabels.join(' '));

  /* ───────── 7. Multi-record board: podium, tie-breaks, table, details ───────── */
  const seeded = await z(() => {
    const zz = window.__ZILI__;
    const seedDefs = [
      ['seed-1', '拾光', 1750, 68000, 97.5, 7000],
      ['seed-2', '听松客', 1750, 70000, 99.5, 8000],
      ['seed-3', '青崖', 1700, 60000, 98.0, 6000],
      ['seed-4', '小满', 1650, 55000, 100, 5000],
      ['seed-5', '甲', 1600, 59000, 99.0, 4000],
      ['seed-6', '乙', 1600, 59000, 99.5, 3000],
      ['seed-7', '远舟', 1500, 50000, 100, 2000]
    ];
    const N = zz.events.length;
    const makeEvents = (name, totalScore, totalMs) => zz.events.map((ev, i) => {
      const base = Math.floor(totalScore / N);
      const remainder = totalScore - base * N;
      const elapsed = Math.round((totalMs / N) * 1000) / 1000;
      const limitMs = ev.stats.limitMs;
      const savedPct = (1 - elapsed / limitMs) * 100;
      return { eventId: ev.id, chapter: ev.chapter, title: ev.title, era: ev.era, elapsedMs: elapsed, limitMs, limitSec: ev.stats.limitSec, savedPct, points: base + (i < remainder ? 1 : 0), accuracy: 99, attempts: 160, errors: 2 };
    });
    const records = seedDefs.map(([id, name, score, totalMs, accuracy, completedAt]) => ({
      id, name, completedAt, totalScore: score, maxScore: zz.events.length * 100, averageSaved: (score / N), totalMs, totalLimitMs: zz.events.reduce((a, e) => a + e.stats.limitMs, 0), totalAttempts: 3360, totalErrors: 30, accuracy, events: makeEvents(name, score, totalMs)
    }));
    zz.store.leaderboard = records.slice();
    zz.store.lastResult = records.find((r) => r.id === 'seed-2');
    zz.store.activeRun = null;
    localStorage.setItem('ziliqianqiu.v2', JSON.stringify(zz.store));
    zz.goToScreen('leaderboard');
    return records.map((r) => r.id);
  });
  await page.waitForTimeout(500);
  const boardData = await z(() => ({
    podium: [...document.querySelectorAll('.podium-card')].map((c) => ({ place: c.dataset.place, name: c.querySelector('[data-record-name]').textContent })),
    rows: [...document.querySelectorAll('.board-table tbody tr')].map((tr) => ({ rank: tr.querySelector('.board-rank').textContent.trim(), name: tr.querySelector('[data-record-name]').textContent })),
    heading: [...document.querySelectorAll('.heading-stat strong')].map((e) => e.textContent)
  }));
  check(boardData.podium.length === 3 && boardData.podium[0].place === '2' && boardData.podium[0].name === '听松客' && boardData.podium[1].place === '1' && boardData.podium[1].name === '拾光' && boardData.podium[2].place === '3' && boardData.podium[2].name === '青崖', 'podium shows correct 2-1-3 order with score-then-time tie-break');
  check(JSON.stringify(boardData.rows) === JSON.stringify([
    { rank: '4', name: '小满' }, { rank: '5', name: '乙' }, { rank: '6', name: '甲' }, { rank: '7', name: '远舟' }
  ]), 'table orders remaining records; equal score+time breaks by accuracy');
  check(boardData.heading[0] === '7' && boardData.heading[1] === '1750' && boardData.heading[2] === '2100', 'board heading stats reflect records and max');
  await shot('board-multi.png');
  await shot('board-multi-full.png', true);
  await page.locator('.podium-card__btn').first().click();
  await page.waitForTimeout(300);
  check(await page.locator('#recordDialog').evaluate((d) => d.open), 'record dialog works for seeded top record');
  await shot('record-multi.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  console.log('---- console errors/warnings:', logs.length);
  for (const line of logs) console.log(line);
  await browser.close();
})();
