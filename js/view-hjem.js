/* Driv – Husplanen: ekstraoppgave, rutiner, ukeplan for vask, vedlikehold og boligen. */
(function () {
  const { esc, $, $$ } = UI;
  const S = () => Store.S;

  function weekExtras() {
    const ws = D.weekStart(D.today()); const H = S().house;
    return Array.from({ length: 7 }, (_, i) => { const d = D.add(ws, i); const idx = E.extraIndex(d); return { d, i: idx, n: DATA.EXTRA[idx].n, done: !!(H.extraLog[d] && H.extraLog[d].done) }; });
  }

  Views.hjem = () => {
    const s = S(); const H = s.house; const t = D.today(); const dw = D.dow(t);
    const days = E.weekPlan();
    const ex = weekExtras();
    const planned = days ? days.reduce((a, d) => a + d.length, 0) : 0;
    const doneClean = days ? days.reduce((a, d) => a + d.filter(x => x.done).length, 0) : 0;
    const doneExtra = ex.filter(x => x.done).length;
    const f = (doneClean + doneExtra) / Math.max(1, planned + 7);
    const maint = E.maintList(); const due = maint.filter(m => m.over); const later = maint.filter(m => !m.over);
    const rl = H.routineLog[t] || [];
    const cleanRow = it => `<button class="li tap ${it.done ? 'done' : ''}" data-a="clean" data-key="${it.key}" style="width:100%;text-align:left"><span class="ck ${it.done ? 'on' : ''}">${ic('check')}</span><span class="grow"><span class="t" style="display:block">${esc(it.name)}</span><span class="s">${esc(it.room.name)} · ${it.min} min${it.day != null ? ' · fast dag' : ''}</span></span></button>`;
    const counts = {}; H.rooms.forEach(r => counts[r.type] = (counts[r.type] || 0) + 1);
    return `<header class="top"><div><div class="eyebrow">Hjem · uke ${D.weekNo(t)}</div><h1 class="display">Husplanen</h1></div><button class="avatar" data-a="houseSetup" aria-label="Min bolig">${ic('house')}</button></header>
      <section class="card"><div class="flex"><div style="position:relative">${UI.ring(f, 74, 8, 'mose-ring')}<div style="position:absolute;inset:0;display:grid;place-items:center;font-weight:700" class="num">${Math.round(f * 100)}%</div></div>
        <div class="grow"><div class="eyebrow">Denne uka</div><div style="font-family:var(--display);font-size:1.2rem;line-height:1.3;margin-top:2px">${doneClean + doneExtra} av ${planned + 7} oppgaver</div><div class="faint" style="font-size:.86rem">Litt hver dag, så slipper du storrengjøring i helgene.</div></div></div></section>

      <div class="section-h"><h2>Dagens ekstraoppgave</h2></div>
      ${(() => { const today = ex[dw]; const n = E.extrasDone(); const next = [7, 14, 28, 56].find(x => x > n); return `<section class="card extra ${today.done ? 'done' : ''}">
        <div class="flex space"><span class="eyebrow">Ca. 10 minutter · +${DATA.HM.extra} hm</span>${today.done ? `<span class="pill mose">${ic('check')} Gjort</span>` : ''}</div>
        <h3>${esc(today.n)}</h3>
        <div class="progress-mini mt"><div class="bar"><i style="width:${next ? n / next * 100 : 100}%"></i></div><span>${n} gjort totalt${next ? ' · neste merke ved ' + next : ''}</span></div>
        <div class="btn-row">${today.done ? `<button class="btn ghost small" data-a="houseExtra">Angre</button>` : `<button class="btn mose" data-a="houseExtra">${ic('check')} Gjort</button><button class="btn soft" data-a="extraSwap">${ic('swap')} Bytt</button>`}</div>
        ${today.done ? '' : `<button class="ig-hint" data-a="igang" data-kind="extra">${ic('sparkle')}<span>Står det stille? <b>Hjelp meg i gang</b></span></button>`}</section>
        <section class="card card-tight"><div class="eyebrow" style="margin:2px 0 4px">Ukas ekstraoppgaver</div><div class="list">${ex.map((x, i) => `<div class="li ${x.done ? 'done' : ''}" style="min-height:46px;padding:8px 2px"><span class="pill ${i === dw ? 'mose' : ''}" style="min-width:34px;justify-content:center">${D.DAYS_S[i]}</span><span class="grow t" style="font-weight:${i === dw ? 600 : 500};font-size:.94rem">${esc(x.n)}</span>${x.done ? `<span style="color:var(--mose)">${ic('check')}</span>` : ''}</div>`).join('')}</div></section>`; })()}

      <div class="section-h"><h2>Daglige rutiner</h2><button class="link" data-a="editRoutines">Endre</button></div>
      <section class="card card-tight"><div class="routines">${H.routines.map(r => { const on = rl.includes(r.id); return `<button class="rt ${on ? 'on' : ''}" data-a="routine" data-id="${r.id}"><span class="ck ${on ? 'on' : ''}">${ic('check')}</span>${esc(r.n)}</button>`; }).join('')}</div></section>

      <div class="section-h"><h2>Vaskeplan</h2>${H.setup ? '<button class="link" data-a="houseSetup">Rom og oppgaver</button>' : ''}</div>
      ${days ? days.map((list, i) => {
        const d = D.add(D.weekStart(t), i); const isT = i === dw; const done = list.filter(x => x.done).length; const mins = list.reduce((a, x) => a + x.min, 0);
        return `<div class="day-block ${isT ? 'today' : ''}"><div class="dh"><span>${D.DAYS[i][0].toUpperCase() + D.DAYS[i].slice(1)}${isT ? ' · i dag' : ''}</span><small>${list.length ? (done === list.length ? 'Ferdig ✓' : 'ca. ' + mins + ' min') : 'Fri'}</small></div>${list.length ? `<section class="card card-tight" style="${i < dw && done === list.length ? 'opacity:.6' : ''}"><div class="list">${list.map(cleanRow).join('')}</div></section>` : ''}</div>`;
      }).join('') : `<section class="card"><p class="muted">Fortell appen hvilke rom du har. Da lager den en vaskeplan som fordeler støvsuging, gulvvask, bad og sengetøy jevnt utover uka, uten vaskehjelp.</p><button class="btn glo block mt2" data-a="houseSetup">${ic('house')} Sett opp boligen</button></section>`}

      <div class="section-h"><h2>Vedlikehold</h2><span class="faint" style="font-weight:600">${due.length} nå</span></div>
      <section class="card card-tight">${due.length ? `<div class="list">${due.map(m => `<div class="li"><span class="grow"><span class="t" style="display:block">${esc(m.n)}</span><span class="s">${m.last ? 'Sist ' + D.rel(m.last) : 'Ikke registrert ennå'} · hver ${m.d >= 180 ? 'sjette måned' : m.d >= 90 ? 'tredje måned' : m.d >= 28 ? 'måned' : 'uke'}</span></span><button class="btn soft small" data-a="maint" data-id="${m.id}">Gjort</button></div>`).join('')}</div>` : '<p class="empty">Alt vedlikehold er à jour.</p>'}
        ${later.length ? `<details class="mt"><summary class="link-btn" style="cursor:pointer">Kommer senere (${later.length})</summary><div class="list mt">${later.map(m => `<div class="li"><span class="grow"><span class="t" style="display:block;font-weight:500">${esc(m.n)}</span><span class="s">Om ${m.left} ${m.left === 1 ? 'dag' : 'dager'}</span></span><button class="link-btn" data-a="maintUndo" data-id="${m.id}">Angre</button></div>`).join('')}</div></details>` : ''}</section>

      <div class="section-h"><h2>Min bolig</h2><button class="link" data-a="houseSetup">Endre</button></div>
      <section class="card card-tight">${H.setup ? `<div class="chips">${Object.keys(counts).map(k => `<span class="pill mose">${counts[k]} ${esc(DATA.ROOMS[k].n.toLowerCase())}</span>`).join('')}</div>` : '<p class="faint">Ikke satt opp ennå.</p>'}</section>`;
  };

  A.maint = el => {
    const id = el.dataset.id; const H = S().house; const t = D.today();
    H.maintPrev = H.maintPrev || {}; if (H.maintLog[id]) H.maintPrev[id] = H.maintLog[id];
    H.maintLog[id] = t; Reward.give('maint', DATA.HM.maint, 'maint:' + id + ':' + t, '', { el });
    UI.sound.chime(); UI.toast('Vedlikehold gjort. Det holder seg lenge.', { icon: 'home', hm: DATA.HM.maint }); App.render();
  };
  A.maintUndo = el => {
    const id = el.dataset.id; const H = S().house; const last = H.maintLog[id];
    Store.revoke('maint:' + id + ':' + last);
    if (H.maintPrev && H.maintPrev[id]) H.maintLog[id] = H.maintPrev[id]; else delete H.maintLog[id];
    Store.save(); App.render();
  };

  A.editRoutines = () => {
    const H = S().house;
    const sh = UI.sheet({ title: 'Daglige rutiner', body: '' });
    const draw = () => {
      sh.set(`<p class="muted">Små ting du gjør hver dag. Hver gir ${DATA.HM.routine} hm.</p>${H.routines.map(r => `<div class="setting"><input class="input" style="min-height:44px" data-rn="${r.id}" value="${esc(r.n)}"><button class="icon-btn" data-rd="${r.id}" aria-label="Slett">${ic('trash')}</button></div>`).join('')}<button class="btn soft small mt" data-x="add">${ic('plus')} Ny rutine</button>`);
      $$('[data-rn]', sh.el).forEach(i => i.addEventListener('change', () => { const r = H.routines.find(x => x.id === i.dataset.rn); r.n = i.value.trim() || r.n; Store.save(); App.render(); }));
      $$('[data-rd]', sh.el).forEach(b => b.onclick = () => { H.routines = H.routines.filter(x => x.id !== b.dataset.rd); Store.save(); draw(); App.render(); });
      sh.el.querySelector('[data-x=add]').onclick = () => { H.routines.push({ id: uid(), n: 'Ny rutine' }); Store.save(); draw(); App.render(); };
    };
    draw();
  };

  // ---------- boligen ----------
  function newRoom(type, k, total) {
    const def = DATA.ROOMS[type]; const tasks = {};
    Object.keys(DATA.CLEAN).forEach(c => { tasks[c] = { on: !!def.tasks[c], f: def.tasks[c] || 'w', day: null }; });
    return { id: uid(), type, name: def.n + (total > 1 ? ' ' + (k + 1) : ''), tasks };
  }
  function applyCounts(counts) {
    const H = S().house; const out = [];
    Object.keys(DATA.ROOMS).forEach(type => {
      const want = counts[type] || 0; const have = H.rooms.filter(r => r.type === type);
      for (let k = 0; k < want; k++) out.push(have[k] || newRoom(type, k, want));
    });
    H.rooms = out;
  }
  App.applyRoomCounts = applyCounts;

  A.houseSetup = () => {
    const H = S().house;
    const counts = {}; if (H.setup) H.rooms.forEach(r => counts[r.type] = (counts[r.type] || 0) + 1); else Object.assign(counts, DATA.DEFAULT_ROOMS);
    let step = H.setup ? 2 : 1;
    const sh = UI.sheet({ title: 'Min bolig', body: '' });
    const draw = () => {
      if (step === 1) {
        sh.set(`<p class="muted">Hvor mange rom av hver type har du? Planen tilpasses rommene, og alt gjør du selv.</p>
          <div class="mt">${Object.keys(DATA.ROOMS).map(k => `<div class="room-row"><span style="font-weight:600">${esc(DATA.ROOMS[k].n)}</span>${UI.stepper('room_' + k, counts[k] || 0, { min: 0, max: 8 })}</div>`).join('')}</div>
          <button class="btn glo block mt2" data-x="next">Videre</button>`);
        Object.keys(DATA.ROOMS).forEach(k => { onStep['room_' + k] = v => { counts[k] = v; }; });
        sh.el.querySelector('[data-x=next]').onclick = () => { applyCounts(counts); step = 2; draw(); sh.el.scrollTop = 0; };
        return;
      }
      sh.set(`<p class="muted">Velg hvilke oppgaver som gjelder hvert rom, hvor ofte, og om de skal ha fast dag. «Automatisk» fordeler jevnt utover uka.</p>
        ${H.rooms.map(r => `<details class="room-card"><summary><span>${esc(r.name)}</span><span class="faint" style="font-size:.84rem;font-weight:500">${Object.values(r.tasks).filter(x => x.on).length} oppgaver ${ic('down')}</span></summary>
          <div class="field" style="margin-top:10px"><input class="input" data-rname="${r.id}" value="${esc(r.name)}" aria-label="Navn på rommet"></div>
          ${Object.keys(DATA.CLEAN).map(c => { const cfg = r.tasks[c] || { on: false, f: 'w', day: null }; return `<div class="task-cfg"><button class="switch ${cfg.on ? 'on' : ''}" data-tsw="${r.id}:${c}" aria-label="${esc(DATA.CLEAN[c].n)}"></button><div><div style="font-weight:600">${esc(DATA.CLEAN[c].n)}</div>${cfg.on ? `<div class="sel mt" style="margin-top:6px"><select data-tf="${r.id}:${c}" aria-label="Hvor ofte">${Object.entries(DATA.FREQ).map(([k, v]) => `<option value="${k}" ${cfg.f === k ? 'selected' : ''}>${v.n}</option>`).join('')}</select><select data-td="${r.id}:${c}" aria-label="Dag"><option value="">Automatisk</option>${D.DAYS.map((d, i) => `<option value="${i}" ${cfg.day === i ? 'selected' : ''}>${d[0].toUpperCase() + d.slice(1)}</option>`).join('')}</select></div>` : ''}</div></div>`; }).join('')}
        </details>`).join('')}
        <div class="btn-row"><button class="btn soft" data-x="counts">Antall rom</button><button class="btn glo" data-x="save">Lagre planen</button></div>`);
      const find = s => { const [rid, c] = s.split(':'); const r = H.rooms.find(x => x.id === rid); r.tasks[c] = r.tasks[c] || { on: false, f: 'w', day: null }; return r.tasks[c]; };
      $$('[data-rname]', sh.el).forEach(i => i.addEventListener('change', () => { const r = H.rooms.find(x => x.id === i.dataset.rname); r.name = i.value.trim() || r.name; }));
      $$('[data-tsw]', sh.el).forEach(b => b.onclick = () => { const cfg = find(b.dataset.tsw); cfg.on = !cfg.on; const open = b.closest('details'); draw(); const d = sh.el.querySelectorAll('details')[[...H.rooms].findIndex(r => r.id === b.dataset.tsw.split(':')[0])]; if (open && d) d.open = true; });
      $$('[data-tf]', sh.el).forEach(s => s.onchange = () => { find(s.dataset.tf).f = s.value; });
      $$('[data-td]', sh.el).forEach(s => s.onchange = () => { find(s.dataset.td).day = s.value === '' ? null : +s.value; });
      sh.el.querySelector('[data-x=counts]').onclick = () => { step = 1; draw(); };
      sh.el.querySelector('[data-x=save]').onclick = () => {
        const first = !H.setup; H.setup = true; if (first) { H.setupWeek = D.weekStart(D.today()); H.setupDate = D.today(); }
        delete H.weekPlan[D.weekStart(D.today())];
        Store.save(true); sh.close(); App.render();
        UI.toast(first ? 'Vaskeplanen er laget. Den fordeler alt jevnt utover uka.' : 'Planen er oppdatert.', { icon: 'house' });
      };
    };
    draw();
  };
})();
