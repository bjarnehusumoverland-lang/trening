/* Driv – Husplanen: ekstraoppgave, rutiner, ukeplan for vask, vedlikehold og boligen. */
(function () {
  const { esc, $, $$ } = UI;
  const S = () => Store.S;

  function weekExtras() {
    const ws = D.weekStart(D.today()); const H = S().house;
    return Array.from({ length: 7 }, (_, i) => { const d = D.add(ws, i); const idx = E.extraIndex(d); return { d, i: idx, n: DATA.EXTRA[idx].n, done: !!(H.extraLog[d] && H.extraLog[d].done) }; });
  }

  // Det som ble gjort hjemme en dag i tillegg til dagens lille ting: bonusrunder, vedlikehold og sesongsteg.
  const ALSO = { clean: 'bonus', maint: 'vedlikehold', sesong: 'sesong' };
  function alsoDone(d) {
    const seen = new Set(); const rows = [];
    S().ledger.filter(e => e.d === d && ALSO[e.k] && !/^ssf:/.test(e.ref || '')).sort((a, b) => a.ts - b.ts).forEach(e => {
      const n = App.doneName(e); const key = e.k + ':' + n; if (seen.has(key)) return; seen.add(key);
      rows.push(`<div class="li also-day"><span class="day-sp"></span><span class="grow t">${esc(n)}<span class="also-tag">${ALSO[e.k]}</span></span><span style="color:var(--mose)">${ic('check')}</span></div>`);
    });
    return rows.join('');
  }
  const subnav = () => { const n = Shop.open().length; return `<div class="subnav"><div class="seg big">${[['plan', 'Husplanen'], ['shop', 'Handleliste']].map(([k, nm]) => `<button class="${App.sub.hjem === k ? 'on' : ''}" data-a="go" data-tab="hjem" data-sub="${k}">${nm}${k === 'shop' ? `<span class="count num">${n || ''}</span>` : ''}</button>`).join('')}</div></div>`; };

  Views.hjem = () => {
    if (App.sub.hjem === 'shop') {
      return `<header class="top"><div><h1 class="display">Handleliste</h1></div><button class="avatar" data-a="shopShare" aria-label="Del lista">${ic('upload')}</button></header>
        ${subnav()}${Shop.view()}`;
    }
    const s = S(); const H = s.house; const t = D.today(); const dw = D.dow(t);
    const days = E.weekPlan();
    const ex = weekExtras();
    const maint = E.maintList(); const due = maint.filter(m => m.over); const later = maint.filter(m => !m.over);
    const rl = H.routineLog[t] || [];
    const cleanRow = it => `<button class="li tap ${it.done ? 'done' : ''}" data-a="clean" data-key="${it.key}" style="width:100%;text-align:left"><span class="ck ${it.done ? 'on' : ''}">${ic('check')}</span><span class="grow"><span class="t" style="display:block">${esc(it.name)}</span><span class="s">${esc(it.room.name)} · ${it.min} min${it.day != null ? ' · fast dag' : ''}</span></span></button>`;
    const counts = {}; H.rooms.forEach(r => counts[r.type] = (counts[r.type] || 0) + 1);
    const dueRow = m => `<div class="li"><span class="grow"><span class="t" style="display:block">${esc(m.n)}</span><span class="s">${m.last ? 'Sist ' + D.rel(m.last) : 'Ikke registrert ennå'} · hver ${m.d >= 180 ? 'sjette måned' : m.d >= 90 ? 'tredje måned' : m.d >= 28 ? 'måned' : 'uke'}</span></span><button class="icon-btn sm" data-a="tips" data-kind="maint" data-key="${m.id}" aria-label="Tips og utstyr: ${esc(m.n)}">${ic('info')}</button><button class="btn soft small" data-a="maint" data-id="${m.id}">Gjort</button></div>`;
    const laterRow = m => `<div class="li"><span class="grow"><span class="t" style="display:block;font-weight:500">${esc(m.n)}</span><span class="s">Om ${m.left} ${m.left === 1 ? 'dag' : 'dager'}</span></span><button class="link-btn" data-a="maintUndo" data-id="${m.id}">Angre</button></div>`;
    return `<header class="top"><div><div class="eyebrow">Uke ${D.weekNo(t)}</div><h1 class="display">Husplanen</h1></div><button class="avatar" data-a="houseSetup" aria-label="Min bolig">${ic('house')}</button></header>
      ${subnav()}
      ${(n => n.length ? `<button class="season-hint" data-a="go" data-tab="hjem" data-sub="shop">${ic(Shop.seasonIcon())}<span class="grow">Lurt å kjøpe nå: <b>${esc(n[0].n.toLowerCase())}</b>${n.length > 1 ? ' og ' + (n.length - 1) + ' til' : ''}</span>${ic('chev')}</button>` : '')(Shop.seasonNow())}
      ${(() => {
        // Alt som er gjort hjemme denne uka, talt på samme måte som «Hele uka» og «Se hva du har gjort».
        const ws = D.weekStart(t); const led = S().ledger.filter(e => e.d >= ws && e.d <= t);
        const c = k => led.filter(e => e.k === k).length;
        const small = c('extra'), bonus = c('clean'), vedl = c('maint'), steg = led.filter(e => e.k === 'sesong' && /^ss:/.test(e.ref || '')).length;
        const total = small + bonus + vedl + steg;
        const days = new Set(led.filter(e => ['extra', 'clean', 'maint', 'sesong'].includes(e.k)).map(e => e.d)).size;
        const parts = [small ? (small === 1 ? 'én liten ting' : small + ' små ting') : '', bonus ? (bonus === 1 ? 'én bonusrunde' : bonus + ' bonusrunder') : '', vedl ? (vedl === 1 ? 'ett vedlikehold' : vedl + ' vedlikehold') : '', steg ? (steg === 1 ? 'ett sesongsteg' : steg + ' sesongsteg') : ''].filter(Boolean);
        const sub = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' og ' + parts[parts.length - 1] : parts[0] || '';
        return `<section class="card"><button class="flex week-btn" data-a="homeWeek" style="width:100%;text-align:left"><div style="position:relative">${UI.ring(days / 7, 74, 8, 'mose-ring')}<div style="position:absolute;inset:0;display:grid;place-items:center;font-weight:700;font-size:1.15rem" class="num">${total}</div></div>
        <div class="grow"><div class="eyebrow">Denne uka</div><div style="font-family:var(--display);font-size:1.25rem;line-height:1.3;margin-top:2px">${total === 0 ? 'Ingenting ennå' : total === 1 ? 'Én ting gjort hjemme' : total + ' ting gjort hjemme'}</div><div class="faint" style="font-size:.86rem">${total ? sub.charAt(0).toUpperCase() + sub.slice(1) + (days > 1 ? ', fordelt på ' + days + ' dager.' : '.') : 'Én liten ting om dagen holder. Resten er bonus.'}</div><div class="tip-link" style="margin-top:2px">Se hva du har gjort ${ic('chev')}</div></div></button></section>`;
      })()}

      <div class="section-h"><h2>I dag</h2></div>
      ${App.smallThing({ home: true })}
      ${(() => { return `
        <section class="card card-tight"><div class="list"><div class="sub-lbl">Hele uka</div>${ex.map((x, i) => `<button class="li tap ${x.done ? 'done' : ''}" data-a="tips" data-kind="extra" data-key="${x.i}" style="width:100%;text-align:left;min-height:44px;padding:8px 2px;${i < dw && !x.done ? 'opacity:.55' : ''}"><span class="faint" style="width:24px;font-size:.84rem;font-weight:600;${i === dw ? 'color:var(--blekk)' : ''}">${D.DAYS_S[i]}</span><span class="grow t" style="font-weight:${i === dw ? 600 : 400};font-size:.94rem">${esc(x.n)}</span>${x.done ? `<span style="color:var(--mose)">${ic('check')}</span>` : `<span class="faint">${ic('info')}</span>`}</button>${alsoDone(x.d)}`).join('')}</div></section>`; })()}

      <div class="section-h"><h2>Daglige rutiner</h2><button class="link" data-a="editRoutines">Endre</button></div>
      <section class="card card-tight"><div class="list">${H.routines.map(r => { const on = rl.includes(r.id); return `<button class="li tap slim ${on ? 'on' : ''}" data-a="routine" data-id="${r.id}" style="width:100%;text-align:left"><span class="ck ${on ? 'on' : ''}">${ic('check')}</span><span class="grow t">${esc(r.n)}</span></button>`; }).join('')}</div></section>

      <div class="section-h"><h2>Vaskelista</h2>${H.setup ? '<button class="link" data-a="houseSetup">Rom og oppgaver</button>' : ''}</div>
      ${days ? (() => {
        const q = E.houseQueue(); const done = E.houseDoneWeek();
        const tag = it => it.day != null ? ' · fast ' + D.DAYS[it.day] : '';
        const row = it => `<div class="li shop-row ${it.done ? 'done' : ''}"><button class="shop-main" data-a="clean" data-key="${it.key}"><span class="ck ${it.done ? 'on' : ''}">${ic('check')}</span><span class="grow"><span class="t">${esc(it.name)}</span><span class="s">${esc(it.room.name)} · ${it.min} min${tag(it)}</span></span></button><button class="icon-btn sm" data-a="tips" data-kind="clean" data-key="${it.task}" data-sub="${esc(it.room.name)} · ca. ${it.min} min" aria-label="Tips og utstyr: ${esc(it.name)}">${ic('info')}</button></div>`;
        return `<p class="muted" style="font-size:.9rem;margin:-2px 4px 10px">Ingen frist per dag. Ta én når det passer, eller som bonus etter dagens lille ting.</p>
          <section class="card card-tight">${q.length ? `<div class="list">${q.slice(0, 4).map(row).join('')}</div>` : '<p class="empty">Alt på lista er gjort denne uka.</p>'}
          ${q.length > 4 ? `<details class="more"><summary class="tune-btn">Vis resten av lista ${ic('down')}</summary><div class="list">${q.slice(4).map(row).join('')}</div></details>` : ''}
          ${done.length ? `<details class="more"><summary class="tune-btn">Gjort denne uka (${done.length}) ${ic('down')}</summary><div class="list">${done.map(row).join('')}</div></details>` : ''}</section>`;
      })() : `<section class="card"><p class="muted">Fortell appen hvilke rom du har. Da lager den en vaskeliste for uka, uten vaskehjelp, og foreslår én oppgave om gangen.</p><button class="btn glo block mt2" data-a="houseSetup">${ic('house')} Sett opp boligen</button></section>`}

      ${Sesong.section()}

      <div class="section-h"><h2>Vedlikehold</h2></div>
      <section class="card card-tight">${due.length ? `<p class="faint" style="font-size:.86rem;padding:2px 2px 6px">Ta det når det passer. Her er de to neste.</p><div class="list">${due.slice(0, 2).map(dueRow).join('')}</div>${due.length > 2 ? `<details class="more"><summary class="tune-btn">Vis resten ${ic('down')}</summary><div class="list">${due.slice(2).map(dueRow).join('')}</div></details>` : ''}` : '<p class="empty">Alt vedlikehold er à jour.</p>'}
        ${later.length ? `<details class="more"><summary class="tune-btn">Kommer senere (${later.length}) ${ic('down')}</summary><div class="list">${later.map(laterRow).join('')}</div></details>` : ''}</section>

      <div class="section-h"><h2>Min bolig</h2><button class="link" data-a="houseSetup">Endre</button></div>
      <section class="card card-tight">${H.setup ? `<div class="chips">${Object.keys(counts).map(k => `<span class="pill">${counts[k]} ${esc(DATA.ROOMS[k].n.toLowerCase())}</span>`).join('')}</div>` : '<p class="faint">Ikke satt opp ennå.</p>'}</section>`;
  };

  // Alt som er gjort hjemme denne uka, dag for dag. Bare dager med noe i, så det aldri blir en liste over det du ikke gjorde.
  const HOME = ['extra', 'clean', 'maint', 'sesong', 'routine'];
  A.homeWeek = () => {
    const t = D.today(); const ws = D.weekStart(t);
    const days = [];
    for (let d = t; d >= ws; d = D.add(d, -1)) {
      const es = S().ledger.filter(e => e.d === d && HOME.includes(e.k)).sort((a, b) => a.ts - b.ts);
      if (es.length) days.push({ d, gs: App.doneGroups(es, false).sort((a, b) => HOME.indexOf(a.k) - HOME.indexOf(b.k)) });
    }
    const hm = S().ledger.filter(e => e.d >= ws && HOME.includes(e.k)).reduce((a, e) => a + e.hm, 0);
    UI.sheet({
      title: 'Denne uka hjemme',
      body: days.length ? `<p class="muted">${hm ? '+' + hm + ' høydemeter fra hjemmet denne uka.' : ''}</p>
        ${days.map(x => `<div class="lbl tips-lbl">${x.d === t ? 'I dag' : x.d === D.add(t, -1) ? 'I går' : D.pretty(x.d).replace(/^./, c => c.toUpperCase())}</div><div class="list">${x.gs.map(g => App.doneRow(g, false)).join('')}</div>`).join('')}`
        : '<p class="muted">Ingenting registrert hjemme ennå denne uka. Én liten ting om dagen holder.</p>',
    });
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
