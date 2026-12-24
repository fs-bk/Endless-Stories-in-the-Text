/* Build-time content compiler.
 * Pinyin is generated once with pinyin-pro, reviewed by hand, and embedded
 * into the single-file game. The finished HTML has no runtime dependencies.
 */
const fs = require('fs');
const path = require('path');
const { pinyin } = require(
  process.env.PINYIN_PRO_PATH ||
    path.join(process.env.TEMP || '/tmp', 'pinyin-dev-tools', 'node_modules', 'pinyin-pro')
);

const ROOT = __dirname;
const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
const HAN_RE = /[\u3400-\u9fff]/u;
const ALLOWED_PUNCT = new Set(Array.from('，。；：“”、《》？！、—…·（）'));
const TONE_MARKS = {
  ā: 1, á: 2, ǎ: 3, à: 4,
  ē: 1, é: 2, ě: 3, è: 4,
  ī: 1, í: 2, ǐ: 3, ì: 4,
  ō: 1, ó: 2, ǒ: 3, ò: 4,
  ū: 1, ú: 2, ǔ: 3, ù: 4,
  ǖ: 1, ǘ: 2, ǚ: 3, ǜ: 4
};
const DIFFICULTY_LABELS = { 1: '入门', 2: '轻松', 3: '进阶', 4: '挑战', 5: '大师' };

function stripPinyin(py) {
  let out = '';
  for (const ch of py.normalize('NFC')) {
    let base = ch;
    if (ch === 'ü') base = 'u';
    else if (TONE_MARKS[ch]) base = ch.normalize('NFD')[0];
    out += base;
  }
  return out.toLowerCase();
}

function toneNumber(py) {
  for (const ch of py.normalize('NFC')) {
    if (ch === 'ü') continue;
    if (TONE_MARKS[ch]) return TONE_MARKS[ch];
  }
  return 5;
}

/** Split a tone-marked syllable into one display glyph per typed letter. */
function splitPinyinSafe(py) {
  const nfd = py.normalize('NFD');
  const raw = [];
  for (const cp of nfd) {
    if (/^\p{M}$/u.test(cp)) {
      if (raw.length) raw[raw.length - 1].marks += cp;
    } else {
      raw.push({ base: cp, marks: '' });
    }
  }
  return raw.map(({ base, marks }) => {
    const display = (base + marks).normalize('NFC');
    const upper = base.toLowerCase();
    const hasDiaeresis = marks.includes('\u0308');
    const key = hasDiaeresis && upper === 'u' ? 'v' : upper;
    let accept = [key];
    if (key === 'v') accept = ['v', 'u'];
    return { display, key, accept };
  });
}

