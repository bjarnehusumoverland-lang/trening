/* Driv – Trening: forslag, programmer, løping, øvelser og logg. */
(function () {
  const { esc, $, $$ } = UI;
  const S = () => Store.S;
  const EX = DATA.EX;

  const subnav = () => `<div class="subnav"><div class="seg big">${[['okt', 'Økt'], ['lop', 'Løping'], ['ovelser', 'Øvelser'], ['logg', 'Logg']].map(([k, n]) => `<button class="${App.sub.trening === k ? 'on' : ''}" data-a="go" data-tab="trening" data-sub="${k}">${n}</button>`).join('')}</div></div>`;

  function itemRow(it) {
    const ex = EX[it.ex];
    let s;
    if (ex.kind === 'cardio') s = it.cardio.reps + ' × ' + it.cardio.work + ' min · ' + UI.nf1(it.cardio.speed) + ' km/t';
    else s = it.reps.length + ' sett × ' + (it.max ? 'maks' : (it.reps.every(r => r === it.reps[0]) ? it.reps[0] : it.reps.join('-'))) + (ex.kind === 'time' ? ' s' : ex.kind === 'side' ? ' per side' : '') + (it.w ? ' · ' + UI.nf(it.w) + ' kg' : '');
    return `<button class="item" data-a="exInfo" data-id="${it.ex}"><div class="fig-box" data-fig="${it.ex}"></div><div><div class="t">${esc(ex.n)}</div><div class="s">${s}${it.up ? ' · <span class="up">↑ et hakk opp</span>' : ''}</div></div>${ic('info')}</button>`;
  }

  function okt() {
    const o = App.sugOpts(); const sug = App.suggestion();
    const group = (lbl, k, list) => `<div><div class="lbl">${lbl}</div><div class="chips">${list.map(([v, n, i]) => `<button class="chip ${o[k] === v ? 'on' : ''}" data-a="sugOpt" data-k="${k}" data-v="${v}">${i ? ic(i) : ''}${n}</button>`).join('')}</div></div>`;
    const due = E.programDue().id;
    const progs = DATA.PROGRAMS.concat(S().programs || []);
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
        ${!isRun ? `<div class="flex mt space">${sug.program ? '<button class="link-btn" data-a="variation">Vis variasjon i stedet</button>' : '<span></span>'}<button class="link-btn" data-a="saveProgram">Lagre som program</button></div>` : ''}
      </section>
      <div class="section-h"><h2>Programmene dine</h2></div>
      ${progs.map(p => `<button class="card prog-card" data-a="program" data-id="${p.id}" style="margin-top:10px"><div class="kind-badge styrke">${ic(p.place === 'home' ? 'house' : 'gym')}</div><div class="grow"><h3>${esc(p.name)}</h3><div class="faint" style="font-size:.86rem">${esc(p.tag || '')}${p.tag ? ' · ' : ''}${p.items.length} øvelser · sist ${lastOf(p.id)}</div></div>${p.id === due ? '<span class="pill glo">Neste</span>' : ''}${ic('chev')}</button>`).join('')}`;
  }

  function lop() {
    const s = S(); const R = s.run;
    const runs = E.sorted().filter(w => w.type === 'lop' || (w.run && w.run.kind));
    const ints = runs.filter(w => w.run && w.run.kind === 'intervall' && w.run.speed);
    const pts = ints.map((w, i) => ({ x: i, y: w.run.speed }));
    const gain = Math.round((R.speed - (R.startSpeed || R.speed)) * 10) / 10;
    const km = runs.reduce((a, w) => a + (w.run && w.run.km || 0), 0);
    return `<section class="card run-hero"><div class="eyebrow">Neste intervalløkt</div>
      <div class="flex space mt" style="align-items:flex-end"><div class="big-num">${UI.nf1(R.speed)}<small>km/t</small></div><div class="kind-badge lop">${ic('run')}</div></div>
      <p class="muted mt" style="font-size:.95rem">${R.reps} drag × ${UI.nf(R.work)} min, med ${UI.nf(R.rest)} min gange på ${UI.nf1(R.walk)} km/t mellom. Klarer du alle, øker farten med 0,2 km/t.</p>
      <div class="kv"><div><b>${ints.length}</b><span>intervalløkter</span></div><div><b>${gain > 0 ? '+' : ''}${UI.nf1(gain)}</b><span>km/t siden start</span></div><div><b>${runs.length}</b><span>løpeøkter</span></div></div>
      <div class="btn-row"><button class="btn glo" data-a="startRun">${ic('play')} Start intervaller</button></div>
      <div class="btn-row" style="margin-top:8px"><button class="btn soft" data-a="easyRun">${ic('run')} Rolig tur</button><button class="btn soft" data-a="logWorkout" data-kind="lop">${ic('plus')} Logg tur</button></div></section>
      <div class="section-h"><h2>Fart over tid</h2></div>
      <section class="card">${UI.lineChart(pts, { cls: 'fjord', label: 'Intervallfart', empty: 'Grafen dukker opp etter to intervalløkter.' })}</section>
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

  function ovelser() {
    const f = App.lib; const home = App.libHome;
    const list = Object.values(EX).filter(ex => ex.kind !== 'cardio' && (f === 'alle' || ex.g[0] === f || (ex.g2 || []).includes(f)) && (!home || ex.req !== 'gym'));
    return `<div class="hscroll">${[['alle', 'Alle']].concat(E.ORDER.map(g => [g, DATA.GROUPS[g]])).map(([k, n]) => `<button class="chip ${f === k ? 'on' : ''}" data-a="libF" data-v="${k}">${n}</button>`).join('')}</div>
      <div class="flex space mt mb"><span class="faint" style="font-size:.88rem">${list.length} øvelser · trykk for utførelse</span><button class="chip ${home ? 'on' : ''}" data-a="libHome">${ic('house')} Kan gjøres hjemme</button></div>
      <div class="lib">${list.map(ex => { const b = E.best(ex.id); return `<button class="lib-card" data-a="exInfo" data-id="${ex.id}"><div class="fig-box" data-fig="${ex.id}"></div><b>${esc(ex.n)}</b><small>${b ? 'Beste: ' + (b.w ? UI.nf(b.w) + ' kg × ' : '') + b.r : esc(DATA.GROUPS[ex.g[0]])}</small></button>`; }).join('')}</div>`;
  }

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
  A.libF = el => { App.lib = el.dataset.v; App.render(); };
  A.libHome = () => { App.libHome = !App.libHome; App.render(); };
  A.logF = el => { App.logFilter = el.dataset.v; App.render(); };
  A.easyRun = () => {
    let min = 30;
    const sh = UI.sheet({ title: 'Rolig tur', body: `<p class="muted">Løp i et tempo der du kan prate. Det bygger utholdenhet uten å slite deg ut.</p><div class="center mt2">${UI.stepper('easymin', min, { step: 5, min: 5, max: 180, unit: 'min', cls: 'big' })}</div><button class="btn glo block mt2" data-x="go">${ic('play')} Start klokka</button>` });
    onStep.easymin = v => { min = v; };
    sh.el.querySelector('[data-x=go]').onclick = () => { sh.close(); Timer.start({ kind: 'lop', mode: 'rolig', title: 'Rolig løpetur', min, src: 'klokke', outdoor: true }); };
  };
  A.program = el => {
    const plan = E.fromProgram(el.dataset.id); if (!plan) return;
    const custom = (S().programs || []).some(p => p.id === el.dataset.id);
    const sh = UI.sheet({
      title: esc(plan.title),
      body: `<p class="muted">${esc(plan.sub)} · ca. ${plan.est} min. Vekt og repetisjoner er justert etter forrige gang.</p><div class="items">${plan.items.map(itemRow).join('')}</div>
        <button class="btn glo block mt2" data-x="go">${ic('play')} Start ${esc(plan.title)}</button>${custom ? '<button class="btn ghost block mt" data-x="del">Slett programmet</button>' : ''}`,
    });
    App.mountFigs(sh.el);
    sh.el.querySelector('[data-x=go]').onclick = () => { sh.close(); Player.start(plan); };
    if (custom) sh.el.querySelector('[data-x=del]').onclick = () => UI.confirmSheet('Slette programmet?', 'Øktene du har gjort med det, blir liggende i loggen.', () => { S().programs = S().programs.filter(p => p.id !== el.dataset.id); Store.save(); sh.close(); App.render(); }, { yes: 'Slett', danger: true });
  };
  A.saveProgram = () => {
    const sug = App.suggestion(); if (sug.kind !== 'styrke') return;
    const sh = UI.sheet({ title: 'Lagre som program', body: `<div class="field"><label for="pn">Navn</label><input id="pn" class="input" value="${sug.place === 'home' ? 'Hjemmeøkt' : 'Mitt program'}"></div><button class="btn glo block mt2" data-x="ok">Lagre</button>` });
    sh.el.querySelector('[data-x=ok]').onclick = () => {
      const name = $('#pn', sh.el).value.trim() || 'Mitt program';
      S().programs.push({ id: uid(), name, place: sug.place, tag: sug.place === 'home' ? 'Hjemme' : 'Senter', items: sug.items.map(it => ({ ex: it.ex, reps: it.reps, w: it.w || undefined, max: it.max })) });
      Store.save(); sh.close(); UI.toast('«' + esc(name) + '» er lagret under programmene dine.', { icon: 'list' }); App.render();
    };
  };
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
