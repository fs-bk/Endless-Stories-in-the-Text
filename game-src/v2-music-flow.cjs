/* End-to-end music integration: start, pause, volume, resume, track switch,
 * toggle buttons, leave & return, reload restoration. */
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
  const mstate = () => page.evaluate(() => ({ ...window.__ZILI__.music.getState(), level: window.__ZILI__.music.getLevel().rms, pref: window.__ZILI__.store.prefs.music, volPref: window.__ZILI__.store.prefs.musicVolume, topPressed: document.querySelector('#musicBtn').getAttribute('aria-pressed'), chipPressed: document.querySelector('.bgm-chip')?.getAttribute('aria-pressed') || null, chipPlaying: document.querySelector('.bgm-chip')?.classList.contains('is-playing') || null, chipTitle: document.querySelector('.bgm-chip b')?.textContent || null, chipStyle: document.querySelector('.bgm-chip small')?.textContent || null }));
  const seq = async (i) => page.evaluate((idx) => window.__ZILI__.events[idx].hanTokens.flatMap((t) => t.letters.map((l) => l.key)).join(''), i);

  await page.goto(FILE, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(450);
  let s = await mstate();
  check(s.audioState === 'none' && s.pref === true && s.topPressed === 'true', 'home: no AudioContext is created before a user gesture');

  await page.locator('.hero [data-action="new-run"]').click();
  await page.waitForFunction(() => window.__ZILI__.music.getState().audioState === 'running' && window.__ZILI__.music.getLevel().rms > 0.005, null, { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(150);
  s = await mstate();
  check(s.trackId === 'fire' && s.audible && s.audioState === 'running' && s.active && s.level > 0.005, 'starting a run begins the opening track after a real click');
  check(s.chipTitle === '炉火与故事' && s.chipStyle.includes('篝火吟唱') && s.chipPlaying && s.chipPressed === 'true', 'intro chip shows the chapter-specific title/style and playing state');
  console.log('     intro track:', { title: s.title, style: s.style, level: +s.level.toFixed(4) });
  const introLog = logs.length;
  await page.keyboard.press('Enter');
  await page.waitForTimeout(650);
  s = await mstate();
  check(s.audioState === 'running' && s.audible && s.level > 0.005, 'music continues seamlessly into typing');

  // Pause via Esc suspends the AudioContext.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  s = await mstate();
  check(s.audioState === 'suspended' && s.audible === false && !s.chipPlaying, 'pausing suspends the music and stops the chip animation');
  const pausePanel = await page.evaluate(() => ({ open: document.querySelector('#pauseDialog').open, track: document.querySelector('#pauseTrackName').textContent, value: document.querySelector('#musicVolume').value, label: document.querySelector('#musicVolumeLabel').textContent }));
  check(pausePanel.open && pausePanel.track.includes('炉火与故事') && pausePanel.track.includes('篝火吟唱') && pausePanel.value === '60' && pausePanel.label === '60%', 'pause panel shows track name, style, volume slider and percentage: ' + JSON.stringify(pausePanel));
  await shot('v2-pause-music.png');
  await page.locator('#musicVolume').fill('30');
  await page.locator('#musicVolume').dispatchEvent('input');
  await page.waitForTimeout(160);
  s = await mstate();
  check(Math.abs(s.volPref - 0.3) < 1e-9 && s.volume === 0.3 && (await page.locator('#musicVolumeLabel').innerText()) === '30%', 'moving the volume slider updates engine and preference');
  await page.locator('#resumeBtn').click();
  await page.waitForTimeout(650);
  s = await mstate();
  check(s.audioState === 'running' && s.audible && s.level > 0.002, 'resuming continues the music with adjusted volume');

  // Toggle the in-scene chip.
  await page.locator('.bgm-chip').click();
  await page.waitForTimeout(350);
  s = await mstate();
  check(s.audioState === 'suspended' && s.pref === false && s.topPressed === 'false' && s.chipPressed === 'false' && !s.chipPlaying, 'chapter chip toggles music off and syncs header button');
  await page.locator('[data-action="toggle-music"]').click();
  await page.waitForTimeout(500);
  s = await mstate();
  check(s.audioState === 'running' && s.pref === true && s.chipPlaying && s.audible, 'toggling it back on restarts the same track');

  // Finish event 01 and verify track switches on Enter.
  await page.keyboard.type(await seq(0), { delay: 1 });
  await page.waitForFunction(() => window.__ZILI__.store.activeRun.phase === 'done', null, { timeout: 8000 });
  await page.waitForTimeout(200);
  s = await mstate();
  check(s.trackId === 'fire' && s.audioState === 'running', 'track keeps playing on the completion bar');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__ZILI__.store.activeRun.current === 1 && window.__ZILI__.store.activeRun.phase === 'intro', null, { timeout: 5000 });
  await page.waitForTimeout(800);
  s = await mstate();
  check(s.trackId === 'farm' && s.title === '风过麦田' && s.chipTitle === '风过麦田' && s.audioState === 'running' && s.audible && s.level > 0.005, 'Enter switches to the next chapter\'s track (风过麦田)');
  console.log('     second track:', { title: s.title, style: s.style, level: +s.level.toFixed(4) });
  await shot('v2-intro-02-music.png');

  // Top-right music button mutes/unmutes globally.
  await page.locator('#musicBtn').click();
  await page.waitForTimeout(350);
  s = await mstate();
  check(s.pref === false && s.audioState === 'suspended' && !s.audible, 'header music button turns background music off');
  await page.locator('#musicBtn').click();
  await page.waitForTimeout(550);
  s = await mstate();
  check(s.pref === true && s.audioState === 'running' && s.audible && s.trackId === 'farm', 'header music button turns music back on for the current track');

  // Enter typing, type mid-progress, then navigate away to codex.
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__ZILI__.store.activeRun.phase === 'typing', null, { timeout: 5000 });
  await page.waitForTimeout(200);
  await page.keyboard.type((await seq(1)).slice(0, 30), { delay: 2 });
  await page.locator('[data-nav="codex"]').click();
  await page.waitForTimeout(450);
  s = await mstate();
  check(s.audioState === 'suspended' && !s.audible, 'leaving for the codex pauses the music');
  await page.locator('[data-nav="journey"]').click();
  await page.waitForTimeout(500);
  s = await mstate();
  check(s.audioState === 'suspended' && await page.locator('#pauseDialog').evaluate((d) => d.open), 'returning to the paused run keeps music suspended while dialog is open');
  await page.locator('#resumeBtn').click();
  await page.waitForTimeout(600);
  s = await mstate();
  check(s.audioState === 'running' && s.audible && s.trackId === 'farm' && s.level > 0.002, 'resuming restarts the paused chapter music');

  // Reload without a gesture: boot must not construct a context or warn.
  const beforeReloadLogs = logs.length;
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(600);
  s = await mstate();
  check(s.audioState === 'none' && s.pref === true && logs.length === beforeReloadLogs, 'reload with restored paused run does not create AudioContext or warn');
  await page.locator('.hero-actions [data-action="continue-run"]').click();
  await page.waitForTimeout(500);
  s = await mstate();
  check(await page.locator('#pauseDialog').evaluate((d) => d.open) && s.audioState === 'none', 'paused dialog after reload has not started audio yet');
  const persistedPanel = await page.evaluate(() => ({ value: document.querySelector('#musicVolume').value, label: document.querySelector('#musicVolumeLabel').textContent, track: document.querySelector('#pauseTrackName').textContent }));
  check(persistedPanel.value === '30' && persistedPanel.label === '30%' && persistedPanel.track.includes('风过麦田'), 'volume preference and second track title survive reload: ' + JSON.stringify(persistedPanel));
  await page.locator('#resumeBtn').click();
  await page.waitForTimeout(800);
  s = await mstate();
  check(s.audioState === 'running' && s.audible && s.trackId === 'farm' && s.level > 0.002, 'after reload and resume the correct chapter track starts');
  await shot('v2-typing-music-resumed.png');

  // Reset volume to 60 for subsequent previews.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.locator('#musicVolume').fill('60');
  await page.locator('#musicVolume').dispatchEvent('input');
  await page.waitForTimeout(100);
  await page.locator('#leavePlayBtn').click();
  await page.waitForTimeout(400);
  s = await mstate();
  check(s.audioState === 'suspended' && s.pref === true && Math.abs(s.volPref - 0.6) < 1e-9, 'leaving to home leaves music paused with preferences saved');
  console.log('console errors/warnings:', logs.length);
  for (const l of logs) console.log(l);
  await browser.close();
})();
