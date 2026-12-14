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
      <div class="hero-chips"><span class="glass">${ic('peak')} ${esc(lv.peak.n)} · ${lv.peak.m.toLocaleString('nb-NO')} moh</span><span class="glass star">${ic('star')} ${stars}</span></div>
      <div class="hero-foot">
        <div class="lvl-row"><span class="lvl-name">${lv.lap ? 'Runde ' + (lv.lap + 1) + ': ' : 'Mot '}${esc(lv.peak.n)}</span><span class="lvl-hm"><b class="num">${Math.round(lv.into).toLocaleString('nb-NO')}</b> / ${lv.need.toLocaleString('nb-NO')} hm</span></div>
        <div class="bar"><i style="width:${(lv.into / lv.need * 100).toFixed(1)}%"></i></div>
        <div class="hero-week-lbl"><span>Ukevarden: <b>${p.stones} av ${p.goal}</b> ${p.stones >= p.goal ? 'steiner · full!' : 'steiner'}</span><span>${left <= 60 ? '<b>' + left + ' hm</b> til toppen' : (lv.done ? lv.done + (lv.done === 1 ? ' topp' : ' topper') + ' besteget' : 'Første topp venter')}</span></div>
        <div class="week">${days}</div>
      </div></section>`;
  }

  function sessionCard() {
    const s = S(); const t = D.today();
    const doneToday = s.workouts.filter(w => w.d === t);
    if (doneToday.length && !App.showExtra) {
      return `<section class="card"><div class="done-card"><div class="kind-badge">${ic('check')}</div><div class="grow"><div class="eyebrow">Dagens økt</div>
        <h3 class="display" style="font-size:1.35rem;margin-top:2px">Gjort. Steinen er lagt.</h3>
        <p class="muted" style="font-size:.92rem">${doneToday.map(w => esc(w.title) + (w.dur ? ' · ' + w.dur + ' min' : '')).join('<br>')}</p></div></div>
        <div class="flex mt"><span class="faint" style="font-size:.88rem;flex:1">Resten av dagen kan være hvile. Det er også en del av planen.</span><button class="link-btn" data-a="showExtra">Én til ${ic('chev')}</button></div></section>`;
    }
    const sug = suggestion(); const o = opts();
    const isRun = sug.kind === 'lop';
    const hardRun = isRun && (sug.mode === 'intervall' || sug.mode === 'terskel');
    const preview = isRun ? `<div class="kv">${sug.mode === 'rolig' || sug.mode === 'langtur' ? `<div><b>${sug.min} min</b><span>varighet</span></div><div><b>${sug.outdoor || !sug.speed ? 'Rolig' : UI.nf1(sug.speed)}</b><span>${sug.outdoor || !sug.speed ? 'tempo' : 'km/t'}</span></div><div><b>Prat</b><span>skal gå fint</span></div>`
        : sug.mode === 'gaalop' ? `<div><b>Trinn ${sug.stage + 1}</b><span>av ${DATA.STAGES.length}</span></div><div><b>${sug.reps} × ${UI.nf(sug.work)}</b><span>min løp</span></div><div><b>${sug.rest ? UI.nf(sug.rest) + ' min' : 'Ingen'}</b><span>gange mellom</span></div>`
        : `<div><b>${sug.reps} × ${UI.nf(sug.work)} min</b><span>drag</span></div><div><b>${sug.outdoor ? (sug.mode === 'terskel' ? 'Terskel' : 'Hardt') : UI.nf1(sug.speed)}</b><span>${sug.outdoor ? 'tempo' : 'km/t'}</span></div><div><b>${sug.outdoor ? 'Rolig' : UI.nf1(sug.walk)}</b><span>${sug.outdoor ? 'pause' : 'km/t pause'}</span></div>`}</div>`
      : `<div class="ex-preview">${sug.items.map(it => {
        const ex = DATA.EX[it.ex]; const sub = ex.kind === 'cardio' ? (it.cardio.reps + ' × ' + it.cardio.work + ' min') : (it.reps.length + ' × ' + (it.max ? 'maks' : it.reps[0]) + (it.w ? ' · ' + UI.nf(it.w) + ' kg' : ''));
        return `<div class="exp"><div class="fig-box" data-fig="${it.ex}"></div><b>${esc(ex.n)}</b><small>${sub}${it.up ? ' <span style="color:var(--mose)">↑</span>' : ''}</small></div>`;
      }).join('')}</div>`;
    const seg = (k, opts_) => `<div class="seg">${opts_.map(([v, n]) => `<button class="${o[k] === v ? 'on' : ''}" data-a="sugOpt" data-k="${k}" data-v="${v}">${n}</button>`).join('')}</div>`;
    return `<section class="card session">
      <div class="session-top"><div><div class="eyebrow">${App.showExtra ? 'En økt til' : 'Dagens forslag'}</div><h3>${esc(sug.title)}</h3><div class="sub">${esc(sug.sub)} · ca. ${sug.est} min</div></div>
        <div class="kind-badge ${isRun ? (hardRun ? 'lop-hard' : 'lop') : sug.kind}">${ic(isRun ? (DATA.RUN_TYPES[sug.mode] || DATA.RUN_TYPES.rolig).icon : 'dumbbell')}</div></div>
      <ul class="reasons">${sug.reasons.slice(0, 3).map(r => `<li>${esc(r)}</li>`).join('')}</ul>
      ${preview}
      <div class="tune">
        ${seg('len', [['kort', 'Kort · 15–25 min'], ['lang', 'Lang · 40–60 min']])}
        ${seg('place', [['home', 'Hjemme'], ['gym', 'Senteret']])}
        ${App.tuneOpen ? (o.place === 'home' ? seg('equip', [['db', 'Benk og manualer'], ['bw', 'Kroppsvekt']]) : '') + seg('kind', [['auto', 'La appen velge'], ['styrke', 'Styrke'], ['lop', 'Løping']]) : ''}
      </div>
      <div class="btn-row"><button class="btn glo" data-a="startSug">${ic('play')} Start økta</button><button class="icon-btn" style="width:52px;height:52px" data-a="shuffle" aria-label="Nytt forslag">${ic('shuffle')}</button></div>
      <button class="ig-hint" data-a="igang" data-kind="okt">${ic('sparkle')}<span>Tungt å komme i gang? <b>Bare hjelp meg i gang</b></span></button>
      <div class="flex mt space"><button class="link-btn" data-a="tuneMore">${App.tuneOpen ? 'Færre valg' : 'Utstyr og type'} ${ic(App.tuneOpen ? 'down' : 'chev')}</button>${isRun ? (E.runProg().sessions.length > 1 ? '<button class="link-btn" data-a="pickRunToday">Annen løpeøkt</button>' : '') : `<button class="link-btn" data-a="pickProgToday">${sug.program ? 'Annet program' : 'Velg program'}</button>`}</div>
    </section>`;
  }

  function quick() {
    const s = S(); const t = D.today();
    const cs = s.choices.slice(0, 2);
    const lastW = s.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1).pop();
    return `<div class="section-h"><h2>Logg på ett trykk</h2><button class="link" data-a="quick">Alle</button></div>
      <div class="quick">
        ${cs.map(c => { const n = E.choicesOn(t, c.id); return `<button class="qbtn" data-a="choice" data-id="${c.id}"><span class="qi okker">${ic(c.id === 'kveld' ? 'night' : c.id === 'brus' ? 'glass' : 'snack')}</span><b>${esc(c.n)}</b><small>Tenner en stjerne</small>${n ? `<span class="count">${ic('star')} ${n}</span>` : ''}</button>`; }).join('')}
        <button class="qbtn" data-a="weight"><span class="qi fjord">${ic('scale')}</span><b>Vekt</b><small>${lastW ? UI.nf1(lastW.kg) + ' kg ' + D.rel(lastW.d) : 'Ikke registrert ennå'}</small></button>
        <button class="qbtn" data-a="logWorkout"><span class="qi mose">${ic('stone')}</span><b>Logg gjort økt</b><small>Gjort uten appen</small></button>
      </div>`;
  }

  function habits() {
    const s = S(); const t = D.today(); const L = s.habitLog[t] || [];
    const hs = s.habits.filter(h => h.on); if (!hs.length) return '';
    const done = hs.filter(h => L.includes(h.id)).length;
    return `<div class="section-h"><h2>Vaner i dag</h2><span class="faint num" style="font-weight:600">${done} av ${hs.length}</span></div>
      <section class="card card-tight"><div class="list">${hs.map(h => {
        const on = L.includes(h.id); const st = E.habitStreak(h.id);
        return `<button class="li tap" data-a="habit" data-id="${h.id}" style="width:100%;text-align:left"><span class="ck lyng ${on ? 'on' : ''}">${ic('check')}</span><span class="grow"><span class="t" style="display:block">${esc(h.n)}</span></span>${st ? `<span class="streak ${st >= 3 ? 'hot' : ''}">${ic('flame')} ${st}</span>` : ''}</button>`;
      }).join('')}</div></section>`;
  }

  function home() {
    const s = S(); const t = D.today(); const H = s.house;
    const i = E.extraIndex(t); const ex = DATA.EXTRA[i]; const log = H.extraLog[t] || {};
    const rl = H.routineLog[t] || [];
    const cl = E.cleanToday();
    const n = E.extrasDone(); const next = [7, 14, 28, 56].find(x => x > n);
    const routines = H.routines.map(r => { const on = rl.includes(r.id); return `<button class="rt ${on ? 'on' : ''}" data-a="routine" data-id="${r.id}"><span class="ck ${on ? 'on' : ''}">${ic('check')}</span>${esc(r.n)}</button>`; }).join('');
    const cleanRow = it => `<button class="li tap ${it.done ? 'done' : ''}" data-a="clean" data-key="${it.key}" style="width:100%;text-align:left"><span class="ck ${it.done ? 'on' : ''}">${ic('check')}</span><span class="grow"><span class="t" style="display:block">${esc(it.name)}</span><span class="s">${esc(it.room.name)} · ca. ${it.min} min</span></span></button>`;
    return `<div class="section-h"><h2>Hjemme i dag</h2><button class="link" data-a="go" data-tab="hjem">Husplanen</button></div>
      <section class="card extra ${log.done ? 'done' : ''}">
        <div class="flex space"><span class="eyebrow">Dagens ekstraoppgave · 10 min</span>${log.done ? `<span class="pill mose">${ic('check')} Gjort</span>` : ''}</div>
        <h3>${esc(ex.n)}</h3>
        <div class="progress-mini mt"><div class="bar"><i style="width:${next ? (n / next * 100) : 100}%"></i></div><span>${next ? n + ' av ' + next + ' til «' + ({ 7: 'Sju små løft', 14: 'God flyt', 28: 'Hjemmebane', 56: 'Ordensmester' })[next] + '»' : 'Ordensmester!'}</span></div>
        <div class="btn-row">${log.done ? `<button class="btn ghost small" data-a="houseExtra">Angre</button>` : `<button class="btn mose" data-a="houseExtra">${ic('check')} Gjort</button><button class="btn soft" data-a="extraSwap">${ic('swap')} Bytt</button>`}</div>
        ${log.done ? '' : `<button class="ig-hint" data-a="igang" data-kind="extra">${ic('sparkle')}<span>Står det stille? <b>Hjelp meg i gang</b></span></button>`}
      </section>
      <section class="card card-tight"><div class="eyebrow" style="margin-bottom:10px">Daglige rutiner</div><div class="routines">${routines}</div></section>
      ${H.setup ? (cl.today.length || cl.earlier.length ? `<section class="card card-tight"><div class="eyebrow" style="margin:2px 0 2px">Vask i dag</div><div class="list">${cl.today.map(cleanRow).join('')}${cl.earlier.length ? `<div class="s faint" style="padding:10px 2px 0;font-size:.82rem">Fra tidligere i uka, når det passer:</div>${cl.earlier.slice(0, 3).map(cleanRow).join('')}` : ''}</div></section>` : `<section class="card card-tight"><div class="flex"><span class="ck on">${ic('check')}</span><span class="grow muted">Ingen vask på planen i dag.</span></div></section>`)
        : `<section class="card card-tight"><div class="flex"><div class="kind-badge" style="background:var(--mose-lys);color:var(--mose)">${ic('house')}</div><div class="grow"><b>Lag din egen vaskeplan</b><div class="s faint" style="font-size:.86rem">Fortell hvor mange rom du har, så fordeler appen vasken jevnt utover uka.</div></div></div><button class="btn soft block mt" data-a="houseSetup">Sett opp boligen</button></section>`}`;
  }

  Views.idag = () => {
    const p = S().profile; const t = D.today();
    return `<header class="top"><div><div class="eyebrow">${D.pretty(t)} · uke ${D.weekNo(t)}</div><h1 class="display">${greet()}${p.name ? ', ' + esc(p.name) : ''}</h1></div>
      <button class="avatar" data-a="settings" aria-label="Innstillinger">${p.name ? esc(p.name[0].toUpperCase()) : ic('settings')}</button></header>
      ${hero()}
      <div style="height:12px"></div>
      ${sessionCard()}
      ${quick()}
      ${habits()}
      ${home()}
      <p class="faint center mt2" style="font-size:.84rem">${Store.hmOn(t) ? 'I dag: +' + Store.hmOn(t) + ' høydemeter.' : 'Hver lille ting du gjør i dag, tar deg høyere opp.'}</p>`;
  };

  // ---------- handlinger ----------
  A.sugOpt = el => {
    const o = opts(); o[el.dataset.k] = el.dataset.v; if (el.dataset.k === 'place' && el.dataset.v === 'home' && !o.equip) o.equip = 'db';
    App.sug = null; Store.save(); App.render(); UI.haptic(6);
  };
  A.shuffle = () => { S().sugSeed = (S().sugSeed || 0) + 1; App.sug = null; Store.save(); App.render(); UI.haptic(8); };
  A.tuneMore = () => { App.tuneOpen = !App.tuneOpen; App.render(); };
  A.showExtra = () => { App.showExtra = true; App.sug = null; App.render(); };
  A.variation = () => { const o = opts(); App.sug = E.suggest({ len: o.len, place: o.place, equip: 'full', kind: 'styrke', variation: true }); App.render(); };
  A.startSug = () => { const sug = suggestion(); if (sug.kind === 'lop') Timer.start(sug); else Player.start(sug); };
  A.startToday = A.startSug;
  A.startRun = () => { const m = E.mainInterval(); if (m) Timer.start(E.runPlanFrom(m, 'lang', [])); else { const o = opts(); Timer.start(E.suggest({ len: o.len, place: o.place, equip: o.equip, kind: 'lop' })); } };
  A.pickRunToday = () => {
    const sh = UI.sheet({ title: 'Velg løpeøkt', body: `<p class="muted">Fra løpeprogrammet «${esc(E.runProg().name)}».</p><div class="list mt">${E.runProg().sessions.map(x => `<button class="li tap" data-sid="${x.id}" style="width:100%;text-align:left"><span class="kind-badge ${DATA.RUN_TYPES[x.type].hard ? 'lop-hard' : 'lop'}" style="width:42px;height:42px;border-radius:14px">${ic(DATA.RUN_TYPES[x.type].icon)}</span><span class="grow"><span class="t" style="display:block">${esc(x.name)}</span><span class="s">${esc(E.sessionSummary(x))}</span></span>${ic('chev')}</button>`).join('')}</div>` });
    sh.el.querySelectorAll('[data-sid]').forEach(b => b.onclick = () => { const o = opts(); App.sug = E.suggest({ len: o.len, place: o.place, equip: o.equip, kind: 'lop', pickSid: b.dataset.sid }); sh.close(); App.render(); });
  };
  A.pickProgToday = () => {
    const o = opts(); const progs = E.programs();
    const sh = UI.sheet({ title: 'Velg program', body: `<div class="list">${progs.map(p => `<button class="li tap" data-pid="${p.id}" style="width:100%;text-align:left"><span class="kind-badge styrke" style="width:42px;height:42px;border-radius:14px">${ic(p.place === 'home' ? 'house' : 'gym')}</span><span class="grow"><span class="t" style="display:block">${esc(p.name)}</span><span class="s">${p.place === 'home' ? 'Hjemme' : 'Senter'} · ${p.items.length} øvelser · ca. ${E.programEst(p)} min</span></span>${ic('chev')}</button>`).join('')}
      <button class="li tap" data-pid="" style="width:100%;text-align:left"><span class="kind-badge" style="width:42px;height:42px;border-radius:14px;background:var(--papir-2)">${ic('sparkle')}</span><span class="grow"><span class="t" style="display:block">La appen sette sammen</span><span class="s">Variert økt ut fra muskelgruppene som trenger det</span></span>${ic('chev')}</button></div>
      <button class="btn soft block mt" data-x="new">${ic('plus')} Lag et nytt program</button>` });
    sh.el.querySelectorAll('[data-pid]').forEach(b => b.onclick = () => {
      const id = b.dataset.pid;
      App.sug = id ? E.suggest({ len: o.len, place: o.place, equip: o.place === 'gym' ? 'full' : o.equip, kind: 'styrke', pickProgram: id }) : E.suggest({ len: o.len, place: o.place, equip: o.place === 'gym' ? 'full' : o.equip, kind: 'styrke', variation: true });
      sh.close(); App.render();
    });
    sh.el.querySelector('[data-x=new]').onclick = () => { sh.close(); Edit.editProgram(null); };
  };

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
  A.extraSwap = () => { E.swapExtra(D.today()); App.render(); UI.haptic(6); };
  A.routine = el => {
    const t = D.today(); const H = S().house; const L = H.routineLog[t] = H.routineLog[t] || []; const id = el.dataset.id;
    if (L.includes(id)) { H.routineLog[t] = L.filter(x => x !== id); Store.revoke('rt:' + t + ':' + id); }
    else { L.push(id); Reward.give('routine', DATA.HM.routine, 'rt:' + t + ':' + id, '', { el }); UI.sound.tap(); if (L.length === H.routines.length) UI.toast('Alle rutinene er gjort. Huset holder seg fint.', { icon: 'home' }); }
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