function buildEvent(ev, chapter) {
  const chars = Array.from(ev.text.normalize('NFC'));
  const overrideMap = new Map();
  if (Array.isArray(ev.overrides)) {
    for (const pair of ev.overrides) overrideMap.set(String(pair[0]), pair[1]);
  } else if (ev.overrides) {
    for (const [k, v] of Object.entries(ev.overrides)) overrideMap.set(k, v);
  }
  const auto = pinyin(ev.text, {
    toneType: 'symbol',
    type: 'array',
    toneSandhi: false,
    v: false
  });
  if (auto.length !== chars.length) {
    throw new Error(`Pinyin alignment mismatch in ${ev.id}: ${auto.length} vs ${chars.length}`);
  }
  let hanIndex = 0;
  let letters = 0;
  const tokens = [];
  const hanzi = [];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (HAN_RE.test(ch)) {
      let py = auto[i];
      const override = overrideMap.get(String(hanIndex));
      if (override) py = override;
      if (!py || HAN_RE.test(py) || py.length < 1) {
        throw new Error(`Missing pinyin for "${ch}" in ${ev.id} at ${hanIndex}`);
      }
      py = py.normalize('NFC');
      const lettersArr = splitPinyinSafe(py);
      if (!lettersArr.length) throw new Error(`Bad pinyin "${py}" in ${ev.id}`);
      letters += lettersArr.length;
      tokens.push({
        type: 'han',
        ch,
        py,
        hanIndex,
        letters: lettersArr
      });
      hanzi.push({ ch, py, letters: lettersArr, hanIndex });
      hanIndex++;
    } else if (ALLOWED_PUNCT.has(ch)) {
      tokens.push({ type: 'punct', ch });
    } else {
      throw new Error(`Unsupported character "${ch}" (U+${ch.codePointAt(0).toString(16)}) in ${ev.id}`);
    }
  }
  const hanziCount = hanIndex;
  if (hanziCount !== tokens.filter((t) => t.type === 'han').length) throw new Error('Count mismatch');
  if (hanziCount < 80) {
    throw new Error(`${ev.id} has only ${hanziCount} Hanzi; every chapter must have at least 80.`);
  }

  // Codex: unique characters in this event, sorted by pinyin letters A→Z,
  // then tone, then code point. The reading is the contextual reading above.
  const seen = new Map();
  for (const h of hanzi) {
    if (!seen.has(h.ch)) {
      seen.set(h.ch, {
        ch: h.ch,
        py: h.py,
        initial: stripPinyin(h.py)[0].toUpperCase(),
        sortKey: stripPinyin(h.py),
        tone: toneNumber(h.py),
        keys: h.letters.map((l) => l.key)
      });
    }
  }
  const codex = Array.from(seen.values()).sort((a, b) => {
    if (a.sortKey !== b.sortKey) return a.sortKey < b.sortKey ? -1 : 1;
    if (a.tone !== b.tone) return a.tone - b.tone;
    return a.ch.codePointAt(0) - b.ch.codePointAt(0);
  });

  const rawLimit = 8 + ev.difficulty * 4 + hanziCount * 1.42 + letters * 0.18;
  const limitSec = Math.ceil(rawLimit / 5) * 5;
  return {
    ...ev,
    chapter,
    difficultyLabel: DIFFICULTY_LABELS[ev.difficulty] || '进阶',
    tokens,
    codex,
    stats: {
      hanziCount,
      letterCount: letters,
      uniqueCount: codex.length,
      rawLimit: Math.round(rawLimit * 100) / 100,
      limitSec,
      limitMs: limitSec * 1000
    }
  };
}

const compiled = {
  meta: content.meta,
  eras: content.eras,
  events: content.events.map((ev, i) => buildEvent(ev, i + 1))
};

const allCodex = new Map();
for (const ev of compiled.events) {
  for (const c of ev.codex) {
    if (!allCodex.has(c.ch)) allCodex.set(c.ch, c);
  }
}
compiled.stats = {
  eventCount: compiled.events.length,
  hanziTotal: compiled.events.reduce((n, e) => n + e.stats.hanziCount, 0),
  letterTotal: compiled.events.reduce((n, e) => n + e.stats.letterCount, 0),
  uniqueChars: allCodex.size,
  maxScore: compiled.events.length * 100
};

fs.writeFileSync(path.join(ROOT, 'compiled.json'), JSON.stringify(compiled, null, 2), 'utf8');
fs.writeFileSync(
  path.join(ROOT, 'compiled-content.js'),
  'window.CONTENT = ' + JSON.stringify(compiled) + ';\n',
  'utf8'
);

// Human-readable review sheet: every syllable with its tone mark.
let review = '字里千秋 · 拼音校对稿\n\n';
for (const ev of compiled.events) {
  review += `【第 ${String(ev.chapter).padStart(2, '0')} 幕】${ev.title} · ${ev.era}\n`;
  review += `${ev.text}\n`;
  review +=
    ev.tokens
      .map((t) => (t.type === 'han' ? `${t.ch}(${t.py})[${t.hanIndex}]` : t.ch))
      .join(' ') + '\n';
  review += `字数 ${ev.stats.hanziCount} · 字母 ${ev.stats.letterCount} · 原始限时 ${ev.stats.rawLimit}s → ${ev.stats.limitSec}s · 图鉴 ${ev.stats.uniqueCount} 字\n`;
  review += `图鉴顺序：${ev.codex.map((c) => `${c.ch}(${c.py})`).join('  ')}\n\n`;
}
fs.writeFileSync(path.join(ROOT, 'pinyin-review.txt'), review, 'utf8');

console.log(JSON.stringify(compiled.stats, null, 2));
console.log('Events:');
for (const ev of compiled.events) {
  console.log(
    `#${String(ev.chapter).padStart(2, '0')} ${ev.title.padEnd(6, '　')} chars=${ev.stats.hanziCount} letters=${ev.stats.letterCount} limit=${ev.stats.limitSec}s unique=${ev.stats.uniqueCount}`
  );
}
