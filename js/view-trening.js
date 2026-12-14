/* Driv – Trening: forslag, programmer, løping, øvelser og logg. */
(function () {
  const { esc, $, $$ } = UI;
  const S = () => Store.S;
  const EX = DATA.EX;

  const subnav = () => `<div class="subnav"><div class="seg big">${[['okt', 'Økt'], ['lop', 'Løping'], ['ovelser', 'Øvelser'], ['logg', 'Logg']].map(([k, n]) => `<button class="${App.sub.trening === k ? 'on' : ''}" data-a="go" data-tab="trening" data-sub="${k}">${n}</button>`).join('')}</div></div>`;

  function itemRow(it) {
    const ex = EX[it.ex];
    let s;
    if (ex.kind === 'cardio') s = it.cardio.reps + ' × ' + it.cardio.work + ' min · ' + UI.nf1(it.cardio.speed || 10) + ' km/t';
    else s = it.reps.length + ' sett × ' + (it.max ? 'maks' : (it.reps.every(r => r === it.reps[0]) ? it.reps[0] : it.reps.join('-'))) + (ex.kind === 'time' ? ' s' : ex.kind === 'side' ? ' per side' : '') + (it.w ? ' · ' + UI.nf(it.w) + ' kg' : '');
    return `<button class="item" data-a="exInfo" data-id="${it.ex}"><div class="fig-box" data-fig="${it.ex}"></div><div><div class="t">${esc(ex.n)}</div><div class="s">${s}${it.up ? ' · <span class="up">↑ et hakk opp</span>' : ''}</div></div>${ic('info')}</button>`;
  }

  function okt() {
    const o = App.sugOpts(); const sug = App.suggestion();
    const group = (lbl, k, list) => `<div><div class="lbl">${lbl}</div><div class="chips">${list.map(([v, n, i]) => `<button class="chip ${o[k] === v ? 'on' : ''}" data-a="sugOpt" data-k="${k}" data-v="${v}">${i ? ic(i) : ''}${n}</button>`).join('')}</div></div>`;
    const progs = E.programs();
    const lastOf = id => { const w = E.sorted().filter(x => x.src === id).pop(); return w ? D.rel(w.d) : 'aldri'; };
    const isRun = sug.kind === 'lop';
    return `<section class="card"><div class="eyebrow">Hva skal jeg trene i dag?</div>
      <div class="wiz mt">
        ${group('Varighet', 'len', [['kort', 'Kort · 15–25 min', 'clock'], ['lang', 'Lang · 40–60 min', 'clock']])}
        ${group('Sted', 'place', [['home', 'Hjemme', 'house'], ['gym', 'Treningssenter', 'gym']])}
        ${o.place === 'home' ? group('Utstyr', 'equip', [['db', 'Benk og manualer', 'dumbbell'], ['bw', 'Bare kroppsvekt', 'body']]) : ''}
        ${group('Type', 'kind', [['auto', 'La appen velge', 'sparkle'], ['styrke', 'Styrke', 'dumbbell'], ['lop', 'Løping', 'run']])}
      </div></section>
      <section class="card session mt">
        <div class="session-top"><div><div class="eyebrow">Forslag</div><h3>${esc(sug.title)}</h3><div class="sub">${esc(sug.sub)} · ca. ${sug.est} min</div></div><div class="kind-badge ${sug.kind}">${ic(isRun ? 'run' : 'dumbbell')}</div></div>
        <ul class="reasons">${sug.reasons.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
        ${isRun ? '' : `<div class="items">${sug.items.map(itemRow).join('')}</div>`}
        <div class="btn-row"><button class="btn glo" data-a="startSug">${ic('play')} Start</button><button class="icon-btn" style="width:52px;height:52px" data-a="shuffle" aria-label="Nytt forslag">${ic('shuffle')}</button></div>
        ${!isRun ? `<div class="flex mt space">${sug.program ? '<button class="link-btn" data-a="variation">Vis variasjon i stedet</button>' : '<span></span>'}<button class="link-btn" data-a="saveProgram">Lagre som eget program</button></div>` : ''}
      </section>
      <div class="section-h"><h2>Programmene dine</h2><button class="link" data-a="newProgram">+ Nytt</button></div>
      ${progs.map(p => `<button class="card prog-card" data-a="program" data-id="${p.id}" style="margin-top:10px"><div class="kind-badge styrke">${ic(p.place === 'home' ? 'house' : 'gym')}</div><div class="grow"><h3>${esc(p.name)}</h3><div class="faint" style="font-size:.86rem">${p.place === 'home' ? 'Hjemme' : 'Senter'} · ${p.items.length} øvelser · ca. ${E.programEst(p)} min · sist ${lastOf(p.id)}</div></div>${sug.src === p.id ? '<span class="pill glo">Neste</span>' : p.rotate === false ? '<span class="pill">Utenfor forslag</span>' : ''}${ic('chev')}</button>`).join('')}
      <button class="card prog-card new-prog" data-a="newProgram" style="margin-top:10px"><div class="kind-badge" style="background:var(--papir-2)">${ic('plus')}</div><div class="grow"><h3>Lag et nytt program</h3><div class="faint" style="font-size:.86rem">Velg fra ${Object.values(EX).filter(e => e.kind !== 'cardio').length} øvelser, eller la appen lage et forslag</div></div>${ic('chev')}</button>
      ${(S().hiddenPrograms || []).length ? `<button class="link-btn mt" data-a="unhidePrograms">Vis skjulte programmer (${S().hiddenPrograms.length})</button>` : ''}`;
  }

  function lop() {
    const P = E.runProg(); const o = App.sugOpts();
    const plan = App.runSugLast = E.suggest({ len: o.len, place: o.place, equip: o.equip, kind: 'lop', pickSid: App.runPickSid });
    const runs = E.sorted().filter(E.isRunW);
    const main = E.mainInterval();
    const ints = runs.filter(w => w.run && w.run.kind === 'intervall' && w.run.speed && (!main || !w.run.sid || w.run.sid === main.id));
    const pts = ints.map((w, i) => ({ x: i, y: w.run.speed }));
    const km = runs.reduce((a, w) => a + (w.run && w.run.km || 0), 0);
    const mins = runs.reduce((a, w) => a + (w.dur || 0), 0);
    const T = DATA.RUN_TYPES[plan.mode] || DATA.RUN_TYPES.rolig;
    return `<section class="card session run-hero"><div class="session-top"><div><div class="eyebrow">Neste løpeøkt</div><h3>${esc(plan.title)}</h3><div class="sub">${esc(plan.sub)} · ca. ${plan.est} min</div></div><div class="kind-badge ${T.hard ? 'lop-hard' : 'lop'}">${ic(T.icon)}</div></div>
        <ul class="reasons">${plan.reasons.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
        <div class="btn-row"><button class="btn glo" data-a="runGo">${ic('play')} Start</button></div>
        ${P.sessions.length > 1 ? `<div class="eyebrow mt2">Eller velg en annen</div><div class="chips mt">${P.sessions.map(x => `<button class="chip ${x.id === plan.sid ? 'on' : ''}" data-a="runPick" data-id="${x.id}">${esc(x.name)}</button>`).join('')}</div>` : ''}
      </section>
      <div class="section-h"><h2>${esc(P.name)}</h2><button class="link" data-a="runProgEdit">Endre</button></div>
      <section class="card card-tight"><p class="faint" style="font-size:.86rem;margin:2px 2px 6px">${S().profile.runGoal ?? 1} løpeøkter i uka · øktene går i rotasjon</p>
        <div class="list">${P.sessions.map(App.sessionRow).join('') || '<p class="empty">Ingen økter i programmet ennå.</p>'}</div>
        <div class="btn-row"><button class="btn soft" data-a="runSesNew">${ic('plus')} Ny økt</button><button class="btn soft" data-a="runTpl">${ic('list')} Bytt program</button></div></section>
      <div class="btn-row"><button class="btn soft" data-a="logWorkout" data-kind="lop">${ic('plus')} Logg en tur</button></div>
      <div class="section-h"><h2>Fart over tid</h2>${main ? `<span class="faint" style="font-weight:600">${esc(main.name)}</span>` : ''}</div>
      <section class="card">${UI.lineChart(pts, { cls: 'fjord', label: 'Intervallfart', empty: main ? 'Grafen dukker opp etter to økter med «' + esc(main.name) + '».' : 'Legg til en intervalløkt på mølla for å følge farten.' })}
        <div class="kv"><div><b>${runs.length}</b><span>løpeøkter</span></div><div><b>${Math.round(mins / 6) / 10 ? (Math.round(mins / 6) / 10).toLocaleString('nb-NO') : 0}</b><span>timer løpt</span></div><div><b>${main ? (main.speed - (main.startSpeed || main.speed) >= 0 ? '+' : '') + UI.nf1(main.speed - (main.startSpeed || main.speed)) : '–'}</b><span>km/t siden start</span></div></div></section>
      <div class="section-h"><h2>Tempokalkulator</h2></div>
      <section class="card" id="pace">${paceCard()}</section>
      <div class="section-h"><h2>Siste løpeturer</h2>${km ? `<span class="faint" style="font-weight:600">${UI.nf(km)} km totalt</span>` : ''}</div>
      <section class="card card-tight">${runs.length ? `<div class="list">${runs.slice().reverse().slice(0, 10).map(logRow).join('')}</div>` : '<p class="empty">Ingen løpeturer ennå. Den første blir startpunktet ditt.</p>'}</section>`;
  }

  App.pace = App.pace || { km: 5, min: 30 };
  function paceCard() {
    const p = App.pace; const pace = p.min / p.km; const kmh = p.km / (p.min / 60);
    return `<div class="flex space"><span class="t" style="font-weight:600">Distanse</span>${UI.stepper('pkm', p.km, { step: 0.5, dec: 1, min: 0.5, max: 100, unit: 'km' })}</div>
      <div class="flex space mt"><span class="t" style="font-weight:600">Tid</span>${UI.stepper('pmin', p.min, { step: 1, min: 1, max: 600, unit: 'min' })}</div>
      <div class="kv"><div><b>${Math.floor(pace)}:${String(Math.round((pace % 1) * 60)).padStart(2, '0')}</b><span>min per km</span></div><div><b>${UI.nf1(kmh)}</b><span>km/t</span></div><div><b>${Math.floor(pace * 10 / 60) ? Math.floor(pace * 10 / 60) + ' t ' : ''}${Math.round(pace * 10 % 60)} min</b><span>på 10 km</span></div></div>`;
  }
  onStep.pkm = v => { App.pace.km = v; $('#pace').innerHTML = paceCard(); };
  onStep.pmin = v => { App.pace.min = v; $('#pace').innerHTML = paceCard(); };

  function ovelser() { return Edit.libView(); }
  App.afterRender = App.afterRender || [];
  App.afterRender.push(() => { if (App.tab === 'trening' && App.sub.trening === 'ovelser') Edit.libAfter(); });

  function logRow(w) {
    const k = w.type; const sets = (w.items || []).reduce((a, it) => a + (it.sets || []).filter(s => s.done).length, 0);
    const meta = [D.pretty(w.d)];
    if (w.dur) meta.push(w.dur + ' min');
    if (sets) meta.push(sets + ' sett');
    if (w.run && w.run.speed && w.run.kind === 'intervall') meta.push(UI.nf1(w.run.speed) + ' km/t');
    if (w.run && w.run.km) meta.push(UI.nf(w.run.km) + ' km');
    return `<button class="li tap log-item" data-a="workout" data-id="${w.id}"><span class="kind-badge ${k}">${ic(k === 'lop' ? 'run' : k === 'styrke' ? 'dumbbell' : 'leaf')}</span><span class="grow"><span class="t" style="display:block">${esc(w.title)}${w.prs && w.prs.length ? ` <span class="pill okker" style="margin-left:4px">${ic('bolt')} ${w.prs.length}</span>` : ''}</span><span class="s">${meta.join(' · ')}</span></span>${ic('chev')}</button>`;
  }
  App.logRow = logRow;

  function logg() {
    const f = App.logFilter;
    const all = E.sorted().slice().reverse().filter(w => f === 'alle' || w.type === f);
    const byWeek = {}; all.forEach(w => { const k = D.weekStart(w.d); (byWeek[k] = byWeek[k] || []).push(w); });
    return `<div class="chips mb">${[['alle', 'Alle'], ['styrke', 'Styrke'], ['lop', 'Løping'], ['annet', 'Annet']].map(([k, n]) => `<button class="chip ${f === k ? 'on' : ''}" data-a="logF" data-v="${k}">${n}</button>`).join('')}</div>
      ${all.length ? Object.keys(byWeek).map(ws => { const n = E.weekCount(ws); return `<div class="wk-group"><div class="eyebrow"><span>Uke ${D.weekNo(ws)} · ${D.short(ws)}–${D.short(D.add(ws, 6))}</span><span style="color:${n >= E.goal() ? 'var(--mose)' : 'var(--blekk-3)'}">${n} av ${E.goal()}${n >= E.goal() ? ' ✓' : ''}</span></div><section class="card card-tight"><div class="list">${byWeek[ws].map(logRow).join('')}</div></section></div>`; }).join('')
        : `<section class="card"><p class="empty">Ingen økter her ennå. Når du fullfører en økt, legges den her og som en stein i ukevarden.</p><button class="btn soft block" data-a="logWorkout">${ic('plus')} Logg en økt</button></section>`}`;
  }

  Views.trening = () => {
    const sub = App.sub.trening;
    return `<header class="top"><div><div class="eyebrow">Trening</div><h1 class="display">${{ okt: 'Dagens økt', lop: 'Løping', ovelser: 'Øvelser', logg: 'Treningslogg' }[sub]}</h1></div><button class="avatar" data-a="quick" aria-label="Logg">${ic('plus')}</button></header>
      ${subnav()}${{ okt, lop, ovelser, logg }[sub]()}`;
  };

  // ---------- handlinger ----------
  A.exInfo = el => Player.exerciseSheet(el.dataset.id);
  A.logF = el => { App.logFilter = el.dataset.v; App.render(); };
  A.program = el => {
    const id = el.dataset.id; const prog = E.programs().find(p => p.id === id); const plan = E.fromProgram(id); if (!plan) return;
    const sh = UI.sheet({
      title: esc(plan.title),
      body: `<p class="muted">${prog.place === 'home' ? 'Hjemme' : 'Senter'} · ${plan.items.length} øvelser · ca. ${plan.est} min. Vekt og repetisjoner er justert etter forrige gang.</p>
        ${prog.rotate === false ? '<p class="faint" style="font-size:.86rem">Er ikke med i dagens forslag. Slå det på under Endre.</p>' : ''}
        <div class="items">${plan.items.map(itemRow).join('')}</div>
        <button class="btn glo block mt2" data-x="go">${ic('play')} Start ${esc(plan.title)}</button>
        <div class="btn-row" style="margin-top:8px"><button class="btn soft" data-x="edit">${ic('edit')} Endre</button><button class="btn soft" data-x="copy">${ic('plus')} Kopier</button></div>`,
    });
    App.mountFigs(sh.el);
    sh.el.querySelector('[data-x=go]').onclick = () => { sh.close(); Player.start(plan); };
    sh.el.querySelector('[data-x=edit]').onclick = () => { sh.close(); Edit.editProgram(prog); };
    sh.el.querySelector('[data-x=copy]').onclick = () => { sh.close(); const c = JSON.parse(JSON.stringify(prog)); delete c.builtin; c.id = uid(); c.name = prog.name + ' (kopi)'; Edit.editProgram(null, { items: c.items, base: c }); };
  };
  A.newProgram = () => Edit.editProgram(null);
  A.saveProgram = () => {
    const sug = App.suggestion(); if (sug.kind !== 'styrke') return;
    Edit.editProgram(null, { items: sug.items.map(it => { const ex = EX[it.ex]; return ex.kind === 'cardio' ? { ex: it.ex, cardio: it.cardio } : { ex: it.ex, reps: it.reps.map(r => r || ex.reps[1]), range: ex.reps.slice(), w: it.w || undefined, max: it.max }; }) });
  };
  A.unhidePrograms = () => { S().hiddenPrograms = []; Store.save(); App.sug = null; App.render(); };
  // løping
  A.runGo = () => { const p = App.runSugLast; if (p) Timer.start(p); };
  A.runPick = el => { App.runPickSid = el.dataset.id; App.render(); };
  A.runStart = el => { const s = E.runProg().sessions.find(x => x.id === el.dataset.id); if (s) Timer.start(E.runPlanFrom(s, 'lang', [])); };
  A.runSes = el => Edit.editSession(el.dataset.id);
  A.runSesNew = () => Edit.editSession(null, { type: 'rolig' });
  A.runProgEdit = () => Edit.editRunProgram();
  A.runTpl = () => Edit.chooseRunTemplate();
  A.workout = el => {
    const w = S().workouts.find(x => x.id === el.dataset.id); if (!w) return;
    const items = (w.items || []).map(it => {
      const ex = EX[it.ex]; if (!ex) return '';
      const done = (it.sets || []).filter(s => s.done);
      return `<div class="li"><span class="grow"><span class="t" style="display:block">${esc(ex.n)}</span><span class="s">${ex.kind === 'cardio' ? done.length + ' drag' : done.map(s => (s.w ? UI.nf(s.w) + ' kg × ' : '') + s.r).join(' · ')}</span></span></div>`;
    }).join('');
    const r = w.run;
    const sh = UI.sheet({
      title: esc(w.title),
      body: `<p class="muted">${D.pretty(w.d)}${w.dur ? ' · ' + w.dur + ' min' : ''}</p>
        ${r ? `<div class="kv">${r.kind === 'intervall' ? `<div><b>${r.reps}</b><span>drag</span></div><div><b>${r.speed ? UI.nf1(r.speed) : 'Ute'}</b><span>${r.speed ? 'km/t' : 'tempo'}</span></div><div><b>${({ lett: 'Lett', passe: 'Passe', tungt: 'Tungt', ikke: 'Tøft' })[r.feel] || '–'}</b><span>følelse</span></div>` : `<div><b>${r.km ? UI.nf(r.km) + ' km' : (r.min || w.dur) + ' min'}</b><span>${r.km ? 'distanse' : 'tid'}</span></div><div><b>${r.km && w.dur ? (Math.floor(w.dur / r.km) + ':' + String(Math.round((w.dur / r.km % 1) * 60)).padStart(2, '0')) : 'Rolig'}</b><span>${r.km ? 'min/km' : 'tempo'}</span></div><div><b>${({ lett: 'Lett', passe: 'Fint', tungt: 'Tungt' })[r.feel] || '–'}</b><span>følelse</span></div>`}</div>` : ''}
        ${w.prs && w.prs.length ? `<div class="chips mt">${w.prs.map(p => `<span class="pill okker">${ic('bolt')} Rekord: ${esc(EX[p.ex].n)} ${p.w ? UI.nf(p.w) + ' kg × ' : ''}${p.r}</span>`).join('')}</div>` : ''}
        ${items ? `<div class="list mt">${items}</div>` : ''}
        <div class="field"><div class="lbl">Varighet</div>${UI.stepper('wdur', w.dur || 0, { step: 5, min: 0, max: 300, unit: 'min' })}</div>
        <button class="btn ghost block mt2" data-x="del">${ic('trash')} Slett økta</button>`,
    });
    onStep.wdur = v => { w.dur = v; Store.save(); App.render(); };
    sh.el.querySelector('[data-x=del]').onclick = () => UI.confirmSheet('Slette økta?', 'Steinen og høydemeterne fra økta forsvinner også.', () => { sh.close(); App.deleteWorkout(w.id); }, { yes: 'Slett', danger: true });
  };
})();
