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
  function quick() {
    const s = S(); const t = D.today();
    const cs = s.choices.slice(0, 2);
    const lastW = s.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1).pop();
    return `<div class="section-h"><h2>Logg</h2><button class="link" data-a="quick">Mer</button></div>
      <section class="card card-tight"><div class="list">
        ${cs.map(c => choiceRow(c, t)).join('')}
        <button class="qrow" data-a="weight">${ic('scale')}<span class="grow"><span class="t">Vekt</span>${lastW ? `<span class="s">Sist ${D.rel(lastW.d)}</span>` : ''}</span>${lastW ? `<span class="meta">${UI.nf1(lastW.kg)} kg</span>` : ''}<span class="add">${ic('plus')}</span></button>
        <button class="qrow" data-a="logWorkout">${ic('stone')}<span class="grow"><span class="t">Økt gjort uten appen</span></span><span class="add">${ic('plus')}</span></button>
      </div></section>`;
  }

  function habits() {
    const s = S(); const t = D.today(); const L = s.habitLog[t] || [];
    const hs = s.habits.filter(h => h.on); if (!hs.length) return '';
    const done = hs.filter(h => L.includes(h.id)).length;
    return `<div class="section-h"><h2>Vaner i dag</h2><span class="faint num" style="font-weight:600">${done} av ${hs.length}</span></div>
      <section class="card card-tight"><div class="list">${hs.map(h => {
        const on = L.includes(h.id); const st = E.habitStreak(h.id);
        return `<button class="li tap" data-a="habit" data-id="${h.id}" style="width:100%;text-align:left"><span class="ck ${on ? 'on' : ''}">${ic('check')}</span><span class="grow"><span class="t" style="display:block">${esc(h.n)}</span></span>${st ? `<span class="streak ${st >= 3 ? 'hot' : ''}">${ic('flame')} ${st}</span>` : ''}</button>`;
      }).join('')}</div></section>`;
  }

  function home() {
    const s = S(); const t = D.today(); const H = s.house;
    const i = E.extraIndex(t); const ex = DATA.EXTRA[i]; const log = H.extraLog[t] || {};
    const rl = H.routineLog[t] || [];
    const cl = E.cleanToday();
    const n = E.extrasDone(); const next = [7, 14, 28, 56].find(x => x > n);
    const check = (on, a, attrs, t1, t2) => `<button class="li tap slim ${on ? 'on' : ''}" data-a="${a}" ${attrs} style="width:100%;text-align:left"><span class="ck ${on ? 'on' : ''}">${ic('check')}</span><span class="grow"><span class="t" style="display:block">${t1}</span>${t2 ? `<span class="s">${t2}</span>` : ''}</span></button>`;
    const routines = H.routines.map(r => check(rl.includes(r.id), 'routine', `data-id="${r.id}"`, esc(r.n))).join('');
    const cleanRow = it => check(it.done, 'clean', `data-key="${it.key}"`, esc(it.name), esc(it.room.name) + ' · ca. ' + it.min + ' min');
    const clean = !H.setup ? '' : cl.today.length || cl.earlier.length
      ? `<div class="sub-lbl">Vask</div>${cl.today.map(cleanRow).join('')}${cl.earlier.length ? `<div class="sub-lbl" style="border-top:0;padding-top:8px;font-weight:500">Fra tidligere i uka, når det passer</div>${cl.earlier.slice(0, 3).map(cleanRow).join('')}` : ''}`
      : `<div class="sub-lbl">Vask</div><p class="faint" style="font-size:.9rem;padding:6px 2px 4px">Ingen vask på planen i dag.</p>`;
    return `<div class="section-h"><h2>Hjemme</h2><button class="link" data-a="go" data-tab="hjem">Husplanen</button></div>
      <section class="card extra ${log.done ? 'done' : ''}">
        <div class="flex space"><span class="eyebrow">Ekstraoppgave · ca. 10 min</span>${log.done ? `<span class="pill mose">${ic('check')} Gjort</span>` : ''}</div>
        <h3>${esc(ex.n)}</h3>
        ${next ? `<p class="faint" style="font-size:.86rem">${n} av ${next} mot merket «${({ 7: 'Sju små løft', 14: 'God flyt', 28: 'Hjemmebane', 56: 'Ordensmester' })[next]}»</p>` : ''}
        <div class="btn-row">${log.done ? `<button class="btn ghost small" data-a="houseExtra">Angre</button>` : `<button class="btn mose" data-a="houseExtra">${ic('check')} Gjort</button><button class="btn soft" data-a="extraSwap">${ic('swap')} Bytt</button>`}</div>
        ${log.done ? '' : `<button class="ig-hint" data-a="igang" data-kind="extra">Står det stille? <b>Hjelp meg i gang</b></button>`}
      </section>
      <section class="card card-tight"><div class="list"><div class="sub-lbl">Daglige rutiner</div>${routines}${clean}</div>
        ${H.setup ? '' : `<div class="sub-lbl">Vask</div><p class="faint" style="font-size:.9rem;padding:4px 2px 0">Fortell hvor mange rom du har, så fordeler appen vasken jevnt utover uka.</p><button class="btn soft block mt" data-a="houseSetup">Sett opp boligen</button>`}</section>`;
  }

  Views.idag = () => {
    const p = S().profile; const t = D.today();
    return `<header class="top"><div><div class="eyebrow">${cap(D.pretty(t))} · uke ${D.weekNo(t)}</div><h1 class="display">${greet()}${p.name ? ', ' + esc(p.name) : ''}</h1></div>
      <button class="avatar" data-a="settings" aria-label="Deg og appen">${Avatar.portrait()}</button></header>
      ${hero()}
      <div style="height:12px"></div>
      ${!Avatar.saved() && !S().avatarLater ? `<section class="card card-tight mb"><div class="av-invite"><button class="av-invite grow" data-a="avatar">${Avatar.portrait()}<span class="grow"><b>Lag avataren din</b><small>Den gjør øvelsene sammen med deg og går opp fjellet ditt.</small></span></button><button class="icon-btn" data-a="avLater" aria-label="Ikke nå">${ic('x')}</button></div></section>` : ''}
      ${sessionCard()}
      ${quick()}
      ${habits()}
      ${home()}
      ${Store.hmOn(t) ? `<p class="faint center mt2" style="font-size:.86rem">+${Store.hmOn(t)} høydemeter i dag</p>` : ''}`;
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
