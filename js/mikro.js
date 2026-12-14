/* Driv – mellom møter: korte kroppsvektpauser på 2, 5 eller 10 minutter.
   Alt gjøres stående, ved pulten eller på en stol, uten svette. Forslaget ser på belastningen de to siste
   ukene (samme modell som økt-forslagene): grupper som er trent i dag eller i går, eller som skal trenes i
   dag, får bevegelighet i stedet for styrke. Det som har hvilt lengst, får jobbe. Timeren er stille og
   bruker bare vibrasjon, så den passer på kontoret. */
(function () {
  const { esc, $, $$ } = UI;
  const S = () => Store.S;
  const G = 89.5;
  const EX = DATA.EX;
  const stand = { h: [58, 49.5], t: 180 };

  // Figurer: lånt fra øvelsesbiblioteket der det finnes, ellers tegnet her.
  const borrow = (id, o = {}) => Object.assign({}, EX[id].fig, { props: o.props || EX[id].fig.props || [] }, o.poses ? { poses: o.poses } : {}, o.dur ? { dur: o.dur } : {});
  const push0 = EX.incline_pushup.fig.poses[0];
  const FIG = {
    march: { dur: 1900, loop: true, poses: [
      Object.assign({}, stand, { a1: { u: -25, l: -10 }, a2: { u: 25, l: 70 }, l1: { u: 82, l: 6, ft: 90 }, l2: { p: [57, G] } }),
      Object.assign({}, stand, { a1: { u: 0, l: 8 }, a2: { u: 0, l: 8 }, l1: { p: [60, G] }, l2: { p: [56.8, G] } }),
      Object.assign({}, stand, { a1: { u: 25, l: 70 }, a2: { u: -25, l: -10 }, l1: { p: [60, G] }, l2: { u: 82, l: 6, ft: 90 } }),
      Object.assign({}, stand, { a1: { u: 0, l: 8 }, a2: { u: 0, l: 8 }, l1: { p: [60, G] }, l2: { p: [56.8, G] } }),
    ] },
    yraise: { dur: 2800, poses: [
      { front: true, h: [60, 49.5], a1: { u: 14, l: 14 }, l1: { u: 4, l: 3 } },
      { front: true, h: [60, 49.5], a1: { u: 148, l: 154 }, l1: { u: 4, l: 3 } },
    ] },
    circles: { dur: 2600, loop: true, poses: [
      { front: true, h: [60, 49.5], a1: { u: 40, l: 45 }, l1: { u: 4, l: 3 } },
      { front: true, h: [60, 49.5], a1: { u: 95, l: 100 }, l1: { u: 4, l: 3 } },
      { front: true, h: [60, 49.5], a1: { u: 160, l: 165 }, l1: { u: 4, l: 3 } },
      { front: true, h: [60, 49.5], a1: { u: 95, l: 100 }, l1: { u: 4, l: 3 } },
    ] },
    reach: { dur: 3400, poses: [
      { front: true, h: [60, 49.5], a1: { u: 150, l: 162 }, l1: { u: 4, l: 3 } },
      { front: true, h: [60, 46.5], a1: { u: 170, l: 177 }, l1: { u: 4, l: 3 } },
    ] },
    chest: { dur: 3400, poses: [
      Object.assign({}, stand, { a1: { u: 20, l: 30 }, a2: { u: 16, l: 26 }, l1: { p: [60, G] } }),
      Object.assign({}, stand, { t: 183, nk: 8, a1: { u: -42, l: -40 }, a2: { u: -46, l: -44 }, l1: { p: [60, G] } }),
    ] },
    neck: { dur: 4200, poses: [
      Object.assign({}, stand, { nk: -24, a1: { u: 3, l: 3 }, l1: { p: [60, G] } }),
      Object.assign({}, stand, { nk: 14, a1: { u: 3, l: 3 }, l1: { p: [60, G] } }),
    ] },
    ham: { dur: 3800, props: [{ k: 'box', x1: 80, x2: 98, y: 72 }], poses: [
      { h: [50, 50], t: 165, a1: { u: 40, l: 50 }, l1: { p: [84, 70.5], ft: 160 }, l2: { p: [48, G] } },
      { h: [50, 50], t: 132, a1: { u: 72, l: 78 }, l1: { p: [84, 70.5], ft: 160 }, l2: { p: [48, G] } },
    ] },
    hip: { dur: 3800, poses: [
      Object.assign({}, EX.lunge.fig.poses[1], { a1: { u: 10, l: 40 } }),
      Object.assign({}, EX.lunge.fig.poses[1], { h: [57, 67], t: 184, a1: { u: 10, l: 40 } }),
    ] },
    calfs: { dur: 3800, props: [{ k: 'machine', d: 'M90 2 L90 92' }], poses: [
      { h: [55, 52], t: 152, a1: { p: [88, 34], b: -1 }, l1: { p: [70, G] }, l2: { p: [33, G], ft: 92 } },
      { h: [58, 53], t: 146, a1: { p: [88, 34], b: -1 }, l1: { p: [70, G] }, l2: { p: [33, G], ft: 92 } },
    ] },
    plank: Object.assign({}, EX.incline_pushup.fig, { dur: 3000, poses: [push0, Object.assign({}, push0, { h: [push0.h[0], push0.h[1] - 0.7] })] }),
  };

  // s = styrke, b = bevegelighet. g = gruppen den jobber med (eller avlaster), g2 = litt med.
  const MOVES = {
    m_squat: { n: 'Knebøy', k: 's', g: ['bein'], g2: ['bakside'], cue: 'Sitt bakover som mot en stol, og press opp gjennom hælene.', fig: () => EX.bw_squat.fig },
    m_lunge: { n: 'Utfall bakover', k: 's', g: ['bein'], g2: ['bakside'], cue: 'Annethvert bein. Rolig ned, og press opp med fremre bein.', fig: () => EX.lunge.fig },
    m_wall: { n: 'Veggsitting', k: 's', g: ['bein'], cue: 'Ryggen mot veggen og knærne over anklene. Pust rolig.', fig: () => EX.wall_sit.fig, sec: 35 },
    m_calf: { n: 'Tåhev', k: 's', g: ['bein'], cue: 'Opp på tærne, hold et øyeblikk, og senk sakte. Hold gjerne i pulten.', fig: () => EX.calf_raise.fig },
    m_hinge: { n: 'Hoftehengsel', k: 's', g: ['bakside'], g2: ['rygg'], cue: 'Skyv baken bakover med rett rygg, og reis deg ved å klemme setet.', fig: () => borrow('db_rdl', { props: [] }) },
    m_push: { n: 'Armhevinger mot pulten', k: 's', g: ['bryst'], g2: ['armer', 'skuldre'], cue: 'Hendene på kanten av en stødig pult. Kroppen rett, og senk brystet mot kanten.', fig: () => EX.incline_pushup.fig },
    m_dips: { n: 'Dips på stolen', k: 's', g: ['armer'], g2: ['bryst'], cue: 'Bruk en stødig stol uten hjul. Senk deg rolig og press opp.', fig: () => EX.bench_dips.fig, sec: 35 },
    m_y: { n: 'Y-hev', k: 's', g: ['rygg'], g2: ['skuldre'], cue: 'Løft armene skrått opp i en Y. Klem skulderbladene sammen og ned.', fig: () => FIG.yraise },
    m_plank: { n: 'Planke mot pulten', k: 's', g: ['kjerne'], g2: ['skuldre'], cue: 'Hendene på pulten, kroppen rett og magen stram.', fig: () => FIG.plank, sec: 35 },
    m_march: { n: 'Kneløft på stedet', k: 's', g: ['kjerne'], g2: ['bein'], cue: 'Løft knærne rolig og høyt, og stå rett. Ingen hopp.', fig: () => FIG.march },
    b_circles: { n: 'Armsirkler', k: 'b', g: ['skuldre'], g2: ['rygg'], cue: 'Store, rolige sirkler. Bytt retning halvveis.', fig: () => FIG.circles },
    b_chest: { n: 'Bryståpner', k: 'b', g: ['bryst'], g2: ['skuldre'], cue: 'Før armene bakover og åpne brystet. Fint etter mye sitting.', fig: () => FIG.chest },
    b_neck: { n: 'Nakke og skuldre', k: 'b', g: ['skuldre'], g2: ['rygg'], cue: 'Haka rolig mot brystet, så blikket litt opp. Rull skuldrene mellom.', fig: () => FIG.neck },
    b_reach: { n: 'Strekk deg lang', k: 'b', g: ['rygg'], g2: ['kjerne'], cue: 'Armene over hodet, strekk deg mot taket og pust dypt.', fig: () => FIG.reach },
    b_ham: { n: 'Baksidestrekk', k: 'b', g: ['bakside'], cue: 'Hælen på en stol, rett rygg, og len deg rolig fram. Bytt bein halvveis.', fig: () => FIG.ham },
    b_hip: { n: 'Hoftestrekk', k: 'b', g: ['bein'], g2: ['bakside'], cue: 'Langt steg, skyv hofta rolig fram. Bytt side halvveis.', fig: () => FIG.hip },
    b_calf: { n: 'Leggstrekk mot veggen', k: 'b', g: ['bein'], cue: 'Hendene på veggen, bakre bein strakt og hælen i gulvet.', fig: () => FIG.calfs },
  };
  Object.keys(MOVES).forEach(k => { MOVES[k].id = k; });

  const NN = g => ({ bein: 'beina', bakside: 'setet', rygg: 'ryggen', bryst: 'brystet', skuldre: 'skuldrene', armer: 'armene', kjerne: 'magen' })[g] || g;
  const list = names => names.length > 1 ? names.slice(0, -1).join(', ') + ' og ' + names[names.length - 1] : names[0] || '';
  const capF = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  const log = () => (S().micro = S().micro || []);

  // Grupper dagens økt skal bruke, hvis den ikke er gjort ennå.
  function plannedToday() {
    const t = D.today(); if (S().workouts.some(w => w.d === t)) return new Set();
    try {
      const sug = App.suggestion(); if (!sug) return new Set();
      if (sug.kind === 'lop') return new Set(sug.mode === 'intervall' || sug.mode === 'terskel' || sug.mode === 'langtur' ? ['bein'] : []);
      const out = new Set(); (sug.items || []).forEach(it => { const ex = EX[it.ex]; if (ex && ex.kind !== 'cardio') ex.g.forEach(g => out.add(g)); }); return out;
    } catch (e) { return new Set(); }
  }

  // Lager en miniøkt. min: 2, 5 eller 10.
  function plan(min, seed) {
    const gs = E.groupState(); const planned = plannedToday();
    const rnd = E.rng(E.hash(D.today() + ':' + (seed || 0) + ':' + min));
    const usedToday = new Set(); log().filter(m => m.d === D.today()).forEach(m => m.moves.forEach(x => usedToday.add(x)));
    // Trent i dag eller i går, eller mye de siste dagene: ingen styrke, bare bevegelighet.
    const recent = g => gs[g].since < 2 || gs[g].need < -0.35;
    // Skal trenes i dag: helst spart, men ikke helt utelukket.
    const later = g => planned.has(g) ? 0.6 : 0;
    const jitter = () => (rnd() - 0.5) * 0.5;
    const strength = Object.values(MOVES).filter(m => m.k === 's' && !m.g.some(recent)).map(m => ({ m, s: gs[m.g[0]].need - later(m.g[0]) + (m.g2 || []).reduce((a, g) => a + (recent(g) ? -0.4 : planned.has(g) ? -0.2 : gs[g].need * 0.2), 0) - (usedToday.has(m.id) ? 0.5 : 0) + jitter() }))
      .sort((a, b) => b.s - a.s);
    const mobility = Object.values(MOVES).filter(m => m.k === 'b').map(m => ({ m, s: (m.g.some(g => recent(g) || planned.has(g)) ? 1.2 : 0.2) + (['b_chest', 'b_hip', 'b_neck'].includes(m.id) ? 0.25 : 0) - (usedToday.has(m.id) ? 0.4 : 0) + jitter() }))
      .sort((a, b) => b.s - a.s);
    // styrke for ulike hovedgrupper
    const picked = []; const groups = new Set();
    strength.forEach(x => { if (!groups.has(x.m.g[0])) { picked.push(x.m); groups.add(x.m.g[0]); } });
    const mob = mobility.map(x => x.m);
    const nS = min <= 2 ? 1 : min <= 5 ? 3 : 4;
    const st = picked.slice(0, nS);
    // er det for lite å trene, fyller vi med bevegelighet
    const mobNeed = (min <= 2 ? 1 : min <= 5 ? 2 : 3) + (nS - st.length);
    const mb = mob.slice(0, mobNeed);
    let moves;
    if (min <= 2) moves = st.length ? [st[0], mb[0]] : [mb[0], mb[1]];
    else if (min <= 5) moves = [mb[0], ...st, ...mb.slice(1)].filter(Boolean).slice(0, 5);
    else moves = [mb[0], ...st, mb[1], ...st, ...mb.slice(2)].filter(Boolean).slice(0, 11);
    const work = min <= 2 ? 50 : min <= 5 ? 45 : 40;
    const items = moves.map(m => ({ id: m.id, sec: m.sec ? Math.min(m.sec, work) : work }));
    // begrunnelse, med bestemt form: «Beina og setet trente du i går …»
    const rec = E.ORDER.filter(g => recent(g) && gs[g].load > 0);
    const worked = new Set(); st.forEach(m => { worked.add(m.g[0]); (m.g2 || []).forEach(g => worked.add(g)); });
    const rest = E.ORDER.filter(g => planned.has(g) && !recent(g) && !worked.has(g));
    const why = [];
    if (rec.length) why.push(capF(list(rec.slice(0, 2).map(NN))) + (rec.some(g => gs[g].since === 0) ? ' har du trent i dag' : gs[rec[0]].since === 1 ? ' trente du i går' : ' har fått mye de siste dagene') + ', så de får bevegelighet i stedet.');
    if (rest.length) why.push(capF(list(rest.slice(0, 2).map(NN))) + ' får hvile til dagens økt.');
    if (st.length) why.push(capF(list([...new Set(st.map(m => m.g[0]))].slice(0, 3).map(NN))) + ' får jobbe litt.');
    else why.push('Kroppen har fått nok de siste dagene, så dette er bare bevegelighet.');
    return { min, items, why: why.join(' '), spared: rec };
  }

  // ---------- visning ----------
  App.mikroMin = App.mikroMin || 5;
  function current() { const s = S().microSeed || 0; const key = App.mikroMin + ':' + s + ':' + D.today() + ':' + S().workouts.length + ':' + log().length; if (!App.mikroPlan || App.mikroPlan.key !== key) App.mikroPlan = Object.assign(plan(App.mikroMin, s), { key }); return App.mikroPlan; }
  const total = p => p.items.reduce((a, x) => a + x.sec, 0) + (p.items.length - 1) * SWITCH;
  const SWITCH = 12;

  function card(o = {}) {
    const p = current();
    return `<div class="seg" role="radiogroup" aria-label="Lengde">${[2, 5, 10].map(m => `<button class="${App.mikroMin === m ? 'on' : ''}" data-a="mikroMin" data-v="${m}">${m} min</button>`).join('')}</div>
      <p class="why">${esc(p.why)}</p>
      <div class="ex-preview mk-preview">${[...new Map(p.items.map(x => [x.id, x])).values()].map(x => { const m = MOVES[x.id]; return `<div class="exp"><div class="fig-box" data-mk="${x.id}"></div><b>${esc(m.n)}</b><small>${m.k === 'b' ? 'Rolig' : 'Styrke'} · ${x.sec} s</small></div>`; }).join('')}</div>
      <div class="tune-row"><span class="faint" style="font-size:.88rem">${p.items.length} øvelser · ca. ${Math.round(total(p) / 60)} min</span><button class="tune-btn" data-a="mikroShuffle">${ic('shuffle')} Nytt forslag</button></div>
      <div class="btn-row"><button class="btn glo" data-a="mikroStart">${ic('play')} Start</button></div>
      ${o.note === false ? '' : '<p class="faint center" style="font-size:.84rem;margin-top:10px">Stående og uten svette. Timeren er stille og vibrerer bare.</p>'}`;
  }
  function mountFigs(root) { $$('[data-mk]', root).forEach(el => { const m = MOVES[el.dataset.mk]; if (m) Fig.mount(el, m.fig(), { label: m.n }); }); }

  let sheet = null;
  function openSheet() {
    sheet = UI.sheet({ title: 'Mellom møter', cls: 'mk-sheet', body: card(), onClose: () => { sheet = null; } });
    mountFigs(sheet.el);
  }
  function redraw() {
    if (sheet && !sheet.closed) { sheet.set(card()); mountFigs(sheet.el); }
    App.render();
  }
  App.afterRender = App.afterRender || [];
  App.afterRender.push(() => mountFigs(document.getElementById('app') || document));

  A.mikro = () => openSheet();
  A.mikroMin = el => { App.mikroMin = +el.dataset.v; redraw(); UI.haptic(6); };
  A.mikroShuffle = () => { S().microSeed = (S().microSeed || 0) + 1; Store.save(); redraw(); UI.haptic(8); };
  A.mikroStart = () => { const p = current(); if (sheet) sheet.close(); start(p); };

  // ---------- stille timer ----------
  let T = null; let wake = null;
  async function awake(on) { try { if (on && 'wakeLock' in navigator && !wake) wake = await navigator.wakeLock.request('screen'); if (!on && wake) { await wake.release(); wake = null; } } catch (e) { wake = null; } }

  function start(p) {
    if (T) return;
    const ph = [];
    p.items.forEach((x, i) => { if (i) ph.push({ k: 'switch', id: x.id, sec: SWITCH }); ph.push({ k: 'work', id: x.id, sec: x.sec, n: i + 1 }); });
    T = { p, ph, i: 0, end: 0, paused: false, left: 0, t0: Date.now(), buzzed: {} };
    const el = document.createElement('div'); el.className = 'timer mikro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Mellom møter');
    el.innerHTML = `<div class="pl-head"><button class="icon-btn" data-m="stop" aria-label="Avslutt">${ic('x')}</button><div class="grow"><div class="pl-title">Mellom møter · ${p.min} min</div><div class="pl-time" id="mkTot" style="color:#AEB7B5">0:00</div></div><span style="width:40px"></span></div>
      <div class="mk-main"><div class="tm-phase" id="mkPh"></div><h2 class="mk-name" id="mkName"></h2><div class="mk-fig"><div class="fig-box" id="mkFig"></div></div>
        <div class="mk-time num" id="mkTime">0:00</div><p class="mk-cue" id="mkCue"></p></div>
      <div class="tm-segs" id="mkSegs">${ph.map(x => `<i class="${x.k === 'work' ? 'r' : ''}" style="--w:${x.sec}"></i>`).join('')}</div>
      <div class="tm-ctrl"><button data-m="back" aria-label="Forrige">${ic('back')}</button><button class="main" data-m="pause" aria-label="Pause">${ic('pause')}</button><button data-m="skip" aria-label="Neste">${ic('skip')}</button></div>`;
    document.body.appendChild(el); T.el = el; document.body.style.overflow = 'hidden';
    el.addEventListener('click', click);
    awake(true);
    T.end = Date.now() + ph[0].sec * 1000; phase(); T.iv = setInterval(tick, 200);
  }
  function phase() {
    const x = T.ph[T.i]; const m = MOVES[x.id]; const n = T.p.items.length;
    T.el.classList.toggle('mk-switch', x.k === 'switch');
    $('#mkPh').textContent = x.k === 'switch' ? 'Bytt' : x.n + ' av ' + n + (m.k === 'b' ? ' · bevegelighet' : '');
    $('#mkName').textContent = x.k === 'switch' ? 'Neste: ' + m.n : m.n;
    $('#mkCue').textContent = m.cue;
    Fig.mount($('#mkFig'), m.fig(), { label: m.n, still: x.k === 'switch' });
    $$('#mkSegs i').forEach((s, k) => { s.classList.toggle('past', k < T.i); s.classList.toggle('cur', k === T.i); });
    T.buzzed = {}; UI.haptic(x.k === 'work' ? [80, 60, 80] : 40);
    tick();
  }
  function tick() {
    if (!T || T.paused) return;
    const x = T.ph[T.i]; const left = (T.end - Date.now()) / 1000;
    $('#mkTot').textContent = UI.mmss((Date.now() - T.t0) / 1000);
    if (left <= 0) { if (T.i >= T.ph.length - 1) { finish(true); return; } T.i++; T.end = Date.now() + T.ph[T.i].sec * 1000 + left * 1000; phase(); return; }
    $('#mkTime').textContent = UI.mmss(Math.ceil(left - 0.05));
    const seg = $$('#mkSegs i')[T.i]; if (seg) seg.style.setProperty('--p', ((1 - left / x.sec) * 100).toFixed(1) + '%');
    const s = Math.ceil(left); if (s <= 3 && s >= 1 && !T.buzzed[s]) { T.buzzed[s] = 1; UI.haptic(25); }
  }
  function click(e) {
    const b = e.target.closest('[data-m]'); if (!b || !T) return; const k = b.dataset.m;
    if (k === 'pause') {
      if (T.paused) { T.paused = false; T.end = Date.now() + T.left; b.innerHTML = ic('pause'); }
      else { T.paused = true; T.left = T.end - Date.now(); b.innerHTML = ic('play'); }
      return;
    }
    if (k === 'skip') { if (T.i >= T.ph.length - 1) { finish(true); return; } T.i++; T.end = Date.now() + T.ph[T.i].sec * 1000; if (T.paused) T.left = T.ph[T.i].sec * 1000; phase(); return; }
    if (k === 'back') { T.i = Math.max(0, T.i - 1); T.end = Date.now() + T.ph[T.i].sec * 1000; if (T.paused) T.left = T.ph[T.i].sec * 1000; phase(); return; }
    if (k === 'stop') { const worked = T.ph.slice(0, T.i).filter(x => x.k === 'work').length; if (worked >= Math.ceil(T.p.items.length / 2)) finish(false); else close(); }
  }
  function close() { if (!T) return; clearInterval(T.iv); T.el.remove(); document.body.style.overflow = ''; T = null; awake(false); }
  function finish(complete) {
    const p = T.p; const doneMoves = T.ph.slice(0, complete ? T.ph.length : T.i).filter(x => x.k === 'work').map(x => x.id);
    const mins = Math.max(1, Math.round((Date.now() - T.t0) / 60000));
    close();
    const entry = { id: uid(), d: D.today(), ts: Date.now(), min: mins, moves: doneMoves };
    log().push(entry); App.mikroPlan = null;
    Reward.give('mikro', DATA.HM.mikro, 'mikro:' + entry.id, 'Mellom møter');
    UI.haptic([40, 60, 40]);
    UI.toast((complete ? 'Ferdig. Fint avbrekk.' : 'Godt nok. Litt er også bra.') + ' <span class="faint">' + doneMoves.length + ' øvelser</span>', { icon: 'check', hm: DATA.HM.mikro, undo: () => { S().micro = log().filter(x => x.id !== entry.id); Store.revoke('mikro:' + entry.id); App.mikroPlan = null; Store.save(); App.render(); } });
    E.checkBadges().forEach(b => App.enqueue(close => Cel.badge(b, close)));
    Store.save(); App.render();
  }

  // Kortet på I dag: bare på hverdager i arbeidstida, og bare om det er slått på.
  function todayCard() {
    if (S().profile.microToday === false) return '';
    const now = new Date(); const dow = (now.getDay() + 6) % 7; const h = now.getHours() + now.getMinutes() / 60;
    if (dow > 4 || h < 7.5 || h > 17) return '';
    const n = log().filter(m => m.d === D.today()).length;
    return `<section class="card card-tight"><button class="av-invite" data-a="mikro"><span class="mk-av">${Avatar.svg(null, 'stand')}</span><span class="grow"><b>Mellom møter</b><small>${n ? n + ' ' + (n === 1 ? 'pause' : 'pauser') + ' i dag. Én til?' : '2–10 minutter stående, uten svette'}</small></span>${ic('chev')}</button></section>`;
  }

  window.Mikro = { MOVES, plan, card, mountFigs, todayCard, open: openSheet };
})();
