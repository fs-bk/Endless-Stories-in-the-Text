/* ═══════════════════════════════════════════════════════════════════
   字里千秋 · 游戏主程序
   Single-file, dependency-free, offline-friendly.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const CONTENT = window.CONTENT;
  const ART = window.ART;
  const MUSIC_TRACKS = window.ZILI_MUSIC.TRACKS;
  const Music = window.ZILI_MUSIC.createEngine();
  const EVENTS = CONTENT.events;
  const ERAS = CONTENT.eras;
  const STATS = CONTENT.stats;
  const EVENT_BY_ID = Object.create(null);
  const ERA_BY_ID = Object.create(null);
  const ERA_EVENTS = Object.create(null);
  EVENTS.forEach((ev, i) => {
    ev.index = i;
    ev.eraObj = ERAS.find((era) => era.id === ev.era);
    ev.hanTokens = ev.tokens.filter((t) => t.type === 'han');
    // Typesetting units keep punctuation attached to its Hanzi so a comma
    // or full stop never starts a new line on its own.
    ev.storyUnits = [];
    let leadingPunct = [];
    for (const tok of ev.tokens) {
      if (tok.type === 'punct') {
        if (ev.storyUnits.length) ev.storyUnits[ev.storyUnits.length - 1].after.push(tok);
        else leadingPunct.push(tok);
      } else {
        ev.storyUnits.push({ han: tok, before: leadingPunct, after: [] });
        leadingPunct = [];
      }
    }
    EVENT_BY_ID[ev.id] = ev;
  });
  ERAS.forEach((era) => {
    ERA_BY_ID[era.id] = era;
    ERA_EVENTS[era.id] = EVENTS.filter((ev) => ev.era === era.id);
  });

  const STORAGE_KEY = 'ziliqianqiu.v2';
  const AUDIO_DB = 'ziliqianqiu-audio';
  const AUDIO_STORE = 'tracks';
  const MAX_BOARD = 30;
  const RING_C = 2 * Math.PI * 20;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ───────────────────────────── small helpers ───────────────────────────── */

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ESC_MAP[ch]);
  const pad2 = (n) => String(n).padStart(2, '0');
  const sum = (list, fn) => list.reduce((acc, item) => acc + (fn ? fn(item) : item), 0);
  const mean = (list, fn) => (list.length ? sum(list, fn) / list.length : 0);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const displayName = (name) => (String(name == null ? '' : name).trim() || '无名旅人');

  function fmtTime(ms, tenths = true) {
    const safe = Math.max(0, Number(ms) || 0);
    if (tenths) {
      const totalTenths = Math.floor(safe / 100 + 1e-7);
      const tenth = totalTenths % 10;
      const secs = Math.floor(totalTenths / 10);
      return pad2(Math.floor(secs / 60)) + ':' + pad2(secs % 60) + '.' + tenth;
    }
    const secs = Math.floor(safe / 1000);
    return pad2(Math.floor(secs / 60)) + ':' + pad2(secs % 60);
  }

  function fmtLimit(sec) {
    const s = Math.max(0, Math.round(sec));
    return pad2(Math.floor(s / 60)) + ':' + pad2(s % 60);
  }

  function fmtPct(value) {
    const v = Math.round((Number(value) || 0) * 10) / 10;
    return v.toFixed(1).replace('-', '−') + '%';
  }

  function fmtAcc(value) {
    const v = Math.round((Number(value) || 0) * 10) / 10;
    return v.toFixed(1).replace(/\.0$/, '') + '%';
  }

  function accuracyOf(attempts, errors) {
    if (!attempts) return 100;
    return ((attempts - errors) / attempts) * 100;
  }

  function pointsFor(elapsedMs, limitMs) {
    return clamp(Math.floor((1 - elapsedMs / limitMs) * 100 + 1e-9), 0, 100);
  }

  function fmtDate(ts) {
    const d = new Date(ts);
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate());
  }

  function fmtDateTime(ts) {
    const d = new Date(ts);
    return fmtDate(ts) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function foldPinyin(str) {
    return String(str == null ? '' : str)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ü/g, 'u')
      .replace(/[\s']/g, '');
  }

  function scrollTopInstant() {
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
  }

  /* ───────────────────────────── icons ───────────────────────────── */

  const IC = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowUp: '<path d="M7 17 17 7M8 7h9v9"/>',
    play: '<path d="M8 5.5v13a1 1 0 0 0 1.52.85l10.2-6.5a1 1 0 0 0 0-1.7L9.52 4.65A1 1 0 0 0 8 5.5Z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    pin: '<path d="M12 21s7-5.7 7-12a7 7 0 1 0-14 0c0 6.3 7 12 7 12Z"/><circle cx="12" cy="9" r="2.4"/>',
    book: '<path d="M4 5.5C6.5 4 9.2 4.3 12 6c2.8-1.7 5.5-2 8-.5v13c-2.5-1.5-5.2-1.2-8 .5-2.8-1.7-5.5-2-8-.5v-13Z"/><path d="M12 6v13"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".9" fill="currentColor" stroke="none"/>',
    spark: '<path d="M12 2.8c.7 5.6 3.6 8.5 9.2 9.2-5.6.7-8.5 3.6-9.2 9.2-.7-5.6-3.6-8.5-9.2-9.2 5.6-.7 8.5-3.6 9.2-9.2Z" fill="currentColor" stroke="none"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>',
    rotate: '<path d="M4 4v6h6"/><path d="M5.5 15a7.5 7.5 0 1 0 .8-8.2L4 10"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
    leaf: '<path d="M20 4C10 4 4 9 4 16c0 1.8.7 3.2 2 4C13 20 20 14 20 4Z"/><path d="M4 20C8 14 12 10 17 7"/>',
    keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    home: '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    alert: '<path d="M12 3.5 2.8 19.5h18.4L12 3.5Z"/><path d="M12 9v5"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/>'
  };

  function ic(name, size = 18, cls = '') {
    return `<svg class="icon-${name}${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[name] || ''}</svg>`;
  }

  /* ───────────────────────────── storage ───────────────────────────── */

  function defaultStore() {
    return {
      version: 2,
      activeRun: null,
      lastResult: null,
      leaderboard: [],
      prefs: { sound: true, showCodexPinyin: true, music: true, musicVolume: 0.6 },
      customMusic: {}
    };
  }

  function normalizeLoadedRun(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (!Number.isInteger(raw.current) || raw.current < 0 || raw.current >= EVENTS.length) return null;
    if (!Array.isArray(raw.results)) return null;
    if (raw.results.length < raw.current) return null;
    if (raw.phase === 'typing' || raw.timerStart != null) {
      raw.phase = 'paused';
      raw.timerStart = null;
    }
    if (!['intro', 'paused', 'done'].includes(raw.phase)) {
      raw.phase = raw.results.length > raw.current ? 'done' : 'intro';
    }
    if (raw.phase === 'paused' && raw.results.length === raw.current) {
      // fine
    }
    if (raw.phase === 'done' && raw.results.length === raw.current) {
      raw.phase = 'intro';
    }
    if (raw.phase === 'done' && raw.results.length > raw.current + 1) {
      raw.results = raw.results.slice(0, raw.current + 1);
    }
    if (raw.phase !== 'done' && raw.results.length > raw.current) {
      raw.results = raw.results.slice(0, raw.current);
    }
    raw.elapsedMs = Math.max(0, Number(raw.elapsedMs) || 0);
    raw.timerStart = null;
    raw.hanPos = clamp(Math.floor(Number(raw.hanPos) || 0), 0, EVENTS[raw.current].hanTokens.length);
    raw.letterIndex = clamp(Math.floor(Number(raw.letterIndex) || 0), 0, 24);
    raw.attempts = Math.max(0, Math.floor(Number(raw.attempts) || 0));
    raw.errors = Math.max(0, Math.min(raw.attempts, Math.floor(Number(raw.errors) || 0)));
    raw.overtimeNotified = Boolean(raw.overtimeNotified);
    if (raw.phase === 'intro') {
      raw.hanPos = 0;
      raw.letterIndex = 0;
      raw.attempts = 0;
      raw.errors = 0;
    }
    const currentHan = EVENTS[raw.current].hanTokens[raw.hanPos];
    if (raw.phase !== 'done' && currentHan) {
      raw.letterIndex = clamp(raw.letterIndex, 0, Math.max(0, currentHan.letters.length - 1));
    }
    if (raw.phase === 'done') {
      const ev = EVENTS[raw.current];
      raw.hanPos = ev.hanTokens.length;
      raw.letterIndex = 0;
      raw.elapsedMs = Math.max(0, Number(raw.results[raw.current].elapsedMs) || raw.elapsedMs);
    }
    return raw;
  }

  function loadStore() {
    const base = defaultStore();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      if (parsed.prefs && typeof parsed.prefs === 'object') {
        base.prefs.sound = parsed.prefs.sound !== false;
        base.prefs.showCodexPinyin = parsed.prefs.showCodexPinyin !== false;
        base.prefs.music = parsed.prefs.music !== false;
        base.prefs.musicVolume = clamp(Number(parsed.prefs.musicVolume == null ? 0.6 : parsed.prefs.musicVolume), 0, 1);
      }
      if (Array.isArray(parsed.leaderboard)) {
        base.leaderboard = parsed.leaderboard
          .filter((r) => r && typeof r === 'object' && Array.isArray(r.events) && typeof r.totalScore === 'number')
          .map((r) => ({
            ...r,
            name: typeof r.name === 'string' ? r.name.slice(0, 12) : ''
          }));
      }
      if (parsed.lastResult && typeof parsed.lastResult === 'object' && Array.isArray(parsed.lastResult.events)) {
        base.lastResult = parsed.lastResult;
      }
      if (parsed.customMusic && typeof parsed.customMusic === 'object') {
        for (const [id, meta] of Object.entries(parsed.customMusic)) {
          if (meta && typeof meta === 'object' && typeof meta.name === 'string') {
            base.customMusic[id] = { name: meta.name.slice(0, 120), size: Number(meta.size) || 0 };
          }
        }
      }
      base.activeRun = normalizeLoadedRun(parsed.activeRun);
      base.leaderboard = sortRecords(base.leaderboard).slice(0, MAX_BOARD);
      return base;
    } catch (err) {
      return base;
    }
  }

  let storageWarned = false;
  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (err) {
      if (!storageWarned) {
        storageWarned = true;
        showToast('此浏览器暂时不允许本地存储，进度只在本次打开期间保留。', 3600);
      }
    }
  }

  /* ── optional per-act local music, remembered in IndexedDB ── */

  let audioDbPromise = null;
  function audioDb() {
    if (audioDbPromise) return audioDbPromise;
    audioDbPromise = new Promise((resolve) => {
      if (!('indexedDB' in window)) {
        resolve(null);
        return;
      }
      let req;
      try {
        req = indexedDB.open(AUDIO_DB, 1);
      } catch (err) {
        resolve(null);
        return;
      }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(AUDIO_STORE)) db.createObjectStore(AUDIO_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    });
    return audioDbPromise;
  }

  async function audioStorePut(eventId, blob, meta) {
    const db = await audioDb();
    if (!db) return false;
    return new Promise((resolve) => {
      let tx;
      try {
        tx = db.transaction(AUDIO_STORE, 'readwrite');
      } catch (err) {
        resolve(false);
        return;
      }
      tx.objectStore(AUDIO_STORE).put({ blob, name: meta.name, size: meta.size, savedAt: Date.now() }, eventId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    });
  }

  async function audioStoreGet(eventId) {
    const db = await audioDb();
    if (!db) return null;
    return new Promise((resolve) => {
      let tx;
      try {
        tx = db.transaction(AUDIO_STORE, 'readonly');
      } catch (err) {
        resolve(null);
        return;
      }
      const req = tx.objectStore(AUDIO_STORE).get(eventId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  }

  async function audioStoreDelete(eventId) {
    const db = await audioDb();
    if (!db) return false;
    return new Promise((resolve) => {
      let tx;
      try {
        tx = db.transaction(AUDIO_STORE, 'readwrite');
      } catch (err) {
        resolve(false);
        return;
      }
      tx.objectStore(AUDIO_STORE).delete(eventId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  }

  /** Load every remembered act track into the engine's staging area (undecoded). */
  async function restoreCustomMusic() {
    const ids = Object.keys(store.customMusic || {});
    let restored = 0;
    for (const id of ids) {
      try {
        const rec = await audioStoreGet(id);
        if (!rec || !rec.blob) {
          delete store.customMusic[id];
          continue;
        }
        const data = await rec.blob.arrayBuffer();
        Music.stageCustomTrack(id, data, rec.name || store.customMusic[id].name, rec.size || data.byteLength);
        restored += 1;
      } catch (err) {
        delete store.customMusic[id];
      }
    }
    if (restored !== ids.length) saveStore();
    return restored;
  }

  const store = loadStore();
  const ui = {
    screen: 'home',
    codex: {
      eventId: EVENTS[0].id,
      query: '',
      hidePy: !store.prefs.showCodexPinyin,
      selected: new Set(),
      mergeView: false,
      opened: false
    },
    confirmAction: null,
    toastTimer: null,
    wrongTimer: null,
    tickHandle: null,
    lastImeNotice: 0,
    lastFocusBeforeDialog: null
  };

  /* ───────────────────────────── sound ───────────────────────────── */

  const Sound = (() => {
    let ctx = null;
    let step = 0;
    const scale = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99];

    function getCtx() {
      if (!store.prefs.sound) return null;
      try {
        if (!ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return null;
          ctx = new AudioCtx();
        }
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
      } catch (err) {
        return null;
      }
    }

    function pluck(c, freq, when, dur, vol, type = 'sine') {
      try {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.exponentialRampToValueAtTime(vol, when + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(when);
        osc.stop(when + dur + 0.03);
      } catch (err) {
        /* audio is decorative; never let it break play */
      }
    }

    return {
      unlock() {
        getCtx();
      },
      syllable() {
        const c = getCtx();
        if (!c) return;
        const t = c.currentTime + 0.004;
        const f = scale[step % scale.length];
        step += 1;
        pluck(c, f, t, 0.22, 0.032, 'sine');
        pluck(c, f * 2, t, 0.09, 0.009, 'sine');
      },
      wrong() {
        const c = getCtx();
        if (!c) return;
        pluck(c, 146.83, c.currentTime + 0.004, 0.1, 0.021, 'triangle');
      },
      done() {
        const c = getCtx();
        if (!c) return;
        const t = c.currentTime + 0.02;
        [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
          pluck(c, f, t + i * 0.085, 0.52, 0.03, 'sine');
          pluck(c, f / 2, t + i * 0.085, 0.4, 0.009, 'sine');
        });
      },
      ui(open = true) {
        const c = getCtx();
        if (!c) return;
        const t = c.currentTime + 0.01;
        pluck(c, open ? 523.25 : 392.0, t, 0.13, 0.025, 'sine');
        if (open) pluck(c, 659.25, t + 0.07, 0.16, 0.018, 'sine');
      }
    };
  })();

  /* ───────────────────────────── DOM refs & dialogs ───────────────────────────── */

  const app = $('#app');
  const header = $('#siteHeader');
  const brandBtn = $('#brandBtn');
  const musicBtn = $('#musicBtn');
  const musicLabel = $('#musicLabel');
  const soundBtn = $('#soundBtn');
  const soundLabel = $('#soundLabel');
  const helpBtn = $('#helpBtn');
  const howtoDialog = $('#howtoDialog');
  const pauseDialog = $('#pauseDialog');
  const pauseBody = $('#pauseBody');
  const confirmDialog = $('#confirmDialog');
  const confirmTitle = $('#confirmTitle');
  const confirmCopy = $('#confirmCopy');
  const confirmOk = $('#confirmOk');
  const confirmCancel = $('#confirmCancel');
  const charDialog = $('#charDialog');
  const charDialogBody = $('#charDialogBody');
  const recordDialog = $('#recordDialog');
  const recordDialogBody = $('#recordDialogBody');
  const toastEl = $('#toast');
  const srStatus = $('#srStatus');
  const pauseTitle = $('#pauseTitle');
  const pauseCopy = $('#pauseCopy');
  const pauseEventName = $('#pauseEventName');
  const pauseElapsed = $('#pauseElapsed');
  const pauseTrackName = $('#pauseTrackName');
  const musicVolume = $('#musicVolume');
  const musicVolumeLabel = $('#musicVolumeLabel');
  const resumeBtn = $('#resumeBtn');
  const restartEventBtn = $('#restartEventBtn');
  const leavePlayBtn = $('#leavePlayBtn');

  function announce(message) {
    srStatus.textContent = '';
    window.setTimeout(() => {
      srStatus.textContent = message;
    }, 30);
  }

  function showToast(message, ms = 2600) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(ui.toastTimer);
    ui.toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), ms);
  }

  function syncBodyDialogLock() {
    const anyOpen = Boolean($('dialog[open]'));
    document.body.classList.toggle('is-dialog-open', anyOpen);
  }

  function openModal(dialog) {
    if (!dialog || dialog.open) return;
    ui.lastFocusBeforeDialog = document.activeElement;
    dialog.showModal();
    document.body.classList.add('is-dialog-open');
  }

  function closeModal(dialog) {
    if (dialog && dialog.open) dialog.close();
  }

  $$('dialog').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      window.setTimeout(() => {
        syncBodyDialogLock();
        if (ui.screen === 'play' && store.activeRun && store.activeRun.phase === 'paused' && !pauseDialog.open && !document.querySelector('dialog[open]')) {
          showPauseDialog();
        } else {
          syncMusic();
          if (dialog === howtoDialog && !document.querySelector('dialog[open]') && ui.screen !== 'result') {
            safeFocusMain();
          }
        }
      }, 0);
    });
    if (dialog !== pauseDialog) {
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.close();
      });
    }
  });

  function openHowtoDialog() {
    openModal(howtoDialog);
  }

  function handleHelpClick() {
    if (ui.screen === 'play' && store.activeRun && store.activeRun.phase === 'typing') {
      pauseIfTyping(false);
    }
    openHowtoDialog();
  }

  function openConfirmDialog({ title, copy, confirmLabel = '确认', cancelLabel = '取消', danger = true, onConfirm }) {
    confirmTitle.textContent = title;
    confirmCopy.textContent = copy;
    confirmOk.textContent = confirmLabel;
    confirmCancel.textContent = cancelLabel;
    confirmOk.className = 'btn ' + (danger ? 'btn--danger' : 'btn--primary');
    ui.confirmAction = typeof onConfirm === 'function' ? onConfirm : null;
    openModal(confirmDialog);
  }

  confirmCancel.addEventListener('click', () => {
    ui.confirmAction = null;
    closeModal(confirmDialog);
  });

  confirmOk.addEventListener('click', () => {
    const action = ui.confirmAction;
    ui.confirmAction = null;
    closeModal(confirmDialog);
    if (action) action();
  });

  function updateSoundButton() {
    const on = Boolean(store.prefs.sound);
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.setAttribute('aria-label', on ? '声音：开' : '声音：关');
    soundBtn.title = on ? '关闭提示音' : '开启提示音';
    if (soundLabel) soundLabel.textContent = on ? '声音' : '静音';
  }

  function updateMusicButton() {
    const on = Boolean(store.prefs.music);
    musicBtn.setAttribute('aria-pressed', String(on));
    musicBtn.setAttribute('aria-label', on ? '配乐：开' : '配乐：关');
    musicBtn.title = on ? '关闭配乐' : '开启配乐';
    if (musicLabel) musicLabel.textContent = on ? '配乐' : '静音';
  }

  function updateMusicUI() {
    updateMusicButton();
    const state = Music.getState();
    $$('.bgm-chip', app).forEach((chip) => {
      const on = Boolean(store.prefs.music);
      chip.setAttribute('aria-pressed', String(on));
      const isPlaying = on && state.audible && state.trackId === chip.dataset.trackId;
      chip.classList.toggle('is-playing', isPlaying);
    });
  }

  /**
   * Keep one background track in sync with the current scene.
   * Track stays paused (not restarted) when visiting the codex mid-run.
   */
  function syncMusic() {
    const run = store.activeRun;
    if (!store.prefs.music || !run) {
      Music.setScene(null, false);
      updateMusicUI();
      return;
    }
    const trackId = EVENTS[run.current].id;
    const inPlay = ui.screen === 'play';
    const shouldPlay = inPlay && run.phase !== 'paused' && !pauseDialog.open && !document.hidden;
    Music.setScene(trackId, shouldPlay);
    updateMusicUI();

    // A remembered file is decoded lazily the first time this act plays.
    const remembered = store.customMusic[trackId];
    if (remembered && !Music.hasCustomTrack(trackId) && shouldPlay) {
      Music.ensureDecoded(trackId).then((ok) => {
        if (!ok) return;
        if (ui.screen === 'play' && store.activeRun && store.activeRun.phase !== 'paused') {
          Music.setScene(trackId, true);
          updateMusicUI();
          updatePauseMusicUi();
        }
      });
    }
  }

  function toggleMusicPreference() {
    store.prefs.music = !store.prefs.music;
    saveStore();
    syncMusic();
    showToast(store.prefs.music ? '配乐已开启。' : '配乐已关闭。', 1800);
  }

  function updatePauseMusicUi() {
    const run = store.activeRun;
    if (!run) return;
    const ev = EVENTS[run.current];
    const track = MUSIC_TRACKS[ev.id];
    const pct = Math.round(clamp(Number(store.prefs.musicVolume) || 0, 0, 1) * 100);
    if (musicVolume) musicVolume.value = String(pct);
    if (musicVolumeLabel) musicVolumeLabel.textContent = pct + '%';
    const custom = Music.customTrackInfo(ev.id);
    const remembered = store.customMusic && store.customMusic[ev.id];
    if (pauseTrackName && track) {
      pauseTrackName.textContent = custom
        ? `${shortFileName(custom.name)} · 本机音乐`
        : remembered
          ? `${shortFileName(remembered.name)} · 本机音乐（待载入）`
          : `${track.title} · ${track.style}`;
    }
    const pick = $('#customMusicPick');
    const clear = $('#customMusicClear');
    const status = $('#customMusicStatus');
    const hasCustom = Boolean(custom || remembered);
    if (pick) pick.textContent = hasCustom ? '更换本机音乐' : '载入本机音乐';
    if (clear) clear.hidden = !hasCustom;
    if (status) {
      status.textContent = custom
        ? `已换成《${shortFileName(custom.name)}》，循环播放，并会记住这次选择。`
        : remembered
          ? `已记住《${shortFileName(remembered.name)}》，继续落笔时载入播放。`
          : '本幕使用原创配乐，也可以换成你本机的一首曲子。';
    }
  }

  function shortFileName(name) {
    const base = String(name || '未命名音频').replace(/\.[a-z0-9]{2,5}$/i, '');
    return base.length > 22 ? base.slice(0, 21) + '…' : base;
  }

  async function replaceCustomMusic(file) {
    const run = store.activeRun;
    if (!run || !file) return;
    const ev = EVENTS[run.current];
    const pick = $('#customMusicPick');
    const status = $('#customMusicStatus');
    if (pick) pick.disabled = true;
    if (status) status.textContent = '正在读取音频…';
    const result = await Music.loadCustomTrack(ev.id, file);
    if (!result.ok) {
      if (pick) pick.disabled = false;
      const reason =
        result.reason === 'too-large'
          ? '文件超过 60 MB，试试更短或码率更低的版本。'
          : result.reason === 'decode'
            ? '这个文件解不开，换 MP3 / M4A / OGG / WAV 再试。'
            : '当前浏览器无法播放音频。';
      if (status) status.textContent = reason;
      showToast(reason, 3200);
      announce(reason);
      return;
    }
    const saved = await audioStorePut(ev.id, file.slice(0, file.size, file.type), { name: file.name, size: file.size });
    if (saved) {
      store.customMusic[ev.id] = { name: file.name, size: file.size };
      saveStore();
    } else {
      delete store.customMusic[ev.id];
      saveStore();
    }
    if (pick) pick.disabled = false;
    updatePauseMusicUi();
    syncMusic();
    const msg = saved
      ? `本幕配乐已换成《${shortFileName(result.name)}》，时长 ${fmtLimit(result.duration)}，会记住这次选择。`
      : `本幕配乐已换成《${shortFileName(result.name)}》；此浏览器无法长期保存文件，刷新后需重新载入。`;
    showToast(msg, 3000);
    announce(msg);
  }

  async function restoreOriginalMusic() {
    const run = store.activeRun;
    if (!run) return;
    const ev = EVENTS[run.current];
    Music.clearCustomTrack(ev.id);
    delete store.customMusic[ev.id];
    saveStore();
    await audioStoreDelete(ev.id);
    if (true) {
      updatePauseMusicUi();
      syncMusic();
      showToast('已恢复本幕的原创配乐。', 2200);
    }
  }

  function setActiveNav(navKey) {
    $$('[data-nav]').forEach((btn) => {
      const active = btn.dataset.nav === navKey;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  function updateHeader() {
    setActiveNav(ui.screen === 'codex' ? 'codex' : ui.screen === 'leaderboard' ? 'leaderboard' : 'journey');
    updateSoundButton();
    updateMusicButton();
  }

  function setPageTitle(title) {
    document.title = title ? title + ' · 字里千秋' : '字里千秋 · 从篝火到星海的拼音文明史';
  }

  /* ───────────────────────────── navigation ───────────────────────────── */

  function leavePlaySilently() {
    const run = store.activeRun;
    if (run && run.phase === 'typing') {
      const now = performance.now();
      run.elapsedMs += Math.max(0, now - (run.timerStart == null ? now : run.timerStart));
      run.timerStart = null;
      run.phase = 'paused';
      stopTicker();
      saveStore();
      return true;
    }
    return false;
  }

  function goToScreen(screen) {
    if (screen === 'journey') {
      if (store.activeRun) {
        enterPlay();
      } else {
        ui.screen = 'home';
        renderScreen({ scroll: true, focus: true });
      }
      return;
    }
    if (screen === 'home') {
      const paused = ui.screen === 'play' ? leavePlaySilently() : false;
      if (pauseDialog.open) pauseDialog.close();
      ui.screen = 'home';
      renderScreen({ scroll: true, focus: true });
      if (paused) showToast('进度已暂存，回来时按 Esc 接着写。');
      return;
    }
    if (screen !== 'play' && ui.screen === 'play') {
      const paused = leavePlaySilently();
      if (paused) showToast('进度已暂存，回来时从这一笔继续。');
    }
    ui.screen = screen;
    renderScreen({ scroll: true, focus: true });
  }

  function enterPlay() {
    const run = store.activeRun;
    if (!run) {
      ui.screen = 'home';
      renderScreen({ scroll: true, focus: true });
      return;
    }
    ui.screen = 'play';
    renderPlayScreen({ scroll: true, focus: run.phase === 'intro' || run.phase === 'done' });
    if (run.phase === 'paused') {
      window.setTimeout(showPauseDialog, 40);
    }
  }

  brandBtn.addEventListener('click', () => {
    goToScreen('home');
  });

  $$('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => goToScreen(btn.dataset.nav));
  });

  helpBtn.addEventListener('click', handleHelpClick);

  musicBtn.addEventListener('click', (e) => {
    toggleMusicPreference();
    if (e.detail > 0 && typeof musicBtn.blur === 'function') musicBtn.blur();
  });

  if (musicVolume) {
    musicVolume.addEventListener('input', () => {
      const pct = clamp(Math.round(Number(musicVolume.value) || 0), 0, 100);
      store.prefs.musicVolume = pct / 100;
      saveStore();
      Music.setVolume(store.prefs.musicVolume);
      if (musicVolumeLabel) musicVolumeLabel.textContent = pct + '%';
    });
  }

  const customMusicInput = $('#customMusicInput');
  const customMusicPick = $('#customMusicPick');
  const customMusicClear = $('#customMusicClear');
  if (customMusicPick && customMusicInput) {
    customMusicPick.addEventListener('click', () => {
      customMusicInput.value = '';
      customMusicInput.click();
    });
    customMusicInput.addEventListener('change', () => {
      const file = customMusicInput.files && customMusicInput.files[0];
      if (file) replaceCustomMusic(file);
      // Clear the value so picking the same file again still fires a change.
      customMusicInput.value = '';
    });
  }
  if (customMusicClear) {
    customMusicClear.addEventListener('click', restoreOriginalMusic);
  }

  soundBtn.addEventListener('click', (e) => {
    store.prefs.sound = !store.prefs.sound;
    saveStore();
    updateSoundButton();
    if (store.prefs.sound) {
      Sound.unlock();
      Sound.ui(true);
      showToast('提示音已开启');
    } else {
      showToast('提示音已关闭');
    }
    if (e.detail > 0 && typeof soundBtn.blur === 'function') soundBtn.blur();
  });

  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest ? e.target.closest('[data-close-dialog]') : null;
    if (closeBtn) {
      const dialog = closeBtn.closest('dialog');
      if (dialog) dialog.close();
    }
  });

  window.addEventListener('scroll', () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }, { passive: true });

  /* ───────────────────────────── HOME ───────────────────────────── */

  function heroArtTemplate() {
    const cards = ERAS.map(
      (era) => `
      <div class="art-card art-card--${era.id}" data-tone="${era.tone}">
        <div class="art-card__scene">${ART.era[era.id]}</div>
        <div class="art-card__meta">
          <div class="art-card__label"><span>${era.volume}</span><b>${era.name}</b></div>
          <span class="art-card__cap">${era.heroCaption}</span>
        </div>
      </div>`
    ).join('');

    return `
      <div class="hero-art" aria-hidden="true">
        <div class="art-stage">
          <svg class="art-orbit" viewBox="0 0 620 640" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="315" cy="330" r="286" stroke="#8BA38C" stroke-width="1.2" stroke-dasharray="2 9" opacity=".65"/>
            <ellipse cx="315" cy="332" rx="288" ry="168" transform="rotate(-24 315 332)" stroke="#C4A36D" stroke-width="1.2" stroke-dasharray="1 7" opacity=".62"/>
            <ellipse cx="315" cy="330" rx="220" ry="270" transform="rotate(28 315 330)" stroke="#8BA38C" stroke-width="1" opacity=".24"/>
            <path d="M55 96 q12 -12 24 0 q12 -12 24 0" stroke="#557366" stroke-width="2" stroke-linecap="round"/>
            <path d="M476 352 q9 -9 18 0 q9 -9 18 0" stroke="#557366" stroke-width="2" stroke-linecap="round"/>
            <circle cx="48" cy="189" r="4" fill="#C69A58"/>
            <circle cx="567" cy="128" r="5" fill="#7F9C85"/>
            <circle cx="538" cy="484" r="3.5" fill="#C69A58"/>
            <path d="M529 49 c1 10.5 6.3 15.6 16.5 16.5 c-10.2 1 -15.5 6 -16.5 16.5 c-1 -10.5 -6.3 -15.5 -16.5 -16.5 c10.2 -1 15.5 -6 16.5 -16.5Z" fill="#CEAB6D"/>
            <path d="M96 441 c.7 7 4 10.5 11 11 c-7 .8 -10.3 4.5 -11 11 c-.7 -6.5 -4 -10.2 -11 -11 c7 -.8 10.3 -4 11 -11Z" fill="#9FB49A"/>
          </svg>
          ${cards}
          <div class="art-glyph art-glyph--one"><small>huǒ</small><b>火</b></div>
          <div class="art-glyph art-glyph--two"><small>xīng</small><b>星</b></div>
          <div class="art-seal">字里<br>千秋</div>
        </div>
      </div>`;
  }

  function eraCardsTemplate() {
    const run = store.activeRun;
    const resultIds = new Set(run ? run.results.map((r) => r.eventId) : []);
    return ERAS.map((era) => {
      const list = ERA_EVENTS[era.id];
      const doneCount = list.filter((ev) => resultIds.has(ev.id)).length;
      const currentHere = Boolean(run && EVENTS[run.current].era === era.id);
      const pct = Math.round((doneCount / list.length) * 100);
      const stamp =
        doneCount === list.length
          ? '<span class="era-card__stamp">读毕</span>'
          : currentHere
            ? `<span class="era-card__stamp">${run.phase === 'done' ? '待续写' : '进行中'}</span>`
            : '';
      const chapters = list
        .map((ev) => {
          const done = resultIds.has(ev.id);
          const current = Boolean(run && run.current === ev.index && !done);
          const cls = done ? ' is-done' : current ? ' is-current' : '';
          const no = done ? ic('check', 11) : pad2(ev.chapter);
          const state = done ? '已读' : current ? '正在读' : '未读';
          return `<li class="era-chapter${cls}" aria-label="第 ${pad2(ev.chapter)} 幕 ${esc(ev.title)}，${state}"><span class="era-chapter__no">${no}</span><span class="era-chapter__title">${esc(ev.title)}</span></li>`;
        })
        .join('');
      const label =
        doneCount === list.length
          ? `本卷读毕 · ${list.length} 幕已合上`
          : `已读 <b>${doneCount}</b> / ${list.length} 幕`;
      return `
        <article class="era-card" data-tone="${era.tone}" aria-label="${era.volume} ${era.name}">
          <div class="era-card__scene">
            ${ART.era[era.id]}
            <span class="era-card__volume"><i></i>${era.volume} · ${era.name}</span>
          </div>
          <div class="era-card__body">
            <div class="era-card__top">
              <h3>${era.name}</h3>
              <span class="era-card__span">${era.span}</span>
            </div>
            <p class="era-card__tagline">${era.tagline}</p>
            <ol class="era-card__chapters">${chapters}</ol>
            <div class="era-card__foot">
              <div class="era-progress">
                <div class="era-progress__bar"><i style="width:${pct}%"></i></div>
                <span class="era-progress__label">${label}</span>
              </div>
              ${stamp}
            </div>
          </div>
        </article>`;
    }).join('');
  }

  function heroTemplate() {
    const run = store.activeRun;
    const current = run ? EVENTS[run.current] : null;
    const hasResult = Boolean(store.lastResult);
    const primaryLabel = run ? '继续长卷' : hasResult ? '再展长卷' : '展开长卷';
    const primaryAction = run ? 'continue-run' : 'new-run';
    const miniBits = [];
    if (run) {
      miniBits.push(
        `<span>上次写到 <b>第 ${pad2(current.chapter)} 幕 · ${esc(current.title)}</b></span>`,
        '<button class="link-btn" type="button" data-action="new-run">从头开始</button>'
      );
    } else {
      miniBits.push('<span>先读题记，不计时</span><span>落笔后开始计时</span><span>写完一幕，按 Enter 再续写</span>');
      if (hasResult) miniBits.push('<button class="link-btn" type="button" data-action="open-result">回看上一份成绩单</button>');
    }

    return `
      <section class="hero" aria-labelledby="heroTitle">
        <div class="hero-copy">
          <span class="eyebrow">拼音打字 × 人类文明史</span>
          <h1 id="heroTitle">一字一世界，<br><em>一键一千年。</em></h1>
          <p class="hero-lead">从篝火旁的第一声讲述，到屏幕前的每一次点击。敲下拼音，让汉字依次亮起，把人类的故事重新走一遍。</p>
          <div class="hero-actions">
            <button class="btn btn--primary btn--large" type="button" data-action="${primaryAction}">
              ${ic('play', 15)} ${primaryLabel} ${ic('arrow', 17)}
            </button>
            <button class="btn btn--ghost btn--large" type="button" data-action="open-howto">三分钟上手</button>
          </div>
          <div class="hero-mini-note">${miniBits.join('')}</div>
          <ul class="hero-stats" aria-label="内容概览">
            <li class="hero-stat"><strong>${ERAS.length}</strong><span>卷文明长卷</span></li>
            <li class="hero-stat"><strong>${STATS.eventCount}</strong><span>幕历史现场</span></li>
            <li class="hero-stat"><strong>${STATS.uniqueChars}</strong><span>字拼音图鉴</span></li>
          </ul>
        </div>
        ${heroArtTemplate()}
      </section>`;
  }

  function eraSectionTemplate() {
    return `
      <section class="era-section" aria-labelledby="eraHeading">
        <div class="section-head">
          <div>
            <span class="eyebrow">THE LONG SCROLL</span>
            <h2 id="eraHeading">三段旅程，一条文明的长河</h2>
          </div>
          <p>三卷共 ${EVENTS.length} 幕；读完一幕，按 Enter 才能续写下一幕。先读懂题记，再落笔，不必着急。</p>
        </div>
        <div class="era-grid">${eraCardsTemplate()}</div>
      </section>`;
  }

  function primerTemplate() {
    return `
      <section class="primer" aria-label="玩法与计分">
        <div class="primer-card">
          <span class="eyebrow">HOW TO PLAY</span>
          <h2>三步，走过一万年</h2>
          <ol class="primer-steps">
            <li class="primer-step">
              <span class="primer-step__no">01</span>
              <h3>读一段历史</h3>
              <p>题记不计时。读懂了，再按 Enter 落笔。</p>
            </li>
            <li class="primer-step">
              <span class="primer-step__no">02</span>
              <h3>敲一串拼音</h3>
              <p>看准汉字上方的拼音，依次敲字母。错键不会跳过，只会多花一点时间。</p>
            </li>
            <li class="primer-step">
              <span class="primer-step__no">03</span>
              <h3>按 Enter 续写</h3>
              <p>最后一个字母落下即停表；写完一幕，按 Enter 才进入下一幕。</p>
            </li>
          </ol>
        </div>
        <div class="primer-card primer-card--score">
          <span class="eyebrow">SCORING</span>
          <h2>每一秒，都算数</h2>
          <div class="score-demo" role="group" aria-label="计分示例：限时两分钟，实际用时一分三十秒，节约百分之二十五，得二十五分">
            <div class="score-demo__item"><span>本幕限时</span><strong>02:00</strong></div>
            <span class="score-demo__op" aria-hidden="true">−</span>
            <div class="score-demo__item"><span>实际用时</span><strong>01:30</strong></div>
            <span class="score-demo__op" aria-hidden="true">=</span>
            <div class="score-demo__item"><span>节约时间</span><strong>25%</strong></div>
            <span class="score-demo__op" aria-hidden="true">→</span>
            <div class="score-demo__item score-demo__item--answer"><span>本幕得分</span><strong>25</strong></div>
          </div>
          <p>每比限时少用 1% 的时间，记 1 分；不足 1% 不计分，超时记 0 分，仍可写完。</p>
          <p>限时由字数、拼音长度和难度共同决定。单幕满分 100，${EVENTS.length} 幕满分 <b>${STATS.maxScore}</b>。</p>
          <button class="rule-link" type="button" data-action="open-howto">查看完整计分规则 ${ic('arrow', 13)}</button>
        </div>
      </section>`;
  }

  function renderHomeScreen() {
    app.innerHTML = `
      <div class="home-page page">
        <div class="container">
          ${heroTemplate()}
          ${eraSectionTemplate()}
          ${primerTemplate()}
        </div>
      </div>`;
    setPageTitle('');
    updateHeader();
  }

  /* ───────────────────────────── PLAY · templates ───────────────────────────── */

  function journeyTemplate(run) {
    const total = EVENTS.length;
    const completed = run.results.length;
    const groups = ERAS.map((era) => {
      const dots = ERA_EVENTS[era.id]
        .map((ev) => {
          const done = run.results.some((r) => r.eventId === ev.id);
          const current = run.current === ev.index;
          const cls = current ? ' is-current' : done ? ' is-done' : '';
          return `<li class="jdot${cls}" title="第 ${pad2(ev.chapter)} 幕 · ${esc(ev.title)}">${pad2(ev.chapter)}</li>`;
        })
        .join('');
      return `
        <div class="journey-group" data-tone="${era.tone}">
          <span class="journey-era">${era.name}</span>
          <ol class="journey-dots">${dots}</ol>
        </div>`;
    }).join('');
    const currentEv = EVENTS[run.current];
    const track = MUSIC_TRACKS[currentEv.id] || { title: '本幕配乐', style: '原创配乐' };

    return `
      <div class="journey" aria-label="长卷进度：第 ${run.current + 1} 幕，共 ${total} 幕">
        <div class="journey-groups" aria-hidden="true">${groups}</div>
        <div class="journey-right">
          <button class="bgm-chip" type="button" data-action="toggle-music" data-track-id="${currentEv.id}" aria-pressed="${store.prefs.music}" title="本幕配乐《${esc(track.title)}》· ${esc(track.style)} · 点击开关配乐">
            <span class="bgm-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <span class="bgm-copy"><b>${esc(track.title)}</b><small>${esc(track.style)}</small></span>
          </button>
          <div class="journey-now">
            <span>第 <b>${pad2(run.current + 1)}</b> / ${total} 幕</span>
            <span class="journey-mini" aria-hidden="true"><i style="width:${Math.round((completed / total) * 100)}%"></i></span>
          </div>
        </div>
      </div>`;
  }

  function openerTemplate(ev) {
    const era = ev.eraObj;
    return `
      <article class="opener" data-chapter="${pad2(ev.chapter)}" aria-labelledby="openerTitle">
        <div class="opener__copy">
          <div class="opener__meta">
            <span class="opener__no">第 ${pad2(ev.chapter)} 幕 / 共 ${EVENTS.length} 幕</span>
            <span class="pill pill--era">${era.volume} · ${era.name}</span>
            <span class="pill">${ev.concept}</span>
          </div>
          <h1 class="opener__title" id="openerTitle">${ev.title}</h1>
          <div class="opener__date">${ic('pin', 15)}<span>${ev.date}</span></div>
          <p class="opener__note">${ev.note}</p>
          <blockquote class="opener__takeaway">
            <small>一句话记住 · TAKEAWAY</small>
            “${ev.takeaway}”
          </blockquote>
          <ul class="opener__facts" aria-label="本幕信息">
            <li><b>${ev.stats.hanziCount}</b>个汉字</li>
            <li><b>${ev.stats.letterCount}</b>次按键</li>
            <li><b>${fmtLimit(ev.stats.limitSec)}</b>限时</li>
            <li class="fact--text"><b>${ev.difficultyLabel}</b>难度</li>
            <li><b>${ev.stats.uniqueCount}</b>字图鉴</li>
          </ul>
          <div class="opener__actions">
            <button class="btn btn--primary btn--large" id="beginTypingBtn" type="button" data-action="begin-typing">
              <span class="kbd kbd--light">Enter</span>
              落笔开始 ${ic('arrow', 17)}
            </button>
            <span class="opener__hint">先读题记，不计时；落笔后，计时才开始。</span>
          </div>
        </div>
        <div class="opener__art-col">
          <figure class="opener__art">
            <div class="opener__art-frame">${ART.events[ev.id]}</div>
            <figcaption><span>PLATE ${pad2(ev.chapter)}</span><span>${era.name} · ${ev.concept}</span></figcaption>
          </figure>
          <p class="opener__aside-note">
            ${ic('clock', 16)}
            <span><b>先看清，再落笔</b>可以先默读一遍每个字的拼音；碰到 ü 时，敲键盘上的 V。</span>
          </p>
        </div>
      </article>`;
  }

  function storyTemplate(ev, run) {
    const doneAll = run.phase === 'done';
    let out = '';
    for (const unit of ev.storyUnits) {
      const token = unit.han;
      const isDone = token.hanIndex < run.hanPos || doneAll;
      const isCurrent = !doneAll && token.hanIndex === run.hanPos;
      const pyHtml = token.letters
        .map((letter, i) => {
          let cls = 'py-letter';
          if (isDone) cls += ' is-typed';
          else if (isCurrent) {
            if (i < run.letterIndex) cls += ' is-typed';
            else if (i === run.letterIndex) cls += ' is-next';
          } else cls += ' is-upcoming';
          return `<span class="${cls}">${esc(letter.display)}</span>`;
        })
        .join('');
      const cls = 'hanzi-token' + (isDone ? ' is-done' : isCurrent ? ' is-current' : ' is-upcoming');
      const before = unit.before.map((t) => `<span class="story-punct${isDone ? ' is-done' : ' is-upcoming'}">${esc(t.ch)}</span>`).join('');
      const after = unit.after.map((t) => `<span class="story-punct${isDone ? ' is-done' : ' is-upcoming'}">${esc(t.ch)}</span>`).join('');
      out += `<span class="story-unit">${before}<span class="${cls}" data-han="${token.hanIndex}"><span class="hanzi-token__py">${pyHtml}</span><span class="hanzi-token__ch">${esc(token.ch)}</span></span>${after}</span>`;
    }
    return out;
  }

  function liveFeedTemplate(ev, run) {
    if (run.phase === 'done') return '';
    const cur = ev.hanTokens[run.hanPos];
    if (!cur) return '';
    const boxes = cur.letters
      .map((letter, i) => {
        const cls = i < run.letterIndex ? ' is-done' : i === run.letterIndex ? ' is-next' : '';
        return `<i class="spell-box${cls}">${esc(letter.key)}</i>`;
      })
      .join('');
    return `
      <span class="live-label">正在拼写</span>
      <span class="live-char">${esc(cur.ch)}</span>
      <span class="live-pinyin">${esc(cur.py)}</span>
      <span class="spell-boxes" aria-hidden="true">${boxes}</span>
      <span class="live-hint" id="liveHint"></span>`;
  }

  function liveStatsTemplate(run) {
    const acc = accuracyOf(run.attempts, run.errors);
    return `<span>正确率 <b id="accuracyVal">${fmtAcc(acc)}</b></span><i></i><span>错键 <b id="errorVal">${run.errors}</b></span>`;
  }

  function keyboardTemplate() {
    const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    const keys = rows
      .map(
        (row) =>
          `<div class="key-row">${Array.from(row)
            .map((k) => `<button class="key" type="button" data-key="${k}" aria-label="按键 ${k.toUpperCase()}">${k}</button>`)
            .join('')}</div>`
      )
      .join('');
    return `
      <div class="keyboard" id="keyboard" aria-label="屏幕键盘">
        <div class="keyboard__rows">${keys}</div>
        <div class="keyboard__note">
          <span>${ic('keyboard', 13)} 用键盘或点击按键</span>
          <span><b>ü</b> 按 V 输入</span>
          <span>不用按空格 · 中文输入法无反应时请切到英文</span>
        </div>
      </div>`;
  }

  function doneBarTemplate(ev, run, result) {
    const hasNext = run.current < EVENTS.length - 1;
    const nextLabel = hasNext ? '进入下一幕' : '合上长卷，查看总分';
    let summary = '';
    let pointsText = '0 分';
    if (result.points > 0) {
      pointsText = `+${result.points} 分`;
      summary = `用时 <b>${fmtTime(result.elapsedMs)}</b> · 限时 ${fmtLimit(ev.stats.limitSec)} · 节余 <b>${fmtPct(result.savedPct)}</b> · 正确率 ${fmtAcc(result.accuracy)}`;
    } else {
      const overBy = result.elapsedMs - ev.stats.limitSec * 1000;
      if (overBy > 0) {
        summary = `用时 <b>${fmtTime(result.elapsedMs)}</b> · 超时 <b>${(overBy / 1000).toFixed(1)} 秒</b> · 正确率 ${fmtAcc(result.accuracy)} · 仍可续写`;
      } else {
        summary = `用时 <b>${fmtTime(result.elapsedMs)}</b> · 用满限时，本幕 0 分 · 正确率 ${fmtAcc(result.accuracy)} · 仍可续写`;
      }
    }
    return `
      <div class="done-bar" id="doneBar" role="status">
        <span class="done-seal" aria-hidden="true">成</span>
        <div class="done-main">
          <div class="done-title"><span>本幕落笔</span><strong>${pointsText}</strong></div>
          <p class="done-summary">${summary}</p>
        </div>
        <button class="btn btn--large done-next" id="nextEventBtn" type="button" data-action="next-event">
          <span class="kbd kbd--light">Enter</span>
          <span>${nextLabel}</span>
          ${ic('arrow', 17)}
        </button>
      </div>`;
  }

  function typingTemplate(ev, run) {
    const era = ev.eraObj;
    const done = run.phase === 'done';
    const result = done ? run.results[run.current] : null;
    const body = done
      ? doneBarTemplate(ev, run, result)
      : `
        <div class="typing-foot" id="typingFoot">
          <div class="live-row">
            <div class="live-feed" id="liveFeed">${liveFeedTemplate(ev, run)}</div>
            <div class="live-stats" id="liveStats">${liveStatsTemplate(run)}</div>
          </div>
        </div>
        ${keyboardTemplate()}`;

    return `
      <div class="typing-layout">
        <section class="typing-card paper-card" aria-label="${esc(ev.title)} · 拼音打字区">
          <header class="typing-head">
            <div class="typing-head__copy">
              <div class="typing-crumb">
                <span>${era.volume} · ${era.name}</span>
                <span class="typing-crumb__sep">/</span>
                <span>第 ${pad2(ev.chapter)} 幕</span>
                <span class="pill">${ev.concept}</span>
              </div>
              <h1 class="typing-title">${ev.title}</h1>
            </div>
            <div class="typing-head__tools">
              ${done ? '' : `<button class="pause-btn" type="button" data-action="pause" aria-label="暂停本幕（Esc）">${ic('pause', 13)} 暂歇</button>`}
              <div class="timer" id="timerBox" role="timer" aria-label="本幕计时">
                <div class="timer__ring">
                  <svg viewBox="0 0 48 48" aria-hidden="true">
                    <circle class="timer__bg" cx="24" cy="24" r="20"/>
                    <circle class="timer__value" id="timerRing" cx="24" cy="24" r="20" stroke-dasharray="${RING_C.toFixed(2)}" stroke-dashoffset="0"/>
                  </svg>
                </div>
                <div class="timer__copy">
                  <span class="timer__label" id="timerLabel">剩余时间</span>
                  <strong class="timer__time" id="timerTime">--:--.-</strong>
                  <span class="timer__limit" id="timerLimit">限时 ${fmtLimit(ev.stats.limitSec)}</span>
                </div>
              </div>
            </div>
          </header>
          <div class="story-legend" aria-label="进度颜色图例">
            <span class="legend-item legend-item--done"><i aria-hidden="true"></i>已落笔</span>
            <span class="legend-item legend-item--current"><i aria-hidden="true"></i>正在写</span>
            <span class="legend-item legend-item--todo"><i aria-hidden="true"></i>待落笔</span>
            <span class="legend-note">字与拼音随进度变色 · 文段可滚动</span>
          </div>
          <div class="story-text" id="storyText" lang="zh-CN" aria-label="请依次敲出每个汉字上方的拼音">${storyTemplate(ev, run)}</div>
          ${body}
        </section>
        <aside class="side-col" aria-label="本幕背景与提示">
          <figure class="side-art">
            <div class="side-art__frame">${ART.events[ev.id]}</div>
            <figcaption><span>PLATE ${pad2(ev.chapter)}</span><span>${ev.concept}</span></figcaption>
          </figure>
          <section class="side-note">
            <h3>${ic('book', 15)}史官笔记</h3>
            <p>${ev.note}</p>
          </section>
          <p class="side-tip">
            ${ic('info', 14)}
            <span><b>小提示</b>不用输入声调，也不用按空格；遇到 ü 就按 V。敲错不会跳过，只会多花一点时间。</span>
          </p>
        </aside>
      </div>`;
  }

  function renderPlayScreen({ scroll = false, focus = false } = {}) {
    const run = store.activeRun;
    if (!run) {
      ui.screen = 'home';
      renderScreen({ scroll: true, focus: true });
      return;
    }
    const ev = EVENTS[run.current];
    const era = ev.eraObj;
    const isTyping = run.phase === 'typing';
    app.innerHTML = `
      <section class="page play-page${isTyping ? ' is-typing' : ''}" data-tone="${era.tone}" data-phase="${run.phase}">
        <div class="container">
          ${journeyTemplate(run)}
          ${run.phase === 'intro' ? openerTemplate(ev) : typingTemplate(ev, run)}
        </div>
      </section>`;
    updateHeader();
    setPageTitle(`第 ${pad2(ev.chapter)} 幕 · ${ev.title}`);

    if (run.phase === 'typing') {
      startTicker();
      updateTimerUI(run);
      updateKeyboardHighlight();
    } else {
      stopTicker();
      if (run.phase === 'done' || run.phase === 'paused') updateTimerUI(run);
    }

    if (scroll) scrollTopInstant();
    if (focus) safeFocusMain();
    syncMusic();
    window.requestAnimationFrame(() => scrollStoryToCurrent(false));

    if (run.phase === 'paused') {
      window.setTimeout(showPauseDialog, 40);
    }
  }

  function safeFocusMain() {
    try {
      app.focus({ preventScroll: true });
    } catch (err) {
      try {
        app.focus();
      } catch (err2) {
        /* no-op */
      }
    }
  }

  /* ───────────────────────────── PLAY · timing ───────────────────────────── */

  function elapsedNow(run) {
    if (!run) return 0;
    return run.elapsedMs + (run.timerStart == null ? 0 : Math.max(0, performance.now() - run.timerStart));
  }

  function stopTicker() {
    if (ui.tickHandle != null) {
      window.clearInterval(ui.tickHandle);
      ui.tickHandle = null;
    }
  }

  function startTicker() {
    stopTicker();
    ui.tickHandle = window.setInterval(tick, 80);
    tick();
  }

  function tick() {
    if (ui.screen !== 'play') return;
    const run = store.activeRun;
    if (!run || run.phase !== 'typing' || run.timerStart == null) return;
    updateTimerUI(run);
    const ev = EVENTS[run.current];
    const elapsed = elapsedNow(run);
    if (elapsed >= ev.stats.limitMs && !run.overtimeNotified) {
      run.overtimeNotified = true;
      saveStore();
      if (!pauseDialog.open) {
        showToast('时间到，本幕不再计分；别急，把它写完。', 3200);
      }
      announce('已超过限时，本幕记零分，仍可继续写完。');
    }
  }

  function updateTimerUI(run = store.activeRun) {
    if (!run || ui.screen !== 'play') return;
    const ev = EVENTS[run.current];
    const box = $('#timerBox');
    const timeEl = $('#timerTime');
    const labelEl = $('#timerLabel');
    const limitEl = $('#timerLimit');
    const ring = $('#timerRing');
    if (!box || !timeEl || !labelEl || !limitEl || !ring) return;

    const limitMs = ev.stats.limitMs;
    const isDone = run.phase === 'done';
    const elapsed = Math.max(0, elapsedNow(run));
    const remaining = limitMs - elapsed;
    const ratio = clamp(remaining / limitMs, 0, 1);
    ring.style.strokeDashoffset = String(RING_C * (1 - ratio));

    if (isDone) {
      labelEl.textContent = '本幕用时';
      timeEl.textContent = fmtTime(elapsed);
      limitEl.textContent = `限时 ${fmtLimit(ev.stats.limitSec)} · 落笔已成`;
      box.classList.remove('is-overtime');
      box.classList.add('is-done');
      box.setAttribute('aria-label', `本幕用时 ${fmtTime(elapsed)}，限时 ${fmtLimit(ev.stats.limitSec)}`);
      return;
    }

    if (remaining >= 0) {
      labelEl.textContent = '剩余时间';
      timeEl.textContent = fmtTime(remaining);
    } else {
      labelEl.textContent = '已超时';
      timeEl.textContent = '+' + fmtTime(-remaining);
    }
    limitEl.textContent = `限时 ${fmtLimit(ev.stats.limitSec)}`;
    box.classList.toggle('is-overtime', remaining < 0);
    box.classList.remove('is-done');
    box.setAttribute('aria-label', remaining >= 0 ? `剩余时间 ${fmtTime(remaining)}，限时 ${fmtLimit(ev.stats.limitSec)}` : `已超时 ${fmtTime(-remaining)}`);
  }

  function updateKeyboardHighlight() {
    if (ui.screen !== 'play') return;
    const run = store.activeRun;
    if (!run || run.phase !== 'typing') return;
    const ev = EVENTS[run.current];
    const cur = ev.hanTokens[run.hanPos];
    $$('.key', app).forEach((key) => key.classList.remove('is-next', 'is-wrong'));
    if (!cur) return;
    const expected = cur.letters[run.letterIndex];
    if (!expected) return;
    const btn = app.querySelector('.key[data-key="' + expected.key + '"]');
    if (btn) btn.classList.add('is-next');
  }

  function updateLiveStatsDom(run) {
    const accEl = $('#accuracyVal');
    const errEl = $('#errorVal');
    if (accEl) accEl.textContent = fmtAcc(accuracyOf(run.attempts, run.errors));
    if (errEl) errEl.textContent = String(run.errors);
  }

  /* ───────────────────────────── PLAY · typing engine ───────────────────────────── */

  function createRun() {
    return {
      id: 'run-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      current: 0,
      phase: 'intro',
      elapsedMs: 0,
      timerStart: null,
      hanPos: 0,
      letterIndex: 0,
      attempts: 0,
      errors: 0,
      overtimeNotified: false,
      results: [],
      startedAt: Date.now()
    };
  }

  function startNewRun(force = false) {
    if (store.activeRun && !force) {
      openConfirmDialog({
        title: '重新展开长卷？',
        copy: '当前长卷的进度会被这次新旅程替代；已经写入总分榜的成绩不会受影响。',
        confirmLabel: '重新开始',
        danger: true,
        onConfirm: () => startNewRun(true)
      });
      return;
    }
    if (pauseDialog.open) pauseDialog.close();
    store.activeRun = createRun();
    ui.screen = 'play';
    saveStore();
    Sound.unlock();
    enterPlay();
    announce(`新长卷已展开，第 1 幕：${EVENTS[0].title}`);
  }

  function startTyping() {
    const run = store.activeRun;
    if (!run || run.phase !== 'intro') return;
    run.phase = 'typing';
    run.elapsedMs = 0;
    run.timerStart = performance.now();
    run.hanPos = 0;
    run.letterIndex = 0;
    run.attempts = 0;
    run.errors = 0;
    run.overtimeNotified = false;
    saveStore();
    Sound.unlock();
    renderPlayScreen({ scroll: false, focus: false });
    scrollTopInstant();
    window.requestAnimationFrame(ensureTypingVisibleOnMobile);
    safeFocusMain();
    updateTimerUI(run);
    updateKeyboardHighlight();
    announce(`第 ${pad2(EVENTS[run.current].chapter)} 幕开始计时。`);
  }

  function ensureTypingVisibleOnMobile() {
    if (!window.matchMedia('(max-width: 760px)').matches) return;
    const card = $('.typing-card');
    if (!card) return;
    const top = card.getBoundingClientRect().top + window.scrollY - (header.offsetHeight + 6);
    const desired = Math.max(0, Math.round(top));
    if (Math.abs(window.scrollY - desired) > 3) window.scrollTo(0, desired);
  }

  function scrollStoryToCurrent(smooth = false) {
    const storyEl = $('#storyText');
    if (!storyEl) return;
    const run = store.activeRun;
    if (run && run.phase === 'done') {
      storyEl.scrollTop = storyEl.scrollHeight;
      updateStoryFade();
      return;
    }
    const cur = $('.hanzi-token.is-current', storyEl);
    if (!cur) {
      updateStoryFade();
      return;
    }
    const sr = storyEl.getBoundingClientRect();
    const cr = cur.getBoundingClientRect();
    let target = null;
    // Keep the active syllable comfortably above the soft bottom fade so the
    // pinyin and underline are never dimmed while a new line scrolls into view.
    const bottomGuard = 60;
    if (cr.bottom > sr.bottom - bottomGuard) target = storyEl.scrollTop + (cr.bottom - sr.bottom) + bottomGuard + 8;
    else if (cr.top < sr.top + 8) target = Math.max(0, storyEl.scrollTop - (sr.top - cr.top) - 18);
    if (target != null && Math.abs(target - storyEl.scrollTop) > 1) {
      if (smooth && typeof storyEl.scrollTo === 'function') storyEl.scrollTo({ top: target, behavior: 'smooth' });
      else storyEl.scrollTop = target;
    }
    updateStoryFade();
  }

  function updateStoryFade() {
    const storyEl = $('#storyText');
    if (!storyEl) return;
    const scrollable = storyEl.scrollHeight > storyEl.clientHeight + 2;
    const atBottom = storyEl.scrollTop + storyEl.clientHeight >= storyEl.scrollHeight - 4;
    storyEl.classList.toggle('is-scrollable', scrollable);
    storyEl.classList.toggle('is-at-bottom', atBottom);
  }

  function handleLetter(inputKey) {
    if (pauseDialog.open || document.querySelector('dialog[open]')) return;
    if (ui.screen !== 'play') return;
    const run = store.activeRun;
    if (!run || run.phase !== 'typing') return;
    const key = String(inputKey || '').toLowerCase();
    if (!/^[a-z]$/.test(key)) return;
    const ev = EVENTS[run.current];
    const cur = ev.hanTokens[run.hanPos];
    if (!cur) return;
    if (run.timerStart == null) run.timerStart = performance.now();
    const pos = run.letterIndex;
    const expected = cur.letters[pos];
    if (!expected) return;
    run.attempts += 1;

    if (expected.accept.includes(key)) {
      if (ui.wrongTimer != null) {
        window.clearTimeout(ui.wrongTimer);
        ui.wrongTimer = null;
      }
      run.letterIndex = pos + 1;
      const finishedHan = run.letterIndex >= cur.letters.length;
      if (finishedHan) {
        run.hanPos += 1;
        run.letterIndex = 0;
        Sound.syllable();
      }
      if (run.hanPos >= ev.hanTokens.length) {
        saveStore();
        completeEvent();
        return;
      }
      const storyEl = $('#storyText');
      if (storyEl) {
        storyEl.innerHTML = storyTemplate(ev, run);
        storyEl.classList.remove('is-wrong');
        scrollStoryToCurrent(false);
      }
      const feedEl = $('#liveFeed');
      if (feedEl) feedEl.innerHTML = liveFeedTemplate(ev, run);
      updateLiveStatsDom(run);
      updateKeyboardHighlight();
      saveStore();
      return;
    }

    // A wrong key: no advance, no score penalty beyond the time it costs.
    run.errors += 1;
    Sound.wrong();
    updateLiveStatsDom(run);
    const hintEl = $('#liveHint');
    if (hintEl) hintEl.textContent = `这个字读 ${cur.py}，再试一次。`;
    const tokenEl = $('#storyText .hanzi-token.is-current');
    if (tokenEl) tokenEl.classList.add('is-wrong');
    const keyEl = app.querySelector('.key[data-key="' + key + '"]');
    if (keyEl) keyEl.classList.add('is-wrong');
    if (ui.wrongTimer != null) window.clearTimeout(ui.wrongTimer);
    ui.wrongTimer = window.setTimeout(() => {
      ui.wrongTimer = null;
      const t = $('#storyText .hanzi-token.is-current');
      if (t) t.classList.remove('is-wrong');
      $$('.key.is-wrong', app).forEach((k) => k.classList.remove('is-wrong'));
    }, 240);
    saveStore();
  }

  function completeEvent() {
    const run = store.activeRun;
    if (!run || run.phase !== 'typing') return;
    const ev = EVENTS[run.current];
    if (run.hanPos < ev.hanTokens.length) return;
    const now = performance.now();
    const elapsed = Math.max(0, run.elapsedMs + (run.timerStart == null ? 0 : now - run.timerStart));
    const limitMs = ev.stats.limitMs;
    const savedPct = (1 - elapsed / limitMs) * 100;
    const points = pointsFor(elapsed, limitMs);
    const accuracy = accuracyOf(run.attempts, run.errors);

    run.elapsedMs = elapsed;
    run.timerStart = null;
    run.phase = 'done';
    run.results = run.results.slice(0, run.current);
    run.results.push({
      eventId: ev.id,
      elapsedMs: elapsed,
      limitMs,
      limitSec: ev.stats.limitSec,
      savedPct,
      points,
      accuracy,
      attempts: run.attempts,
      errors: run.errors
    });
    stopTicker();
    saveStore();
    Sound.done();
    const wasOvertime = elapsed >= limitMs;
    renderPlayScreen({ scroll: false, focus: false });
    announce(`本幕完成，用时 ${fmtTime(elapsed)}，得 ${points} 分。按 Enter ${run.current < EVENTS.length - 1 ? '进入下一幕' : '合上长卷并查看总分榜'}。`);
    if (wasOvertime) {
      // No extra toast here: the overtime crossing already gave one, and the done bar explains it.
    }
    if (window.matchMedia('(max-width: 760px)').matches) {
      window.setTimeout(() => {
        const bar = $('#doneBar');
        if (bar) bar.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      }, 80);
    }
  }

  function advanceAfterDone() {
    if (document.querySelector('dialog[open]')) return;
    const run = store.activeRun;
    if (!run || run.phase !== 'done') return;
    if (run.current >= EVENTS.length - 1) {
      finalizeRun();
      return;
    }
    run.current += 1;
    run.phase = 'intro';
    run.elapsedMs = 0;
    run.timerStart = null;
    run.hanPos = 0;
    run.letterIndex = 0;
    run.attempts = 0;
    run.errors = 0;
    run.overtimeNotified = false;
    saveStore();
    Sound.ui(true);
    renderPlayScreen({ scroll: true, focus: true });
    const ev = EVENTS[run.current];
    announce(`第 ${pad2(ev.chapter)} 幕：${ev.title}。${ev.note}`);
  }

  function sortRecords(list) {
    return list.slice().sort((a, b) => {
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      if (a.totalMs !== b.totalMs) return a.totalMs - b.totalMs;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return (a.completedAt || 0) - (b.completedAt || 0);
    });
  }

  function buildRecordFromRun(run) {
    const evResults = run.results.map((r, i) => {
      const ev = EVENTS[i];
      return {
        eventId: ev.id,
        chapter: ev.chapter,
        title: ev.title,
        era: ev.era,
        elapsedMs: r.elapsedMs,
        limitMs: r.limitMs,
        limitSec: r.limitSec || ev.stats.limitSec,
        savedPct: r.savedPct,
        points: r.points,
        accuracy: r.accuracy,
        attempts: r.attempts,
        errors: r.errors
      };
    });
    const totalAttempts = sum(evResults, (r) => r.attempts);
    const totalErrors = sum(evResults, (r) => r.errors);
    return {
      id: 'record-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      name: displayName(store.lastResult && store.lastResult.name),
      completedAt: Date.now(),
      totalScore: sum(evResults, (r) => r.points),
      maxScore: EVENTS.length * 100,
      averageSaved: mean(evResults, (r) => r.savedPct),
      totalMs: sum(evResults, (r) => r.elapsedMs),
      totalLimitMs: sum(evResults, (r) => r.limitMs),
      totalAttempts,
      totalErrors,
      accuracy: accuracyOf(totalAttempts, totalErrors),
      events: evResults
    };
  }

  function finalizeRun() {
    const run = store.activeRun;
    if (!run || run.results.length < EVENTS.length) return;
    const record = buildRecordFromRun(run);
    store.lastResult = record;
    store.leaderboard = sortRecords([...store.leaderboard, record]).slice(0, MAX_BOARD);
    store.activeRun = null;
    saveStore();
    stopTicker();
    ui.screen = 'result';
    renderScreen({ scroll: true, focus: true });
    Sound.done();
    announce(`长卷已成，总分 ${record.totalScore} 分。`);
  }

  /* ───────────────────────────── PLAY · pause & resume ───────────────────────────── */

  function hidePauseDialog() {
    if (pauseDialog.open) pauseDialog.close();
  }

  function showPauseDialog() {
    const run = store.activeRun;
    if (!run || run.phase !== 'paused') return;
    if (pauseDialog.open) return;
    const ev = EVENTS[run.current];
    pauseBody.dataset.tone = ev.eraObj.tone;
    pauseEventName.textContent = `第 ${pad2(ev.chapter)} 幕 · ${ev.title}`;
    const over = run.elapsedMs - ev.stats.limitMs > 0;
    pauseElapsed.textContent = `已用时 ${fmtTime(run.elapsedMs)}${over ? ' · 已超时' : ''}`;
    pauseCopy.textContent = over
      ? '这一幕已经超过限时，仍可把它写完；本幕记 0 分，计时已经停住。'
      : '计时已经停住，回来时从这一笔继续。你可以先读完这句拼音，再按 Esc 或点击继续。';
    updatePauseMusicUi();
    openModal(pauseDialog);
    syncMusic();
    window.setTimeout(() => {
      try {
        resumeBtn.focus();
      } catch (err) {
        /* no-op */
      }
    }, 20);
  }

  function pauseIfTyping(showDialog = true) {
    const run = store.activeRun;
    if (!run || run.phase !== 'typing') return false;
    const now = performance.now();
    run.elapsedMs += Math.max(0, now - (run.timerStart == null ? now : run.timerStart));
    run.timerStart = null;
    run.phase = 'paused';
    stopTicker();
    saveStore();
    updateTimerUI(run);
    syncMusic();
    if (showDialog && ui.screen === 'play') showPauseDialog();
    return true;
  }

  function resumeFromPause() {
    const run = store.activeRun;
    if (!run || run.phase !== 'paused') {
      hidePauseDialog();
      return;
    }
    hidePauseDialog();
    run.phase = 'typing';
    run.timerStart = performance.now();
    saveStore();
    updateTimerUI(run);
    updateKeyboardHighlight();
    startTicker();
    safeFocusMain();
    syncMusic();
    window.requestAnimationFrame(ensureTypingVisibleOnMobile);
  }

  function restartCurrentFromPause() {
    const run = store.activeRun;
    if (!run || run.phase !== 'paused') return;
    hidePauseDialog();
    run.phase = 'typing';
    run.elapsedMs = 0;
    run.timerStart = performance.now();
    run.hanPos = 0;
    run.letterIndex = 0;
    run.attempts = 0;
    run.errors = 0;
    run.overtimeNotified = false;
    saveStore();
    renderPlayScreen({ scroll: true, focus: false });
    safeFocusMain();
    announce(`第 ${pad2(EVENTS[run.current].chapter)} 幕重新开始计时。`);
  }

  function leavePlayFromPause() {
    hidePauseDialog();
    ui.screen = 'home';
    renderScreen({ scroll: true, focus: true });
    showToast('进度已暂存，回来时按 Esc 接着写。');
  }

  function noticeIME() {
    const now = Date.now();
    if (now - ui.lastImeNotice < 2800) return;
    ui.lastImeNotice = now;
    showToast('请先把输入法切换到英文（ENG），再继续落笔。', 3000);
  }

  pauseDialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    resumeFromPause();
  });

  pauseDialog.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const t = e.target;
      const tag = t && t.tagName;
      if (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      resumeFromPause();
    }
  });

  pauseDialog.addEventListener('click', (e) => {
    if (e.target === pauseDialog) resumeFromPause();
  });

  resumeBtn.addEventListener('click', resumeFromPause);
  restartEventBtn.addEventListener('click', restartCurrentFromPause);
  leavePlayBtn.addEventListener('click', leavePlayFromPause);

  window.addEventListener('compositionstart', () => {
    if (ui.screen === 'play' && store.activeRun && store.activeRun.phase === 'typing' && !document.querySelector('dialog[open]')) {
      noticeIME();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (ui.screen === 'play' && store.activeRun && store.activeRun.phase === 'typing') {
        pauseIfTyping(false);
      }
    } else if (ui.screen === 'play' && store.activeRun && store.activeRun.phase === 'paused' && !pauseDialog.open) {
      window.setTimeout(showPauseDialog, 30);
    }
    syncMusic();
  });

  window.addEventListener('pagehide', () => {
    const run = store.activeRun;
    if (run && run.phase === 'typing') {
      const now = performance.now();
      run.elapsedMs += Math.max(0, now - (run.timerStart == null ? now : run.timerStart));
      run.timerStart = null;
      run.phase = 'paused';
    }
    saveStore();
  });

  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    const run = store.activeRun;
    if (ui.screen === 'play' && run) {
      renderPlayScreen({ scroll: false, focus: false });
      if (run.phase === 'paused') window.setTimeout(showPauseDialog, 30);
    }
  });

  /* ───────────────────────────── CODEX · 汉字图鉴 ───────────────────────────── */

  function groupCodexItems(items) {
    const groups = [];
    for (const item of items) {
      const letter = item.initial;
      let group = groups[groups.length - 1];
      if (!group || group.letter !== letter) {
        group = { letter, items: [] };
        groups.push(group);
      }
      group.items.push(item);
    }
    return groups;
  }

  function charCardTemplate(item, ev) {
    return `<button class="char-card" type="button" data-action="char" data-char="${esc(item.ch)}" data-event-id="${ev.id}" aria-label="${esc(item.ch)}，拼音 ${esc(item.py)}，点击查看本幕例句" title="${esc(item.py)} · 点击查看本幕例句">
      <span class="char-card__py">${esc(item.py)}</span>
      <span class="char-card__ch">${esc(item.ch)}</span>
    </button>`;
  }

  function mergedCharCardTemplate(entry) {
    const readings = entry.readings;
    const allPy = readings.map((r) => r.py).join(' / ');
    const multi = readings.length > 1 ? `<span class="char-card__multi" aria-hidden="true">+${readings.length - 1}</span>` : '';
    return `<button class="char-card char-card--merged" type="button" data-action="merged-char" data-char="${esc(entry.ch)}" aria-label="${esc(entry.ch)}，读音 ${esc(allPy)}，来自 ${entry.eventIds.length} 幕，点击查看详情" title="${esc(allPy)} · 来自 ${entry.eventIds.length} 幕">
      <span class="char-card__py">${esc(entry.py)}</span>
      <span class="char-card__ch">${esc(entry.ch)}</span>
      ${multi}
    </button>`;
  }

  function letterRunTemplate(group, renderFn) {
    return `<section class="letter-run" aria-label="拼音首字母 ${group.letter}">
      <span class="letter-run__label" aria-hidden="true">${group.letter}</span>
      <div class="letter-run__cards">${group.items.map(renderFn).join('')}</div>
    </section>`;
  }

  function letterGroupTemplate(group, ev) {
    return letterRunTemplate(group, (item) => charCardTemplate(item, ev));
  }

  function selectedEvents() {
    return EVENTS.filter((ev) => ui.codex.selected && ui.codex.selected.has(ev.id));
  }

  function selectedEventIds() {
    return selectedEvents().map((ev) => ev.id);
  }

  function codexIndexTemplate() {
    const q = ui.codex.query.trim();
    return ERAS.map((era) => {
      const links = ERA_EVENTS[era.id]
        .map((ev) => {
          const active = !q && !ui.codex.mergeView && ui.codex.eventId === ev.id;
          const checked = ui.codex.selected.has(ev.id);
          return `<div class="codex-row${checked ? ' is-checked' : ''}">
            <label class="codex-check" title="勾选这一幕以合并查看">
              <input type="checkbox" data-codex-check="${ev.id}"${checked ? ' checked' : ''} aria-label="勾选第 ${pad2(ev.chapter)} 幕《${ev.title}》用于合并">
              <span class="codex-check__box" aria-hidden="true"></span>
            </label>
            <button class="codex-link${active ? ' is-active' : ''}" type="button" data-action="codex-event" data-event-id="${ev.id}"${active ? ' aria-current="true"' : ''}>
              <span class="codex-link__no">${pad2(ev.chapter)}</span>
              <span class="codex-link__title">${ev.title}</span>
              <span class="codex-link__count">${ev.codex.length}</span>
            </button>
          </div>`;
        })
        .join('');
      return `<div class="codex-index__era" data-tone="${era.tone}">
        <div class="codex-index__title"><i></i>${era.name}<span>${era.volume} · ${ERA_EVENTS[era.id].length} 幕</span></div>
        ${links}
      </div>`;
    }).join('');
  }

  function codexMergeBarTemplate() {
    const evs = selectedEvents();
    if (!evs.length) return '';
    const mergeActive = ui.codex.mergeView;
    const chips = evs
      .map((ev) => `<span class="merge-chip merge-chip--small" data-tone="${ev.eraObj.tone}"><i>${pad2(ev.chapter)}</i>${esc(ev.title)}</span>`)
      .join('');
    let primary = '';
    if (mergeActive) {
      primary = `<span class="merge-state">${ic('check', 14)} 合并视图已生效</span>
        <button class="btn btn--ghost btn--small" type="button" data-action="codex-exit-merge">退出合并</button>`;
    } else if (evs.length >= 2) {
      primary = `<button class="btn btn--accent btn--small" type="button" data-action="codex-merge-view">${ic('spark', 14)} 合并查看（${evs.length} 幕）</button>`;
    } else {
      primary = `<span class="merge-hint">再勾选一幕，就能合并查看。</span>`;
    }
    const allSelected = evs.length === EVENTS.length;
    return `<div class="codex-merge-bar__info">
        <span class="eyebrow">MERGE ATLAS</span>
        <strong>已勾选 ${evs.length} 幕</strong>
        <div class="codex-merge-chips">${chips}</div>
      </div>
      <div class="codex-merge-bar__actions">
        ${primary}
        ${allSelected ? '' : `<button class="btn btn--quiet btn--small" type="button" data-action="codex-select-all">全选 ${EVENTS.length} 幕</button>`}
        <button class="btn btn--quiet btn--small" type="button" data-action="codex-clear-selection">清空勾选</button>
      </div>`;
  }

  function refreshCodexMergeBar() {
    const bar = $('#codexMergeBar');
    if (!bar) return;
    const evs = selectedEvents();
    bar.hidden = evs.length === 0;
    bar.innerHTML = codexMergeBarTemplate();
    bar.classList.toggle('is-active', Boolean(ui.codex.mergeView));
  }

  function eventCodexPanelTemplate(ev) {
    const era = ev.eraObj;
    const groups = groupCodexItems(ev.codex);
    return `
      <header class="codex-event-head">
        <div class="codex-event-thumb">${ART.events[ev.id]}</div>
        <div class="codex-event-head__copy">
          <div class="codex-event-head__meta">
            <span>${era.volume} · ${era.name}</span>
            <span>第 ${pad2(ev.chapter)} 幕</span>
            <span class="pill">${ev.concept}</span>
          </div>
          <h2>${ev.title}</h2>
          <p class="codex-event-head__hint">本幕共 <b>${ev.codex.length}</b> 个不同的汉字 · 依拼音字母 A→Z 排序 · 多音字按本幕读音标注</p>
        </div>
        <span class="codex-event-head__stamp">图鉴</span>
      </header>
      <div class="char-groups">${groups.map((group) => letterGroupTemplate(group, ev)).join('')}</div>`;
  }

  function buildMergedCodex(eventIds) {
    const wanted = new Set(eventIds);
    const byChar = new Map();
    for (const ev of EVENTS) {
      if (!wanted.has(ev.id)) continue;
      for (const item of ev.codex) {
        let entry = byChar.get(item.ch);
        if (!entry) {
          entry = { ch: item.ch, readings: [], eventIds: [] };
          byChar.set(item.ch, entry);
        }
        let reading = entry.readings.find((r) => r.py === item.py);
        if (!reading) {
          reading = { py: item.py, initial: item.initial, sortKey: item.sortKey, tone: item.tone, keys: item.keys.slice(), events: [] };
          entry.readings.push(reading);
        }
        if (!reading.events.includes(ev.id)) reading.events.push(ev.id);
        if (!entry.eventIds.includes(ev.id)) entry.eventIds.push(ev.id);
      }
    }
    const entries = Array.from(byChar.values());
    for (const entry of entries) {
      entry.readings.sort((a, b) => (a.sortKey < b.sortKey ? -1 : a.sortKey > b.sortKey ? 1 : 0) || a.tone - b.tone || (a.py < b.py ? -1 : a.py > b.py ? 1 : 0));
      const first = entry.readings[0];
      entry.py = first.py;
      entry.initial = first.initial;
      entry.sortKey = first.sortKey;
      entry.tone = first.tone;
    }
    entries.sort((a, b) => (a.sortKey < b.sortKey ? -1 : a.sortKey > b.sortKey ? 1 : 0) || a.tone - b.tone || a.ch.codePointAt(0) - b.ch.codePointAt(0));
    return entries;
  }

  function mergedCodexPanelTemplate() {
    const evs = selectedEvents();
    if (!evs.length) return emptyCodexTemplate('book', '还没有勾选幕目', '在左侧每一幕前的小方框里打勾，勾选两幕或更多幕后即可合并查看。');
    const entries = buildMergedCodex(evs.map((ev) => ev.id));
    const groups = groupCodexItems(entries);
    const first = evs[0];
    return `
      <header class="codex-event-head codex-event-head--merged">
        <div class="codex-event-thumb codex-merge-cover">
          ${ART.events[first.id]}
          <span class="codex-merge-cover__count">${evs.length} 幕</span>
        </div>
        <div class="codex-event-head__copy">
          <div class="codex-event-head__meta">
            <span>合并图鉴</span>
            <span>跨 ${evs.length} 幕</span>
            <span class="pill">自由合并</span>
          </div>
          <h2>所选幕目 · 合并查看</h2>
          <p class="codex-event-head__hint">合并后共 <b>${entries.length}</b> 个不同的汉字 · 依拼音字母 A→Z 排序 · 多音字并列保留，卡片角标显示额外读音数</p>
        </div>
        <span class="codex-event-head__stamp">合并</span>
      </header>
      <div class="char-groups">${groups.map((group) => letterRunTemplate(group, (entry) => mergedCharCardTemplate(entry))).join('')}</div>`;
  }

  function emptyCodexTemplate(iconName, title, copy) {
    return `<div class="codex-empty">
      <span class="codex-empty__icon">${ic(iconName, 25)}</span>
      <h3>${title}</h3>
      <p>${copy}</p>
    </div>`;
  }

  function searchCodexPanelTemplate(query, scope) {
    const raw = query.trim();
    const folded = foldPinyin(raw);
    const searchEvents = scope || EVENTS;
    const hits = [];
    for (const ev of searchEvents) {
      const matches = ev.codex.filter((item) => item.ch.includes(raw) || foldPinyin(item.py).includes(folded));
      if (matches.length) hits.push({ ev, matches });
    }
    const total = sum(hits, (h) => h.matches.length);
    const scoped = scope && scope.length !== EVENTS.length;
    const scopeText = scoped ? `所选 <b>${searchEvents.length}</b> 幕中，` : '';
    if (!hits.length) {
      return `
        <div class="search-summary">
          <h2>“${esc(raw)}” 的检索结果</h2>
          <p>${scopeText}共找到 <b>0</b> 个字</p>
        </div>
        ${emptyCodexTemplate('search', '没有找到这个字', '换个写法试试：可以输入汉字，也可以输入不带声调的拼音，例如“火”“huo”“shi”。')}
        <div class="codex-empty" style="padding-top:0">
          <button class="btn btn--ghost btn--small" type="button" data-action="clear-search">清空检索，回到按幕查阅</button>
        </div>`;
    }
    const blocks = hits
      .map(({ ev, matches }) => {
        const groups = groupCodexItems(matches);
        const era = ev.eraObj;
        return `<section class="search-event" data-tone="${era.tone}">
          <div class="search-event__head">
            <span>${era.volume}</span>
            <b>${ev.title}</b>
            <span>第 ${pad2(ev.chapter)} 幕 · ${matches.length} 字</span>
          </div>
          <div class="char-groups">${groups.map((group) => letterGroupTemplate(group, ev)).join('')}</div>
        </section>`;
      })
      .join('');
    return `
      <div class="search-summary">
        <h2>“${esc(raw)}” 的检索结果</h2>
        <p>${scopeText}在 <b>${hits.length}</b> 幕中找到 <b>${total}</b> 个字 · 按幕分组，每组仍依拼音 A→Z 排列</p>
      </div>
      ${blocks}`;
  }

  function codexPanelTemplate() {
    const q = ui.codex.query.trim();
    if (q) {
      const scope = ui.codex.mergeView && ui.codex.selected.size ? selectedEvents() : null;
      return searchCodexPanelTemplate(q, scope);
    }
    if (ui.codex.mergeView && ui.codex.selected.size >= 2) return mergedCodexPanelTemplate();
    const ev = EVENT_BY_ID[ui.codex.eventId] || EVENTS[0];
    return eventCodexPanelTemplate(ev);
  }

  function codexSidebarActive(scrollIntoView = false) {
    const index = $('#codexIndex');
    if (!index) return;
    const q = ui.codex.query.trim();
    let activeBtn = null;
    $$('.codex-link', index).forEach((btn) => {
      const active = !q && !ui.codex.mergeView && btn.dataset.eventId === ui.codex.eventId;
      btn.classList.toggle('is-active', active);
      if (active) {
        btn.setAttribute('aria-current', 'true');
        activeBtn = btn;
      } else {
        btn.removeAttribute('aria-current');
      }
    });
    $$('input[data-codex-check]', index).forEach((input) => {
      const checked = ui.codex.selected.has(input.dataset.codexCheck);
      input.checked = checked;
      const row = input.closest('.codex-row');
      if (row) row.classList.toggle('is-checked', checked);
    });
    if (scrollIntoView && activeBtn) {
      try {
        activeBtn.scrollIntoView({ inline: 'center', block: 'nearest' });
      } catch (err) {
        /* no-op */
      }
    }
  }

  function codexCurrentTone() {
    const q = ui.codex.query.trim();
    if (ui.codex.mergeView && ui.codex.selected.size) {
      const list = selectedEvents();
      if (list.length) return list[0].eraObj.tone;
    }
    if (q) return 'sage';
    return (EVENT_BY_ID[ui.codex.eventId] || EVENTS[0]).eraObj.tone;
  }

  function updateCodexPanel() {
    const panel = $('#codexPanel');
    if (!panel) return;
    panel.innerHTML = codexPanelTemplate();
    panel.classList.toggle('is-hide-py', Boolean(ui.codex.hidePy));
    panel.dataset.tone = codexCurrentTone();
    codexSidebarActive(false);
  }

  function selectCodexEvent(eventId) {
    if (!EVENT_BY_ID[eventId]) return;
    ui.codex.eventId = eventId;
    ui.codex.query = '';
    ui.codex.mergeView = false;
    const input = $('#codexSearch');
    if (input) input.value = '';
    const clear = $('.search-box__clear');
    if (clear) clear.hidden = true;
    updateCodexPanel();
    refreshCodexMergeBar();
    const ev = EVENT_BY_ID[eventId];
    announce(`已切换到第 ${pad2(ev.chapter)} 幕「${ev.title}」的图鉴。`);
  }

  function clearCodexSearch(refocus = true) {
    ui.codex.query = '';
    const input = $('#codexSearch');
    if (input) {
      input.value = '';
      if (refocus) {
        try {
          input.focus();
        } catch (err) {
          /* no-op */
        }
      }
    }
    const clear = $('.search-box__clear');
    if (clear) clear.hidden = true;
    updateCodexPanel();
  }

  function toggleCodexPinyin() {
    ui.codex.hidePy = !ui.codex.hidePy;
    store.prefs.showCodexPinyin = !ui.codex.hidePy;
    saveStore();
    const btn = $('.toggle-pill');
    if (btn) {
      btn.setAttribute('aria-pressed', String(!ui.codex.hidePy));
      const label = $('.js-py-label', btn);
      if (label) label.textContent = ui.codex.hidePy ? '拼音已隐藏' : '显示拼音';
      btn.title = ui.codex.hidePy ? '点击重新显示拼音' : '隐藏拼音后可点击汉字查看读音';
    }
    const panel = $('#codexPanel');
    if (panel) panel.classList.toggle('is-hide-py', ui.codex.hidePy);
    showToast(ui.codex.hidePy ? '图鉴拼音已隐藏：点击汉字可以查看读音。' : '图鉴已恢复显示拼音。', 2400);
  }

  function toggleCodexSelection(eventId, checked) {
    if (!EVENT_BY_ID[eventId]) return;
    if (checked) ui.codex.selected.add(eventId);
    else ui.codex.selected.delete(eventId);
    let needPanel = false;
    if (ui.codex.mergeView) {
      if (ui.codex.selected.size < 2) ui.codex.mergeView = false;
      needPanel = true;
    }
    codexSidebarActive(false);
    refreshCodexMergeBar();
    if (needPanel) updateCodexPanel();
    const ev = EVENT_BY_ID[eventId];
    announce(`已${checked ? '勾选' : '取消勾选'}第 ${pad2(ev.chapter)} 幕《${ev.title}》；当前共勾选 ${ui.codex.selected.size} 幕。`);
  }

  function enterCodexMergeView() {
    if (ui.codex.selected.size < 2) {
      showToast('至少勾选两幕，才能合并查看。', 2200);
      return;
    }
    ui.codex.mergeView = true;
    ui.codex.query = '';
    const input = $('#codexSearch');
    if (input) input.value = '';
    const clear = $('.search-box__clear');
    if (clear) clear.hidden = true;
    refreshCodexMergeBar();
    updateCodexPanel();
    const evs = selectedEvents();
    announce(`已将 ${evs.length} 幕合并查看。`);
    window.setTimeout(() => {
      const panel = $('#codexPanel');
      if (panel && window.matchMedia('(max-width: 900px)').matches) {
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  }

  function exitCodexMergeView() {
    ui.codex.mergeView = false;
    refreshCodexMergeBar();
    updateCodexPanel();
    announce('已退出合并视图，回到单幕图鉴。');
  }

  function clearCodexSelection() {
    ui.codex.selected.clear();
    ui.codex.mergeView = false;
    refreshCodexMergeBar();
    updateCodexPanel();
    showToast('已清空勾选，回到单幕图鉴。', 1800);
  }

  function selectAllCodexEvents() {
    EVENTS.forEach((ev) => ui.codex.selected.add(ev.id));
    codexSidebarActive(false);
    refreshCodexMergeBar();
    if (ui.codex.mergeView) updateCodexPanel();
    announce(`已全选 ${EVENTS.length} 幕，可点击“合并查看”。`);
  }

  function passageWithMark(ev, ch) {
    return ev.tokens
      .map((t) => {
        if (t.type === 'punct') return esc(t.ch);
        return t.ch === ch ? `<mark>${esc(t.ch)}</mark>` : esc(t.ch);
      })
      .join('');
  }

  function openCharDetail(eventId, ch) {
    const ev = EVENT_BY_ID[eventId];
    if (!ev) return;
    const item = ev.codex.find((c) => c.ch === ch);
    if (!item) return;
    const era = ev.eraObj;
    const passage = passageWithMark(ev, ch);
    const keyBoxes = item.keys.map((k) => `<i>${esc(k)}</i>`).join('');
    charDialogBody.innerHTML = `
      <button class="modal__close" type="button" data-close-dialog aria-label="关闭汉字详情">${ic('close', 16)}</button>
      <span class="modal__eyebrow">CHARACTER FILE · ${era.volume}</span>
      <div class="char-detail__head">
        <div class="char-detail__glyph" aria-hidden="true">
          <span class="py">${esc(item.py)}</span>
          <span class="ch">${esc(item.ch)}</span>
        </div>
        <div class="char-detail__copy">
          <h3>“${esc(item.ch)}” 的读音</h3>
          <p>拼音 <b>${esc(item.py)}</b> · 首字母 ${item.initial} · 声调 ${item.tone === 5 ? '轻声' : '第 ' + item.tone + ' 声'}<br>出自第 ${pad2(ev.chapter)} 幕「${ev.title}」· ${ev.concept}</p>
          <span class="char-detail__keys">在本幕中依次敲 ${keyBoxes}</span>
        </div>
      </div>
      <p class="char-detail__passage" lang="zh-CN">${passage}</p>
      <p class="char-detail__source">这句原文出自第 ${pad2(ev.chapter)} 幕「${ev.title}」。图鉴依每一幕的语境给汉字注音；同一个字出现在别的故事里，读音可能不同。</p>`;
    openModal(charDialog);
  }

  function openMergedCharDetail(ch) {
    const evs = selectedEvents();
    if (!evs.length) return;
    const entry = buildMergedCodex(evs.map((ev) => ev.id)).find((e) => e.ch === ch);
    if (!entry) return;
    const readingBlocks = entry.readings
      .map((reading) => {
        const sources = reading.events.map((id) => EVENT_BY_ID[id]).filter(Boolean);
        const chips = sources
          .map((ev) => `<span class="merge-chip merge-chip--mini" data-tone="${ev.eraObj.tone}"><i>${pad2(ev.chapter)}</i>${esc(ev.title)}</span>`)
          .join('');
        const keys = reading.keys.map((k) => `<i>${esc(k)}</i>`).join('');
        const examples = sources
          .slice(0, 2)
          .map((ev) => `<p class="char-detail__passage char-detail__passage--small" lang="zh-CN">${passageWithMark(ev, ch)}</p>`)
          .join('');
        const more = sources.length > 2 ? `<p class="merged-reading__more">另有 ${sources.length - 2} 幕也使用了这个读音。</p>` : '';
        return `<section class="merged-reading">
          <div class="merged-reading__title">
            <span class="merged-reading__py">${esc(reading.py)}</span>
            <span class="merged-reading__ch">${esc(ch)}</span>
            <span class="merged-reading__keys">依次敲 ${keys}</span>
          </div>
          <div class="merged-reading__sources">${chips}</div>
          ${examples}${more}
        </section>`;
      })
      .join('');
    charDialogBody.innerHTML = `
      <button class="modal__close" type="button" data-close-dialog aria-label="关闭汉字详情">${ic('close', 16)}</button>
      <span class="modal__eyebrow">MERGED CHARACTER FILE</span>
      <div class="char-detail__head">
        <div class="char-detail__glyph char-detail__glyph--merged" aria-hidden="true">
          <span class="py">${entry.readings.map((r) => esc(r.py)).join(' / ')}</span>
          <span class="ch">${esc(entry.ch)}</span>
        </div>
        <div class="char-detail__copy">
          <h3>“${esc(entry.ch)}” 的合并档案</h3>
          <p>来自已勾选的 <b>${evs.length}</b> 幕 · 共出现于 <b>${entry.eventIds.length}</b> 幕 · <b>${entry.readings.length}</b> 种读音</p>
          <span class="char-detail__keys">合并视图按拼音字母 A→Z 排序，同字母按完整拼音与声调排序。</span>
        </div>
      </div>
      <div class="merged-readings">${readingBlocks}</div>
      <p class="char-detail__source">合并图鉴把所选幕目的汉字汇在一起：同一个字若在不同幕中有不同读音，会并列保留。这里的例句均出自你勾选的幕目。</p>`;
    openModal(charDialog);
  }

  function renderCodexScreen() {
    if (!ui.codex.opened) {
      ui.codex.opened = true;
      if (store.activeRun) ui.codex.eventId = EVENTS[store.activeRun.current].id;
    }
    if (!EVENT_BY_ID[ui.codex.eventId]) ui.codex.eventId = EVENTS[0].id;
    if (!(ui.codex.selected instanceof Set)) ui.codex.selected = new Set();
    if (ui.codex.mergeView && ui.codex.selected.size < 2) ui.codex.mergeView = false;
    const selected = EVENT_BY_ID[ui.codex.eventId];
    app.innerHTML = `
      <section class="inner-page codex-page page" data-tone="${selected.eraObj.tone}">
        <div class="container">
          <header class="page-heading">
            <div class="page-heading__copy">
              <span class="eyebrow">CHARACTER ATLAS</span>
              <h1>汉字图鉴</h1>
              <p class="page-heading__lead">按 <b>${STATS.eventCount}</b> 幕分类，每一类之下依拼音字母 <b>A → Z</b> 排列，同字母再按完整拼音与声调排序；共收录 <b>${STATS.uniqueChars}</b> 个不同的汉字。多音字按本幕读音标注，默认在每个字上标出拼音；还可自由勾选多幕，合并成一个跨幕图鉴。</p>
            </div>
            <ul class="heading-stats" aria-label="图鉴统计">
              <li class="heading-stat"><strong>${STATS.uniqueChars}</strong><span>收录汉字</span></li>
              <li class="heading-stat"><strong>${STATS.eventCount}</strong><span>幕目分类</span></li>
              <li class="heading-stat"><strong>100%</strong><span>默认注音</span></li>
            </ul>
          </header>
          <div class="codex-toolbar">
            <div class="search-box" role="search">
              ${ic('search', 17)}
              <input id="codexSearch" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="查字或拼音，如：火、huo、shi" value="${esc(ui.codex.query)}" aria-label="查字或拼音">
              <button class="search-box__clear" type="button" data-action="clear-search" aria-label="清空检索" ${ui.codex.query ? '' : 'hidden'}>${ic('close', 14)}</button>
            </div>
            <div class="codex-toolbar__right">
              <span class="codex-merge-tip">${ic('check', 13)} 勾选左侧幕目，可合并查看</span>
              <button class="toggle-pill" type="button" data-action="toggle-pinyin" aria-pressed="${ui.codex.hidePy ? 'false' : 'true'}" title="${ui.codex.hidePy ? '点击重新显示拼音' : '隐藏拼音后可点击汉字查看读音'}">
                <span class="toggle-pill__track" aria-hidden="true"><i></i></span>
                <span class="js-py-label">${ui.codex.hidePy ? '拼音已隐藏' : '显示拼音'}</span>
              </button>
            </div>
          </div>
          <div id="codexMergeBar" class="codex-merge-bar${ui.codex.selected.size ? '' : ' is-empty'}"${ui.codex.selected.size ? '' : ' hidden'}>${codexMergeBarTemplate()}</div>
          <div class="codex-layout">
            <nav class="codex-index" id="codexIndex" aria-label="按幕分类">${codexIndexTemplate()}</nav>
            <section class="codex-panel${ui.codex.hidePy ? ' is-hide-py' : ''}" id="codexPanel" data-tone="${selected.eraObj.tone}" aria-label="图鉴正文">${codexPanelTemplate()}</section>
          </div>
        </div>
      </section>`;
    setPageTitle('汉字图鉴');
    updateHeader();
    refreshCodexMergeBar();
    updateCodexPanel();
    codexSidebarActive(true);
    announce(`汉字图鉴已打开，当前为第 ${pad2(selected.chapter)} 幕「${selected.title}」，共 ${selected.codex.length} 个字。`);
  }

  /* ───────────────────────────── LEADERBOARD & RECORD ───────────────────────────── */

  function podiumCardTemplate(rec, place) {
    const isLast = Boolean(store.lastResult && rec.id === store.lastResult.id);
    return `
      <article class="podium-card" data-place="${place}">
        <div class="podium-card__head">
          <span class="podium-card__rank">${place}</span>
          <div class="podium-card__name">
            <span data-record-name="${rec.id}">${esc(displayName(rec.name))}</span>
            ${isLast ? '<span class="podium-card__tag">本次</span>' : ''}
          </div>
        </div>
        <div class="podium-card__score"><strong>${rec.totalScore}</strong><span>/ ${rec.maxScore}</span></div>
        <p class="podium-card__meta">
          <span>平均节余 <b>${fmtPct(rec.averageSaved)}</b></span>
          <span>总用时 <b>${fmtTime(rec.totalMs)}</b></span>
        </p>
        <button class="podium-card__btn" type="button" data-action="record" data-record-id="${rec.id}">查看成绩单 ${ic('chevron', 12)}</button>
      </article>`;
  }

  function boardAsideTemplate() {
    const records = store.leaderboard;
    return `
      <aside class="board-aside" aria-label="计分与榜单说明">
        <div class="score-rule">
          <h3>${ic('trophy', 18)}计分方式</h3>
          <span class="score-rule__formula">单幕得分 = (1 − 用时 ÷ 限时) × 100，向下取整。</span>
          <p><b>每节约 1% 的限时时间，得 1 分；超时记 0 分。</b>例如限时 02:00、实际用时 01:30，得 25 分。${EVENTS.length} 幕满分 ${STATS.maxScore} 分。</p>
          <p>正确率只作参考，不直接加减分。</p>
        </div>
        <div class="aside-card">
          <h3>${ic('info', 16)}本机榜说明</h3>
          <ul class="aside-list">
            <li><b>只记完整旅程：</b>走完全部 ${EVENTS.length} 幕、按 Enter 合上长卷，成绩才会入榜。</li>
            <li><b>最多保留 30 份：</b>按总分从高到低排列；同分时总用时更短者在前，仍相同则正确率更高者在前。</li>
            <li><b>只存在这台设备：</b>不上传，也不会同步到其他浏览器；清除浏览器数据会一并清除榜单。</li>
          </ul>
          <div class="aside-card__foot">
            ${
              store.activeRun
                ? `<button class="btn btn--primary btn--small" style="width:100%" type="button" data-action="continue-run">${ic('play', 13)} 继续当前长卷</button>`
                : `<button class="btn btn--primary btn--small" style="width:100%" type="button" data-action="new-run">${ic('spark', 13)} 展开新长卷</button>`
            }
          </div>
          ${
            records.length
              ? `<div class="aside-card__foot" style="border-top:0;padding-top:5px"><button class="btn btn--quiet" type="button" data-action="clear-board" style="width:100%;color:var(--terracotta-dark)">清空本机总分榜</button></div>`
              : ''
          }
        </div>
      </aside>`;
  }

  function renderLeaderboardScreen() {
    const records = sortRecords(store.leaderboard);
    let main = '';
    if (!records.length) {
      main = `
        <div class="board-main paper-card">
          <div class="board-empty">
            <span class="board-empty__art" aria-hidden="true">${ic('trophy', 46)}</span>
            <h2>榜上还空着</h2>
            <p>第一位执笔的旅人正等你落笔。走完三卷 ${EVENTS.length} 幕，在最后一幕按下 Enter，这卷文明史的总分就会写进这里。</p>
            <button class="btn btn--primary btn--large" type="button" data-action="new-run">${ic('play', 15)} 展开长卷 ${ic('arrow', 17)}</button>
          </div>
        </div>`;
    } else {
      const podiumOrder = records.length >= 3 ? [records[1], records[0], records[2]] : records.length === 2 ? [records[1], records[0]] : [records[0]];
      const podium = podiumOrder
        .map((rec) => {
          const place = records.indexOf(rec) + 1;
          return podiumCardTemplate(rec, place);
        })
        .join('');
      const rest = records.slice(3);
      let restBlock = '';
      if (rest.length) {
        const rows = rest
          .map((rec, idx) => {
            const rank = idx + 4;
            const isLast = Boolean(store.lastResult && rec.id === store.lastResult.id);
            return `<tr class="${isLast ? 'is-current' : ''}">
              <td><span class="board-rank">${rank}</span></td>
              <td><div class="board-person"><b data-record-name="${rec.id}">${esc(displayName(rec.name))}</b>${isLast ? '<span class="board-tag">本次</span>' : ''}</div></td>
              <td class="board-score">${rec.totalScore}</td>
              <td>${fmtPct(rec.averageSaved)}</td>
              <td>${fmtTime(rec.totalMs)}</td>
              <td class="board-date">${fmtDate(rec.completedAt)}</td>
              <td><button class="board-row-btn" type="button" data-action="record" data-record-id="${rec.id}">成绩单 ${ic('chevron', 12)}</button></td>
            </tr>`;
          })
          .join('');
        restBlock = `
          <div class="board-list-head">
            <h3>其余上榜旅程</h3>
            <span>第 4 — ${records.length} 名</span>
          </div>
          <div class="table-scroll">
            <table class="board-table">
              <thead><tr><th>名次</th><th>旅人</th><th>总分</th><th>平均节余</th><th>总用时</th><th>落成日期</th><th><span class="sr-only">成绩单</span></th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>`;
      } else {
        restBlock = `<p style="margin:14px 0 0;padding-top:12px;border-top:1px solid var(--line);color:var(--ink-mute);font-size:11.5px;text-align:center">以上是全部上榜旅程。再来一次，也许就能改写第一名。</p>`;
      }
      main = `
        <div class="board-main paper-card">
          <div class="board-main__head">
            <h2>本机总榜</h2>
            <p>同分时，总用时更短者在前</p>
          </div>
          <div class="podium" aria-label="前三名">${podium}</div>
          ${restBlock}
        </div>`;
    }
    const highest = records.length ? records[0].totalScore : '—';
    app.innerHTML = `
      <section class="inner-page board-page page">
        <div class="container">
          <header class="page-heading">
            <div class="page-heading__copy">
              <span class="eyebrow">LOCAL LEADERBOARD</span>
              <h1>总分榜</h1>
              <p class="page-heading__lead">每一份成绩，都来自一次完整的 ${EVENTS.length} 幕旅程。计分只看节约的时间；同分时，总用时更短者在前。这是保存在这台设备上的本机榜。</p>
            </div>
            <ul class="heading-stats" aria-label="榜单概览">
              <li class="heading-stat"><strong>${records.length}</strong><span>份上榜成绩</span></li>
              <li class="heading-stat"><strong>${highest}</strong><span>本机最高分</span></li>
              <li class="heading-stat"><strong>${STATS.maxScore}</strong><span>单轮满分</span></li>
            </ul>
          </header>
          <div class="board-layout">
            ${main}
            ${boardAsideTemplate()}
          </div>
        </div>
      </section>`;
    setPageTitle('总分榜');
    updateHeader();
    announce(`总分榜已打开，共 ${records.length} 份上榜成绩。`);
  }

  function findRecord(recordId) {
    const fromBoard = store.leaderboard.find((r) => r.id === recordId);
    if (fromBoard) return fromBoard;
    if (store.lastResult && store.lastResult.id === recordId) return store.lastResult;
    return null;
  }

  function openRecordDialog(recordId) {
    const record = findRecord(recordId);
    if (!record) return;
    const sorted = sortRecords(store.leaderboard);
    const rankIndex = sorted.findIndex((r) => r.id === record.id);
    const rank = rankIndex >= 0 ? rankIndex + 1 : null;
    const rows = ERAS.map((era) => {
      const eraEvents = record.events.filter((e) => e.era === era.id);
      if (!eraEvents.length) return '';
      const eraScore = sum(eraEvents, (e) => e.points);
      const body = eraEvents
        .map(
          (e) => `<tr>
            <td><b>${pad2(e.chapter)}</b> ${esc(e.title)}</td>
            <td>${fmtLimit(e.limitSec)}</td>
            <td>${fmtTime(e.elapsedMs)}</td>
            <td>${fmtPct(e.savedPct)}</td>
            <td>${e.points > 0 ? `<b>${e.points}</b>` : '<em>0</em>'}</td>
          </tr>`
        )
        .join('');
      return `<tr class="record-era-row" data-tone="${era.tone}">
          <td colspan="5">${era.volume} · ${era.name}
            <span style="float:right;font-family:var(--font-num);font-style:italic">${eraScore} / ${eraEvents.length * 100}</span>
          </td>
        </tr>${body}`;
    }).join('');
    recordDialogBody.innerHTML = `
      <button class="modal__close" type="button" data-close-dialog aria-label="关闭成绩单">${ic('close', 16)}</button>
      <span class="modal__eyebrow">SCORE SHEET</span>
      <div class="record-head">
        <div>
          <h2><span data-record-name="${record.id}">${esc(displayName(record.name))}</span>的文明长卷</h2>
          <p class="record-head__meta">落成于 ${fmtDateTime(record.completedAt)} · ${rank ? '本机第 ' + rank + ' 名' : '未进入本机榜前 ' + MAX_BOARD + ' 名'}</p>
        </div>
        <div class="record-head__score"><strong>${record.totalScore}</strong><span>/ ${record.maxScore} 分</span></div>
      </div>
      <div class="record-stats">
        <div class="record-stat"><span>总用时</span><b>${fmtTime(record.totalMs)}</b></div>
        <div class="record-stat"><span>平均节余</span><b>${fmtPct(record.averageSaved)}</b></div>
        <div class="record-stat"><span>落笔正确率</span><b>${fmtAcc(record.accuracy)}</b></div>
        <div class="record-stat"><span>错键</span><b>${record.totalErrors} 次</b></div>
      </div>
      <div class="table-scroll">
        <table class="record-table">
          <thead><tr><th>幕目</th><th>限时</th><th>用时</th><th>节余</th><th>得分</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="modal__actions">
        <button class="btn btn--ghost btn--small" type="button" data-close-dialog>合上成绩单</button>
      </div>`;
    openModal(recordDialog);
  }

  function clearLeaderboardFlow() {
    openConfirmDialog({
      title: '清空本机总分榜？',
      copy: '所有已保存的完整旅程成绩都会被删除，且无法恢复。上一回成绩单仍可从首页回看。',
      confirmLabel: '确认清空',
      danger: true,
      onConfirm: () => {
        store.leaderboard = [];
        saveStore();
        renderScreen({ scroll: false, focus: true });
        showToast('本机总分榜已清空。');
      }
    });
  }

  /* ───────────────────────────── RESULT ───────────────────────────── */

  function resultBoardPreviewTemplate(record, rank) {
    const sorted = sortRecords(store.leaderboard);
    const top = sorted.slice(0, 5);
    const inTop = top.some((r) => r.id === record.id);
    const items = top.map((r, i) => ({ rec: r, rank: i + 1, current: r.id === record.id }));
    if (!inTop) {
      if (top.length) items.push({ gap: true });
      items.push({ rec: record, rank: rank || null, current: true });
    }
    const rows = items
      .map((item) => {
        if (item.gap) return '<li class="result-board-row result-board-row--gap" aria-hidden="true">· · ·</li>';
        return `<li class="result-board-row${item.current ? ' is-current' : ''}">
          <span class="result-board-row__rank">${item.rank || '—'}</span>
          <span class="result-board-row__name" data-record-name="${item.rec.id}">${esc(displayName(item.rec.name))}</span>
          ${item.current ? '<span class="result-board-row__tag">本次</span>' : ''}
          <span class="result-board-row__score">${item.rec.totalScore}</span>
        </li>`;
      })
      .join('');
    return `
      <section class="result-board-card paper-card" aria-label="本机总分榜预览">
        <div class="result-board-card__head">
          <div>
            <h2>总分榜 · 本机</h2>
            <p>同分时，总用时更短者在前</p>
          </div>
          <span class="pill">${ic('trophy', 13)} 本机榜</span>
        </div>
        <ol class="result-board-list">${rows}</ol>
        <div class="result-board-card__foot">
          <span>${rank ? `本次成绩排第 ${rank} 名` : '本次成绩暂未上榜'}</span>
          <button class="link-btn" type="button" data-action="nav" data-screen="leaderboard">完整总分榜 ${ic('arrow', 13)}</button>
        </div>
      </section>`;
  }

  function resultEraBlockTemplate(era, record) {
    const eraEvents = record.events.filter((e) => e.era === era.id);
    if (!eraEvents.length) return '';
    const eraScore = sum(eraEvents, (e) => e.points);
    const eraTime = sum(eraEvents, (e) => e.elapsedMs);
    const eraAvg = mean(eraEvents, (e) => e.savedPct);
    const rows = eraEvents
      .map(
        (e) => `<li class="result-event${e.points === 0 ? ' is-zero' : ''}" title="限时 ${fmtLimit(e.limitSec)} · 正确率 ${fmtAcc(e.accuracy)}">
          <span class="result-event__no">${pad2(e.chapter)}</span>
          <span class="result-event__title">${esc(e.title)}</span>
          <span class="result-event__time">${fmtTime(e.elapsedMs)}</span>
          <span class="result-event__pts">${e.points > 0 ? '+' : ''}${e.points}</span>
        </li>`
      )
      .join('');
    return `
      <section class="result-era" data-tone="${era.tone}" aria-label="${era.name}成绩">
        <div class="result-era__head">
          <div>
            <span class="result-era__vol">${era.volume} · ${era.en}</span>
            <h3>${era.name}</h3>
          </div>
          <div class="result-era__score"><strong>${eraScore}</strong><span>/ ${eraEvents.length * 100}</span></div>
        </div>
        <p class="result-era__meta">${era.span} · ${eraEvents.length} 幕全部落笔</p>
        <ol class="result-event-list">${rows}</ol>
        <div class="result-era__foot">
          <span>本卷用时 <b>${fmtTime(eraTime)}</b></span>
          <span>平均节余 <b>${fmtPct(eraAvg)}</b></span>
        </div>
      </section>`;
  }

  function renderResultScreen() {
    const record = store.lastResult;
    if (!record) {
      app.innerHTML = `
        <section class="inner-page page">
          <div class="container">
            <div class="board-main paper-card" style="margin-top:34px">
              <div class="board-empty">
                <span class="board-empty__art" aria-hidden="true">${ic('book', 44)}</span>
                <h2>还没有合上的长卷</h2>
                <p>走完全部 ${EVENTS.length} 幕，按 Enter 合上最后一幕，这里就会出现你的成绩单与总分榜。</p>
                <button class="btn btn--primary btn--large" type="button" data-action="new-run">${ic('play', 15)} 展开长卷 ${ic('arrow', 17)}</button>
              </div>
            </div>
          </div>
        </section>`;
      setPageTitle('成绩单');
      updateHeader();
      return;
    }
    const sorted = sortRecords(store.leaderboard);
    const rankIndex = sorted.findIndex((r) => r.id === record.id);
    const rank = rankIndex >= 0 ? rankIndex + 1 : null;
    const eraBlocks = ERAS.map((era) => resultEraBlockTemplate(era, record)).join('');
    app.innerHTML = `
      <section class="inner-page result-page page">
        <div class="container">
          <header class="result-hero">
            <span class="eyebrow eyebrow--center">SCROLL COMPLETE</span>
            <h1>你把文明，重新写了一遍。</h1>
            <p>${EVENTS.length} 幕，从篝火旁的第一声故事，到我们共同面对的未来。<span data-record-name="${record.id}">${esc(displayName(record.name))}</span>，这卷长卷已经合上，而文明的故事仍在继续。</p>
          </header>
          <div class="result-grid">
            <section class="score-card" aria-label="本轮总分">
              <div class="score-card__top">
                <span class="eyebrow">FINAL SCORE</span>
                <span class="score-rank">${rank ? `${ic('trophy', 13)} 本机第 ${rank} 名` : '本机榜外'}</span>
              </div>
              <div class="score-total"><strong>${record.totalScore}</strong><span>/ ${record.maxScore}</span></div>
              <p class="score-card__line">每一分，都是你从时间里省下来的。平均每幕节约 ${fmtPct(record.averageSaved)}，落笔正确率 ${fmtAcc(record.accuracy)}。</p>
              <div class="score-stats">
                <div><span>总用时</span><b>${fmtTime(record.totalMs)}</b></div>
                <div><span>平均节余</span><b>${fmtPct(record.averageSaved)}</b></div>
                <div><span>落笔正确率</span><b>${fmtAcc(record.accuracy)}</b></div>
                <div><span>错键</span><b>${record.totalErrors} 次</b></div>
              </div>
              <div class="score-name">
                <label for="resultName">为这卷旅程题名</label>
                <div class="score-name__row">
                  <input id="resultName" type="text" maxlength="12" value="${esc(record.name)}" placeholder="无名旅人" autocomplete="off" spellcheck="false" aria-label="为这卷旅程题名">
                  <span>最多 12 个字符 · 题名会同步到本机榜</span>
                </div>
              </div>
            </section>
            <div class="result-side">
              ${resultBoardPreviewTemplate(record, rank)}
              <div class="result-note paper-card">
                <span class="eyebrow">HOW SCORE WORKS</span>
                <p><b>每节约 1% 的限时时间，得 1 分。</b>单幕得分 =（1 − 实际用时 ÷ 限时）× 100，向下取整；超时记 0 分。总分是全部 ${EVENTS.length} 幕得分之和，满分 ${record.maxScore}。</p>
              </div>
            </div>
          </div>
          <div class="result-sheets">${eraBlocks}</div>
          <div class="result-actions">
            <button class="btn btn--primary btn--large" type="button" data-action="new-run">${ic('rotate', 16)} 再展长卷</button>
            <button class="btn btn--ghost btn--large" type="button" data-action="nav" data-screen="leaderboard">${ic('trophy', 16)} 查看完整总分榜</button>
            <button class="btn btn--quiet" type="button" data-action="nav" data-screen="codex">打开汉字图鉴 ${ic('arrow', 14)}</button>
          </div>
        </div>
      </section>`;
    setPageTitle('长卷已成');
    updateHeader();
    announce(`长卷已成，总分 ${record.totalScore} 分，本机第 ${rank || '榜外'} 名。`);
  }

  function applyResultName(rawValue) {
    const rec = store.lastResult;
    if (!rec) return;
    const clean = String(rawValue == null ? '' : rawValue).replace(/[\r\n\t]/g, ' ').replace(/\s+/g, ' ').slice(0, 12);
    rec.name = clean.trim() === '' ? '' : clean;
    const boardRec = store.leaderboard.find((r) => r.id === rec.id);
    if (boardRec) boardRec.name = rec.name;
    saveStore();
    const display = displayName(rec.name);
    $$('[data-record-name="' + rec.id + '"]').forEach((el) => {
      el.textContent = display;
    });
  }

  function finalizeResultNameInput(input) {
    if (!input) return;
    let clean = String(input.value || '').replace(/[\r\n\t]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 12);
    if (!clean) clean = '无名旅人';
    input.value = clean;
    const rec = store.lastResult;
    if (rec) {
      rec.name = clean;
      const boardRec = store.leaderboard.find((r) => r.id === rec.id);
      if (boardRec) boardRec.name = clean;
      saveStore();
      $$('[data-record-name="' + rec.id + '"]').forEach((el) => {
        el.textContent = clean;
      });
    }
  }

  /* ───────────────────────────── screen dispatcher ───────────────────────────── */

  function renderScreen({ scroll = true, focus = true } = {}) {
    stopTicker();
    if (ui.screen === 'play') {
      if (!store.activeRun) {
        ui.screen = 'home';
        renderHomeScreen();
      } else {
        const run = store.activeRun;
        renderPlayScreen({ scroll, focus: focus && (run.phase === 'intro' || run.phase === 'done') });
        return;
      }
    } else if (ui.screen === 'codex') {
      renderCodexScreen();
    } else if (ui.screen === 'leaderboard') {
      renderLeaderboardScreen();
    } else if (ui.screen === 'result') {
      renderResultScreen();
    } else {
      ui.screen = 'home';
      renderHomeScreen();
    }
    if (scroll) scrollTopInstant();
    if (focus) safeFocusMain();
    syncMusic();
  }

  app.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    const keyBtn = target.closest('.key[data-key]');
    if (keyBtn) {
      if (ui.screen === 'play' && !pauseDialog.open) {
        handleLetter(keyBtn.dataset.key);
      }
      try {
        keyBtn.blur();
      } catch (err) {
        /* no-op */
      }
      return;
    }

    const actionEl = target.closest('[data-action]');
    if (!actionEl || actionEl.disabled) return;
    const action = actionEl.dataset.action;

    switch (action) {
      case 'open-howto':
        openHowtoDialog();
        break;
      case 'new-run':
        startNewRun(false);
        break;
      case 'continue-run':
        enterPlay();
        break;
      case 'open-result':
        goToScreen('result');
        break;
      case 'begin-typing':
        startTyping();
        break;
      case 'next-event':
        advanceAfterDone();
        break;
      case 'pause':
        pauseIfTyping(true);
        break;
      case 'nav':
        goToScreen(actionEl.dataset.screen || 'home');
        break;
      case 'codex-event':
        selectCodexEvent(actionEl.dataset.eventId);
        break;
      case 'clear-search':
        clearCodexSearch(true);
        break;
      case 'toggle-pinyin':
        toggleCodexPinyin();
        break;
      case 'char':
        openCharDetail(actionEl.dataset.eventId, actionEl.dataset.char);
        break;
      case 'record':
        openRecordDialog(actionEl.dataset.recordId);
        break;
      case 'clear-board':
        clearLeaderboardFlow();
        break;
      case 'toggle-music':
        toggleMusicPreference();
        break;
      case 'merged-char':
        openMergedCharDetail(actionEl.dataset.char);
        break;
      case 'codex-merge-view':
        enterCodexMergeView();
        break;
      case 'codex-exit-merge':
        exitCodexMergeView();
        break;
      case 'codex-clear-selection':
        clearCodexSelection();
        break;
      case 'codex-select-all':
        selectAllCodexEvents();
        break;
      default:
        break;
    }
    if (e.detail > 0 && actionEl instanceof HTMLElement && typeof actionEl.blur === 'function') {
      actionEl.blur();
    }
  });

  app.addEventListener('input', (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    if (t.id === 'codexSearch') {
      ui.codex.query = t.value || '';
      const clear = $('.search-box__clear');
      if (clear) clear.hidden = !ui.codex.query;
      updateCodexPanel();
    } else if (t.id === 'resultName') {
      applyResultName(t.value);
    }
  });

  app.addEventListener('focusout', (e) => {
    const t = e.target;
    if (t instanceof HTMLElement && t.id === 'resultName') {
      finalizeResultNameInput(t);
    }
  });

  app.addEventListener('change', (e) => {
    const t = e.target;
    if (t instanceof HTMLInputElement && t.dataset.codexCheck) {
      toggleCodexSelection(t.dataset.codexCheck, t.checked);
    }
  });

  app.addEventListener('scroll', (e) => {
    const t = e.target;
    if (t instanceof HTMLElement && t.id === 'storyText') updateStoryFade();
  }, true);

  /* ───────────────────────────── global keyboard ───────────────────────────── */

  function isTypingField(target) {
    if (!(target instanceof Element)) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  function isNativeActivationTarget(target) {
    if (!(target instanceof Element)) return false;
    return Boolean(target.closest('button, a[href], input, textarea, select, [role="button"]'));
  }

  window.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]')) return;
    if (ui.screen !== 'play') return;
    const run = store.activeRun;
    if (!run) return;
    const target = e.target;
    if (isTypingField(target)) return;

    if (e.isComposing || e.keyCode === 229 || e.key === 'Process' || e.key === 'Unidentified') {
      if (run.phase === 'typing') {
        e.preventDefault();
        noticeIME();
      }
      return;
    }

    if (run.phase === 'intro') {
      if (e.key === 'Enter') {
        if (e.repeat) return;
        if (isNativeActivationTarget(target)) return;
        e.preventDefault();
        startTyping();
      }
      return;
    }

    if (run.phase === 'typing') {
      if (e.key === 'Escape') {
        e.preventDefault();
        pauseIfTyping(true);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Tab') return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        return;
      }
      if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
        e.preventDefault();
        if (e.repeat) return;
        handleLetter(e.key);
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        // Space and Enter must not scroll or trigger focused page chrome while typing.
        if (!isNativeActivationTarget(target)) e.preventDefault();
        return;
      }
      return;
    }

    if (run.phase === 'done') {
      if (e.key === 'Enter') {
        if (e.repeat) return;
        if (isNativeActivationTarget(target)) return;
        e.preventDefault();
        advanceAfterDone();
      }
      return;
    }
  });

  /* ───────────────────────────── boot ───────────────────────────── */

  ui.codex.hidePy = !store.prefs.showCodexPinyin;
  Music.setVolume(store.prefs.musicVolume);
  ui.screen = 'home';
  updateSoundButton();
  updateMusicButton();
  updateHeader();
  renderHomeScreen();
  syncMusic();
  restoreCustomMusic().then((count) => {
    if (count > 0) updatePauseMusicUi();
  });
  // The first screen should not scroll or steal focus after a reload.
  window.scrollTo(0, 0);

  // A tiny debugging / test surface that does not affect normal play.
  window.__ZILI__ = {
    get store() {
      return store;
    },
    get ui() {
      return ui;
    },
    events: EVENTS,
    music: Music,
    musicTracks: MUSIC_TRACKS,
    renderScreen,
    goToScreen
  };
})();
