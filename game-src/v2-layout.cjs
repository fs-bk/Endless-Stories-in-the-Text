/* DOM/layout audit for V2 at desktop, tablet and narrow-phone widths. */
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require(
  process.env.PLAYWRIGHT_CORE_PATH ||
    path.join(process.env.TEMP || '/tmp', 'pinyin-dev-tools', 'node_modules', 'playwright-core')
);
const ROOT = path.join(__dirname, '..');
const FILE = pathToFileURL(path.join(ROOT, '字里千秋.html')).href;

const VIEWS = [
  ['desktop-1920', 1920, 1080, false],
  ['desktop-1440', 1440, 900, false],
  ['laptop-1366', 1366, 768, false],
  ['laptop-1280', 1280, 720, false],
  ['tablet-1024', 1024, 768, false],
  ['tablet-768', 768, 1024, true],
  ['large-phone-430', 430, 932, true],
  ['phone-390', 390, 844, true],
  ['phone-360', 360, 740, true],
  ['small-phone-320', 320, 568, true]
];

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1']
  });
  let failed = 0;
  for (const [label, width, height, mobile] of VIEWS) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await page.goto(FILE, { waitUntil: 'load' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(350);
    const issues = [];
    const expect = (c, m) => { if (!c) issues.push(m); };
    const auditCommon = async (phase) => {
      const info = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const de = document.documentElement;
        const h = [...document.querySelectorAll('#siteHeader .header-inner > *, #siteHeader .site-nav, #siteHeader .header-tools')].map((e) => { const r = e.getBoundingClientRect(); return { cls: e.className.split(' ')[0] || e.id, l: r.left, r: r.right, w: r.width }; });
        return { sw: de.scrollWidth, cw: vw, iw: innerWidth, header: h };
      });
      expect(info.sw <= info.cw + 1, `${phase}: page scrollWidth ${info.sw} > clientWidth ${info.cw}`);
      const brand = info.header.find((x) => x.cls === 'brand');
      const nav = info.header.find((x) => x.cls === 'site-nav');
      const tools = info.header.find((x) => x.cls === 'header-tools');
      if (brand && nav && tools) {
        expect(brand.l >= -0.5 && tools.r <= info.cw + 0.5, `${phase}: header items outside viewport (brand ${brand.l}, tools ${tools.r}, cw ${info.cw})`);
        expect(brand.r <= nav.l + 1.5, `${phase}: brand overlaps nav (${brand.r.toFixed(1)} > ${nav.l.toFixed(1)})`);
        expect(nav.r <= tools.l + 1.5, `${phase}: nav overlaps tools (${nav.r.toFixed(1)} > ${tools.l.toFixed(1)})`);
      }
    };
    await auditCommon('home');
    const homeInfo = await page.evaluate(() => ({ titleSize: parseFloat(getComputedStyle(document.querySelector('.hero h1')).fontSize), cards: document.querySelectorAll('.era-card').length, chapters: document.querySelectorAll('.era-chapter').length, h: document.documentElement.scrollHeight }));
    await page.locator('.hero [data-action="new-run"]').click();
    await page.waitForTimeout(350);
    await auditCommon('intro');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(350);
    await auditCommon('typing');
    const typing = await page.evaluate(() => {
      const q = (s) => document.querySelector(s);
      const rect = (s) => { const r = q(s).getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
      const keys = [...document.querySelectorAll('.key')];
      const minKeyL = Math.min(...keys.map((k) => k.getBoundingClientRect().left));
      const maxKeyR = Math.max(...keys.map((k) => k.getBoundingClientRect().right));
      const s = q('#storyText');
      const cs = getComputedStyle(s);
      const colors = {
        curPy: getComputedStyle(q('.hanzi-token.is-current .hanzi-token__py')).color,
        todoPy: getComputedStyle(q('.hanzi-token.is-upcoming .hanzi-token__py')).color,
        curCh: getComputedStyle(q('.hanzi-token.is-current .hanzi-token__ch')).color,
        todoCh: getComputedStyle(q('.hanzi-token.is-upcoming .hanzi-token__ch')).color
      };
      return {
        card: rect('.typing-card'), storyBox: rect('#storyText'), keyboard: rect('#keyboard'), timer: rect('#timerBox'),
        headerBottom: Math.round(q('#siteHeader').getBoundingClientRect().bottom),
        minKeyL: Math.round(minKeyL * 10) / 10, maxKeyR: Math.round(maxKeyR * 10) / 10, vw: document.documentElement.clientWidth,
        storyScrollH: s.scrollHeight, storyClientH: s.clientHeight, pySize: cs.fontSize,
        colors,
        pyWeight: getComputedStyle(q('.hanzi-token.is-current .hanzi-token__py')).fontWeight,
        sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, vh: innerHeight,
        legend: [...document.querySelectorAll('.legend-item')].map((e) => e.textContent).join('/'),
        chip: rect('.bgm-chip')
      };
    });
    expect(typing.minKeyL >= -0.5 && typing.maxKeyR <= typing.vw + 0.5, `typing: keyboard keys overflow (${typing.minKeyL}..${typing.maxKeyR} in ${typing.vw})`);
    expect(typing.timer.r <= typing.card.r + 0.5, 'typing: timer extends beyond typing card');
    expect(typing.colors.curPy !== typing.colors.todoPy && typing.colors.curCh !== typing.colors.todoCh, 'typing: current and upcoming colors are not distinct');
    expect(typing.legend === '已落笔/正在写/待落笔', 'typing: legend missing');
    expect(parseFloat(typing.pySize) >= 12.5, `typing: pinyin too small (${typing.pySize})`);

    // Typing scroll-follow check: walk through almost the whole first event.
    const seq = await page.evaluate(() => window.__ZILI__.events[0].hanTokens.flatMap((t) => t.letters.map((l) => l.key)).join(''));
    const cut = Math.max(1, seq.length - 8);
    await page.keyboard.type(seq.slice(0, cut), { delay: 0 });
    await page.waitForTimeout(120);
    const mid = await page.evaluate(() => {
      const s = document.querySelector('#storyText');
      const cur = document.querySelector('.hanzi-token.is-current');
      const sr = s.getBoundingClientRect();
      const cr = cur.getBoundingClientRect();
      return {
        hanPos: window.__ZILI__.store.activeRun.hanPos, scrollTop: Math.round(s.scrollTop), scrollH: s.scrollHeight, clientH: s.clientHeight,
        visible: cr.top >= sr.top - 1 && cr.bottom <= sr.bottom + 1, clearance: Math.round(sr.bottom - cr.bottom), curText: cur.textContent, atBottom: s.classList.contains('is-at-bottom'), scrollable: s.classList.contains('is-scrollable'),
        doneColor: getComputedStyle(document.querySelector('.hanzi-token.is-done .hanzi-token__py')).color,
        doneCh: getComputedStyle(document.querySelector('.hanzi-token.is-done .hanzi-token__ch')).color,
        typedLetter: getComputedStyle(document.querySelector('.hanzi-token.is-current .py-letter.is-typed') || document.querySelector('.hanzi-token.is-current .py-letter')).color
      };
    });
    expect(mid.visible, `typing follow: current token not visible (scrollTop ${mid.scrollTop}/${mid.scrollH} client ${mid.clientH})`);
    expect(mid.hanPos > 0 && mid.scrollable, 'typing: long chapter did not become internally scrollable');
    if (mid.scrollable) expect(mid.scrollTop > 0 && (mid.atBottom || mid.clearance >= 40), `typing: active token sits in the bottom fade zone (scrollTop ${mid.scrollTop}, clearance ${mid.clearance}, atBottom ${mid.atBottom})`);
    expect(mid.doneColor !== typing.colors.curPy && mid.doneColor !== typing.colors.todoPy, 'typing: done color must be distinct from current and upcoming');
    await page.screenshot({ path: path.join(ROOT, 'qa', `v2-layout-${label}-typing.png`) });

    // Pause panel should fit or scroll inside dialog (never wider than viewport).
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const pause = await page.evaluate(() => {
      const d = document.querySelector('#pauseDialog');
      const r = d.getBoundingClientRect();
      const music = document.querySelector('.pause-music').getBoundingClientRect();
      const btn = document.querySelector('#resumeBtn').getBoundingClientRect();
      return { open: d.open, l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), vw: innerWidth, vh: innerHeight, scrollH: d.scrollHeight, clientH: d.clientHeight, musicW: Math.round(music.width), musicR: Math.round(music.right), btnR: Math.round(btn.right), sw: document.documentElement.scrollWidth };
    });
    expect(pause.open && pause.l >= -1 && pause.r <= pause.vw + 1, `pause: dialog outside viewport ${JSON.stringify(pause)}`);
    if (pause.scrollH > pause.clientH + 1) expect(pause.t >= 0, 'pause: tall dialog not scrollable within viewport');
    // close via continue, then leave through home
    await page.locator('#leavePlayBtn').click();
    await page.waitForTimeout(300);

    // Codex at this width, with 3 acts checked and merged.
    await page.locator('[data-nav="codex"]').click();
    await page.waitForTimeout(300);
    await page.locator('input[data-codex-check="space"]').check({ force: true });
    await page.locator('input[data-codex-check="global"]').check({ force: true });
    await page.locator('input[data-codex-check="health"]').check({ force: true });
    await page.locator('[data-action="codex-merge-view"]').click();
    await page.waitForTimeout(400);
    await auditCommon('codex merged');
    const codex = await page.evaluate(() => {
      const bar = document.querySelector('#codexMergeBar').getBoundingClientRect();
      const panel = document.querySelector('#codexPanel').getBoundingClientRect();
      const cards = [...document.querySelectorAll('#codexPanel .char-card')];
      const bad = cards.filter((c) => { const r = c.getBoundingClientRect(); return r.left < -0.5 || r.right > document.documentElement.clientWidth + 0.5; }).length;
      const index = document.querySelector('#codexIndex');
      const ir = index.getBoundingClientRect();
      return { barW: Math.round(bar.width), barR: Math.round(bar.right), panelR: Math.round(panel.right), panelL: Math.round(panel.left), cards: cards.length, bad, idxRight: Math.round(ir.right), idxOverflow: index.scrollWidth > index.clientWidth + 1, idxSh: index.scrollHeight, idxCh: index.clientHeight, vw: document.documentElement.clientWidth, title: document.querySelector('.codex-event-head h2').textContent, sw: document.documentElement.scrollWidth };
    });
    expect(codex.bad === 0 && codex.barR <= codex.vw + 1 && codex.panelR <= codex.vw + 1, `codex merged overflow: ${JSON.stringify(codex)}`);
    expect(codex.title === '所选幕目 · 合并查看' && codex.cards > 0, 'codex merge did not render');
    if (width <= 900) expect(codex.idxOverflow, 'codex mobile index should scroll horizontally');
    await page.screenshot({ path: path.join(ROOT, 'qa', `v2-layout-${label}-codex.png`) });

    console.log(`\n${label} ${width}×${height} | home h=${homeInfo.h} cards=${homeInfo.cards} chapters=${homeInfo.chapters}`);
    console.log(` typing card=${JSON.stringify(typing.card)} story=${typing.storyBox.h} scroll=${typing.storyScrollH}/${typing.storyClientH} keys=${typing.minKeyL}..${typing.maxKeyR} keyboardBottom=${typing.keyboard.b} page=${typing.sw}x${typing.sh} legend=${typing.legend}`);
    console.log(` follow hanPos=${mid.hanPos} top=${mid.scrollTop}/${mid.scrollH} visible=${mid.visible} clearance=${mid.clearance} atBottom=${mid.atBottom} colors cur=${typing.colors.curPy} py=${typing.pyWeight} todo=${typing.colors.todoPy} done=${mid.doneColor} typed=${mid.typedLetter}`);
    console.log(` pause box=${pause.l}..${pause.r} y=${pause.t}..${pause.b} scroll=${pause.scrollH}/${pause.clientH} | codex cards=${codex.cards} title=${codex.title} index overflow=${codex.idxOverflow} h=${codex.idxSh}/${codex.idxCh}`);
    if (issues.length || errs.length) {
      failed += issues.length + errs.length;
      for (const m of issues) console.log(' FAIL:', m);
      for (const m of errs) console.log(' ERROR:', m);
    } else console.log(' ✓ no layout issues');
    await ctx.close();
  }
  await browser.close();
  console.log('\nlayout audit complete; failures:', failed);
  process.exitCode = failed ? 1 : 0;
})();
