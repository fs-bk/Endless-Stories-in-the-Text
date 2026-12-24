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
    args: ['--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1']
  });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })).newPage();
  const logs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`[${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}\n${e.stack || ''}`));
  const check = (c, m) => { console.log((c ? 'ok  : ' : 'FAIL: ') + m); if (!c) process.exitCode = 1; };
  const shot = (n, full = false) => page.screenshot({ path: path.join(QA, n), fullPage: full });
  await page.goto(FILE, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(400);
  await page.locator('[data-nav="codex"]').click();
  await page.waitForTimeout(450);
  const initial = await page.evaluate(() => ({
    checks: document.querySelectorAll('input[data-codex-check]').length,
    rows: document.querySelectorAll('.codex-row').length,
    active: document.querySelector('.codex-link.is-active .codex-link__title')?.textContent,
    title: document.querySelector('.codex-event-head h2')?.textContent,
    barHidden: document.querySelector('#codexMergeBar').hidden,
    links: document.querySelectorAll('.codex-link').length
  }));
  check(initial.checks === 21 && initial.rows === 21 && initial.links === 21, 'codex renders 21 rows and checkboxes');
  check(initial.title === '语言的火种' && initial.barHidden, 'single view is default and merge bar is hidden');

  const toggle = async (id, checked) => {
    const input = page.locator(`input[data-codex-check="${id}"]`);
    if (checked) await input.check({ force: true });
    else await input.uncheck({ force: true });
    await page.waitForTimeout(130);
  };
  await toggle('space', true);
  await toggle('global', true);
  await toggle('home', true);
  await toggle('electricity', true);
  const barInfo = await page.evaluate(() => ({
    hidden: document.querySelector('#codexMergeBar').hidden,
    text: document.querySelector('#codexMergeBar').innerText.replace(/\n+/g, ' | '),
    checked: [...document.querySelectorAll('input[data-codex-check]:checked')].map((i) => i.dataset.codexCheck),
    mergeBtn: !!document.querySelector('[data-action="codex-merge-view"]'),
    panelTitle: document.querySelector('.codex-event-head h2')?.textContent
  }));
  check(!barInfo.hidden && barInfo.checked.length === 4 && barInfo.mergeBtn, 'checking acts reveals merge bar with merge button');
  check(barInfo.panelTitle === '语言的火种' || barInfo.panelTitle === '太空时代', 'checking without merging keeps the current single view');
  await shot('v2-codex-selecting.png');
  await page.locator('[data-action="codex-merge-view"]').click();
  await page.waitForTimeout(450);
  const merged = await page.evaluate(() => {
    const z = window.__ZILI__;
    const ids = [...z.ui.codex.selected];
    const cards = [...document.querySelectorAll('#codexPanel .char-card')];
    return {
      title: document.querySelector('.codex-event-head h2')?.textContent,
      chips: document.querySelectorAll('.codex-merge-bar .merge-chip').length,
      cards: cards.length,
      multi: cards.filter((c) => c.querySelector('.char-card__multi')).length,
      labels: [...document.querySelectorAll('#codexPanel .letter-run__label')].map((e) => e.textContent),
      barActive: document.querySelector('#codexMergeBar').classList.contains('is-active'),
      hasHang: cards.some((c) => c.dataset.char === '行'),
      multiChars: [...document.querySelectorAll('#codexPanel .char-card__multi')].map((b) => b.closest('.char-card').dataset.char)
    };
  });
  check(merged.title === '所选幕目 · 合并查看' && merged.chips === 4 && merged.barActive, 'merge view shows merged header and selected act chips');
  check(merged.cards > 100 && merged.labels.every((l, i) => i === 0 || l > labelsPrev(merged.labels, i)), 'merged cards render in ascending pinyin letter runs (' + merged.cards + ' cards)');
  function labelsPrev(arr, i) { return arr[i - 1]; }
  console.log('merged:', merged);
  await shot('v2-codex-merged.png');
  await shot('v2-codex-merged-full.png', true);

  // Search scoped to the selected acts while in merge view.
  await page.locator('#codexSearch').fill('shi');
  await page.waitForTimeout(300);
  const scoped = await page.evaluate(() => ({ summary: document.querySelector('.search-summary')?.innerText.replace(/\n+/g, ' | '), events: document.querySelectorAll('.search-event').length }));
  check(scoped.summary && scoped.summary.includes('所选 4 幕中'), 'search in merge view is scoped to selected acts: ' + scoped.summary);
  await shot('v2-codex-merged-search.png');
  await page.locator('.search-box__clear').click();
  await page.waitForTimeout(200);
  check((await page.locator('.codex-event-head h2').innerText()) === '所选幕目 · 合并查看', 'clearing search returns to merged panel');

  // Multi-reading char detail.
  const multiCard = page.locator('.char-card[data-char="都"]');
  check((await multiCard.count()) === 1 && (await multiCard.locator('.char-card__multi').count()) === 1, 'merged view has one 都 card with a multi-reading badge');
  await multiCard.click();
  await page.waitForTimeout(300);
  const detail = await page.evaluate(() => ({ open: document.querySelector('#charDialog').open, heading: document.querySelector('#charDialogBody h3')?.textContent, readings: document.querySelectorAll('.merged-reading').length, text: document.querySelector('#charDialogBody').innerText.replace(/\n+/g, ' | ').slice(0, 300) }));
  check(detail.open && detail.readings >= 2 && detail.text.includes('合并档案'), 'merged multi-reading detail lists both readings with sources');
  console.log('detail:', detail);
  await shot('v2-codex-merged-detail.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);

  // Auto-exit merge when fewer than two acts remain checked.
  await toggle('global', false);
  await toggle('home', false);
  await toggle('electricity', false);
  const afterUncheck = await page.evaluate(() => ({ size: window.__ZILI__.ui.codex.selected.size, mergeView: window.__ZILI__.ui.codex.mergeView, title: document.querySelector('.codex-event-head h2')?.textContent, bar: document.querySelector('#codexMergeBar').innerText.replace(/\n+/g, ' | '), mergeBtn: !!document.querySelector('[data-action="codex-merge-view"]') }));
  check(afterUncheck.size === 1 && afterUncheck.mergeView === false && !afterUncheck.mergeBtn && afterUncheck.title === '语言的火种', 'unchecking to one act exits merge view and offers to check another');
  console.log('after uncheck:', afterUncheck);
  await toggle('global', true);
  const two = await page.evaluate(() => ({ size: window.__ZILI__.ui.codex.selected.size, mergeBtn: !!document.querySelector('[data-action="codex-merge-view"]'), text: document.querySelector('#codexMergeBar').innerText.replace(/\n+/g, ' | ') }));
  check(two.size === 2 && two.mergeBtn, 'two checked acts enable the merge button again');

  // Select all + merge + clear.
  await page.locator('[data-action="codex-select-all"]').click();
  await page.waitForTimeout(200);
  const allSel = await page.evaluate(() => ({ checked: document.querySelectorAll('input[data-codex-check]:checked').length, checkedRows: document.querySelectorAll('.codex-row.is-checked').length }));
  check(allSel.checked === 21 && allSel.checkedRows === 21, 'select-all checks every act');
  await page.locator('[data-action="codex-merge-view"]').click();
  await page.waitForTimeout(500);
  const allMerge = await page.evaluate(() => ({ title: document.querySelector('.codex-event-head h2')?.textContent, chips: document.querySelectorAll('.codex-merge-bar .merge-chip').length, cards: document.querySelectorAll('#codexPanel .char-card').length }));
  check(allMerge.title === '所选幕目 · 合并查看' && allMerge.chips === 21 && allMerge.cards > 700, 'all 21 acts can be merged together: ' + JSON.stringify(allMerge));
  await page.locator('[data-action="codex-clear-selection"]').click();
  await page.waitForTimeout(300);
  const cleared = await page.evaluate(() => ({ size: window.__ZILI__.ui.codex.selected.size, mergeView: window.__ZILI__.ui.codex.mergeView, barHidden: document.querySelector('#codexMergeBar').hidden, title: document.querySelector('.codex-event-head h2')?.textContent, checked: document.querySelectorAll('input[data-codex-check]:checked').length }));
  check(cleared.size === 0 && cleared.mergeView === false && cleared.barHidden && cleared.checked === 0 && cleared.title === '语言的火种', 'clear selection resets to the single-act atlas');

  console.log('errors/warnings:', logs.length);
  for (const l of logs) console.log(l);
  await browser.close();
})();
