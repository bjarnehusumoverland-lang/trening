/* Driv – app-skall: navigasjon, handlinger, belønninger, feiringer og felles ark. */
(function () {
  const { esc, $, $$ } = UI;
  const App = window.App = {
    tab: 'idag', sub: { trening: 'okt', fremgang: 'samling', hjem: 'plan' }, sug: null, showExtra: false,
    lib: 'alle', logFilter: 'alle', wRange: 90, tuneOpen: false,
  };
  const A = window.A = {};
  const onStep = window.onStep = {};
  const Views = window.Views = window.Views || {};
  const S = () => Store.S;

  // ---------- tema ----------
  function applyTheme() {
    const p = S().profile; const r = document.documentElement;
    const dark = p.theme === 'dark' || (p.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    r.dataset.theme = dark ? 'dark' : 'light';
    r.dataset.rolig = p.calm ? '1' : '0';
    const m = $('meta[name=theme-color]'); if (m) m.content = dark ? '#10191D' : '#F6F1E7';
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  App.applyTheme = applyTheme;

  // ---------- tegning ----------
  function mountFigs(root) {
    $$('[data-fig]', root).forEach(el => {
      const ex = DATA.EX[el.dataset.fig]; if (!ex || el.dataset.mounted) return;
      el.dataset.mounted = '1'; Fig.mount(el, ex.fig, { still: el.dataset.still === '1', label: 'Slik gjør du ' + ex.n.toLowerCase() });
    });
  }
  App.mountFigs = mountFigs;

  function render(o = {}) {
    const v = Views[App.tab]; if (!v) return;
    const main = $('#view'); const y = window.scrollY;
    main.innerHTML = `<div class="view${o.anim ? ' anim' : ''}">${v()}</div>`;
    mountFigs(main);
    (App.afterRender || []).forEach(f => { try { f(); } catch (e) { console.warn(e); } });
    $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === App.tab));
    if (o.top) window.scrollTo(0, 0); else window.scrollTo(0, y);
  }
  App.render = render;

  function go(tab, sub) {
    if (sub) App.sub[tab] = sub;
    const changed = App.tab !== tab; App.tab = tab;
    render({ anim: true, top: changed || !!sub });
    UI.haptic(6);
  }
  App.go = go;

  // ---------- delegering ----------
  document.addEventListener('click', e => {
    const st = e.target.closest('[data-st]');
    if (st) { stepClick(st); return; }
    const t = e.target.closest('[data-a]'); if (!t) return;
    const fn = A[t.dataset.a]; if (fn) { e.preventDefault(); fn(t, e); }
  });

  function fmtStep(st, v) {
    if (v === '' || v == null || isNaN(v)) return '–';
    const dec = +st.dataset.dec; return Number(v).toLocaleString('nb-NO', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function setStep(st, v) {
    st.dataset.val = v;
    st.querySelector('.st-val').innerHTML = esc(fmtStep(st, v)) + (st.dataset.unit ? `<small>${esc(st.dataset.unit)}</small>` : '');
  }
  function fireStep(st, v) { const h = onStep[st.dataset.name]; if (h) h(v, st); }
  function stepClick(b) {
    const st = b.closest('.stepper'); if (!st) return;
    const step = +st.dataset.step, min = +st.dataset.min, max = +st.dataset.max, dec = +st.dataset.dec;
    let v = st.dataset.val === '' ? null : +st.dataset.val;
    if (b.dataset.st === 'edit') {
      const inp = document.createElement('input'); inp.type = 'text'; inp.inputMode = dec ? 'decimal' : 'numeric'; inp.value = v == null ? '' : String(v).replace('.', ',');
      inp.setAttribute('aria-label', 'Skriv inn verdi');
      const btn = st.querySelector('.st-val'); btn.replaceWith(inp); inp.focus(); inp.select();
      const done = () => {
        let n = parseFloat(inp.value.replace(',', '.'));
        const nb = document.createElement('button'); nb.className = 'st-val'; nb.dataset.st = 'edit'; inp.replaceWith(nb);
        if (isNaN(n)) n = v; else n = Math.min(max, Math.max(min, n));
        setStep(st, n == null ? '' : n); if (n != null && n !== v) fireStep(st, n);
      };
      inp.addEventListener('blur', done, { once: true });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); });
      return;
    }
    const dir = +b.dataset.st;
    if (v == null) v = +(st.dataset.start || min);
    v = Math.round((v + dir * step) * Math.pow(10, dec + 1)) / Math.pow(10, dec + 1);
    v = Math.min(max, Math.max(min, v));
    setStep(st, v); fireStep(st, v); UI.haptic(5);
  }

  // ---------- fjellheimen ----------
  function unlockedSet(done) { return new Set(DATA.PEAKS.slice(0, done).map(p => p.u)); }
  function sceneParams(extra) {
    const lv = Store.level(Store.totalHm()); const t = D.today(); const ws = D.weekStart(t); const m = D.month(t);
    return Object.assign({
      stones: E.weekCount(ws), goal: E.goal(), fullWeeks: E.fullWeeks().filter(w => w !== ws).length,
      stars: E.starsInMonth(m), cons: E.constellationFor(m), progress: lv.into / lv.need, unlocked: unlockedSet(lv.done),
    }, extra || {});
  }
  App.sceneParams = sceneParams; App.unlockedSet = unlockedSet;

  // ---------- belønninger ----------
  const queue = []; let showing = false;
  function enqueue(fn) { queue.push(fn); if (!showing) next(); }
  function next() { const fn = queue.shift(); if (!fn) { showing = false; return; } showing = true; fn(() => setTimeout(next, 180)); }
  App.enqueue = enqueue;

  const Reward = window.Reward = {
    give(kind, hm, ref, label, o = {}) {
      const before = Store.level(Store.totalHm());
      Store.award(kind, hm, ref, label);
      if (o.el && o.el.getBoundingClientRect) { const r = o.el.getBoundingClientRect(); UI.flyHm(hm, r.left + r.width / 2, r.top + 10); }
      Reward.after(before);
      return hm;
    },
    after() {
      const lv = Store.level(Store.totalHm());
      const doneNow = lv.done + Math.max(0, lv.lap - 1);
      while (S().peaksSeen < doneNow) {
        const i = S().peaksSeen; S().peaksSeen++;
        enqueue(close => Cel.summit(Math.min(i, DATA.PEAKS.length - 1), i >= DATA.PEAKS.length, close));
      }
      E.checkBadges().forEach(b => enqueue(close => Cel.badge(b, close)));
      Store.save();
    },
  };

  // ---------- økter ----------
  function finishWorkout(w, o = {}) {
    w.id = w.id || uid(); w.d = w.d || D.today(); w.ts = w.ts || Date.now();
    const prs = [];
    (w.items || []).forEach(it => {
      const ex = DATA.EX[it.ex]; if (!ex || ex.kind === 'cardio') return;
      const done = (it.sets || []).filter(s => s.done); if (!done.length) return;
      const prev = E.best(it.ex);
      let b = null; done.forEach(s => { const v = ex.load === 'bw' ? (s.r || 0) : E.e1rm(s.w, s.r); if (!b || v > b.v) b = { v, w: s.w, r: s.r }; });
      if (prev && b && b.v > prev.v + 0.01 && (ex.load === 'bw' || b.w)) prs.push({ ex: it.ex, w: b.w, r: b.r });
    });
    w.prs = prs;
    const ws = D.weekStart(w.d); const before = E.weekCount(ws);
    const lvBefore = Store.level(Store.totalHm());
    S().workouts.push(w);
    let hm = DATA.HM.workout + ((w.dur || 0) >= 35 ? DATA.HM.longBonus : 0) + Math.min(3, prs.length) * DATA.HM.pr;
    Store.award('workout', hm, w.id, w.title);
    let weekFull = false;
    if (before < E.goal() && before + 1 >= E.goal()) { Store.award('week', DATA.HM.weekVarde, 'week:' + ws, 'Full ukevarde'); weekFull = true; hm += DATA.HM.weekVarde; }
    Store.save(true);
    App.sug = null; App.runPickSid = null;
    render();
    enqueue(close => Cel.workout(w, { hm, prs, weekFull, stones: before + 1, thisWeek: ws === D.weekStart(D.today()) }, close));
    Reward.after(lvBefore);
  }
  App.finishWorkout = finishWorkout;

  function deleteWorkout(id) {
    const s = S(); const w = s.workouts.find(x => x.id === id); if (!w) return;
    const ws = D.weekStart(w.d);
    s.workouts = s.workouts.filter(x => x.id !== id);
    Store.revoke(id);
    if (E.weekCount(ws) < E.goal()) Store.revoke('week:' + ws);
    Store.save(true); App.sug = null; render();
    UI.toast('Økta er slettet.', { icon: 'trash' });
  }
  App.deleteWorkout = deleteWorkout;

  // ---------- feiringer ----------
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  function peakArt(peak, i) {
    const sno = i >= 16;
    return `<svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMid slice"><defs>
      <linearGradient id="pa-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F3350"/><stop offset=".6" stop-color="#9A7C8C"/><stop offset="1" stop-color="#F2C48F"/></linearGradient>
      <radialGradient id="pa-g" cx=".5" cy=".42" r=".5"><stop offset="0" stop-color="#FFE3AE" stop-opacity=".85"/><stop offset="1" stop-color="#FFE3AE" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="230" fill="url(#pa-s)"/>
      <g class="rays" opacity=".25">${Array.from({ length: 12 }, (_, k) => `<path d="M200 96 L${200 + Math.cos(k * Math.PI / 6) * 320} ${96 + Math.sin(k * Math.PI / 6) * 320} L${200 + Math.cos(k * Math.PI / 6 + .12) * 320} ${96 + Math.sin(k * Math.PI / 6 + .12) * 320} Z" fill="#FFF1D0"/>`).join('')}</g>
      <circle cx="200" cy="96" r="120" fill="url(#pa-g)"/>
      <path d="M0 200 L60 150 L100 170 L150 120 L200 96 L250 128 L300 112 L350 150 L400 140 L400 230 L0 230 Z" fill="#3E4A64"/>
      <path d="M200 96 L188 112 L196 110 L200 118 L206 110 L214 113 Z" fill="#F1F2F4" opacity="${sno ? 1 : .85}"/>
      <path d="M0 230 L0 196 C80 186 160 204 240 196 C300 190 360 200 400 194 L400 230 Z" fill="#26323F"/>
      <g class="flagpole"><path d="M200 96 L200 58" stroke="#F3EEE4" stroke-width="2"/><path d="M200 60 L226 66 L200 73 Z" fill="#E9B85E"/></g>
      ${window.Avatar ? `<g class="cheer-me">${Avatar.place(189, 103.5, 34, 'cheer')}</g>` : ''}</svg>`;
  }
  const Cel = window.Cel = {
    workout(w, info, close) {
      const p = sceneParams({ drop: info.thisWeek, cheer: true, stones: info.thisWeek ? info.stones : E.weekCount(D.weekStart(D.today())), vb: '118 104 216 146' });
      const prs = info.prs.map(pr => `<span class="pill okker">${ic('bolt')} ${esc(DATA.EX[pr.ex].n)}${pr.w ? ' ' + UI.nf(pr.w) + ' kg' : ''} × ${pr.r}</span>`).join('');
      const sets = (w.items || []).reduce((a, it) => a + (it.sets || []).filter(s => s.done).length, 0);
      const vol = (w.items || []).reduce((a, it) => a + (it.sets || []).filter(s => s.done).reduce((b, s) => b + (s.w || 0) * (s.r || 0), 0), 0);
      const nr = info.thisWeek ? info.stones : null;
      const s = UI.sheet({
        cls: 'celebrate', sticky: true,
        body: `<div class="cel-art">${Scene.render(p)}</div><div class="cel-fade">
          <div></div>
          <h2 class="cel-title">${info.weekFull ? 'Ukevarden er full!' : nr ? 'Stein nummer ' + nr + ' er lagt' : 'Økta er lagt i varden'}</h2>
          <p class="cel-sub">${info.weekFull ? E.goal() + ' økter denne uka. Varden står og viser vei.' : esc(pick(DATA.PRAISE.workout))}</p>
          <div class="cel-stats">${w.dur ? `<span class="pill">${ic('clock')} ${w.dur} min</span>` : ''}${sets ? `<span class="pill">${ic('check')} ${sets} sett</span>` : ''}${vol ? `<span class="pill">${ic('dumbbell')} ${Math.round(vol).toLocaleString('nb-NO')} kg løftet</span>` : ''}${w.run && w.run.speed && w.run.kind === 'intervall' ? `<span class="pill fjord">${ic('run')} ${UI.nf1(w.run.speed)} km/t</span>` : ''}${w.run && w.run.km ? `<span class="pill fjord">${ic('run')} ${UI.nf(w.run.km)} km</span>` : ''}${prs}</div>
          <div class="cel-hm">+${info.hm} hm</div>
          <button class="btn primary block mt2" data-x="ok">Fortsett</button></div>`,
        onClose: close,
      });
      s.el.querySelector('[data-x=ok]').onclick = s.close;
      setTimeout(() => { UI.sound.stone(); UI.haptic([14]); }, info.thisWeek ? 900 : 100);
      if (info.weekFull) setTimeout(() => UI.sound.chime(), 1700);
    },
    summit(i, lap, close) {
      const peak = DATA.PEAKS[i]; const u = DATA.UNLOCKS[peak.u];
      const p = sceneParams({ fresh: peak.u, unlocked: unlockedSet(Math.min(i + 1, DATA.PEAKS.length)) });
      const s = UI.sheet({
        cls: 'celebrate', sticky: true,
        body: `<div class="peak-art">${peakArt(peak, i)}</div><div class="cel-fade">
          <div></div>
          <div class="eyebrow mt2">Topp ${i + 1} av ${DATA.PEAKS.length}${lap ? ' · ny runde' : ''}</div>
          <h2 class="cel-title" style="margin-top:6px">Du står på toppen av ${esc(peak.n)}</h2>
          <p class="cel-sub">${peak.m.toLocaleString('nb-NO')} moh · ${esc(peak.sted)}. Hver høydemeter kom fra noe du faktisk gjorde.</p>
          ${lap ? '' : `<div class="card mt2" style="text-align:left;background:var(--papir-2);box-shadow:none"><div class="eyebrow">Nytt i fjellheimen</div><div style="font-family:var(--display);font-size:1.3rem;margin-top:4px">${esc(u.n)}</div><p class="muted" style="font-size:.92rem">${esc(u.d)}</p><div class="cel-art mt" style="height:170px;margin:12px 0 0">${Scene.render(p)}</div></div>`}
          <button class="btn glo block mt2" data-x="ok">Videre mot ${esc((DATA.PEAKS[i + 1] || DATA.PEAKS[DATA.PEAKS.length - 1]).n)}</button></div>`,
        onClose: close,
      });
      s.el.querySelector('[data-x=ok]').onclick = s.close;
      setTimeout(() => { UI.sound.summit(); UI.haptic([20, 60, 20]); }, 300);
    },
    badge(b, close) {
      const s = UI.sheet({
        cls: 'celebrate', sticky: true,
        body: `<div class="badge-art">${ic(b.g)}</div><div class="cel-fade"><div></div>
          <div class="eyebrow mt2">Nytt merke</div><h2 class="cel-title" style="margin-top:6px">${esc(b.n)}</h2><p class="cel-sub">${esc(b.d)}.</p>
          <button class="btn primary block mt2" data-x="ok">Fint</button></div>`,
        onClose: close,
      });
      s.el.querySelector('[data-x=ok]').onclick = s.close;
      setTimeout(() => { UI.sound.chime(); UI.haptic(16); }, 250);
    },
  };

  // ---------- gode valg, vaner, vekt ----------
  A.choice = (el) => {
    const id = el.dataset.id; const c = S().choices.find(x => x.id === id); if (!c) return;
    const t = D.today(); const n = E.choicesOn(t, id);
    if (n >= (c.max || 3)) { UI.toast('Du har allerede registrert dette ' + n + ' ' + (n === 1 ? 'gang' : 'ganger') + ' i dag. Godt jobba.', { icon: 'star', tone: 'star' }); return; }
    const entry = { id: uid(), c: id, d: t, ts: Date.now() };
    S().choiceLog.push(entry);
    const m = D.month(t); const stars = E.starsInMonth(m); const cons = E.constellationFor(m);
    Reward.give('choice', DATA.HM.choice, entry.id, c.n, { el });
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    UI.sound.star(); UI.haptic([8, 40, 8]);
    App.newStar = true; render(); App.newStar = false;
    const consDone = stars === cons.s.length;
    UI.toast(consDone ? `Du har fullført ${cons.n}! Stjernebildet lyser.` : `${esc(pick(DATA.PRAISE.choice))} <span class="faint">${stars <= cons.s.length ? 'Stjerne ' + stars + ' av ' + cons.s.length + ' i ' + cons.n : stars + ' stjerner denne måneden'}</span>`, {
      icon: 'star', tone: 'star', hm: DATA.HM.choice,
      undo: () => { S().choiceLog = S().choiceLog.filter(x => x.id !== entry.id); Store.revoke(entry.id); render(); },
    });
  };

  A.habit = (el) => {
    const id = el.dataset.id; const t = el.dataset.d || D.today(); const L = S().habitLog;
    L[t] = L[t] || []; const on = L[t].includes(id);
    if (on) {
      L[t] = L[t].filter(x => x !== id); Store.revoke('habit:' + t + ':' + id); Store.revoke('habits:' + t);
      Store.save(); render(); return;
    }
    L[t].push(id);
    Reward.give('habit', DATA.HM.habit, 'habit:' + t + ':' + id, '', { el });
    const active = S().habits.filter(h => h.on);
    const all = active.every(h => L[t].includes(h.id));
    if (all && active.length > 1) {
      Reward.give('habits', DATA.HM.allHabits, 'habits:' + t, 'Alle vaner');
      UI.toast('Alle vanene er gjort i dag. Sånn bygges det.', { icon: 'leaf', hm: DATA.HM.habit + DATA.HM.allHabits });
      UI.sound.chime();
    } else {
      const st = E.habitStreak(id);
      if (st >= 3) UI.toast(st + ' dager på rad med «' + esc(S().habits.find(h => h.id === id).n) + '».', { icon: 'flame', tone: 'glo', hm: DATA.HM.habit });
      UI.sound.tap();
    }
    UI.haptic(10); render();
    const ck = $(`[data-a=habit][data-id="${id}"] .ck`); if (ck) ck.classList.add('pop');
  };

  function weightSheet(prefill) {
    const s = S(); const last = s.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1).pop();
    let val = prefill || (last ? last.kg : 80); let day = D.today();
    const today = s.weights.find(w => w.d === day);
    const sh = UI.sheet({
      title: 'Registrer vekt',
      body: `<p class="muted">${last ? 'Sist: ' + UI.nf1(last.kg) + ' kg ' + D.rel(last.d) + '.' : 'Et anslag holder. Det er utviklingen over tid som teller.'}</p>
        <div class="center mt2">${UI.stepper('vekt', today ? today.kg : val, { step: 0.1, dec: 1, min: 30, max: 250, unit: 'kg', cls: 'big' })}</div>
        <div class="chips mt2" style="justify-content:center"><button class="chip on" data-day="0">I dag</button><button class="chip" data-day="-1">I går</button></div>
        <button class="btn glo block mt2" data-x="save">Lagre</button>`,
    });
    val = today ? today.kg : val;
    onStep.vekt = v => { val = v; };
    $$('[data-day]', sh.el).forEach(b => b.onclick = () => { $$('[data-day]', sh.el).forEach(x => x.classList.remove('on')); b.classList.add('on'); day = D.add(D.today(), +b.dataset.day); });
    sh.el.querySelector('[data-x=save]').onclick = () => {
      const ex = s.weights.find(w => w.d === day);
      if (ex) ex.kg = val; else s.weights.push({ d: day, kg: val });
      const ref = 'weight:' + day; const first = !s.ledger.some(e => e.ref === ref);
      if (first) Reward.give('weight', DATA.HM.weight, ref, 'Vekt');
      Store.save(true); sh.close(); render();
      const tr = E.weightTrend();
      UI.toast('Vekt lagret: ' + UI.nf1(val) + ' kg' + (tr && tr.days >= 7 ? `<br><span class="faint">${tr.perWeek < -0.05 ? 'Ned ' + UI.nf(Math.abs(tr.perWeek)) + ' kg i uka i snitt' : tr.perWeek > 0.05 ? 'Opp ' + UI.nf(tr.perWeek) + ' kg i uka i snitt' : 'Stabilt den siste tiden'}</span>` : ''), { icon: 'scale', hm: first ? DATA.HM.weight : 0 });
    };
  }
  A.weight = () => weightSheet();
  App.weightSheet = weightSheet;

  // ---------- logg en økt i etterkant ----------
  function logSheet(kind) {
    let type = kind || 'styrke', dur = type === 'lop' ? 30 : 45, day = D.today(), km = 5, prog = 'fri';
    const progs = E.programs();
    const sh = UI.sheet({ title: 'Logg en økt', body: '' });
    const draw = () => {
      sh.set(`<p class="muted">For økter du har gjort uten å bruke appen. Steinen legges i varden like fullt.</p>
        <div class="field"><div class="lbl">Type</div><div class="seg big">${[['styrke', 'Styrke', 'dumbbell'], ['lop', 'Løping', 'run'], ['annet', 'Annet', 'leaf']].map(([k, n, i]) => `<button class="${type === k ? 'on' : ''}" data-type="${k}">${ic(i)} ${n}</button>`).join('')}</div></div>
        ${type === 'styrke' ? `<div class="field"><div class="lbl">Program</div><div class="chips"><button class="chip ${prog === 'fri' ? 'on' : ''}" data-prog="fri">Egen økt</button>${progs.map(p => `<button class="chip ${prog === p.id ? 'on' : ''}" data-prog="${p.id}">${esc(p.name)}</button>`).join('')}</div></div>` : ''}
        <div class="field"><div class="lbl">Varighet</div>${UI.stepper('logdur', dur, { step: 5, min: 5, max: 240, unit: 'min' })}</div>
        ${type === 'lop' ? `<div class="field"><div class="lbl">Distanse</div>${UI.stepper('logkm', km, { step: 0.5, dec: 1, min: 0.5, max: 60, unit: 'km' })}</div>` : ''}
        <div class="field"><div class="lbl">Når</div><div class="chips">${[0, -1, -2].map(n => `<button class="chip ${day === D.add(D.today(), n) ? 'on' : ''}" data-day="${n}">${n === 0 ? 'I dag' : n === -1 ? 'I går' : 'I forgårs'}</button>`).join('')}</div></div>
        <button class="btn glo block mt2" data-x="save">${ic('stone')} Legg steinen</button>`);
      $$('[data-type]', sh.el).forEach(b => b.onclick = () => { type = b.dataset.type; dur = type === 'lop' ? 30 : 45; draw(); });
      $$('[data-prog]', sh.el).forEach(b => b.onclick = () => { prog = b.dataset.prog; draw(); });
      $$('[data-day]', sh.el).forEach(b => b.onclick = () => { day = D.add(D.today(), +b.dataset.day); draw(); });
      sh.el.querySelector('[data-x=save]').onclick = () => {
        const p = progs.find(x => x.id === prog);
        const w = { type, d: day, ts: Date.now() - D.diff(day, D.today()) * 864e5, dur, title: type === 'lop' ? 'Løpetur' : type === 'annet' ? 'Annen trening' : (p ? p.name : 'Styrkeøkt'), src: p ? p.id : 'logg', items: [], quick: true };
        if (type === 'lop') w.run = { kind: 'fri', km, sec: dur * 60 };
        sh.close(); finishWorkout(w);
      };
    };
    onStep.logdur = v => { dur = v; }; onStep.logkm = v => { km = v; };
    draw();
  }
  A.logWorkout = (el) => logSheet(el && el.dataset.kind);
  App.logSheet = logSheet;

  // ---------- hurtigark (+) ----------
  A.quick = () => {
    const s = S(); const t = D.today();
    const sh = UI.sheet({
      title: 'Logg',
      body: `<div class="qgroup"><div class="eyebrow">Gode valg</div>
          <div class="list">${s.choices.map(c => App.choiceRow(c, t)).join('')}</div></div>
        <div class="qgroup"><div class="eyebrow">Kropp og trening</div><div class="list">
          <button class="qrow" data-a="weight">${ic('scale')}<span class="grow"><span class="t">Vekt</span></span><span class="add">${ic('plus')}</span></button>
          <button class="qrow" data-a="startToday">${ic('play')}<span class="grow"><span class="t">Start dagens økt</span></span>${ic('chev')}</button>
          <button class="qrow" data-a="mikro">${ic('clock')}<span class="grow"><span class="t">Mellom møter</span><span class="s">2–10 minutter, stående og uten svette</span></span>${ic('chev')}</button>
          <button class="qrow" data-a="logWorkout">${ic('stone')}<span class="grow"><span class="t">Økt gjort uten appen</span></span><span class="add">${ic('plus')}</span></button>
          <button class="qrow" data-a="startRun">${ic('timer')}<span class="grow"><span class="t">Intervallklokke</span><span class="s">${(m => m ? esc(E.sessionSummary(m)) : 'Løpeprogrammet')(E.mainInterval())}</span></span>${ic('chev')}</button>
        </div></div>
        <div class="qgroup"><div class="eyebrow">Hjemme</div><div class="list">
          <button class="qrow" data-a="houseExtra">${ic('broom')}<span class="grow"><span class="t">Dagens ekstraoppgave er gjort</span></span>${(s.house.extraLog[t] || {}).done ? `<span class="meta" style="color:var(--mose)">${ic('check')} Gjort</span>` : `<span class="add">${ic('plus')}</span>`}</button>
          <button class="qrow" data-a="go" data-tab="hjem" data-sub="shop">${ic('list')}<span class="grow"><span class="t">Handleliste</span>${Shop.open().length ? `<span class="s">${Shop.open().length} ${Shop.open().length === 1 ? 'vare' : 'varer'} på lista</span>` : Shop.seasonNow().length ? `<span class="s">Lurt nå: ${esc(Shop.seasonNow()[0].n.toLowerCase())}</span>` : ''}</span>${ic('chev')}</button>
          <button class="qrow" data-a="igang">${ic('clock')}<span class="grow"><span class="t">Bare hjelp meg i gang</span><span class="s">Gjør starten liten, og begynn i noen minutter</span></span>${ic('chev')}</button>
        </div></div>
        <div class="qgroup"><div class="eyebrow">Vaner i dag</div>
        <div class="list">${s.habits.filter(h => h.on).map(h => { const on = (s.habitLog[t] || []).includes(h.id); return `<button class="li tap slim" data-a="habit" data-id="${h.id}"><span class="ck ${on ? 'on' : ''}">${ic('check')}</span><span class="grow t">${esc(h.n)}</span></button>`; }).join('')}</div></div>`,
    });
    // lukk arket når en handling åpner noe nytt
    $$('[data-a=weight],[data-a=startToday],[data-a=logWorkout],[data-a=startRun],[data-a=houseExtra],[data-a=igang],[data-a=go],[data-a=mikro]', sh.el).forEach(b => b.addEventListener('click', () => sh.close()));
    $$('[data-a=habit],[data-a=choice]', sh.el).forEach(b => b.addEventListener('click', () => setTimeout(() => { if (!sh.closed) { sh.close(); A.quick(); } }, 30)));
  };

  // ---------- innstillinger ----------
  A.settings = () => {
    const s = S(); const p = s.profile;
    const sh = UI.sheet({ title: 'Deg og appen', body: '' });
    if (p.microToday == null) p.microToday = true;
    const draw = () => {
      sh.set(`
        <button class="av-row" data-x="avatar">${Avatar.portrait()}<span class="grow"><b>Avataren din</b><small>${Avatar.saved() ? 'Gjør øvelsene og følger deg i appen' : 'Lag din egen. Den gjør øvelsene med deg.'}</small></span>${ic('chev')}</button>
        <div class="field"><label for="nm">Navn</label><input id="nm" class="input" value="${esc(p.name)}" placeholder="Hva skal jeg kalle deg?" autocomplete="given-name"></div>
        <div class="card mt2" style="box-shadow:none;background:var(--papir-2)">
          <div class="setting"><div><div class="t">Økter i uka</div><div class="s">Så mange steiner har ukevarden</div></div>${UI.stepper('goal', p.weeklyGoal, { min: 1, max: 7 })}</div>
          <div class="setting"><div><div class="t">Løpeøkter i uka</div><div class="s">Appen sørger for at de kommer med</div></div>${UI.stepper('rungoal', p.runGoal, { min: 0, max: 5 })}</div>
          <div class="setting"><div><div class="t">Manualsteg</div><div class="s">Hvor mye manualene øker per hakk</div></div>${UI.stepper('dbstep', p.dbStep, { step: 0.5, dec: 1, min: 0.5, max: 5, unit: 'kg' })}</div>
          <div class="setting"><div><div class="t">Mellom møter på I dag</div><div class="s">Et lite forslag på hverdager i arbeidstida</div></div><button class="switch ${p.microToday !== false ? 'on' : ''}" data-sw="microToday" aria-label="Mellom møter på I dag"></button></div>
          <div class="setting"><div><div class="t">Benken kan stilles på skrå</div><div class="s">Gir skråbenkpress i hjemmeøkter</div></div><button class="switch ${p.incline ? 'on' : ''}" data-sw="incline" aria-label="Skråbenk"></button></div>
          <div class="setting"><div><div class="t">Målvekt</div><div class="s">Valgfritt, vises som linje i grafen</div></div>${UI.stepper('tw', p.targetWeight, { step: 0.5, dec: 1, min: 30, max: 250, unit: 'kg', data: 'data-start="' + ((s.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1).pop() || {}).kg || 80) + '"' })}</div>
        </div>
        <div class="eyebrow mt2">Løping</div>
        <div class="card mt" style="box-shadow:none;background:var(--papir-2)">
          <div class="setting"><div><div class="t">${esc(E.runProg().name)}</div><div class="s">${E.runProg().sessions.length} økter · fart, drag og pauser stilles per økt</div></div><button class="btn soft small" data-x="runprog">Åpne</button></div>
        </div>
        <div class="eyebrow mt2">Visning</div>
        <div class="card mt" style="box-shadow:none;background:var(--papir-2)">
          <div class="setting"><div class="t">Tema</div><div class="seg" style="width:210px">${[['auto', 'Auto'], ['light', 'Lys'], ['dark', 'Mørk']].map(([k, n]) => `<button class="${p.theme === k ? 'on' : ''}" data-theme-set="${k}">${n}</button>`).join('')}</div></div>
          <div class="setting"><div><div class="t">Rolig visning</div><div class="s">Skrur av animasjoner</div></div><button class="switch ${p.calm ? 'on' : ''}" data-sw="calm" aria-label="Rolig visning"></button></div>
          <div class="setting"><div class="t">Lyd</div><button class="switch ${p.sound ? 'on' : ''}" data-sw="sound" aria-label="Lyd"></button></div>
          <div class="setting"><div class="t">Vibrasjon</div><button class="switch ${p.haptics ? 'on' : ''}" data-sw="haptics" aria-label="Vibrasjon"></button></div>
        </div>
        <div class="eyebrow mt2">Vaner og gode valg</div>
        <div class="card mt" style="box-shadow:none;background:var(--papir-2)">
          ${s.habits.map(h => `<div class="setting"><input class="input" style="min-height:42px" data-habit-name="${h.id}" value="${esc(h.n)}"><button class="switch ${h.on ? 'on' : ''}" data-habit-on="${h.id}" aria-label="Aktiv"></button><button class="icon-btn" data-habit-del="${h.id}" aria-label="Slett">${ic('trash')}</button></div>`).join('')}
          <button class="btn soft small mt" data-x="addhabit">${ic('plus')} Ny vane</button>
        </div>
        <div class="card mt" style="box-shadow:none;background:var(--papir-2)">
          ${s.choices.map(c => `<div class="setting"><input class="input" style="min-height:42px" data-choice-name="${c.id}" value="${esc(c.n)}"><span class="faint" style="font-size:.8rem;white-space:nowrap">maks ${c.max}/dag</span><button class="icon-btn" data-choice-del="${c.id}" aria-label="Slett">${ic('trash')}</button></div>`).join('')}
          <button class="btn soft small mt" data-x="addchoice">${ic('plus')} Nytt godt valg</button>
        </div>
        <div class="eyebrow mt2">Dataene dine</div>
        <p class="muted mt" style="font-size:.9rem">Alt lagres bare på denne enheten. Ta en sikkerhetskopi innimellom, særlig før du bytter telefon.</p>
        <div class="btn-row"><button class="btn soft" data-x="export">${ic('download')} Last ned kopi</button><button class="btn soft" data-x="import">${ic('upload')} Hent inn</button></div>
        <button class="btn ghost block mt" data-x="reset">Slett alt og start på nytt</button>
        <input type="file" accept="application/json,.json" id="imp" hidden>
        <p class="faint center mt2" style="font-size:.8rem">Driv · laget for deg</p>`);
      const nm = $('#nm', sh.el); nm.addEventListener('change', () => { p.name = nm.value.trim(); Store.save(); render(); });
      $$('[data-sw]', sh.el).forEach(b => b.onclick = () => { const k = b.dataset.sw; p[k] = !p[k]; b.classList.toggle('on', p[k]); Store.save(); applyTheme(); if (k === 'incline') App.sug = null; render(); });
      $$('[data-theme-set]', sh.el).forEach(b => b.onclick = () => { p.theme = b.dataset.themeSet; Store.save(); applyTheme(); draw(); });
      $$('[data-habit-name]', sh.el).forEach(i => i.addEventListener('change', () => { const h = s.habits.find(x => x.id === i.dataset.habitName); h.n = i.value.trim() || h.n; Store.save(); render(); }));
      $$('[data-habit-on]', sh.el).forEach(b => b.onclick = () => { const h = s.habits.find(x => x.id === b.dataset.habitOn); h.on = !h.on; b.classList.toggle('on', h.on); Store.save(); render(); });
      $$('[data-habit-del]', sh.el).forEach(b => b.onclick = () => { s.habits = s.habits.filter(x => x.id !== b.dataset.habitDel); Store.save(); draw(); render(); });
      $$('[data-choice-name]', sh.el).forEach(i => i.addEventListener('change', () => { const c = s.choices.find(x => x.id === i.dataset.choiceName); c.n = i.value.trim() || c.n; Store.save(); render(); }));
      $$('[data-choice-del]', sh.el).forEach(b => b.onclick = () => { s.choices = s.choices.filter(x => x.id !== b.dataset.choiceDel); Store.save(); draw(); render(); });
      sh.el.querySelector('[data-x=runprog]').onclick = () => { sh.close(); go('trening', 'lop'); };
      sh.el.querySelector('[data-x=avatar]').onclick = () => Avatar.edit({ onDone: () => { if (!sh.closed) draw(); } });
      sh.el.querySelector('[data-x=addhabit]').onclick = () => { s.habits.push({ id: uid(), n: 'Ny vane', on: true }); Store.save(); draw(); render(); };
      sh.el.querySelector('[data-x=addchoice]').onclick = () => { s.choices.push({ id: uid(), n: 'Nytt godt valg', max: 2 }); Store.save(); draw(); render(); };
      sh.el.querySelector('[data-x=export]').onclick = () => { UI.download('driv-' + D.today() + '.json', Store.exportJson()); UI.toast('Sikkerhetskopien er lastet ned.', { icon: 'download' }); };
      const imp = $('#imp', sh.el);
      sh.el.querySelector('[data-x=import]').onclick = () => imp.click();
      imp.onchange = async () => {
        const f = imp.files[0]; if (!f) return;
        try { Store.importJson(await f.text()); applyTheme(); sh.close(); render({ top: true }); UI.toast('Dataene er hentet inn.', { icon: 'upload' }); }
        catch (e) { UI.toast(esc(e.message || 'Kunne ikke lese filen.'), { icon: 'info' }); }
      };
      sh.el.querySelector('[data-x=reset]').onclick = () => UI.confirmSheet('Slette alt?', 'Alle økter, vekter, vaner, stjerner og høydemeter slettes fra denne enheten. Det kan ikke angres. Last gjerne ned en kopi først.', () => { Store.reset(); sh.close(); applyTheme(); render({ top: true }); Onb.start(); }, { yes: 'Slett alt', danger: true });
    };
    onStep.goal = v => { p.weeklyGoal = v; App.sug = null; Store.save(); render(); };
    onStep.rungoal = v => { p.runGoal = v; App.sug = null; Store.save(); render(); };
    onStep.dbstep = v => { p.dbStep = v; Store.save(); };
    onStep.tw = v => { p.targetWeight = v; Store.save(); render(); };
    draw();
  };

  A.tab = el => go(el.dataset.tab);
  A.go = el => go(el.dataset.tab, el.dataset.sub);

  // ---------- oppstart ----------
  function boot() {
    applyTheme();
    $('#tabbar').innerHTML = [['idag', 'I dag', 'today'], ['trening', 'Trening', 'dumbbell']].map(([k, n, i]) => `<button class="tab" data-a="tab" data-tab="${k}">${ic(i)}<span>${n}</span></button>`).join('') +
      `<button class="fab" data-a="quick" aria-label="Logg noe">${ic('plus')}</button>` +
      [['hjem', 'Hjem', 'home'], ['fremgang', 'Fremgang', 'progress']].map(([k, n, i]) => `<button class="tab" data-a="tab" data-tab="${k}">${ic(i)}<span>${n}</span></button>`).join('');
    if (!S().run.startSpeed) S().run.startSpeed = S().run.speed;
    render({ top: true });
    if (!S().onboarded) Onb.start();
    else {
      const t = D.today(); const last = S().lastVisit;
      if (last && last !== t) {
        const gap = D.diff(last, t);
        if (gap >= 5) setTimeout(() => UI.toast('Velkommen tilbake. Ingenting har forsvunnet. Én økt er nok til å komme i gang igjen.', { icon: 'leaf', ms: 5200 }), 600);
      }
      S().lastVisit = t; Store.save();
      Reward.after();
      Ukesum.maybeShow();
    }
    // ny dag mens appen er åpen
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && S().lastVisit !== D.today()) { S().lastVisit = D.today(); App.sug = null; Store.save(); render(); Ukesum.maybeShow(); }
    });
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  App.boot = boot;
  window.addEventListener('DOMContentLoaded', boot);
})();
