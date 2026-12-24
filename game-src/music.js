/* ═══════════════════════════════════════════════════════════════════
   字里千秋 · 时代配乐引擎
   All 21 tracks are original, procedurally sequenced pieces composed
   in the style of their era. No third-party recordings are embedded.
   Pure Web Audio API; no external files, no network.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const MODES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    mixolydian: [0, 2, 4, 5, 7, 9, 10],
    harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
    pentMinor: [0, 3, 5, 7, 10],
    pentMajor: [0, 2, 4, 7, 9]
  };

  const QUAL = {
    M: [0, 4, 7],
    m: [0, 3, 7],
    M7: [0, 4, 7, 11],
    m7: [0, 3, 7, 10],
    '7': [0, 4, 7, 10],
    sus2: [0, 2, 7],
    sus4: [0, 5, 7],
    add9: [0, 4, 7, 14],
    m9: [0, 3, 7, 10, 14],
    dim: [0, 3, 6]
  };

  /* [osc type, frequency ratio, mix weight, detune in cents] */
  const PLUCK = {
    harp: { osc: [['triangle', 1, 0.8, 0], ['sine', 2, 0.22, 0]], lp: 2700, a: 0.004, ring: 1.7 },
    lute: { osc: [['sawtooth', 1, 0.44, 3], ['triangle', 1, 0.62, -3]], lp: 1500, a: 0.004, ring: 1.3 },
    harpsi: { osc: [['sawtooth', 1, 0.42, 2], ['square', 1, 0.1, -2], ['sine', 2, 0.22, 0]], lp: 3000, a: 0.002, ring: 0.95 },
    piano: { osc: [['triangle', 1, 0.72, 0], ['sine', 0.5, 0.42, 0], ['sine', 2, 0.14, 0]], lp: 2100, a: 0.004, ring: 1.9 },
    kalimba: { osc: [['sine', 1, 0.8, 0], ['sine', 2.02, 0.28, 0], ['sine', 3.02, 0.1, 0]], lp: 3800, a: 0.002, ring: 1.8 },
    bell: { osc: [['sine', 1, 0.7, 0], ['sine', 2.01, 0.3, 0], ['sine', 2.99, 0.16, 0]], lp: 5000, a: 0.002, ring: 2.7 },
    glass: { osc: [['sine', 1, 0.85, 0], ['sine', 2, 0.28, 0]], lp: 4300, a: 0.004, ring: 2.4 },
    chip: { osc: [['triangle', 1, 0.74, 0], ['square', 1, 0.15, 0]], lp: 1800, a: 0.003, ring: 0.95 }
  };

  const LEAD = {
    flute: { osc: [['sine', 1, 0.8, 0], ['triangle', 1, 0.17, 0]], lp: 2800, a: 0.055, r: 0.22, vib: [5.1, 4] },
    violin: { osc: [['sawtooth', 1, 0.34, 0], ['triangle', 1, 0.5, 0], ['sine', 1, 0.16, 0]], lp: 1800, a: 0.09, r: 0.24, vib: [5.3, 6] },
    horn: { osc: [['sawtooth', 1, 0.42, 0], ['sine', 1, 0.55, 0]], lp: 820, a: 0.08, r: 0.28, vib: [4.5, 3] },
    reed: { osc: [['square', 1, 0.18, 0], ['triangle', 1, 0.66, 0]], lp: 1400, a: 0.045, r: 0.15, vib: [5.2, 4] },
    synth: { osc: [['sawtooth', 1, 0.32, 0], ['triangle', 1, 0.55, 0]], lp: 1300, a: 0.025, r: 0.2, vib: [5.6, 3] },
    strings: { osc: [['sawtooth', 1, 0.32, 0], ['sine', 1, 0.3, 0]], lp: 1600, a: 0.14, r: 0.28, vib: [5, 4] },
    glass: { osc: [['sine', 1, 0.8, 0], ['sine', 2, 0.14, 0]], lp: 4000, a: 0.12, r: 0.3, vib: [4.8, 4] }
  };

  const PAD = {
    warm: { osc: [['sine', 1, 0.62, 0], ['triangle', 1, 0.32, 0], ['sine', 2, 0.1, 0]], lp: 1400, a: 0.9, r: 1.0 },
    strings: { osc: [['sawtooth', 1, 0.35, 0], ['sawtooth', 1, 0.3, 5], ['sine', 1, 0.25, 0]], lp: 1200, a: 0.8, r: 1.0 },
    choir: { osc: [['triangle', 1, 0.4, 0], ['sine', 1, 0.38, 0], ['triangle', 1, 0.22, 7]], lp: 1500, a: 1.0, r: 1.2 },
    organ: { osc: [['sine', 1, 0.6, 0], ['sine', 2, 0.22, 0], ['sine', 3, 0.1, 0], ['sine', 4, 0.05, 0]], lp: 3000, a: 0.18, r: 0.4 },
    saw: { osc: [['sawtooth', 1, 0.38, 0], ['sawtooth', 1, 0.34, -6], ['triangle', 1, 0.28, 0]], lp: 900, a: 0.6, r: 0.9 }
  };

  const BASS = {
    sub: { osc: [['sine', 1, 0.8, 0], ['triangle', 1, 0.2, 0]], lp: 240, a: 0.02, r: 0.16, ring: 1.8 },
    pluck: { osc: [['triangle', 1, 0.65, 0], ['sine', 2, 0.15, 0]], lp: 460, a: 0.006, r: 0.1, ring: 1.6, pluck: true },
    cello: { osc: [['sawtooth', 1, 0.35, 0], ['sine', 1, 0.55, 0], ['triangle', 1, 0.1, 0]], lp: 520, a: 0.06, r: 0.18, ring: 1.2 },
    wood: { osc: [['triangle', 1, 0.8, 0], ['sine', 2, 0.12, 0]], lp: 520, a: 0.01, r: 0.08, ring: 1.2, pluck: true },
    synth: { osc: [['sawtooth', 1, 0.32, 0], ['sine', 1, 0.62, 0]], lp: 360, a: 0.02, r: 0.14, ring: 1.2 }
  };

  /* ───────────────────────────── 21 original tracks ───────────────────────────── */

  const TRACKS = {
    fire: {
      title: '炉火与故事', style: '篝火吟唱 · 远古氛围',
      desc: '低缓的鼓点、卡林巴与木笛，像围着火堆听一位老人开口。',
      bpm: 68, beats: 4, root: 50, mode: 'pentMinor',
      progression: [[0, 'm'], [10, 'M'], [3, 'M'], [10, 'M']],
      pad: { inst: 'warm', octave: 12, gain: 0.11, attack: 1.1, release: 1.2 },
      arp: { inst: 'kalimba', octave: 24, steps: 8, ring: 2.5, gain: 0.045, patterns: [[0, null, 2, null, 1, null, 2, null], [0, null, 1, null, 2, null, 3, null]] },
      bass: { inst: 'sub', octave: -12, steps: 8, gain: 0.085, pattern: [0, null, null, null, 0, null, 2, null] },
      lead: { inst: 'flute', octave: 24, gain: 0.06, motifs: [
        [[2, 0, 1.5], [4, 1.5, 0.5], [3, 2, 1], [2, 3, 0.85]],
        [[1, 0, 1], [2, 1, 1], [3, 2, 1.5], [0, 3.5, 0.45]],
        [[0, 0, 1], [2, 1, 0.5], [3, 1.5, 0.5], [4, 2, 1], [3, 3, 0.9]],
        [[2, 0, 2], [1, 2, 1], [0, 3, 0.9]]
      ] },
      perc: [
        { inst: 'frame', steps: 8, gain: 0.07, pattern: [1, 0, 0, 0.6, 0, 0, 0.7, 0] },
        { inst: 'shaker', steps: 16, gain: 0.03, pattern: [0, 0, 0.4, 0, 0, 0, 0.35, 0, 0, 0, 0.4, 0, 0, 0, 0.35, 0] }
      ],
      wet: 0.34
    },
    farm: {
      title: '风过麦田', style: '田园牧歌 · 六弦与木笛',
      desc: '竖琴、木笛与轻快的沙锤，像春天第一阵吹过麦田的风。',
      bpm: 84, beats: 4, root: 55, mode: 'major',
      progression: [[0, 'M'], [7, 'M'], [9, 'm'], [5, 'M']],
      pad: { inst: 'strings', octave: 0, gain: 0.085, attack: 0.8, release: 0.9, doubleRoot: true },
      arp: { inst: 'harp', octave: 24, steps: 8, ring: 1.8, gain: 0.036, patterns: [[0, 1, 2, 3, 2, 1, 2, 1], [0, 2, 1, 3, 2, 1, 2, 0]] },
      bass: { inst: 'wood', octave: -12, steps: 8, gain: 0.085, pattern: [0, null, 2, null, 0, null, 2, null] },
      lead: { inst: 'flute', octave: 12, gain: 0.055, motifs: [
        [[4, 0, 1.5], [2, 1.5, 0.5], [1, 2, 1], [2, 3, 0.85]],
        [[0, 0, 1], [2, 1, 1], [4, 2, 1.5], [3, 3.5, 0.45]],
        [[3, 0, 1.5], [2, 1.5, 0.5], [4, 2, 1], [5, 3, 0.85]],
        [[4, 0, 2], [2, 2, 1], [0, 3, 0.9]]
      ] },
      perc: [
        { inst: 'frame', steps: 8, gain: 0.05, pattern: [1, 0, 0, 0.4, 0, 0, 0.5, 0] },
        { inst: 'shaker', steps: 8, gain: 0.03, pattern: [0.4, 0, 0.3, 0, 0.45, 0, 0.3, 0] },
        { inst: 'tamb', steps: 8, gain: 0.028, pattern: [0, 0, 0.5, 0, 0, 0, 0.55, 0] }
      ],
      wet: 0.27
    },
    city: {
      title: '泥砖与晨钟', style: '古城集市 · 多利亚律动',
      desc: '拨弦、芦笛与手鼓，像穿过城门时听见的叫卖声与脚步。',
      bpm: 94, beats: 4, root: 50, mode: 'dorian',
      progression: [[0, 'm'], [5, 'M'], [7, 'm'], [10, 'M']],
      pad: { inst: 'warm', octave: 12, gain: 0.085, attack: 0.7, release: 0.9 },
      arp: { inst: 'lute', octave: 12, steps: 8, ring: 1.4, gain: 0.037, patterns: [[0, 1, 2, 1, 3, 2, 1, 0], [0, 2, 1, 2, 3, 1, 2, 1]] },
      bass: { inst: 'pluck', octave: -12, steps: 8, gain: 0.082, pattern: [0, null, 2, null, 0, null, 2, null] },
      lead: { inst: 'reed', octave: 24, gain: 0.054, motifs: [
        [[3, 0, 0.5], [4, 0.5, 0.5], [2, 1, 1], [1, 1.5, 0.5], [2, 2, 1], [4, 3, 1]],
        [[5, 0, 1], [4, 1, 0.5], [3, 1.5, 0.5], [2, 2, 1], [1, 2.5, 0.5], [0, 3, 0.9]],
        [[2, 0, 0.5], [3, 0.5, 0.5], [4, 1, 1], [5, 2, 1], [4, 3, 0.5], [3, 3.5, 0.45]],
        [[0, 0, 1], [2, 1, 0.5], [1, 1.5, 0.5], [0, 2, 2], [2, 3.5, 0.4]]
      ] },
      perc: [
        { inst: 'frame', steps: 8, gain: 0.065, pattern: [1, 0, 0.4, 0, 0.7, 0, 0.4, 0.3] },
        { inst: 'tamb', steps: 8, gain: 0.034, pattern: [0, 0, 0.45, 0, 0, 0, 0.55, 0.25] },
        { inst: 'shaker', steps: 16, gain: 0.022, pattern: [0, 0.35, 0, 0.3, 0, 0.35, 0, 0.3, 0, 0.35, 0, 0.3, 0, 0.35, 0, 0.3] }
      ],
      wet: 0.25
    },
    writing: {
      title: '泥板上的星光', style: '书吏夜抄 · 冥想拨弦',
      desc: '竖琴般的拨弦、轻木鱼与温暖长音，适合慢慢辨认每一个字。',
      bpm: 76, beats: 4, root: 48, mode: 'mixolydian',
      progression: [[0, 'M'], [10, 'M'], [5, 'M'], [0, 'M']],
      pad: { inst: 'warm', octave: 12, gain: 0.10, attack: 0.9, release: 1.1 },
      arp: { inst: 'harp', octave: 12, steps: 8, ring: 2.6, gain: 0.04, patterns: [[0, null, 1, 2, null, 3, null, 1], [0, 1, null, 2, null, 1, 2, null]] },
      bass: { inst: 'wood', octave: -12, steps: 4, gain: 0.073, pattern: [0, null, 2, null] },
      lead: { inst: 'flute', octave: 24, gain: 0.052, motifs: [
        [[4, 0, 1.5], [3, 1.5, 0.5], [1, 2, 1], [2, 3, 0.9]],
        [[0, 0, 1], [2, 1, 1], [4, 2, 2], [3, 3.5, 0.4]],
        [[5, 0, 1], [4, 1, 0.5], [3, 1.5, 0.5], [2, 2, 1], [0, 3, 0.9]],
        [[4, 0, 2], [2, 2, 1], [0, 3, 0.9]]
      ] },
      perc: [
        { inst: 'tick', steps: 8, gain: 0.022, pattern: [0.5, 0, 0.25, 0, 0.5, 0, 0.25, 0] },
        { inst: 'shaker', steps: 16, gain: 0.017, pattern: [0, 0, 0.3, 0, 0, 0, 0.25, 0, 0, 0, 0.3, 0, 0, 0, 0.25, 0] }
      ],
      wet: 0.34
    },
    empire: {
      title: '石阶与王旗', style: '古帝国仪仗 · 和声小调',
      desc: '低沉鼓声与号角般的长音，迈着庄严而缓慢的步子。',
      bpm: 86, beats: 4, root: 50, mode: 'harmonicMinor',
      progression: [[0, 'm'], [5, 'm'], [8, 'M'], [7, 'M']],
      pad: { inst: 'strings', octave: 12, gain: 0.10, attack: 0.8, release: 1.0, doubleRoot: true },
      arp: { inst: 'harp', octave: 24, steps: 8, ring: 2.6, gain: 0.028, patterns: [[0, null, 1, 2, null, 1, 2, null], [0, null, 2, 1, null, 3, null, 1]] },
      bass: { inst: 'cello', octave: -12, steps: 4, gain: 0.095, pattern: [0, null, 2, null] },
      lead: { inst: 'horn', octave: 24, gain: 0.058, motifs: [
        [[0, 0, 2], [2, 2, 1], [4, 3, 0.9]],
        [[4, 0, 1.5], [3, 1.5, 0.5], [2, 2, 2]],
        [[5, 0, 1.5], [4, 1.5, 0.5], [3, 2, 1], [2, 3, 0.9]],
        [[1, 0, 1], [2, 1, 1], [0, 2, 2]]
      ] },
      perc: [
        { inst: 'boom', steps: 4, gain: 0.06, pattern: [1, 0, 0, 0] },
        { inst: 'taiko', steps: 8, gain: 0.055, pattern: [0, 0, 0.5, 0, 0.3, 0, 0.55, 0.25] },
        { inst: 'snare', steps: 8, gain: 0.025, pattern: [0, 0, 0.35, 0, 0, 0, 0.4, 0] }
      ],
      wet: 0.28
    },
    money: {
      title: '集市的金币', style: '古代集市 · 多利亚舞曲',
      desc: '轻快的拨弦和手鼓，像商队穿过集市，钱币在匣中叮当作响。',
      bpm: 112, beats: 4, root: 57, mode: 'dorian',
      progression: [[0, 'm'], [5, 'M'], [10, 'M'], [7, 'm']],
      pad: { inst: 'warm', octave: 0, gain: 0.08, attack: 0.6, release: 0.8 },
      arp: { inst: 'lute', octave: 12, steps: 8, ring: 1.3, gain: 0.035, patterns: [[0, 1, 2, 1, 3, 2, 1, 2], [0, 2, 1, 2, 3, 1, 2, 3]] },
      bass: { inst: 'pluck', octave: -12, steps: 8, gain: 0.083, pattern: [0, null, 2, null, 0, null, 2, null] },
      lead: { inst: 'reed', octave: 12, gain: 0.055, motifs: [
        [[3, 0, 0.5], [4, 0.5, 0.5], [2, 1, 0.5], [3, 1.5, 0.5], [4, 2, 1], [2, 3, 0.5], [1, 3.5, 0.45]],
        [[5, 0, 0.5], [4, 0.5, 0.5], [3, 1, 1], [2, 2, 0.5], [1, 2.5, 0.5], [2, 3, 1]],
        [[0, 0, 0.5], [1, 0.5, 0.5], [2, 1, 0.5], [3, 1.5, 0.5], [4, 2, 0.5], [5, 2.5, 0.5], [4, 3, 0.5], [3, 3.5, 0.45]],
        [[2, 0, 1], [4, 1, 0.5], [3, 1.5, 0.5], [2, 2, 1.5], [0, 3.5, 0.45]]
      ] },
      perc: [
        { inst: 'frame', steps: 8, gain: 0.06, pattern: [1, 0, 0.45, 0, 0.75, 0, 0.45, 0.35] },
        { inst: 'tamb', steps: 8, gain: 0.032, pattern: [0, 0, 0.5, 0.2, 0, 0, 0.5, 0.2] },
        { inst: 'shaker', steps: 16, gain: 0.022, pattern: [0.3, 0, 0.25, 0, 0.3, 0, 0.25, 0, 0.3, 0, 0.25, 0, 0.3, 0, 0.25, 0.15] }
      ],
      wet: 0.24
    },
    thinkers: {
      title: '星空下的问答', style: '爱琴之夜 · 沉思氛围',
      desc: '轻缓的竖琴、长笛与炉火般的垫音，留给思考足够的空白。',
      bpm: 66, beats: 4, root: 55, mode: 'major',
      progression: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'sus4']],
      pad: { inst: 'warm', octave: 12, gain: 0.11, attack: 1.2, release: 1.3 },
      arp: { inst: 'harp', octave: 12, steps: 8, ring: 2.6, gain: 0.034, patterns: [[0, null, 1, null, 2, null, 3, null], [0, null, 2, 1, null, 3, null, 2]] },
      bass: { inst: 'sub', octave: -12, steps: 8, gain: 0.08, pattern: [0, null, null, null, 2, null, null, null] },
      lead: { inst: 'flute', octave: 12, gain: 0.052, motifs: [
        [[4, 0, 2], [3, 2, 1], [2, 3, 0.9]],
        [[1, 0, 1.5], [2, 1.5, 0.5], [4, 2, 1.5], [3, 3.5, 0.4]],
        [[5, 0, 1], [4, 1, 1], [2, 2, 1.5], [1, 3.5, 0.4]],
        [[0, 0, 2], [2, 2, 1], [4, 3, 0.9]]
      ] },
      perc: [
        { inst: 'tick', steps: 8, gain: 0.018, pattern: [0.4, 0, 0, 0, 0.3, 0, 0, 0] },
        { inst: 'frame', steps: 8, gain: 0.035, pattern: [1, 0, 0, 0, 0.3, 0, 0, 0] },
        { inst: 'shaker', steps: 16, gain: 0.012, pattern: [0, 0, 0.25, 0, 0, 0, 0.2, 0, 0, 0, 0.25, 0, 0, 0, 0.2, 0] }
      ],
      wet: 0.36
    },
    voyage: {
      title: '未知的海图', style: '大航海叙事曲 · 多利亚',
      desc: '拨弦与木笛扬起风帆，手鼓像海浪一样推着船前行。',
      bpm: 100, beats: 4, root: 50, mode: 'dorian',
      progression: [[0, 'm'], [10, 'M'], [5, 'M'], [0, 'm']],
      pad: { inst: 'strings', octave: 12, gain: 0.075, attack: 0.8, release: 1.0 },
      arp: { inst: 'lute', octave: 24, steps: 8, ring: 1.4, gain: 0.034, patterns: [[0, 1, 2, 3, 2, 1, 2, 1], [0, 2, 3, 2, 1, 2, 3, 1]] },
      bass: { inst: 'cello', octave: -12, steps: 8, gain: 0.085, pattern: [0, null, 2, null, 0, null, 2, null] },
      lead: { inst: 'reed', octave: 24, gain: 0.054, motifs: [
        [[4, 0, 1], [3, 1, 0.5], [2, 1.5, 0.5], [3, 2, 1], [4, 3, 0.5], [5, 3.5, 0.45]],
        [[5, 0, 1.5], [4, 1.5, 0.5], [3, 2, 1], [2, 3, 0.9]],
        [[2, 0, 0.5], [3, 0.5, 0.5], [4, 1, 0.5], [5, 1.5, 0.5], [6, 2, 1], [5, 3, 0.9]],
        [[4, 0, 1], [2, 1, 0.5], [3, 1.5, 0.5], [4, 2, 2]]
      ] },
      perc: [
        { inst: 'frame', steps: 8, gain: 0.065, pattern: [1, 0, 0.4, 0, 0.7, 0, 0.45, 0.3] },
        { inst: 'shaker', steps: 16, gain: 0.02, pattern: [0.3, 0, 0.25, 0, 0.3, 0, 0.25, 0, 0.3, 0, 0.25, 0, 0.3, 0, 0.25, 0.15] },
        { inst: 'snare', steps: 8, gain: 0.03, pattern: [0, 0, 0.35, 0, 0, 0, 0.4, 0.25] },
        { inst: 'tamb', steps: 8, gain: 0.024, pattern: [0, 0, 0, 0.4, 0, 0, 0, 0.45] }
      ],
      wet: 0.27
    },
    science: {
      title: '星辰的语法', style: '巴洛克室内乐 · 大调',
      desc: '羽管键琴的琶音与小提琴对话，像一场严谨而明亮的实验。',
      bpm: 88, beats: 4, root: 48, mode: 'major',
      progression: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'M']],
      pad: { inst: 'strings', octave: 12, gain: 0.085, attack: 0.7, release: 0.9, doubleRoot: true },
      arp: { inst: 'harpsi', octave: 24, steps: 8, ring: 1.25, gain: 0.033, patterns: [[0, 1, 2, 3, 2, 1, 2, 3], [0, 2, 1, 3, 2, 3, 1, 2]] },
      bass: { inst: 'cello', octave: -12, steps: 8, gain: 0.08, pattern: [0, null, 2, null, 0, null, 2, null] },
      lead: { inst: 'violin', octave: 24, gain: 0.054, motifs: [
        [[2, 0, 1], [4, 1, 1], [3, 2, 1], [2, 3, 0.9]],
        [[1, 0, 1.5], [2, 1.5, 0.5], [3, 2, 1], [1, 3, 0.9]],
        [[4, 0, 1], [5, 1, 1], [4, 2, 0.5], [3, 2.5, 0.5], [2, 3, 0.9]],
        [[0, 0, 2], [2, 2, 1], [7, 3, 0.9]]
      ] },
      perc: [
        { inst: 'tick', steps: 8, gain: 0.018, pattern: [0.4, 0, 0, 0, 0.35, 0, 0, 0] },
        { inst: 'kick', steps: 8, gain: 0.045, pattern: [1, 0, 0, 0, 0, 0, 0.45, 0] }
      ],
      wet: 0.22
    },
    capital: {
      title: '信用的潮汐', style: '重商时代 · 巴洛克市井',
      desc: '忙碌的羽管键琴、弦乐与钟表般的节拍，像交易所里此起彼伏的报价。',
      bpm: 104, beats: 4, root: 53, mode: 'major',
      progression: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'M']],
      pad: { inst: 'strings', octave: 12, gain: 0.08, attack: 0.6, release: 0.8 },
      arp: { inst: 'harpsi', octave: 24, steps: 16, ring: 1.25, gain: 0.03, patterns: [[0, 1, 2, 1, 3, 2, 1, 2, 0, 1, 2, 3, 2, 1, 0, 1], [0, 2, 1, 2, 3, 1, 2, 1, 0, 2, 3, 2, 1, 2, 1, 0]] },
      bass: { inst: 'cello', octave: -12, steps: 8, gain: 0.083, pattern: [0, null, 2, null, 0, null, 2, null] },
      lead: { inst: 'violin', octave: 12, gain: 0.052, motifs: [
        [[4, 0, 1], [5, 1, 0.5], [4, 1.5, 0.5], [3, 2, 1], [2, 3, 0.9]],
        [[2, 0, 0.5], [3, 0.5, 0.5], [4, 1, 1], [6, 2, 1], [5, 3, 0.9]],
        [[1, 0, 1], [2, 1, 0.5], [3, 1.5, 0.5], [5, 2, 1], [4, 3, 0.9]],
        [[4, 0, 1.5], [2, 1.5, 0.5], [1, 2, 1], [0, 3, 0.9]]
      ] },
      perc: [
        { inst: 'tick', steps: 16, gain: 0.019, pattern: [0.45, 0, 0.2, 0, 0.35, 0, 0.2, 0, 0.45, 0, 0.2, 0, 0.35, 0, 0.2, 0.3] },
        { inst: 'shaker', steps: 16, gain: 0.02, pattern: [0, 0, 0.35, 0, 0, 0, 0.3, 0, 0, 0, 0.35, 0, 0, 0, 0.3, 0] },
        { inst: 'clave', steps: 8, gain: 0.026, pattern: [0, 0, 0.45, 0, 0, 0, 0.45, 0.25] }
      ],
      wet: 0.22
    },
    enlightenment: {
      title: '黎明的理性', style: '古典时期 · 晨光四重奏',
      desc: '清亮的钢琴、长笛与弦乐，旋律匀称、明亮而从容。',
      bpm: 90, beats: 4, root: 48, mode: 'major',
      progression: [[0, 'M'], [5, 'M'], [7, 'M'], [0, 'M']],
      pad: { inst: 'strings', octave: 12, gain: 0.085, attack: 0.8, release: 1.0, doubleRoot: true },
      arp: { inst: 'piano', octave: 24, steps: 8, ring: 1.9, gain: 0.032, patterns: [[0, 1, 2, 3, 2, 1, 2, 3], [0, 2, 1, 2, 3, 2, 1, 0]] },
      bass: { inst: 'cello', octave: -12, steps: 8, gain: 0.08, pattern: [0, null, 2, null, 0, null, 2, null] },
      lead: { inst: 'flute', octave: 24, gain: 0.054, motifs: [
        [[2, 0, 1], [4, 1, 1], [4, 2, 0.5], [3, 2.5, 0.5], [2, 3, 0.9]],
        [[1, 0, 1.5], [2, 1.5, 0.5], [3, 2, 1], [5, 3, 0.9]],
        [[4, 0, 1], [6, 1, 0.5], [5, 1.5, 0.5], [4, 2, 1], [2, 3, 0.9]],
        [[2, 0, 1], [1, 1, 0.5], [0, 1.5, 0.5], [7, 2, 1.5]]
      ] },
      perc: [
        { inst: 'kick', steps: 8, gain: 0.038, pattern: [1, 0, 0, 0, 0, 0, 0.4, 0] },
        { inst: 'tick', steps: 8, gain: 0.014, pattern: [0.3, 0, 0.2, 0, 0.3, 0, 0.2, 0] }
      ],
      wet: 0.25
    },
    steam: {
      title: '齿轮与汽笛', style: '维多利亚工业进行曲 · 原创',
      desc: '模仿蒸汽机车有规律的节奏，低弦、铜管与军鼓层层推进。原创曲，不直接使用任何商业游戏原声。',
      bpm: 108, beats: 4, root: 50, mode: 'harmonicMinor',
      progression: [[0, 'm'], [5, 'm'], [8, 'M'], [7, 'M']],
      pad: { inst: 'saw', octave: 12, gain: 0.095, attack: 0.5, release: 0.8, doubleRoot: true },
      arp: { inst: 'harpsi', octave: 24, steps: 16, ring: 1.6, gain: 0.029, patterns: [[0, 1, 2, 1, 3, 2, 1, 2, 0, 1, 2, 1, 3, 2, 1, 2], [0, 2, 1, 2, 3, 1, 2, 1, 0, 2, 1, 2, 3, 1, 2, 1]] },
      bass: { inst: 'cello', octave: -12, steps: 8, gain: 0.1, pattern: [0, null, 0, 2, 0, null, 2, 2] },
      lead: { inst: 'horn', octave: 24, gain: 0.062, motifs: [
        [[0, 0, 1.5], [2, 1.5, 0.5], [4, 2, 1], [3, 3, 0.9]],
        [[5, 0, 1], [4, 1, 0.5], [3, 1.5, 0.5], [2, 2, 1], [0, 3, 0.9]],
        [[4, 0, 1], [2, 1, 0.5], [3, 1.5, 0.5], [4, 2, 1], [6, 3, 0.9]],
        [[5, 0, 1], [4, 1, 1], [2, 2, 1], [0, 3, 0.9]]
      ] },
      perc: [
        { inst: 'kick', steps: 8, gain: 0.075, pattern: [1, 0, 0.35, 0, 0.8, 0, 0.35, 0] },
        { inst: 'snare', steps: 8, gain: 0.042, pattern: [0, 0, 0.55, 0, 0, 0, 0.65, 0.25] },
        { inst: 'tamb', steps: 16, gain: 0.025, pattern: [0, 0, 0.3, 0, 0, 0, 0.35, 0, 0, 0, 0.3, 0, 0, 0, 0.35, 0.2] },
        { inst: 'hat', steps: 16, gain: 0.018, pattern: [0.35, 0, 0.25, 0, 0.35, 0, 0.25, 0, 0.35, 0, 0.25, 0, 0.35, 0, 0.25, 0.2] }
      ],
      wet: 0.22
    },
    marxism: {
      title: '劳动与黎明', style: '十九世纪工人赞歌 · 原创进行曲',
      desc: '庄重的铜管、合唱般的长音与定音鼓，像一场为劳动者而唱的颂歌。原创旋律，不引用既有歌曲。',
      bpm: 82, beats: 4, root: 55, mode: 'harmonicMinor',
      progression: [[0, 'm'], [8, 'M'], [3, 'M'], [7, 'M']],
      pad: { inst: 'choir', octave: 12, gain: 0.11, attack: 1.0, release: 1.2 },
      arp: { inst: 'harp', octave: 24, steps: 8, ring: 2.8, gain: 0.028, patterns: [[0, null, 1, 2, null, 1, 2, null], [0, null, 2, 1, null, 2, 3, null]] },
      bass: { inst: 'cello', octave: -12, steps: 4, gain: 0.095, pattern: [0, null, 2, null] },
      lead: { inst: 'horn', octave: 12, gain: 0.06, motifs: [
        [[0, 0, 2], [2, 2, 1], [4, 3, 1]],
        [[5, 0, 1.5], [4, 1.5, 0.5], [2, 2, 2]],
        [[2, 0, 2], [4, 2, 1], [2, 3, 1]],
        [[4, 0, 2], [6, 2, 1], [1, 3, 1]]
      ] },
      perc: [
        { inst: 'boom', steps: 4, gain: 0.055, pattern: [1, 0, 0, 0] },
        { inst: 'taiko', steps: 8, gain: 0.052, pattern: [0, 0, 0.5, 0, 0.25, 0, 0.6, 0.35] },
        { inst: 'snare', steps: 8, gain: 0.025, pattern: [0, 0, 0.35, 0, 0, 0, 0.45, 0.2] },
        { inst: 'tamb', steps: 16, gain: 0.02, pattern: [0, 0, 0.3, 0, 0, 0, 0.35, 0, 0, 0, 0.3, 0, 0, 0, 0.35, 0.2] }
      ],
      wet: 0.31
    },
    electricity: {
      title: '电光小夜曲', style: '世纪末圆舞曲 · 大调',
      desc: '三拍子的钢琴、弦乐与长笛，像旋转的舞会，也像街角刚刚亮起的灯。',
      bpm: 108, beats: 3, root: 50, mode: 'major',
      progression: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'M']],
      pad: { inst: 'strings', octave: 12, gain: 0.07, attack: 0.7, release: 0.9 },
      arp: { inst: 'piano', octave: 24, steps: 6, ring: 1.9, gain: 0.036, patterns: [[0, 1, 2, 3, 2, 1], [0, 2, 1, 3, 2, 3]] },
      bass: { inst: 'pluck', octave: -12, steps: 6, gain: 0.09, pattern: [0, null, null, 2, null, null] },
      lead: { inst: 'flute', octave: 24, gain: 0.052, motifs: [
        [[4, 0, 1.2], [3, 1.2, 0.6], [2, 1.8, 1.05]],
        [[1, 0, 1.5], [2, 1.5, 0.5], [4, 2, 1]],
        [[5, 0, 1], [4, 1, 1], [3, 2, 1]],
        [[2, 0, 1.5], [1, 1.5, 0.5], [0, 2, 1]]
      ] },
      perc: [
        { inst: 'frame', steps: 6, gain: 0.04, pattern: [1, 0, 0, 0.35, 0, 0] },
        { inst: 'shaker', steps: 6, gain: 0.025, pattern: [0.35, 0, 0.25, 0.35, 0, 0.25] },
        { inst: 'tick', steps: 6, gain: 0.015, pattern: [0.3, 0, 0.2, 0.3, 0, 0.2] }
      ],
      wet: 0.28
    },
    genes: {
      title: '生命的螺旋', style: '当代极简 · 利底亚氛围',
      desc: '玻璃般的琶音盘旋上升，温暖的合成垫音托起一段关于生命的冥想。',
      bpm: 84, beats: 4, root: 48, mode: 'lydian',
      progression: [[0, 'M7'], [2, 'M'], [5, 'M7'], [0, 'M7']],
      pad: { inst: 'warm', octave: 12, gain: 0.11, attack: 1.1, release: 1.3 },
      arp: { inst: 'glass', octave: 24, steps: 16, ring: 1.9, gain: 0.028, patterns: [[0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 2, 3], [0, 2, 1, 3, 2, 3, 1, 2, 0, 2, 1, 3, 2, 3, 1, 2]] },
      bass: { inst: 'sub', octave: -12, steps: 8, gain: 0.085, pattern: [0, null, null, null, 2, null, null, null] },
      lead: { inst: 'glass', octave: 24, gain: 0.05, motifs: [
        [[4, 0, 2], [6, 2, 1], [4, 3, 0.9]],
        [[2, 0, 1.5], [4, 1.5, 0.5], [5, 2, 2]],
        [[6, 0, 1], [5, 1, 1], [4, 2, 1.5], [2, 3.5, 0.4]],
        [[4, 0, 2], [2, 2, 1], [0, 3, 0.9]]
      ] },
      perc: [
        { inst: 'kick', steps: 8, gain: 0.035, pattern: [1, 0, 0, 0, 0, 0, 0.35, 0] },
        { inst: 'tick', steps: 16, gain: 0.014, pattern: [0.4, 0, 0, 0, 0.2, 0, 0, 0, 0.4, 0, 0, 0, 0.2, 0, 0, 0.2] },
        { inst: 'shaker', steps: 16, gain: 0.011, pattern: [0, 0, 0.25, 0, 0, 0, 0.2, 0, 0, 0, 0.25, 0, 0, 0, 0.2, 0] }
      ],
      wet: 0.38
    },
    space: {
      title: '归巢的星舰', style: '太空交响 · 合成氛围',
      desc: '玻璃钟琴、温暖合成器与辽阔鼓点，献给那些落回大地、又再次起飞的火箭。',
      bpm: 88, beats: 4, root: 50, mode: 'major',
      progression: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'M']],
      pad: { inst: 'warm', octave: 12, gain: 0.105, attack: 1.2, release: 1.4, doubleRoot: true },
      arp: { inst: 'glass', octave: 24, steps: 16, ring: 1.9, gain: 0.026, patterns: [[0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 1, 3, 2, 3, 1, 2], [0, 1, 2, 3, 2, 3, 1, 2, 0, 2, 1, 3, 2, 1, 2, 3]] },
      bass: { inst: 'synth', octave: -12, steps: 8, gain: 0.085, pattern: [0, null, null, 2, null, null, 0, null] },
      lead: { inst: 'glass', octave: 24, gain: 0.052, motifs: [
        [[2, 0, 1.5], [4, 1.5, 0.5], [5, 2, 1], [4, 3, 1]],
        [[7, 0, 2], [5, 2, 1], [4, 3, 0.9]],
        [[4, 0, 1], [5, 1, 1], [7, 2, 1.5], [5, 3.5, 0.4]],
        [[6, 0, 1.5], [5, 1.5, 0.5], [4, 2, 2]]
      ] },
      perc: [
        { inst: 'kick', steps: 8, gain: 0.055, pattern: [1, 0, 0, 0, 0.5, 0, 0, 0] },
        { inst: 'boom', steps: 4, gain: 0.045, pattern: [1, 0, 0, 0] },
        { inst: 'shaker', steps: 16, gain: 0.016, pattern: [0, 0, 0.25, 0, 0, 0, 0.2, 0, 0, 0, 0.25, 0, 0, 0, 0.2, 0] },
        { inst: 'tick', steps: 16, gain: 0.012, pattern: [0.35, 0, 0, 0, 0.2, 0, 0, 0, 0.35, 0, 0, 0, 0.2, 0, 0, 0.2] }
      ],
      wet: 0.4
    },
    information: {
      title: '光纤里的雨', style: '数字时代 · 合成器流行',
      desc: '轻快的芯片音色、节拍器般的脉冲与透明合成垫音，像数据在光纤里奔跑。',
      bpm: 112, beats: 4, root: 45, mode: 'minor',
      progression: [[0, 'm'], [8, 'M'], [3, 'M'], [10, 'M']],
      pad: { inst: 'warm', octave: 12, gain: 0.085, attack: 0.5, release: 0.8 },
      arp: { inst: 'chip', octave: 24, steps: 16, ring: 1.8, gain: 0.03, patterns: [[0, 2, 1, 3, 2, 1, 3, 2, 0, 2, 1, 3, 2, 3, 1, 2], [0, 1, 2, 3, 1, 2, 3, 2, 0, 2, 3, 1, 2, 1, 3, 2]] },
      bass: { inst: 'synth', octave: 0, steps: 8, gain: 0.09, pattern: [0, null, 0, null, 2, null, 0, null] },
      lead: { inst: 'synth', octave: 24, gain: 0.052, motifs: [
        [[2, 0, 0.5], [4, 0.5, 0.5], [5, 1, 1], [4, 2, 0.5], [2, 2.5, 0.5], [1, 3, 1]],
        [[0, 0, 1], [2, 1, 0.5], [4, 1.5, 0.5], [5, 2, 1], [7, 3, 0.9]],
        [[5, 0, 0.5], [4, 0.5, 0.5], [2, 1, 1], [0, 2, 0.5], [1, 2.5, 0.5], [2, 3, 1]],
        [[4, 0, 1.5], [2, 1.5, 0.5], [1, 2, 1], [0, 3, 0.9]]
      ] },
      perc: [
        { inst: 'kick', steps: 8, gain: 0.06, pattern: [1, 0, 0.35, 0, 0.85, 0, 0.35, 0] },
        { inst: 'snare', steps: 8, gain: 0.03, pattern: [0, 0, 0.45, 0, 0, 0, 0.5, 0.2] },
        { inst: 'hat', steps: 16, gain: 0.018, pattern: [0, 0.35, 0, 0.3, 0, 0.35, 0, 0.3, 0, 0.35, 0, 0.3, 0, 0.35, 0, 0.3] },
        { inst: 'shaker', steps: 16, gain: 0.012, pattern: [0, 0, 0.25, 0, 0, 0, 0.2, 0, 0, 0, 0.25, 0, 0, 0, 0.2, 0.2] }
      ],
      wet: 0.24
    },
    global: {
      title: '同一张网', style: '世界融合 · 大调律动',
      desc: '拨弦、木笛与多层手鼓交换着不同地域的节奏，像五湖四海坐在同一张桌前。',
      bpm: 100, beats: 4, root: 50, mode: 'major',
      progression: [[0, 'M'], [5, 'M'], [9, 'm'], [7, 'M']],
      pad: { inst: 'warm', octave: 12, gain: 0.085, attack: 0.8, release: 1.0 },
      arp: { inst: 'harp', octave: 24, steps: 8, ring: 1.8, gain: 0.035, patterns: [[0, 2, 1, 3, 2, 3, 1, 2], [0, null, 2, 1, null, 3, 2, 1]] },
      bass: { inst: 'wood', octave: -12, steps: 8, gain: 0.088, pattern: [0, null, 2, 0, null, 2, 0, null] },
      lead: { inst: 'reed', octave: 24, gain: 0.052, motifs: [
        [[4, 0, 0.5], [5, 0.5, 0.5], [4, 1, 0.5], [3, 1.5, 0.5], [2, 2, 1], [4, 3, 0.9]],
        [[2, 0, 0.5], [3, 0.5, 0.5], [4, 1, 1], [5, 2, 0.5], [4, 2.5, 0.5], [3, 3, 1]],
        [[5, 0, 0.5], [4, 0.5, 0.5], [3, 1, 0.5], [2, 1.5, 0.5], [4, 2, 1], [5, 3, 0.9]],
        [[7, 0, 1], [5, 1, 0.5], [4, 1.5, 0.5], [3, 2, 1], [2, 3, 0.9]]
      ] },
      perc: [
        { inst: 'frame', steps: 8, gain: 0.06, pattern: [1, 0, 0.45, 0.25, 0.8, 0, 0.4, 0.3] },
        { inst: 'tamb', steps: 8, gain: 0.03, pattern: [0, 0, 0.5, 0.2, 0, 0, 0.45, 0.25] },
        { inst: 'shaker', steps: 16, gain: 0.02, pattern: [0.3, 0, 0.25, 0, 0.3, 0, 0.25, 0, 0.3, 0, 0.25, 0, 0.3, 0, 0.25, 0.15] },
        { inst: 'clave', steps: 8, gain: 0.022, pattern: [0, 0, 0.45, 0, 0, 0.45, 0, 0.3] }
      ],
      wet: 0.27
    },
    health: {
      title: '心跳的节拍', style: '希望之声 · 钢琴氛围',
      desc: '像心跳一样的鼓点、温暖的钢琴与弦乐，献给守护生命的人。',
      bpm: 78, beats: 4, root: 53, mode: 'major',
      progression: [[0, 'M'], [7, 'M'], [9, 'm'], [5, 'M']],
      pad: { inst: 'warm', octave: 12, gain: 0.105, attack: 1.0, release: 1.2, doubleRoot: true },
      arp: { inst: 'piano', octave: 24, steps: 8, ring: 2.0, gain: 0.035, patterns: [[0, 1, 2, 3, 2, 1, 2, 3], [0, 2, 1, 2, 3, 2, 1, 0]] },
      bass: { inst: 'sub', octave: -12, steps: 8, gain: 0.085, pattern: [0, null, null, null, 2, null, null, null] },
      lead: { inst: 'strings', octave: 12, gain: 0.052, motifs: [
        [[4, 0, 1.5], [3, 1.5, 0.5], [2, 2, 1], [4, 3, 0.9]],
        [[5, 0, 1], [4, 1, 0.5], [3, 1.5, 0.5], [2, 2, 1], [1, 3, 0.9]],
        [[2, 0, 1.5], [4, 1.5, 0.5], [5, 2, 1], [4, 3, 0.9]],
        [[3, 0, 1], [4, 1, 1], [2, 2, 2]]
      ] },
      perc: [
        { inst: 'kick', steps: 8, gain: 0.05, pattern: [0.9, 0.55, 0, 0, 0.8, 0.45, 0, 0] },
        { inst: 'tick', steps: 16, gain: 0.012, pattern: [0.35, 0, 0, 0, 0.2, 0, 0, 0, 0.35, 0, 0, 0, 0.2, 0, 0, 0.2] },
        { inst: 'shaker', steps: 16, gain: 0.012, pattern: [0, 0, 0.25, 0, 0, 0, 0.2, 0, 0, 0, 0.25, 0, 0, 0, 0.2, 0] }
      ],
      wet: 0.33
    },
    ai: {
      title: '镜中的思维', style: '智能时代 · 极简电子',
      desc: '透明的合成音、算法般的琶音与克制的节拍，像机器在安静地思考。',
      bpm: 100, beats: 4, root: 52, mode: 'minor',
      progression: [[0, 'm'], [8, 'M'], [3, 'M'], [10, 'M']],
      pad: { inst: 'warm', octave: 12, gain: 0.09, attack: 0.7, release: 1.0 },
      arp: { inst: 'glass', octave: 24, steps: 16, ring: 1.8, gain: 0.027, patterns: [[0, 2, 1, 3, 2, 4, 1, 3, 0, 2, 1, 4, 3, 2, 1, 0], [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 1, 3, 4, 2, 1, 0]] },
      bass: { inst: 'synth', octave: -12, steps: 8, gain: 0.088, pattern: [0, null, 2, null, 0, null, 2, null] },
      lead: { inst: 'synth', octave: 24, gain: 0.05, motifs: [
        [[4, 0, 1], [3, 1, 0.5], [2, 1.5, 0.5], [1, 2, 1], [2, 3, 0.9]],
        [[0, 0, 1.5], [2, 1.5, 0.5], [4, 2, 1], [3, 3, 0.9]],
        [[5, 0, 0.5], [4, 0.5, 0.5], [2, 1, 1], [1, 2, 1.5], [0, 3.5, 0.4]],
        [[2, 0, 1], [4, 1, 0.5], [3, 1.5, 0.5], [2, 2, 2]]
      ] },
      perc: [
        { inst: 'kick', steps: 8, gain: 0.04, pattern: [1, 0, 0, 0.35, 0, 0, 0.7, 0] },
        { inst: 'tick', steps: 16, gain: 0.017, pattern: [0.4, 0, 0.2, 0, 0.3, 0, 0.2, 0, 0.4, 0, 0.2, 0, 0.3, 0, 0.2, 0.25] },
        { inst: 'hat', steps: 16, gain: 0.015, pattern: [0, 0, 0.3, 0, 0.2, 0, 0.3, 0, 0.25, 0, 0.3, 0, 0.2, 0, 0.3, 0.2] }
      ],
      wet: 0.34
    },
    home: {
      title: '给地球的明天', style: '希望颂歌 · 大调氛围',
      desc: '舒展的弦乐、钢琴与温暖旋律，把目光从星空带回我们共同的家园。',
      bpm: 82, beats: 4, root: 55, mode: 'major',
      progression: [[0, 'M'], [7, 'M'], [9, 'm'], [5, 'M']],
      pad: { inst: 'strings', octave: 12, gain: 0.11, attack: 1.0, release: 1.3, doubleRoot: true },
      arp: { inst: 'piano', octave: 24, steps: 8, ring: 2.1, gain: 0.033, patterns: [[0, 1, 2, 3, 2, 1, 2, 3], [0, 2, 1, 3, 2, 3, 1, 2]] },
      bass: { inst: 'sub', octave: -12, steps: 8, gain: 0.085, pattern: [0, null, null, null, 2, null, null, null] },
      lead: { inst: 'strings', octave: 12, gain: 0.055, motifs: [
        [[4, 0, 1.5], [5, 1.5, 0.5], [7, 2, 1], [5, 3, 0.9]],
        [[4, 0, 1], [3, 1, 0.5], [2, 1.5, 0.5], [4, 2, 1.5], [2, 3.5, 0.4]],
        [[6, 0, 1], [5, 1, 0.5], [4, 1.5, 0.5], [3, 2, 1], [4, 3, 0.9]],
        [[2, 0, 1.5], [4, 1.5, 0.5], [5, 2, 1], [7, 3, 0.9]]
      ] },
      perc: [
        { inst: 'kick', steps: 8, gain: 0.04, pattern: [0.85, 0, 0, 0, 0.45, 0, 0, 0] },
        { inst: 'frame', steps: 8, gain: 0.03, pattern: [0, 0, 0, 0.4, 0, 0, 0, 0.35] },
        { inst: 'shaker', steps: 16, gain: 0.013, pattern: [0, 0, 0.25, 0, 0, 0, 0.2, 0, 0, 0, 0.25, 0, 0, 0, 0.2, 0] },
        { inst: 'boom', steps: 4, gain: 0.03, pattern: [1, 0, 0, 0] }
      ],
      wet: 0.36
    }
  };

  /* ───────────────────────────── engine ───────────────────────────── */

  function createEngine() {
    let ctx = null;
    let master = null;
    let comp = null;
    let convolver = null;
    let noiseBuf = null;
    let analyser = null;
    let levelBuf = null;
    let volume = 0.6;
    let loadedId = null;
    let loadedTr = null;
    let run = null;
    let timer = null;
    let barIndex = 0;
    let nextBarTime = 0;
    let token = 0;
    let audible = false;
    let lastScheduleError = null;
    let lastLoadError = null;
    /* Event → user-supplied local audio (decoded AudioBuffer). Never leaves the device. */
    const customTracks = new Map();
    /* Event → { data: ArrayBuffer, name, size } waiting for a decoded buffer. */
    const pendingCustom = new Map();

    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

    function makeImpulse(c) {
      const rate = c.sampleRate;
      const len = Math.floor(rate * 2.1);
      const buf = c.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          const t = i / len;
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.6) * (1 - t * 0.35);
        }
      }
      return buf;
    }

    function makeNoise(c) {
      const len = Math.floor(c.sampleRate * 1.0);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      return buf;
    }

    function ensureContext() {
      if (ctx) return ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -18;
        comp.knee.value = 16;
        comp.ratio.value = 4;
        comp.attack.value = 0.008;
        comp.release.value = 0.25;
        master = ctx.createGain();
        master.gain.value = volume * 0.82;
        comp.connect(master);
        master.connect(ctx.destination);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        master.connect(analyser);
        levelBuf = new Float32Array(analyser.fftSize);
        convolver = ctx.createConvolver();
        convolver.buffer = makeImpulse(ctx);
        convolver.connect(comp);
        noiseBuf = makeNoise(ctx);
      } catch (err) {
        ctx = null;
        return null;
      }
      return ctx;
    }

    function stopRun(fade = 0.2) {
      if (timer != null) {
        window.clearInterval(timer);
        timer = null;
      }
      if (run && run.kind === 'file') {
        stopBufferRun(fade);
        return;
      }
      if (run && ctx) {
        const old = run;
        run = null;
        const t = ctx.currentTime;
        try {
          old.input.gain.cancelScheduledValues(t);
          old.input.gain.setValueAtTime(old.input.gain.value, t);
          old.input.gain.linearRampToValueAtTime(0.0001, t + fade);
        } catch (err) {
          /* the run is already stopped */
        }
        window.setTimeout(() => {
          try {
            old.input.disconnect();
            old.dry.disconnect();
            old.wet.disconnect();
          } catch (err) {
            /* already disconnected */
          }
        }, Math.round((fade + 0.35) * 1000));
      } else {
        run = null;
      }
    }

    /* ── voice builders ── */

    function pluckVoice(dest, timbre, freq, t, durSec, gain) {
      const spec = PLUCK[timbre] || PLUCK.harp;
      const ring = clamp(durSec * (spec.ring || 1.6), 0.22, 4.2);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = spec.lp;
      lp.Q.value = 0.5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + spec.a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
      lp.connect(g);
      g.connect(dest);
      for (const [type, ratio, weight, detune] of spec.osc) {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = freq * ratio;
        o.detune.value = detune || 0;
        const og = ctx.createGain();
        og.gain.value = weight;
        o.connect(og);
        og.connect(lp);
        o.start(t);
        o.stop(t + ring + 0.06);
      }
    }

    function leadVoice(dest, timbre, freq, t, durSec, gain) {
      const spec = LEAD[timbre] || LEAD.flute;
      const dur = Math.max(0.08, durSec);
      const a = Math.min(spec.a, Math.max(0.025, dur * 0.42));
      const end = t + dur;
      const stopAt = end + spec.r + 0.06;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = spec.lp;
      lp.Q.value = 0.5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + a);
      g.gain.setValueAtTime(gain, Math.max(t + a, end - 0.035));
      g.gain.exponentialRampToValueAtTime(0.0001, end + spec.r);
      lp.connect(g);
      g.connect(dest);
      let lfo = null;
      let lfoGain = null;
      if (spec.vib && dur > 0.36) {
        lfo = ctx.createOscillator();
        lfo.frequency.value = spec.vib[0];
        lfoGain = ctx.createGain();
        lfoGain.gain.value = spec.vib[1];
        lfo.connect(lfoGain);
      }
      for (const [type, ratio, weight, detune] of spec.osc) {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = freq * ratio;
        o.detune.value = detune || 0;
        if (lfoGain) lfoGain.connect(o.detune);
        const og = ctx.createGain();
        og.gain.value = weight;
        o.connect(og);
        og.connect(lp);
        o.start(t);
        o.stop(stopAt);
      }
      if (lfo) {
        lfo.start(t);
        lfo.stop(stopAt);
      }
    }

    function padVoice(dest, timbre, freqs, t, durSec, gain, opts) {
      const spec = PAD[timbre] || PAD.warm;
      const a = Math.min(opts && opts.attack != null ? opts.attack : spec.a, Math.max(0.12, durSec * 0.5));
      const r = opts && opts.release != null ? opts.release : spec.r;
      const end = t + durSec;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = spec.lp;
      lp.Q.value = 0.45;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + a);
      g.gain.setValueAtTime(gain, Math.max(t + a, end - 0.03));
      g.gain.exponentialRampToValueAtTime(0.0001, end + r);
      lp.connect(g);
      g.connect(dest);
      const n = Math.max(1, freqs.length);
      for (const freq of freqs) {
        for (const [type, ratio, weight, detune] of spec.osc) {
          const o = ctx.createOscillator();
          o.type = type;
          o.frequency.value = freq * ratio;
          o.detune.value = detune || 0;
          const og = ctx.createGain();
          og.gain.value = weight / n;
          o.connect(og);
          og.connect(lp);
          o.start(t);
          o.stop(end + r + 0.1);
        }
      }
    }

    function bassVoice(dest, timbre, freq, t, durSec, gain) {
      const spec = BASS[timbre] || BASS.sub;
      const dur = Math.max(0.1, durSec);
      const a = Math.min(spec.a, Math.max(0.012, dur * 0.4));
      const end = t + dur;
      const stopAt = end + spec.r + 0.06;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = spec.lp;
      lp.Q.value = 0.4;
      const g = ctx.createGain();
      if (spec.pluck) {
        const ring = Math.max(0.25, dur * (spec.ring || 1.4));
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain, t + a);
        g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
      } else {
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain, t + a);
        g.gain.setValueAtTime(gain, Math.max(t + a, end - 0.03));
        g.gain.exponentialRampToValueAtTime(0.0001, end + spec.r);
      }
      lp.connect(g);
      g.connect(dest);
      for (const [type, ratio, weight, detune] of spec.osc) {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = freq * ratio;
        o.detune.value = detune || 0;
        const og = ctx.createGain();
        og.gain.value = weight;
        o.connect(og);
        og.connect(lp);
        o.start(t);
        o.stop(stopAt + (spec.pluck ? 0.45 : 0));
      }
    }

    function percVoice(dest, kind, t, gain) {
      const doTone = (f1, f2, dur, type, g) => {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(f1, t);
        o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
        const gNode = ctx.createGain();
        gNode.gain.setValueAtTime(0.0001, t);
        gNode.gain.linearRampToValueAtTime(g, t + 0.004);
        gNode.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(gNode);
        gNode.connect(dest);
        o.start(t);
        o.stop(t + dur + 0.04);
      };
      const doNoise = (dur, filterType, freq, q, g) => {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const f = ctx.createBiquadFilter();
        f.type = filterType;
        f.frequency.value = freq;
        f.Q.value = q;
        const gNode = ctx.createGain();
        gNode.gain.setValueAtTime(0.0001, t);
        gNode.gain.linearRampToValueAtTime(g, t + 0.002);
        gNode.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(f);
        f.connect(gNode);
        gNode.connect(dest);
        src.start(t, Math.random() * 0.7, dur + 0.02);
      };

      switch (kind) {
        case 'kick':
          doTone(118, 44, 0.2, 'sine', gain);
          doNoise(0.02, 'highpass', 1800, 1, gain * 0.16);
          break;
        case 'taiko':
          doTone(84, 42, 0.46, 'sine', gain);
          doNoise(0.25, 'lowpass', 260, 0.8, gain * 0.55);
          break;
        case 'frame':
          doTone(155, 92, 0.22, 'triangle', gain * 0.8);
          doNoise(0.11, 'bandpass', 760, 0.8, gain * 0.5);
          break;
        case 'boom':
          doTone(58, 32, 0.95, 'sine', gain);
          doNoise(0.45, 'lowpass', 150, 0.7, gain * 0.45);
          break;
        case 'snare':
          doNoise(0.17, 'bandpass', 1800, 0.8, gain * 0.85);
          doTone(185, 130, 0.09, 'triangle', gain * 0.3);
          break;
        case 'hat':
          doNoise(0.045, 'highpass', 6800, 0.8, gain);
          break;
        case 'shaker':
          doNoise(0.075, 'highpass', 4600, 0.9, gain);
          break;
        case 'tamb':
          doNoise(0.11, 'bandpass', 3200, 1.2, gain * 0.8);
          doNoise(0.05, 'highpass', 7200, 0.8, gain * 0.3);
          break;
        case 'tick':
          doNoise(0.022, 'highpass', 3300, 1.1, gain);
          break;
        case 'clave':
          doTone(1650, 1500, 0.055, 'sine', gain);
          doTone(2350, 2100, 0.035, 'sine', gain * 0.35);
          break;
        default:
          break;
      }
    }

    /* ── composition helpers ── */

    function chordPitches(tr, bar, octave) {
      const spec = tr.progression[bar % tr.progression.length];
      const intervals = QUAL[spec[1]] || QUAL.M;
      const base = tr.root + spec[0] + octave;
      return intervals.map((i) => base + i);
    }

    function chordRoot(tr, bar) {
      const spec = tr.progression[bar % tr.progression.length];
      return tr.root + spec[0];
    }

    function chordTone(pitches, index) {
      const len = pitches.length;
      const oct = Math.floor(index / len);
      const k = ((index % len) + len) % len;
      return pitches[k] + 12 * oct;
    }

    function degreePitch(tr, degree, octave) {
      const scale = MODES[tr.mode] || MODES.minor;
      const n = scale.length;
      const oct = Math.floor(degree / n);
      const k = ((degree % n) + n) % n;
      return tr.root + octave + scale[k] + 12 * oct;
    }

    function scheduleBar(r, i, t) {
      const tr = r.tr;
      const beat = 60 / tr.bpm;
      const barDur = beat * tr.beats;
      const dest = r.input;

      // Pad
      if (tr.pad) {
        const every = tr.pad.everyBars || 1;
        if (i % every === 0) {
          const cBar = Math.floor(i / every);
          const pitches = chordPitches(tr, cBar, tr.pad.octave != null ? tr.pad.octave : 12);
          if (tr.pad.doubleRoot) pitches.push(pitches[0] + 12);
          padVoice(dest, tr.pad.inst || 'warm', pitches, t, barDur * every, tr.pad.gain != null ? tr.pad.gain : 0.1, tr.pad);
        }
      }

      // Arpeggio
      if (tr.arp) {
        const a = tr.arp;
        const steps = a.steps || 8;
        const stepDur = barDur / steps;
        const pats = a.patterns || [a.pattern || []];
        const pat = pats[i % pats.length] || [];
        const pitches = chordPitches(tr, i, a.octave != null ? a.octave : 24);
        for (let s = 0; s < steps; s++) {
          const idx = pat[s];
          if (idx == null) continue;
          const midi = chordTone(pitches, idx) + (a.transpose || 0);
          const accent = s % (a.accentEvery || 4) === 0 ? 1 : 0.82;
          pluckVoice(dest, a.inst || 'harp', mtof(midi), t + s * stepDur, stepDur * (a.len || 1.6), (a.gain != null ? a.gain : 0.035) * accent);
        }
      }

      // Bass
      if (tr.bass) {
        const b = tr.bass;
        const steps = b.steps || 8;
        const stepDur = barDur / steps;
        const pats = b.patterns || [b.pattern || []];
        const pat = pats[i % pats.length] || [];
        const base = chordRoot(tr, i) + (b.octave != null ? b.octave : -12);
        const intervals = QUAL[tr.progression[i % tr.progression.length][1]] || QUAL.M;
        for (let s = 0; s < steps; s++) {
          const idx = pat[s];
          if (idx == null) continue;
          const oct = Math.floor(idx / intervals.length);
          const k = ((idx % intervals.length) + intervals.length) % intervals.length;
          const midi = base + intervals[k] + 12 * oct + (b.transpose || 0);
          bassVoice(dest, b.inst || 'sub', mtof(midi), t + s * stepDur, stepDur * (b.len || 1.8), b.gain != null ? b.gain : 0.08);
        }
      }

      // Lead
      if (tr.lead && tr.lead.motifs && tr.lead.motifs.length) {
        const l = tr.lead;
        const motif = l.motifs[i % l.motifs.length] || [];
        const legato = l.legato != null ? l.legato : 0.94;
        for (const note of motif) {
          const [deg, startBeat, lenBeats] = note;
          const midi = degreePitch(tr, deg, l.octave != null ? l.octave : 24);
          leadVoice(dest, l.inst || 'flute', mtof(midi), t + startBeat * beat, lenBeats * beat * legato, l.gain != null ? l.gain : 0.055);
        }
      }

      // Percussion layers
      if (tr.perc) {
        for (const layer of tr.perc) {
          const steps = layer.steps || 8;
          const stepDur = barDur / steps;
          let pat = layer.patterns ? layer.patterns[i % layer.patterns.length] || [] : layer.pattern || [];
          if (layer.fill && layer.fillEvery && (i + 1) % layer.fillEvery === 0) pat = layer.fill;
          for (let s = 0; s < steps; s++) {
            const v = pat[s];
            if (!v) continue;
            const vel = typeof v === 'number' ? Math.min(1.15, v) : 1;
            percVoice(dest, layer.inst, t + s * stepDur, (layer.gain != null ? layer.gain : 0.05) * vel);
          }
        }
      }
    }

    function schedule() {
      if (!run || !ctx) return;
      const look = ctx.currentTime + 0.7;
      let guard = 0;
      while (nextBarTime < look && guard < 4) {
        try {
          scheduleBar(run, barIndex, nextBarTime);
        } catch (err) {
          // A malformed layer should never silence the rest of the game.
          if (!lastScheduleError) {
            lastScheduleError = err;
            if (window.console && console.error) console.error('ZILI music scheduler:', err);
          }
        }
        barIndex += 1;
        nextBarTime += (60 / run.tr.bpm) * run.tr.beats;
        guard += 1;
      }
    }

    function startRun(id) {
      if (!ctx) return;
      stopRun(0.16);
      const tr = TRACKS[id];
      if (!tr) return;
      const input = ctx.createGain();
      input.gain.value = 1;
      const dry = ctx.createGain();
      dry.gain.value = 0.92;
      const wet = ctx.createGain();
      wet.gain.value = tr.wet != null ? tr.wet : 0.28;
      input.connect(dry);
      dry.connect(comp);
      input.connect(wet);
      wet.connect(convolver);
      run = { id, tr, input, dry, wet, token: ++token };
      loadedId = id;
      loadedTr = tr;
      run.kind = 'synth';
      lastScheduleError = null;
      barIndex = 0;
      nextBarTime = ctx.currentTime + 0.12;
      schedule();
      timer = window.setInterval(schedule, 90);
    }

    /* ── local audio files: play a file the player picked from their own disk ── */

    function startBufferRun(id, buffer, name) {
      if (!ctx) return;
      stopRun(0.16);
      const input = ctx.createGain();
      input.gain.value = 1;
      input.connect(comp);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.loopStart = 0;
      src.loopEnd = buffer.duration;
      src.connect(input);
      try {
        src.start(ctx.currentTime + 0.03);
      } catch (err) {
        stopRun(0.1);
        return;
      }
      run = { id, tr: null, kind: 'file', input, dry: null, wet: null, source: src, buffer, name, token: ++token };
      loadedId = id;
      loadedTr = { title: name || '本地音乐', style: '本机载入 · 循环播放', bpm: 0, beats: 4 };
      lastLoadError = null;
      barIndex = 0;
      nextBarTime = 0;
    }

    function stopBufferRun(fade = 0.2) {
      if (timer != null) {
        window.clearInterval(timer);
        timer = null;
      }
      if (run && run.kind === 'file' && ctx) {
        const old = run;
        run = null;
        const t = ctx.currentTime;
        try {
          old.input.gain.setValueAtTime(old.input.gain.value, t);
          old.input.gain.linearRampToValueAtTime(0.0001, t + fade);
          old.source.stop(t + fade + 0.02);
        } catch (err) {
          /* already stopped */
        }
        window.setTimeout(() => {
          try {
            old.source.disconnect();
            old.input.disconnect();
          } catch (err) {
            /* already disconnected */
          }
        }, Math.round((fade + 0.3) * 1000));
      }
    }

    /** Store a decoded local file for one event; resolves to true when accepted. */
    async function loadCustomTrack(eventId, file) {
      const c = ensureContext();
      if (!c || !file) return { ok: false, reason: 'no-audio' };
      if (file.size > 60 * 1024 * 1024) return { ok: false, reason: 'too-large' };
      try {
        const data = await file.arrayBuffer();
        const buffer = await c.decodeAudioData(data.slice(0));
        customTracks.set(eventId, { buffer, name: file.name, size: file.size });
        return { ok: true, name: file.name, duration: buffer.duration };
      } catch (err) {
        lastLoadError = String((err && err.message) || err);
        return { ok: false, reason: 'decode', detail: lastLoadError };
      }
    }

    function clearCustomTrack(eventId) {
      const had = customTracks.delete(eventId);
      pendingCustom.delete(eventId);
      if (loadedId === eventId) {
        stopBufferRun(0.16);
        loadedId = null;
        loadedTr = null;
      }
      return had;
    }

    function hasCustomTrack(eventId) {
      return customTracks.has(eventId);
    }

    function customTrackInfo(eventId) {
      const t = customTracks.get(eventId);
      return t ? { name: t.name, size: t.size, duration: t.buffer.duration } : null;
    }

    function customTrackIds() {
      return Array.from(customTracks.keys());
    }

    /** Register a saved file without decoding it yet (decoding needs an AudioContext). */
    function stageCustomTrack(eventId, data, name, size) {
      if (!data) return;
      pendingCustom.set(eventId, { data, name, size });
    }

    function stagedCustomInfo(eventId) {
      const p = pendingCustom.get(eventId);
      return p ? { name: p.name, size: p.size, decoded: customTracks.has(eventId) } : null;
    }

    function unstagedIds() {
      return Array.from(pendingCustom.keys()).filter((id) => !customTracks.has(id));
    }

    /** Decode any staged file for this event; resolves true when it is playable. */
    async function ensureDecoded(eventId) {
      if (customTracks.has(eventId)) return true;
      const p = pendingCustom.get(eventId);
      if (!p) return false;
      const c = ensureContext();
      if (!c) return false;
      try {
        const buffer = await c.decodeAudioData(p.data.slice(0));
        customTracks.set(eventId, { buffer, name: p.name, size: p.size });
        pendingCustom.delete(eventId);
        return true;
      } catch (err) {
        lastLoadError = String((err && err.message) || err);
        pendingCustom.delete(eventId);
        return false;
      }
    }

    function hasAnyCustom(eventId) {
      return customTracks.has(eventId) || pendingCustom.has(eventId);
    }

    function setScene(trackId, shouldAudible) {
      const wantId = trackId && TRACKS[trackId] ? trackId : null;
      audible = Boolean(shouldAudible);
      if (!wantId) {
        if (run && run.kind === 'file') stopBufferRun(0.22);
        else stopRun(0.22);
        loadedId = null;
        loadedTr = null;
        if (ctx && ctx.state === 'running') {
          const p = ctx.suspend();
          if (p && p.catch) p.catch(() => {});
        }
        return;
      }
      // Never construct an AudioContext before the user has interacted with
      // the page (e.g. when a saved run is restored on reload). The engine
      // waits for shouldAudible === true, which only happens after a gesture.
      if (!audible) {
        // Still swap the loaded source so a newly chosen local file (or a new
        // chapter) is ready the moment play resumes — without creating audio.
        if (ctx) prepareScene(ctx, wantId);
        if (ctx && ctx.state === 'running') {
          const p = ctx.suspend();
          if (p && p.catch) p.catch(() => {});
        }
        return;
      }
      const c = ensureContext();
      if (!c) return;
      // A file remembered from localStorage is decoded lazily on first playback.
      if (!customTracks.has(wantId) && pendingCustom.has(wantId)) {
        ensureDecoded(wantId).then((ok) => {
          if (ok && audible) {
            prepareScene(c, wantId);
            const p2 = c.resume();
            if (p2 && p2.catch) p2.catch(() => {});
          }
        });
        return;
      }
      prepareScene(c, wantId);
      const p = c.resume();
      if (p && p.catch) p.catch(() => {});
    }

    /** Make sure the right source (local file or synth track) is the loaded run. */
    function prepareScene(c, wantId) {
      const custom = customTracks.get(wantId);
      if (custom) {
        if (loadedId !== wantId || !run || run.kind !== 'file') startBufferRun(wantId, custom.buffer, custom.name);
      } else if (!run || run.kind !== 'synth' || loadedId !== wantId) {
        startRun(wantId);
      }
    }

    function setVolume(v) {
      volume = clamp(Number(v) || 0, 0, 1);
      if (ctx && master) {
        master.gain.setTargetAtTime(volume * 0.82, ctx.currentTime, 0.06);
      }
    }

    function getState() {
      const custom = loadedId ? customTracks.get(loadedId) : null;
      return {
        trackId: loadedId,
        kind: run ? run.kind : null,
        custom: Boolean(custom),
        title: loadedTr ? loadedTr.title : '',
        style: loadedTr ? loadedTr.style : '',
        audible,
        active: Boolean(run),
        audioState: ctx ? ctx.state : 'none',
        volume,
        error: lastScheduleError ? String(lastScheduleError.message || lastScheduleError) : null
      };
    }

    function getLevel() {
      if (!analyser) return { rms: 0, peak: 0, audioState: ctx ? ctx.state : 'none', trackId: loadedId, audible };
      analyser.getFloatTimeDomainData(levelBuf);
      let sum = 0;
      let peak = 0;
      for (let i = 0; i < levelBuf.length; i++) {
        const v = levelBuf[i];
        sum += v * v;
        if (Math.abs(v) > peak) peak = Math.abs(v);
      }
      return { rms: Math.sqrt(sum / levelBuf.length), peak, audioState: ctx ? ctx.state : 'none', trackId: loadedId, audible };
    }

    return {
      setScene,
      setVolume,
      getState,
      getLevel,
      loadCustomTrack,
      clearCustomTrack,
      hasCustomTrack,
      hasAnyCustom,
      customTrackInfo,
      customTrackIds,
      stageCustomTrack,
      stagedCustomInfo,
      unstagedIds,
      ensureDecoded,
      stop: () => setScene(null, false)
    };
  }

  window.ZILI_MUSIC = { TRACKS, createEngine };
})();
