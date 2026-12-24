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
    const chips = evs
      .map((ev) => `<span class="merge-chip" data-tone="${ev.eraObj.tone}"><i>${pad2(ev.chapter)}</i>${esc(ev.title)}</span>`)
      .join('');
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
      <div class="merged-event-chips" aria-label="已合并的幕目">${chips}</div>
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
