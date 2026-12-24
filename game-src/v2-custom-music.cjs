/* Verify local audio files can replace the procedural track for one act. */
const path = require('path');
const fs = require('fs');
const os = require('os');
const { pathToFileURL } = require('url');
const { chromium } = require(
  process.env.PLAYWRIGHT_CORE_PATH ||
    path.join(process.env.TEMP || '/tmp', 'pinyin-dev-tools', 'node_modules', 'playwright-core')
);
const ROOT = path.join(__dirname, '..');
const QA = path.join(ROOT, 'qa');
fs.mkdirSync(QA, { recursive: true });
const FILE = pathToFileURL(path.join(ROOT, '字里千秋.html')).href;

/* Write a short, valid mono 16-bit WAV (a soft 220 Hz tone with fade-in/out). */
function makeWav(file, seconds = 2.5, freq = 220) {
  const rate = 22050;
  const samples = Math.floor(rate * seconds);
  const data = Buffer.alloc(samples * 2);
  for (let i = 0; i < samples; i++) {
    const t = i / rate;
    const env = Math.min(1, t / 0.25, (seconds - t) / 0.25);
    const v = Math.sin(2 * Math.PI * freq * t) * 0.32 * Math.max(0, env);
    data.writeInt16LE(Math.round(v * 32767), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([header, data]));
}

(async () => {
  const wav = path.join(os.tmpdir(), 'zili-local-test.wav');
  makeWav(wav);
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--allow-file-access-from-files', '--hide-scrollbars']
  });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const logs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`[${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
  const check = (c, m) => { console.log((c ? 'ok  : ' : 'FAIL: ') + m); if (!c) process.exitCode = 1; };
  const shot = (n) => page.screenshot({ path: path.join(QA, n) });

  await page.goto(FILE, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(400);
  await page.locator('.hero [data-action="new-run"]').click();
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__ZILI__.store.activeRun && window.__ZILI__.store.activeRun.phase === 'typing', null, { timeout: 5000 });
  await page.waitForTimeout(300);
  let st = await page.evaluate(() => window.__ZILI__.music.getState());
  check(st.kind === 'synth' && st.custom === false, 'act starts with the procedural track');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(350);
  const panel = await page.evaluate(() => ({ status: document.querySelector('#customMusicStatus').textContent, pick: document.querySelector('#customMusicPick').textContent, clearHidden: document.querySelector('#customMusicClear').hidden }));
  check(panel.pick === '载入本机音乐' && panel.clearHidden && panel.status.includes('原创配乐'), 'pause panel offers a local-file picker when the act uses the procedural track');
  await page.setInputFiles('#customMusicInput', wav);
  await page.waitForFunction(() => window.__ZILI__.music.getState().custom === true, null, { timeout: 8000 });
  await page.waitForTimeout(700);
  st = await page.evaluate(() => window.__ZILI__.music.getState());
  const afterPanel = await page.evaluate(() => ({ status: document.querySelector('#customMusicStatus').textContent, pick: document.querySelector('#customMusicPick').textContent, clearHidden: document.querySelector('#customMusicClear').hidden, track: document.querySelector('#pauseTrackName').textContent }));
  check(st.custom && st.kind === 'file' && st.title.includes('zili-local-test'), 'local file becomes the active track: ' + st.title);
  check(afterPanel.pick === '更换本机音乐' && !afterPanel.clearHidden && afterPanel.status.includes('循环播放'), 'pause panel reflects the loaded local file');
  const level = await page.evaluate(() => window.__ZILI__.music.getLevel());
  check(level.rms > 0.001, 'local file is producing audible signal (rms ' + level.rms.toFixed(4) + ')');
  await shot('v2-custom-music-panel.png');
  // Resume and confirm it keeps playing through gameplay.
  await page.locator('#resumeBtn').click();
  await page.waitForTimeout(1200);
  st = await page.evaluate(() => window.__ZILI__.music.getState());
  const lv2 = await page.evaluate(() => window.__ZILI__.music.getLevel());
  check(st.custom && st.audible && st.audioState === 'running' && lv2.rms > 0.001, 'local file keeps looping during typing');
  await shot('v2-custom-music-typing.png');
  // Restore original.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.locator('#customMusicClear').click();
  await page.waitForTimeout(500);
  st = await page.evaluate(() => window.__ZILI__.music.getState());
  const restored = await page.evaluate(() => ({ pick: document.querySelector('#customMusicPick').textContent, clearHidden: document.querySelector('#customMusicClear').hidden, track: document.querySelector('#pauseTrackName').textContent }));
  check(!st.custom && st.title === '炉火与故事' && restored.clearHidden === true && restored.pick === '载入本机音乐', 'restoring returns to the original track and hides the reset button');
  await page.locator('#resumeBtn').click();
  await page.waitForTimeout(500);

  /* ── persistence: reload the page, the remembered track should come back ── */
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  await page.setInputFiles('#customMusicInput', wav);
  await page.waitForFunction(() => window.__ZILI__.music.getState().custom === true, null, { timeout: 8000 });
  await page.waitForTimeout(300);
  const savedMeta = await page.evaluate(() => ({ customMusic: window.__ZILI__.store.customMusic, ls: JSON.parse(localStorage.getItem('ziliqianqiu.v2')).customMusic }));
  check(savedMeta.customMusic.fire && savedMeta.customMusic.fire.name.includes('zili-local-test'), 'picked file is remembered in preferences: ' + JSON.stringify(savedMeta.customMusic));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(900);
  await page.locator('.hero-actions [data-action="continue-run"]').click();
  await page.waitForTimeout(500);
  const rememberedPanel = await page.evaluate(() => ({ status: document.querySelector('#customMusicStatus').textContent, pick: document.querySelector('#customMusicPick').textContent, clearHidden: document.querySelector('#customMusicClear').hidden, track: document.querySelector('#pauseTrackName').textContent }));
  check(rememberedPanel.pick === '更换本机音乐' && !rememberedPanel.clearHidden && rememberedPanel.track.includes('本机音乐'), 'after reload the pause panel still shows the remembered file: ' + JSON.stringify(rememberedPanel));
  await page.locator('#resumeBtn').click();
  await page.waitForFunction(() => window.__ZILI__.music.getState().custom === true && window.__ZILI__.music.getLevel().rms > 0.001, null, { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(600);
  st = await page.evaluate(() => window.__ZILI__.music.getState());
  const lv3 = await page.evaluate(() => window.__ZILI__.music.getLevel());
  check(st.custom && st.kind === 'file' && lv3.rms > 0.001, 'remembered local track is decoded and plays automatically after reload (rms ' + lv3.rms.toFixed(4) + ')');
  await shot('v2-custom-music-restored.png');
  // Clearing also forgets it.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.locator('#customMusicClear').click();
  await page.waitForTimeout(600);
  const cleared = await page.evaluate(() => ({ customMusic: window.__ZILI__.store.customMusic, custom: window.__ZILI__.music.getState().custom, title: window.__ZILI__.music.getState().title, pick: document.querySelector('#customMusicPick').textContent }));
  check(!cleared.customMusic.fire && cleared.custom === false && cleared.title === '炉火与故事' && cleared.pick === '载入本机音乐', 'restoring original also forgets the remembered file');
  await page.locator('#resumeBtn').click();
  await page.waitForTimeout(300);
  console.log('console errors/warnings:', logs.length);
  for (const l of logs) console.log(l);
  await browser.close();
})();
