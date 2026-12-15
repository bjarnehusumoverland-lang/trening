/* Driv – I dag: fjellheimen, dagens forslag, hurtiglogging, vaner og hjemmet. */
(function () {
  const { esc } = UI;
  const S = () => Store.S;

  function opts() {
    const p = S().profile;
    p.sugOpts = p.sugOpts || { len: 'lang', place: 'gym', equip: 'db', kind: 'auto' };
    return p.sugOpts;
  }
  function suggestion() {
    if (!App.sug) { const o = opts(); App.sug = E.suggest({ len: o.len, place: o.place, equip: o.place === 'gym' ? 'full' : o.equip, kind: o.kind }); }
    return App.sug;
  }
  App.suggestion = suggestion; App.sugOpts = opts;

  const cap = x => x[0].toUpperCase() + x.slice(1);
  function greet() {
    const h = new Date().getHours();
    return h < 5 ? 'God natt' : h < 10 ? 'God morgen' : h < 17 ? 'Hei' : h < 22 ? 'God kveld' : 'God natt';
  }

  function hero() {
    const s = S(); const t = D.today(); const lv = Store.level(Store.totalHm());
    const p = App.sceneParams({ newStar: App.newStar });
    const ws = D.weekStart(t);
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = D.add(ws, i); const w = s.workouts.filter(x => x.d === d); const k = w[0] ? w[0].type : '';
      return `<div class="wd${d === t ? ' today' : ''}">${D.DAYS_S[i]}<div class="m ${k}">${k ? ic(k === 'lop' ? 'run' : k === 'styrke' ? 'dumbbell' : 'leaf') : ''}</div></div>`;
    }).join('');
    const stars = E.starsInMonth(D.month(t));
    const left = lv.need - lv.into;
    return `<section class="hero" aria-label="Fjellheimen din">
      <button style="display:block;width:100%" data-a="go" data-tab="fremgang" data-sub="samling" aria-label="Åpne samlingen">${Scene.render(p)}</button>
      <div class="hero-foot">
        <div class="lvl-row"><span class="lvl-name">${lv.lap ? 'Runde ' + (lv.lap + 1) + ': ' : 'Mot '}${esc(lv.peak.n)}</span><span class="lvl-hm">${left <= 60 ? '<b class="num">' + left + '</b> hm igjen' : '<b class="num">' + Math.round(lv.into).toLocaleString('nb-NO') + '</b> / ' + lv.need.toLocaleString('nb-NO') + ' hm'}</span></div>
        <div class="bar"><i style="width:${(lv.into / lv.need * 100).toFixed(1)}%"></i></div>
        <div class="week">${days}</div>
        <div class="hero-week-lbl"><span>Ukevarden <b>${p.stones} av ${p.goal}</b>${p.stones >= p.goal ? ' · full' : ''}</span><span>${ic('star')} ${stars} i ${D.MONTHS[+t.slice(5, 7) - 1]}</span></div>
      </div></section>`;
  }

  // Det mest konkrete av begrunnelsene: framgang eller hvorfor akkurat denne økta.
  const why = sug => { const r = sug.reasons || []; return r.length > 1 ? r[r.length - 1] : (r[0] || ''); };
  App.why = why;
  const LEN = { kort: 'Kort økt', lang: 'Lang økt' };
  const PLACE = { home: 'hjemme', gym: 'på senteret' };

  function sessionCard() {
    const s = S(); const t = D.today();
    const doneToday = s.workouts.filter(w => w.d === t);
    if (doneToday.length && !App.showExtra) {
      return `<section class="card"><div class="done-card">${Avatar.svg(null, 'cheer')}<div class="grow"><div class="eyebrow">Dagens økt</div>
        <h3 class="display" style="font-size:1.3rem;margin-top:1px">Gjort. Steinen er lagt.</h3></div></div>
        <p class="muted" style="font-size:.92rem;margin-top:10px">${doneToday.map(w => esc(w.title) + (w.dur ? ' · ' + w.dur + ' min' : '')).join('<br>')}</p>
        <div class="tune-row"><span class="faint" style="font-size:.9rem">Resten av dagen kan være hvile.</span><button class="link-btn" data-a="showExtra">Én økt til</button></div></section>`;
    }
    const sug = suggestion(); const o = opts();
    const isRun = sug.kind === 'lop';
    const preview = isRun ? `<div class="kv">${sug.mode === 'rolig' || sug.mode === 'langtur' ? `<div><b>${sug.min} min</b><span>varighet</span></div><div><b>${sug.outdoor || !sug.speed ? 'Rolig' : UI.nf1(sug.speed)}</b><span>${sug.outdoor || !sug.speed ? 'tempo' : 'km/t'}</span></div><div><b>Prat</b><span>skal gå fint</span></div>`
        : sug.mode === 'gaalop' ? `<div><b>Trinn ${sug.stage + 1}</b><span>av ${DATA.STAGES.length}</span></div><div><b>${sug.reps} × ${UI.nf(sug.work)}</b><span>min løp</span></div><div><b>${sug.rest ? UI.nf(sug.rest) + ' min' : 'Ingen'}</b><span>gange mellom</span></div>`
        : `<div><b>${sug.reps} × ${UI.nf(sug.work)} min</b><span>drag</span></div><div><b>${sug.outdoor ? (sug.mode === 'terskel' ? 'Terskel' : 'Hardt') : UI.nf1(sug.speed)}</b><span>${sug.outdoor ? 'tempo' : 'km/t'}</span></div><div><b>${sug.outdoor ? 'Rolig' : UI.nf1(sug.walk)}</b><span>${sug.outdoor ? 'pause' : 'km/t pause'}</span></div>`}</div>`
      : `<div class="ex-preview">${sug.items.map(it => {
        const ex = DATA.EX[it.ex]; const sub = ex.kind === 'cardio' ? (it.cardio.reps + ' × ' + it.cardio.work + ' min') : (it.reps.length + ' × ' + (it.max ? 'maks' : it.reps[0]) + (it.w ? ' · ' + UI.nf(it.w) + ' kg' : ''));
        return `<div class="exp"><div class="fig-box" data-fig="${it.ex}"></div><b>${esc(ex.n)}</b><small>${sub}${it.up ? ' <span style="color:var(--mose)">↑</span>' : ''}</small></div>`;
      }).join('')}</div>`;
    const w = why(sug);
    return `<section class="card session">
      <div class="eyebrow">${App.showExtra ? 'En økt til' : 'Dagens økt'}</div>
      <h3>${esc(sug.title)}</h3><div class="sub">${esc(sug.sub)} · ca. ${sug.est} min</div>
      ${w ? `<p class="why">${esc(w)}</p>` : ''}
      ${preview}
      <div class="tune-row"><button class="tune-btn" data-a="tune">${LEN[o.len]} ${PLACE[o.place]} ${ic('down')}</button><button class="tune-btn" data-a="shuffle">${ic('shuffle')} Nytt forslag</button></div>
      <div class="btn-row"><button class="btn glo" data-a="startSug">${ic('play')} Start økta</button></div>
      <button class="ig-hint" data-a="igang" data-kind="okt">Tungt å komme i gang? <b>Bare hjelp meg i gang</b></button>
    </section>`;
  }

  // Ett ark for alt som styrer forslaget: lengde, sted, utstyr, type og program.
  function tuneBody() {
    const o = opts(); const sug = suggestion(); const isRun = sug.kind === 'lop';
    const seg = (k, list) => `<div class="seg">${list.map(([v, n]) => `<button class="${o[k] === v ? 'on' : ''}" data-k="${k}" data-v="${v}">${n}</button>`).join('')}</div>`;
    const progs = E.programs();
    const list = isRun
      ? E.runProg().sessions.map(x => `<button class="li tap" data-sid="${x.id}" style="width:100%;text-align:left"><span class="grow"><span class="t" style="display:block">${esc(x.name)}</span><span class="s">${esc(E.sessionSummary(x))}</span></span>${x.id === sug.sid ? `<span class="pill glo">Valgt</span>` : ic('chev')}</button>`).join('')
      : progs.map(p => `<button class="li tap" data-pid="${p.id}" style="width:100%;text-align:left"><span class="grow"><span class="t" style="display:block">${esc(p.name)}</span><span class="s">${p.place === 'home' ? 'Hjemme' : 'Senter'} · ${p.items.length} øvelser · ca. ${E.programEst(p)} min</span></span>${sug.src === p.id ? `<span class="pill glo">Valgt</span>` : ic('chev')}</button>`).join('')
        + `<button class="li tap" data-pid="" style="width:100%;text-align:left"><span class="grow"><span class="t" style="display:block">Variert økt</span><span class="s">Satt sammen etter hvilke muskler som trenger det</span></span>${!sug.program ? `<span class="pill glo">Valgt</span>` : ic('chev')}</button>`;
    return `<div class="field" style="margin-top:0"><div class="lbl">Lengde</div>${seg('len', [['kort', 'Kort · 15–25 min'], ['lang', 'Lang · 40–60 min']])}</div>
      <div class="field"><div class="lbl">Sted</div>${seg('place', [['home', 'Hjemme'], ['gym', 'Senteret']])}</div>
      ${o.place === 'home' ? `<div class="field"><div class="lbl">Utstyr</div>${seg('equip', [['db', 'Benk og manualer'], ['bw', 'Kroppsvekt']])}</div>` : ''}
      <div class="field"><div class="lbl">Type</div>${seg('kind', [['auto', 'Automatisk'], ['styrke', 'Styrke'], ['lop', 'Løping']])}</div>
      <div class="field"><div class="lbl">${isRun ? 'Løpeøkt' : 'Program'}</div><div class="list">${list}</div></div>
      ${isRun ? '' : `<button class="btn soft block mt" data-x="new">${ic('plus')} Lag et nytt program</button>`}`;
  }
  A.tune = () => {
    const sh = UI.sheet({ title: 'Tilpass økta', cls: 'tune-sheet', body: tuneBody() });
    sh.el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !sh.el.contains(b)) return;
      const o = opts();
      if (b.dataset.k) {
        o[b.dataset.k] = b.dataset.v; if (b.dataset.k === 'place' && b.dataset.v === 'home' && !o.equip) o.equip = 'db';
        App.sug = null; Store.save(); App.render(); sh.set(tuneBody()); UI.haptic(6); return;
      }
      if (b.dataset.pid != null) {
        const id = b.dataset.pid; const eq = o.place === 'gym' ? 'full' : o.equip;
        App.sug = id ? E.suggest({ len: o.len, place: o.place, equip: eq, kind: 'styrke', pickProgram: id }) : E.suggest({ len: o.len, place: o.place, equip: eq, kind: 'styrke', variation: true });
        sh.close(); App.render(); return;
      }
      if (b.dataset.sid) { App.sug = E.suggest({ len: o.len, place: o.place, equip: o.equip, kind: 'lop', pickSid: b.dataset.sid }); sh.close(); App.render(); return; }
      if (b.dataset.x === 'new') { sh.close(); Edit.editProgram(null); }
    });
  };

  const choiceIcon = id => id === 'kveld' ? 'night' : id === 'brus' ? 'glass' : 'snack';
  function choiceRow(c, t) {
    const n = E.choicesOn(t, c.id);
    return `<button class="qrow" data-a="choice" data-id="${c.id}">${ic(choiceIcon(c.id))}<span class="grow"><span class="t">${esc(c.n)}</span></span>${n ? `<span class="meta star">${ic('star')} ${n}</span>` : ''}<span class="add">${ic('plus')}</span></button>`;
  }
  App.choiceRow = choiceRow;
  // Én liten ting hjemme om dagen: dagens ekstraoppgave. Når den er gjort, kan du ta én til som bonus
  // fra vaskeplanen, én om gangen. Appen viser aldri hvor mange som gjenstår.
  function bonusState() {
    const H = S().house; const t = D.today();
    if (!H.bonus || H.bonus.d !== t) H.bonus = { d: t, cur: null, skip: [], n: 0 };
    return H.bonus;
  }
  function bonusQueue() { const B = bonusState(); return E.houseQueue().filter(it => !B.skip.includes(it.key)); }
  function smallThing(o = {}) {
    const s = S(); const t = D.today(); const H = s.house;
    const ex = DATA.EXTRA[E.extraIndex(t)]; const mainDone = !!(H.extraLog[t] || {}).done;
    const B = bonusState(); const cur = B.cur && E.houseQueue().find(it => it.key === B.cur);
    const homeLink = o.home ? (H.setup ? '<span></span>' : `<button class="tune-btn" data-a="houseSetup">Lag en vaskeplan ${ic('chev')}</button>`) : H.setup ? `<button class="tune-btn" data-a="go" data-tab="hjem">Husplanen ${ic('chev')}</button>` : `<button class="tune-btn" data-a="houseSetup">Lag en vaskeplan ${ic('chev')}</button>`;
    if (!mainDone) {
      return `<section class="card extra">
        <div class="eyebrow">Én liten ting hjemme · ca. 10 min</div>
        <h3>${esc(ex.n)}</h3>${Tips.link('extra', E.extraIndex(t))}
        <div class="btn-row"><button class="btn mose" data-a="houseExtra">${ic('check')} Gjort</button><button class="btn soft" data-a="extraSwap">${ic('swap')} Bytt</button></div>
        <div class="tune-row">${homeLink}<button class="tune-btn" data-a="igang" data-kind="extra">Hjelp meg i gang</button></div>
      </section>`;
    }
    if (cur) {
      return `<section class="card extra bonus">
        <div class="flex space"><span class="eyebrow">Bonus · ca. ${cur.min} min</span><span class="hm-tag num">+${DATA.HM.clean} hm</span></div>
        <h3>${esc(cur.name)}</h3><p class="faint" style="font-size:.9rem">${esc(cur.room.name)}</p>${Tips.link('clean', cur.task, cur.room.name + ' · ca. ' + cur.min + ' min')}
        <div class="btn-row"><button class="btn mose" data-a="bonusDone" data-key="${cur.key}">${ic('check')} Gjort</button><button class="btn soft" data-a="bonusSwap">${ic('swap')} Bytt</button></div>
        <div class="tune-row"><button class="tune-btn" data-a="bonusSkip">Ikke nå</button><button class="tune-btn" data-a="igang" data-kind="clean">Hjelp meg i gang</button></div>
      </section>`;
    }
    const more = bonusQueue().length;
    return `<section class="card extra done">
        <div class="flex space"><span class="eyebrow">Én liten ting hjemme</span><span class="pill mose">${ic('check')} Gjort</span></div>
        <h3>${esc(ex.n)}</h3>
        ${(also => also.length ? `<div class="also-done"><div class="lbl">Også gjort i dag</div>${also.map(n => `<div class="also-row">${ic('check')}<span>${esc(n)}</span></div>`).join('')}</div><p class="faint" style="font-size:.9rem;margin-top:6px">Det holder lenge.</p>` : '<p class="faint" style="font-size:.9rem">Det holder fint for i dag.</p>')([...new Set(S().ledger.filter(e => e.d === t && e.k === 'clean').map(App.doneName))])}
        ${more ? `<button class="btn soft block mt" data-a="bonusTake">${ic('plus')} Ta én til som bonus</button>` : H.setup ? `<p class="faint" style="font-size:.86rem;margin-top:6px">Vaskelista for uka er tom.</p>` : ''}
        <div class="tune-row"><button class="tune-btn" data-a="houseExtra">Angre</button>${homeLink}</div>
      </section>`;
  }
  App.smallThing = smallThing;

  // De daglige rutinene: små, faste ting. Når alle er gjort, krymper kortet til én linje.
  function routines() {
    const H = S().house; const t = D.today(); const rl = H.routineLog[t] || [];
    if (!H.routines.length) return '';
    const done = H.routines.filter(r => rl.includes(r.id)).length; const all = done === H.routines.length;
    if (all && !App.routinesOpen) {
      return `<section class="card card-tight"><button class="rt-done" data-a="routinesOpen"><span class="ck on">${ic('check')}</span><span class="grow"><b>Daglige rutiner er gjort</b></span><span class="faint" style="font-size:.86rem">Vis</span></button></section>`;
    }
    return `<section class="card card-tight">
        <div class="flex space" style="padding:2px 2px 2px"><span class="eyebrow">Daglige rutiner</span><span class="faint num" style="font-size:.86rem;font-weight:600">${done} av ${H.routines.length}</span></div>
        <div class="list">${H.routines.map(r => { const on = rl.includes(r.id); return `<button class="li tap slim ${on ? 'on' : ''}" data-a="routine" data-id="${r.id}" style="width:100%;text-align:left"><span class="ck ${on ? 'on' : ''}">${ic('check')}</span><span class="grow t">${esc(r.n)}</span></button>`; }).join('')}</div>
        ${all ? `<div class="tune-row" style="margin-top:6px;padding-top:10px"><button class="tune-btn" data-a="routinesOpen">Skjul</button><button class="tune-btn" data-a="editRoutines">Endre rutinene</button></div>` : ''}
      </section>`;
  }

  // ---------- det du har gjort: i dag og denne uka ----------
  // Navnet på det som ble gjort. Eldre oppføringer uten navn får det fra referansen (rom, oppgave, vane …).
  function nameOf(e) {
    const p = (e.ref || '').split(':');
    if (e.k === 'clean') { const room = S().house.rooms.find(r => r.id === p[1]); const task = DATA.CLEAN[p[2]]; return (task ? task.n : 'Vaskeoppgave') + (room ? ' · ' + room.name : ''); }
    if (e.k === 'routine') { const r = S().house.routines.find(x => x.id === p[2]); return r ? r.n : 'Daglig rutine'; }
    if (e.k === 'habit') { const h = S().habits.find(x => x.id === p[2]); return h ? h.n : 'Vane'; }
    if (e.k === 'maint') { const m = DATA.MAINT.find(x => x.id === p[1]); return m ? m.n : 'Vedlikehold'; }
    if (e.k === 'sesong') return (e.label || 'Sesongprosjekt').replace(/^Ferdig: /, '');
    return e.label || '';
  }
  App.doneName = nameOf;
  const KIND = {
    workout: { ic: 'stone', one: 'Økt', many: n => n + ' økter' },
    week: { ic: 'cairn', one: 'Full ukevarde', many: n => n + ' fulle ukevarder', plain: true },
    start: { ic: 'peak', one: 'Du startet Driv', plain: true },
    sesong: { ic: 'calendar', many: n => n + ' steg i sesongprosjekter' },
    extra: { ic: 'broom', one: 'Dagens lille ting', many: n => n + ' små ting hjemme' },
    clean: { ic: 'broom', many: n => n + ' vaskeoppgaver' },
    maint: { ic: 'house', many: n => n + ' ting vedlikeholdt' },
    routine: { ic: 'check', many: n => n + ' daglige rutiner' },
    habit: { ic: 'leaf', many: n => n + ' vaner' },
    choice: { ic: 'star', many: n => n + ' gode valg' },
    mikro: { ic: 'clock', one: 'Pause mellom møter', many: n => n + ' pauser mellom møter', plain: true },
    weight: { ic: 'scale', one: 'Vekta registrert', many: n => 'Vekta registrert ' + n + ' ganger', plain: true },
    igang: { ic: 'clock', one: 'Du kom i gang med noe', many: n => 'Kom i gang ' + n + ' ganger', plain: true },
  };
  const ORDER = Object.keys(KIND);
  // Samler oppføringene per slag. perWorkout: hver økt får sin egen linje (brukes for i dag).
  function groupsOf(es, perWorkout) {
    const groups = []; const by = {};
    es.forEach(e => {
      const k = e.k === 'habits' ? 'habit' : e.k; const key = perWorkout && k === 'workout' ? 'w:' + e.ref : k;
      if (!by[key]) { by[key] = { k, es: [], n: 0, hm: 0, last: 0 }; groups.push(by[key]); }
      const g = by[key]; g.hm += e.hm; g.last = Math.max(g.last, e.ts);
      if (e.k === 'habits') return; // bonusen for alle vanene teller bare i høydemeter
      if (e.k === 'sesong' && /^ssf:/.test(e.ref || '')) { g.fin = true; g.es.push(e); return; }
      g.n++; g.es.push(e);
    });
    return groups.filter(g => g.n || g.hm || g.fin);
  }
  function doneRow(g, perWorkout) {
    const K = KIND[g.k] || { ic: 'check', many: n => n + '' };
    if (g.k === 'workout' && perWorkout) {
      const w = S().workouts.find(x => x.id === g.es[0].ref);
      return `<div class="li slim">${ic(w && w.type === 'lop' ? 'run' : K.ic, 'lead-ic')}<span class="grow t">${esc(g.es[0].label || 'Økt')}${w && w.dur ? ' · ' + w.dur + ' min' : ''}</span><span class="hm-tag num">+${g.hm}</span></div>`;
    }
    const ns = [...new Set(g.es.map(nameOf).filter(Boolean))];
    const list = (a, max = 3) => a.slice(0, max).join(', ') + (a.length > max ? ' og ' + (a.length - max) + ' til' : '');
    let t, s = '';
    if (g.k === 'sesong') { t = ns.length === 1 ? ns[0] : K.many(g.n); s = ns.length === 1 ? (g.fin ? 'Ferdig' : g.n + ' steg') : list(ns); }
    else if (K.plain || g.n <= 1) { t = g.n > 1 ? K.many(g.n) : (K.plain ? K.one : ns[0] || K.one || ''); }
    else { t = K.many(g.n); s = list(ns); }
    return `<div class="li slim${s ? ' two' : ''}">${ic(K.ic, 'lead-ic')}<span class="grow"><span class="t">${esc(t)}</span>${s ? `<span class="s">${esc(s)}</span>` : ''}</span><span class="hm-tag num">+${g.hm}</span></div>`;
  }
  App.doneGroups = groupsOf; App.doneRow = doneRow;

  function soFar() {
    const t = D.today(); const week = App.soFarWeek;
    const from = week ? D.weekStart(t) : t;
    const es = S().ledger.filter(e => e.d >= from && e.d <= t).sort((a, b) => a.ts - b.ts);
    const total = es.reduce((a, e) => a + e.hm, 0);
    const gs = groupsOf(es, !week);
    const sorted = week ? gs.sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k)) : gs.sort((a, b) => b.last - a.last);
    const rows = sorted.map(g => doneRow(g, !week));
    const max = week || App.soFarAll ? rows.length : 5;
    return `<section class="card card-tight so-far">
        <div class="flex space so-head"><div class="seg so-seg" role="tablist" aria-label="Vis"><button class="${week ? '' : 'on'}" data-a="soFarMode" data-v="dag" role="tab" aria-selected="${!week}">I dag</button><button class="${week ? 'on' : ''}" data-a="soFarMode" data-v="uke" role="tab" aria-selected="${!!week}">Denne uka</button></div>${total ? `<span class="hm-tag num">+${total} hm</span>` : ''}</div>
        ${rows.length ? `<div class="list">${rows.slice(0, max).join('')}</div>${rows.length > max ? `<button class="tune-btn" style="padding:8px 2px 0" data-a="soFarAll">Vis alle (${rows.length}) ${ic('down')}</button>` : ''}`
          : `<p class="faint" style="font-size:.92rem;padding:8px 2px 4px">${week ? 'Ingenting registrert ennå denne uka. Det du gjør, samles her.' : 'Det du gjør i dag, samles her. Små ting teller også.'}</p>`}
        <button class="btn soft block mt" data-a="quick">${ic('plus')} Logg noe</button>
      </section>`;
  }
  A.soFarMode = el => { App.soFarWeek = el.dataset.v === 'uke'; App.render(); UI.haptic(6); };
  A.soFarAll = () => { App.soFarAll = true; App.render(); };

  Views.idag = () => {
    const p = S().profile; const t = D.today();
    return `<header class="top"><div><div class="eyebrow">${cap(D.pretty(t))} · uke ${D.weekNo(t)}</div><h1 class="display">${greet()}${p.name ? ', ' + esc(p.name) : ''}</h1></div>
      <button class="avatar" data-a="settings" aria-label="Deg og appen">${Avatar.portrait()}</button></header>
      ${hero()}
      <div style="height:12px"></div>
      ${!Avatar.saved() && !S().avatarLater ? `<section class="card card-tight mb"><div class="av-invite"><button class="av-invite grow" data-a="avatar">${Avatar.portrait()}<span class="grow"><b>Lag avataren din</b><small>Den gjør øvelsene sammen med deg og går opp fjellet ditt.</small></span></button><button class="icon-btn" data-a="avLater" aria-label="Ikke nå">${ic('x')}</button></div></section>` : ''}
      ${(c => c ? c + '<div style="height:12px"></div>' : '')(Ukesum.todayCard())}
      ${sessionCard()}
      <div style="height:12px"></div>
      ${(c => c ? c + '<div style="height:12px"></div>' : '')(Mikro.todayCard())}
      ${smallThing()}
      <div style="height:12px"></div>
      ${routines()}${S().house.routines.length ? '<div style="height:12px"></div>' : ''}
      ${(c => c ? c + '<div style="height:12px"></div>' : '')(Sesong.todayCard())}
      ${soFar()}`;
  };

  // ---------- handlinger ----------
  A.sugOpt = el => {
    const o = opts(); o[el.dataset.k] = el.dataset.v; if (el.dataset.k === 'place' && el.dataset.v === 'home' && !o.equip) o.equip = 'db';
    App.sug = null; Store.save(); App.render(); UI.haptic(6);
  };
  A.avatar = () => Avatar.edit();
  A.avLater = () => { S().avatarLater = true; Store.save(); App.render(); UI.toast('Du finner avataren under «Deg og appen» når du vil.', { icon: 'check' }); };
  A.shuffle = () => { S().sugSeed = (S().sugSeed || 0) + 1; App.sug = null; Store.save(); App.render(); UI.haptic(8); };
  A.showExtra = () => { App.showExtra = true; App.sug = null; App.render(); };
  A.variation = () => { const o = opts(); App.sug = E.suggest({ len: o.len, place: o.place, equip: 'full', kind: 'styrke', variation: true }); App.render(); };
  A.startSug = () => { const sug = suggestion(); if (sug.kind === 'lop') Timer.start(sug); else Player.start(sug); };
  A.startToday = A.startSug;
  A.startRun = () => { const m = E.mainInterval(); if (m) Timer.start(E.runPlanFrom(m, 'lang', [])); else { const o = opts(); Timer.start(E.suggest({ len: o.len, place: o.place, equip: o.equip, kind: 'lop' })); } };
  A.houseExtra = el => {
    const t = D.today(); const H = S().house; const i = E.extraIndex(t);
    const log = H.extraLog[t] = Object.assign({ i }, H.extraLog[t]);
    if (log.done) { log.done = false; Store.revoke('extra:' + t); Store.save(); App.render(); return; }
    log.done = true; log.i = i;
    Reward.give('extra', DATA.HM.extra, 'extra:' + t, DATA.EXTRA[i].n, { el });
    UI.sound.chime(); UI.haptic([10, 30, 10]);
    UI.toast(esc(DATA.PRAISE.house[Math.floor(Math.random() * 3)]) + ' <span class="faint">' + E.extrasDone() + ' ekstraoppgaver totalt</span>', { icon: 'broom', hm: DATA.HM.extra });
    App.render();
  };
  A.bonusTake = () => { const B = bonusState(); const q = bonusQueue(); B.cur = q.length ? q[0].key : null; Store.save(); App.render(); UI.haptic(6); };
  A.bonusSwap = () => {
    const B = bonusState(); if (B.cur) B.skip.push(B.cur);
    const q = bonusQueue(); B.cur = q.length ? q[0].key : null;
    if (!B.cur) UI.toast('Ingen flere å bytte til i dag.', { icon: 'check' });
    Store.save(); App.render(); UI.haptic(6);
  };
  A.bonusSkip = () => { const B = bonusState(); B.cur = null; Store.save(); App.render(); };
  A.bonusDone = el => {
    const B = bonusState(); const key = el.dataset.key;
    A.clean(el); B.cur = null; B.n++; Store.save(); App.render();
    UI.toast('Bonus tatt. Godt jobba.', { icon: 'broom', hm: DATA.HM.clean, undo: () => { A.clean({ dataset: { key } }); B.n = Math.max(0, B.n - 1); B.cur = key; Store.save(); App.render(); } });
  };
  A.extraSwap = () => { E.swapExtra(D.today()); App.render(); UI.haptic(6); };
  A.routinesOpen = () => { App.routinesOpen = !App.routinesOpen; App.render(); };
  A.routine = el => {
    const t = D.today(); const H = S().house; const L = H.routineLog[t] = H.routineLog[t] || []; const id = el.dataset.id;
    if (L.includes(id)) { H.routineLog[t] = L.filter(x => x !== id); Store.revoke('rt:' + t + ':' + id); }
    else { L.push(id); Reward.give('routine', DATA.HM.routine, 'rt:' + t + ':' + id, '', { el }); UI.sound.tap(); if (L.length === H.routines.length) { App.routinesOpen = false; UI.toast('Alle rutinene er gjort. Huset holder seg fint.', { icon: 'home' }); } }
    Store.save(); App.render(); UI.haptic(6);
  };
  A.clean = el => {
    const key = el.dataset.key; const H = S().house; const t = D.today(); const ws = D.weekStart(t);
    const last = H.cleanLog[key];
    if (last && last >= ws) {
      H.cleanLog[key] = H.cleanPrev && H.cleanPrev[key] || null; if (!H.cleanLog[key]) delete H.cleanLog[key];
      Store.revoke('clean:' + key + ':' + last);
    } else {
      H.cleanPrev = H.cleanPrev || {}; if (last) H.cleanPrev[key] = last;
      H.cleanLog[key] = t; Reward.give('clean', DATA.HM.clean, 'clean:' + key + ':' + t, '', { el }); UI.sound.tap();
    }
    Store.save(); App.render(); UI.haptic(8);
  };
})();
