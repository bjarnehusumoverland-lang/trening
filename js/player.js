/* Driv – aktiv økt (styrke) og intervallklokke (løping). */
(function () {
  const { esc, $, $$ } = UI;
  const S = () => Store.S;
  const EX = DATA.EX;

  // ---------- skjerm-lås ----------
  let wake = null;
  async function keepAwake(on) {
    try {
      if (on && 'wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
      if (!on && wake) { await wake.release(); wake = null; }
    } catch (e) { wake = null; }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (P || T)) keepAwake(true); });

  // =====================================================================
  //  Styrkeøkt
  // =====================================================================
  let P = null;

  function buildItem(it) {
    const ex = EX[it.ex];
    if (ex.kind === 'cardio') {
      const c = it.cardio || { reps: 4, work: 4, rest: 3 };
      const m = E.mainInterval(); return { ex: it.ex, cardio: Object.assign({ speed: m ? m.speed : 10, walk: m ? m.walk : 6, sid: m ? m.id : null }, c), sets: Array.from({ length: c.reps }, () => ({ done: false })) };
    }
    const reps = it.reps && it.reps.length ? it.reps : Array.from({ length: ex.sets || 3 }, () => ex.reps[1]);
    return { ex: it.ex, note: it.note, up: it.up, max: it.max, range: it.range, sets: reps.map(r => ({ w: it.w == null ? null : it.w, r: r || (it.max ? 5 : ex.reps[0]), done: false })) };
  }

  function start(plan) {
    if (P) return;
    P = { plan, items: plan.items.map(buildItem), cur: 0, t0: Date.now(), rest: null, figFor: null };
    const el = document.createElement('div'); el.className = 'player'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Aktiv økt');
    el.innerHTML = `<div class="pl-head"><button class="icon-btn" data-p="close" aria-label="Avslutt">${ic('x')}</button>
      <div class="grow"><div class="pl-title">${esc(plan.title)}</div><div class="pl-time" id="plTime">0:00</div></div>
      <button class="icon-btn" data-p="finish" aria-label="Fullfør">${ic('check')}</button></div>
      <div class="pl-nav" id="plNav"></div>
      <div class="pl-body" id="plBody"></div>
      <div class="pl-foot"><div class="inner" id="plFoot"></div></div>
      <div class="rest" id="plRest"></div>`;
    document.body.appendChild(el); P.el = el; document.body.style.overflow = 'hidden';
    el.addEventListener('click', onClick);
    P.tick = setInterval(tick, 500);
    keepAwake(true);
    draw(true);
    UI.haptic([10, 40, 10]);
  }

  function tick() {
    if (!P) return;
    const t = $('#plTime'); if (t) t.textContent = UI.mmss((Date.now() - P.t0) / 1000);
    const r = P.rest; if (!r) return;
    const left = (r.end - Date.now()) / 1000;
    const box = $('#plRest');
    if (left <= 0) { stopRest(true); return; }
    const tt = box.querySelector('.tt'); if (tt) tt.textContent = UI.mmss(left);
    const fg = box.querySelector('.ring-fg'); if (fg) { const c = +fg.getAttribute('stroke-dasharray'); fg.setAttribute('stroke-dashoffset', c * (1 - left / r.total)); }
    if (left <= 3.5 && left > 0 && !r.warned) { r.warned = true; UI.sound.beep(); }
  }

  function startRest(sec, nextTxt) {
    P.rest = { end: Date.now() + sec * 1000, total: sec, warned: false };
    const box = $('#plRest');
    box.innerHTML = `${UI.ring(1, 52, 5)}<div class="grow"><div class="tt">${UI.mmss(sec)}</div><div class="nx">${esc(nextTxt || 'Pust ut. Neste sett snart.')}</div></div><button data-p="rest+">+15 s</button><button data-p="restskip">Klar</button>`;
    requestAnimationFrame(() => box.classList.add('in'));
  }
  function stopRest(done) {
    if (!P || !P.rest) return; P.rest = null;
    const box = $('#plRest'); box.classList.remove('in');
    if (done) { UI.sound.go(); UI.haptic([60, 60, 60]); }
  }

  const cur = () => P.items[P.cur];
  const itemDone = it => it.sets.every(s => s.done);
  const weighted = ex => ['bb', 'db', 'machine'].includes(ex.load);

  function draw(fig) {
    // navigasjon
    $('#plNav').innerHTML = P.items.map((it, i) => `<button class="pl-pill ${i === P.cur ? 'on' : ''} ${itemDone(it) ? 'done' : ''}" data-p="goto" data-i="${i}">${itemDone(it) ? ic('check') : ''}${esc(EX[it.ex].n)}</button>`).join('');
    const on = $('#plNav .on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: UI.calm() ? 'auto' : 'smooth' });
    const it = cur(); const ex = EX[it.ex];
    const body = $('#plBody');
    if (fig || P.figFor !== P.cur) {
      body.innerHTML = `<div class="pl-fig"><div class="fig-box" id="plFig"></div><button class="icon-btn info" data-p="info" aria-label="Slik gjør du det">${ic('info')}</button>${ex.kind !== 'cardio' ? `<button class="icon-btn swap" data-p="swap" aria-label="Bytt øvelse">${ic('swap')}</button>` : ''}</div><div id="plInfo"></div>`;
      Fig.mount($('#plFig'), ex.fig, { label: 'Slik gjør du ' + ex.n.toLowerCase() });
      P.figFor = P.cur; body.scrollTop = 0;
    }
    const groups = ex.g.map(g => `<span class="pill glo">${esc(DATA.GROUPS[g])}</span>`).concat((ex.g2 || []).map(g => `<span class="pill">${esc(DATA.GROUPS[g])}</span>`)).join('');
    let sets;
    if (ex.kind === 'cardio') {
      const c = it.cardio;
      sets = `<div class="sets">${it.sets.map((s, i) => `<div class="set cardio ${s.done ? 'done' : ''}"><span class="n">${i + 1}</span><span class="cdesc">${UI.nf(c.work)} min løp · ${UI.nf1(c.speed)} km/t<small>Deretter ${UI.nf(c.rest)} min gange · ${UI.nf1(c.walk)} km/t</small></span><button class="ck ${s.done ? 'on' : ''}" data-p="set" data-i="${i}" aria-label="Drag ${i + 1} gjort">${ic('check')}</button></div>`).join('')}</div>
        <button class="btn soft block mt" data-p="clock">${ic('timer')} Bruk intervallklokka</button>`;
    } else {
      const unitR = ex.kind === 'time' ? 's' : '';
      sets = `<div class="set-head"><span>Sett</span><span>${weighted(ex) ? 'Kilo' : ''}</span><span>${ex.kind === 'time' ? 'Sekunder' : ex.kind === 'side' ? 'Per side' : 'Reps'}</span><span></span></div>
        <div class="sets">${it.sets.map((s, i) => `<div class="set ${s.done ? 'done' : ''}"><span class="n">${i + 1}</span>
          ${weighted(ex) ? UI.stepper('pw', s.w, { step: ex.load === 'db' ? (S().profile.dbStep || 2) : (ex.step || 2.5), dec: 1, min: 0, max: 400, data: `data-i="${i}" data-start="${ex.start || 10}"` }) : `<span class="faint center" style="font-size:.86rem">Kroppsvekt</span>`}
          ${UI.stepper('pr', s.r, { step: ex.kind === 'time' ? 5 : 1, min: 0, max: 999, unit: unitR, data: `data-i="${i}"` })}
          <button class="ck ${s.done ? 'on' : ''}" data-p="set" data-i="${i}" aria-label="Sett ${i + 1} gjort">${ic('check')}</button></div>`).join('')}</div>
        <div class="flex mt"><button class="btn soft small" data-p="addset">${ic('plus')} Sett</button>${it.sets.length > 1 ? `<button class="btn ghost small" data-p="delset">${ic('minus')} Sett</button>` : ''}</div>`;
    }
    $('#plInfo').innerHTML = `<h2 class="pl-name">${esc(ex.n)}</h2><div class="pl-sub">${groups}</div>
      ${it.note ? `<div class="pl-note">${ic(it.up ? 'bolt' : 'info')}<span>${esc(it.note)}</span></div>` : ''}
      ${sets}`;
    const last = P.cur === P.items.length - 1;
    $('#plFoot').innerHTML = `${P.cur > 0 ? `<button class="btn soft" data-p="prev">${ic('back')} Forrige</button>` : ''}${last ? `<button class="btn glo" data-p="finish">${ic('stone')} Fullfør økta</button>` : `<button class="btn primary" data-p="next">Neste ${ic('chev')}</button>`}`;
  }

  // trinnvelgere i spilleren
  onStep.pw = (v, st) => {
    const it = cur(); const i = +st.dataset.i; const old = it.sets[i].w; it.sets[i].w = v;
    it.sets.forEach((s, k) => { if (k > i && !s.done && (s.w === old || s.w == null)) s.w = v; });
    draw();
  };
  onStep.pr = (v, st) => { cur().sets[+st.dataset.i].r = v; };

  function onClick(e) {
    const b = e.target.closest('[data-p]'); if (!b) return;
    const k = b.dataset.p; const it = cur(); const ex = EX[it.ex];
    if (k === 'set') {
      const i = +b.dataset.i; const s = it.sets[i]; s.done = !s.done;
      if (s.done) {
        UI.haptic(14); UI.sound.tap();
        const allDone = itemDone(it);
        const nextIdx = P.items.findIndex((x, j) => j > P.cur && !itemDone(x));
        const restSec = ex.kind === 'cardio' ? it.cardio.rest * 60 : (P.plan.len === 'kort' ? 60 : (ex.rest || P.plan.rest || 90));
        const everything = P.items.every(itemDone);
        if (everything) { stopRest(); draw(); setTimeout(() => finishFlow(), 350); return; }
        startRest(restSec, ex.kind === 'cardio' ? 'Gå rolig · ' + UI.nf1(it.cardio.walk) + ' km/t' : allDone && nextIdx >= 0 ? 'Neste: ' + EX[P.items[nextIdx].ex].n : 'Neste: sett ' + (i + 2));
        if (allDone && nextIdx >= 0) { draw(); setTimeout(() => { if (P) { P.cur = nextIdx; draw(); } }, 650); return; }
      } else stopRest();
      draw(); return;
    }
    if (k === 'goto') { P.cur = +b.dataset.i; draw(); return; }
    if (k === 'next') { P.cur = Math.min(P.items.length - 1, P.cur + 1); draw(); return; }
    if (k === 'prev') { P.cur = Math.max(0, P.cur - 1); draw(); return; }
    if (k === 'addset') { const l = it.sets[it.sets.length - 1]; it.sets.push({ w: l.w, r: l.r, done: false }); draw(); return; }
    if (k === 'delset') { const idx = it.sets.map(s => s.done).lastIndexOf(false); it.sets.splice(idx >= 0 ? idx : it.sets.length - 1, 1); draw(); return; }
    if (k === 'rest+') { if (P.rest) { P.rest.end += 15000; P.rest.total += 15; P.rest.warned = false; } return; }
    if (k === 'restskip') { stopRest(); return; }
    if (k === 'info') { exerciseSheet(it.ex); return; }
    if (k === 'swap') { swapSheet(); return; }
    if (k === 'clock') {
      const c = it.cardio;
      Timer.start({ kind: 'lop', mode: 'intervall', title: 'Intervaller ' + c.reps + ' × ' + c.work, reps: c.reps, work: c.work, rest: c.rest, warm: 0, cool: 0, speed: c.speed, walk: c.walk, outdoor: false, embedded: true }, ok => { if (ok && P) { it.sets.forEach(s => s.done = true); draw(); } });
      return;
    }
    if (k === 'finish') { finishFlow(); return; }
    if (k === 'close') {
      const done = P.items.reduce((a, x) => a + x.sets.filter(s => s.done).length, 0);
      if (!done) { close(); return; }
      const sh = UI.sheet({ title: 'Avslutte økta?', body: `<p class="muted">Du har gjort ${done} sett. Delvis er også gjort, og steinen legges like fullt.</p><div class="gap mt2"><button class="btn glo block" data-x="save">${ic('stone')} Lagre det jeg har gjort</button><button class="btn soft block" data-x="cont">Fortsett økta</button><button class="btn ghost block" data-x="drop">Forkast</button></div>` });
      sh.el.querySelector('[data-x=save]').onclick = () => { sh.close(); save(); };
      sh.el.querySelector('[data-x=cont]').onclick = sh.close;
      sh.el.querySelector('[data-x=drop]').onclick = () => { sh.close(); close(); };
    }
  }

  function finishFlow() {
    const total = P.items.reduce((a, x) => a + x.sets.length, 0);
    const done = P.items.reduce((a, x) => a + x.sets.filter(s => s.done).length, 0);
    const cardio = P.items.find(x => EX[x.ex].kind === 'cardio' && x.sets.some(s => s.done));
    let feel = null;
    const sh = UI.sheet({
      title: done === total ? 'Alt er gjort' : 'Fullføre økta?',
      body: `<p class="muted">${done === total ? 'Alle ' + total + ' sett er gjort. Sterkt.' : 'Du har gjort ' + done + ' av ' + total + ' sett. Delvis er også gjort.'}</p>
        ${cardio ? `<div class="field"><div class="lbl">Hvordan gikk intervallene på ${UI.nf1(cardio.cardio.speed)} km/t?</div><div class="chips">${[['lett', 'Lett'], ['passe', 'Passe'], ['tungt', 'Tungt'], ['ikke', 'Klarte ikke alle']].map(([k, n]) => `<button class="chip" data-feel="${k}">${n}</button>`).join('')}</div><p class="faint" style="font-size:.84rem">Lett eller passe gir 0,2 km/t mer neste gang.</p></div>` : ''}
        <div class="btn-row"><button class="btn soft" data-x="back">Tilbake</button><button class="btn glo" data-x="ok">${ic('stone')} Legg steinen</button></div>`,
    });
    $$('[data-feel]', sh.el).forEach(b => b.onclick = () => { $$('[data-feel]', sh.el).forEach(x => x.classList.remove('on')); b.classList.add('on'); feel = b.dataset.feel; });
    sh.el.querySelector('[data-x=back]').onclick = sh.close;
    sh.el.querySelector('[data-x=ok]').onclick = () => { sh.close(); save(feel); };
  }

  function save(feel) {
    const plan = P.plan; const dur = Math.max(1, Math.round((Date.now() - P.t0) / 60000));
    const items = P.items.map(it => {
      const o = { ex: it.ex, sets: it.sets.map(s => Object.assign({}, s)) };
      if (it.cardio) o.cardio = it.cardio;
      return o;
    }).filter(it => it.sets.some(s => s.done));
    const w = { type: 'styrke', title: plan.title, src: plan.src, dur, len: plan.len, place: plan.place, items };
    const cardio = items.find(x => x.cardio);
    if (cardio) {
      w.run = { kind: 'intervall', sid: cardio.cardio.sid, reps: cardio.sets.filter(s => s.done).length, work: cardio.cardio.work, rest: cardio.cardio.rest, speed: cardio.cardio.speed, walk: cardio.cardio.walk, feel };
      progress(cardio.cardio.sid, feel, cardio.sets.every(s => s.done));
    }
    close();
    App.finishWorkout(w);
  }

  function progress(sid, feel, complete) {
    const msg = E.progressRun(sid, feel, complete);
    if (msg) setTimeout(() => UI.toast(UI.esc(msg), { icon: 'run', tone: 'glo' }), 2200);
  }

  function close() {
    if (!P) return;
    clearInterval(P.tick); P.el.remove(); P = null; document.body.style.overflow = '';
    keepAwake(false);
  }

  function swapSheet() {
    const it = cur(); const alts = E.alternatives(it.ex, P.plan.place || 'gym', P.plan.equip);
    const sh = UI.sheet({
      title: 'Bytt øvelse',
      body: alts.length ? `<p class="muted">Samme muskelgruppe, med utstyret du har.</p><div class="items">${alts.map(a => `<button class="item" data-swap="${a.id}"><div class="fig-box" data-fig="${a.id}" data-still="1"></div><div><div class="t">${esc(a.n)}</div><div class="s">${a.g.map(g => DATA.GROUPS[g]).join(', ')}</div></div>${ic('chev')}</button>`).join('')}</div>` : '<p class="empty">Ingen alternativer med dette utstyret.</p>',
    });
    App.mountFigs(sh.el);
    $$('[data-swap]', sh.el).forEach(b => b.onclick = () => {
      const id = b.dataset.swap; const tg = E.target(id, null, { sets: it.sets.length });
      P.items[P.cur] = buildItem({ ex: id, reps: tg.reps, w: tg.w, note: tg.note, up: tg.up, max: tg.max });
      sh.close(); draw(true);
    });
  }

  // =====================================================================
  //  Øvelsesark (brukes også fra biblioteket)
  // =====================================================================
  function exerciseSheet(id) {
    const ex = EX[id]; const hist = E.history(id).slice(-8); const best = E.best(id);
    const weighted_ = weighted(ex);
    const pts = hist.map((h, i) => ({ x: i, y: weighted_ ? Math.max(...h.sets.map(s => E.e1rm(s.w, s.r))) : Math.max(...h.sets.map(s => s.r || 0)) }));
    const sh = UI.sheet({
      title: esc(ex.n),
      body: `<div class="pl-fig" style="height:220px"><div class="fig-box" data-fig="${id}"></div></div>
        <div class="pl-sub">${ex.g.map(g => `<span class="pill glo">${esc(DATA.GROUPS[g])}</span>`).join('')}${(ex.g2 || []).map(g => `<span class="pill">${esc(DATA.GROUPS[g])}</span>`).join('')}<span class="pill">${{ bw: 'Kroppsvekt', db: 'Manualer', bench: 'Benk og manualer', gym: 'Senter' }[ex.req]}</span></div>
        <ol class="reasons" style="padding-left:0">${ex.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ol>
        ${ex.kind !== 'cardio' ? `<div class="eyebrow mt2">Din utvikling</div>
        ${best ? `<p class="mt" style="font-size:.95rem">Beste: <b>${weighted_ ? UI.nf(best.w) + ' kg × ' + best.r : best.r + (ex.kind === 'time' ? ' sekunder' : ' repetisjoner')}</b> <span class="faint">(${D.rel(best.d)})</span></p>` : '<p class="faint mt">Ikke gjort ennå. Første gang blir startpunktet ditt.</p>'}
        ${pts.length >= 2 ? `<div class="mt">${UI.lineChart(pts, { h: 120, label: 'Utvikling', empty: '' })}</div><p class="faint" style="font-size:.8rem">${weighted_ ? 'Beregnet maks (1RM) per økt' : 'Flest repetisjoner per økt'}</p>` : ''}
        ${hist.length ? `<div class="list mt">${hist.slice().reverse().slice(0, 5).map(h => `<div class="li"><span class="grow"><span class="t" style="display:block;font-weight:500">${h.sets.map(s => (s.w ? UI.nf(s.w) + '×' : '') + s.r).join('  ·  ')}</span><span class="s">${D.pretty(h.d)}</span></span></div>`).join('')}</div>` : ''}` : ''}`,
    });
    App.mountFigs(sh.el);
  }

  // =====================================================================
  //  Intervallklokke
  // =====================================================================
  let T = null;

  function phasesFor(plan) {
    const ph = []; const out = plan.outdoor; const kmh = v => UI.nf1(v) + ' km/t';
    if (plan.mode === 'rolig' || plan.mode === 'langtur') { ph.push({ k: 'run', n: plan.mode === 'langtur' ? 'Langtur' : 'Rolig løp', sec: plan.min * 60, txt: out || !plan.speed ? 'Pratetempo' : kmh(plan.speed) }); return ph; }
    if (plan.mode === 'gaalop') {
      ph.push({ k: 'warm', n: 'Rask gange', sec: 5 * 60, txt: 'Varm opp' });
      for (let i = 0; i < plan.reps; i++) {
        ph.push({ k: 'run', n: plan.reps > 1 ? 'Løp ' + (i + 1) + ' av ' + plan.reps : 'Løp', sec: plan.work * 60, txt: 'Rolig jogg' });
        if (i < plan.reps - 1 && plan.rest) ph.push({ k: 'walk', n: 'Gå', sec: plan.rest * 60, txt: 'Rask gange' });
      }
      ph.push({ k: 'cool', n: 'Gå rolig', sec: 5 * 60, txt: 'Ned i tempo' });
      return ph;
    }
    const terskel = plan.mode === 'terskel';
    if (plan.warm) ph.push({ k: 'warm', n: 'Oppvarming', sec: plan.warm * 60, txt: out ? 'Rolig jogg' : kmh(Math.max((plan.walk || 6) + 1.5, plan.speed - 2.5)) });
    for (let i = 0; i < plan.reps; i++) {
      ph.push({ k: 'run', n: 'Drag ' + (i + 1) + ' av ' + plan.reps, sec: plan.work * 60, txt: out ? (terskel ? 'Terskeltempo' : 'Hardt tempo') : kmh(plan.speed) });
      if (i < plan.reps - 1 || !plan.cool) ph.push({ k: 'walk', n: terskel ? 'Rolig jogg' : 'Gå rolig', sec: plan.rest * 60, txt: out ? (terskel ? 'Rolig jogg' : 'Rolig gange') : kmh(plan.walk) });
    }
    if (plan.cool) ph.push({ k: 'cool', n: 'Nedjogg', sec: plan.cool * 60, txt: 'Rolig' });
    return ph;
  }

  function tstart(plan, cb) {
    if (T) return;
    T = { plan, cb, ph: phasesFor(plan), i: 0, end: 0, paused: false, left: 0, t0: Date.now(), beeped: {} };
    const el = document.createElement('div'); el.className = 'timer warm'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Intervallklokke');
    el.innerHTML = `<div class="pl-head"><button class="icon-btn" data-t="stop" aria-label="Stopp">${ic('x')}</button><div class="grow"><div class="pl-title">${esc(plan.title)}</div><div class="pl-time" id="tmTot" style="color:#AEB7B5">0:00</div></div><span style="width:40px"></span></div>
      <div class="tm-main"><div class="tm-phase" id="tmPh"></div><div class="tm-ringwrap">${UI.ring(1, 300, 10)}<div class="tm-center"><div class="tm-time" id="tmTime">0:00</div><div class="tm-speed" id="tmSp"></div><div class="tm-fig" id="tmFig"></div></div></div><div class="tm-next" id="tmNx"></div></div>
      <div class="tm-segs" id="tmSegs">${T.ph.map(p => `<i class="${p.k === 'run' ? 'r' : p.k === 'walk' ? 'w' : ''}" style="--w:${p.sec}"></i>`).join('')}</div>
      <div class="tm-ctrl"><button data-t="back" aria-label="Forrige fase">${ic('back')}</button><button class="main" data-t="pause" aria-label="Pause">${ic('pause')}</button><button data-t="skip" aria-label="Neste fase">${ic('skip')}</button></div>`;
    document.body.appendChild(el); T.el = el; document.body.style.overflow = 'hidden';
    el.addEventListener('click', tclick);
    keepAwake(true);
    // nedtelling 3-2-1
    let n = 3; const cd = () => {
      if (!T) return;
      if (n === 0) { T.end = Date.now() + T.ph[0].sec * 1000; phase(true); T.iv = setInterval(ttick, 200); return; }
      const c = document.createElement('div'); c.className = 'tm-count'; c.textContent = n; el.appendChild(c); setTimeout(() => c.remove(), 900);
      UI.sound.beep(); n--; setTimeout(cd, 1000);
    };
    phase(false); cd();
  }

  function phase(sound) {
    const p = T.ph[T.i]; const el = T.el;
    el.className = 'timer ' + p.k;
    $('#tmPh').textContent = p.n; $('#tmSp').textContent = p.txt || '';
    const nx = T.ph[T.i + 1]; $('#tmNx').textContent = nx ? 'Neste: ' + nx.n.toLowerCase() + ' · ' + UI.mmss(nx.sec) + (nx.txt ? ' · ' + nx.txt : '') : 'Siste fase. Snart ferdig!';
    Fig.mount($('#tmFig'), p.k === 'walk' ? DATA.WALK : DATA.RUN, { label: p.k === 'walk' ? 'Gange' : 'Løping' });
    $$('#tmSegs i').forEach((s, k) => { s.classList.toggle('past', k < T.i); s.classList.toggle('cur', k === T.i); });
    T.beeped = {};
    if (sound) { UI.sound.go(); UI.haptic([200, 80, 200]); }
    ttick();
  }

  function ttick() {
    if (!T || T.paused || !T.end) return;
    const p = T.ph[T.i]; const left = (T.end - Date.now()) / 1000;
    $('#tmTot').textContent = UI.mmss((Date.now() - T.t0) / 1000);
    if (left <= 0) { if (T.i >= T.ph.length - 1) { tfinish(true); return; } T.i++; T.end = Date.now() + T.ph[T.i].sec * 1000 + left * 1000; phase(true); return; }
    $('#tmTime').textContent = UI.mmss(Math.ceil(left - 0.05));
    const fg = T.el.querySelector('.tm-ringwrap .ring-fg'); const c = +fg.getAttribute('stroke-dasharray'); fg.setAttribute('stroke-dashoffset', c * (1 - left / p.sec));
    const seg = $$('#tmSegs i')[T.i]; if (seg) seg.style.setProperty('--p', ((1 - left / p.sec) * 100).toFixed(1) + '%');
    const s = Math.ceil(left); if (s <= 3 && s >= 1 && !T.beeped[s]) { T.beeped[s] = 1; UI.sound.beep(); UI.haptic(30); }
  }

  function tclick(e) {
    const b = e.target.closest('[data-t]'); if (!b || !T) return; const k = b.dataset.t;
    if (k === 'pause') {
      if (!T.end) return;
      if (T.paused) { T.paused = false; T.end = Date.now() + T.left; b.innerHTML = ic('pause'); }
      else { T.paused = true; T.left = T.end - Date.now(); b.innerHTML = ic('play'); }
      UI.haptic(10); return;
    }
    if (k === 'skip') { if (!T.end) return; if (T.i >= T.ph.length - 1) { tfinish(true); return; } T.i++; T.end = Date.now() + T.ph[T.i].sec * 1000; if (T.paused) T.left = T.ph[T.i].sec * 1000; phase(true); return; }
    if (k === 'back') { if (!T.end) return; T.i = Math.max(0, T.i - 1); T.end = Date.now() + T.ph[T.i].sec * 1000; if (T.paused) T.left = T.ph[T.i].sec * 1000; phase(false); return; }
    if (k === 'stop') {
      const mins = (Date.now() - T.t0) / 60000;
      if (mins < 2) { tclose(); T && T.cb && T.cb(false); return; }
      T.paused = true; T.left = T.end - Date.now();
      const sh = UI.sheet({ title: 'Stoppe nå?', body: `<p class="muted">Du har holdt på i ${Math.round(mins)} minutter. Delvis er også gjort.</p><div class="gap mt2"><button class="btn glo block" data-x="save">${ic('stone')} Lagre som delvis økt</button><button class="btn soft block" data-x="cont">Fortsett</button><button class="btn ghost block" data-x="drop">Forkast</button></div>` });
      sh.el.querySelector('[data-x=save]').onclick = () => { sh.close(); tfinish(false); };
      sh.el.querySelector('[data-x=cont]').onclick = () => { sh.close(); if (T) { T.paused = false; T.end = Date.now() + T.left; } };
      sh.el.querySelector('[data-x=drop]').onclick = () => { sh.close(); const cb = T.cb; tclose(); cb && cb(false); };
    }
  }

  function tclose() { if (!T) return; clearInterval(T.iv); T.el.remove(); document.body.style.overflow = P ? 'hidden' : ''; T = null; if (!P) keepAwake(false); }

  function tfinish(complete) {
    const plan = T.plan; const mins = Math.max(1, Math.round((Date.now() - T.t0) / 60000)); const runsDone = T.ph.slice(0, T.i + (complete ? 1 : 0)).filter(p => p.k === 'run').length;
    const cb = T.cb; clearInterval(T.iv); T.paused = true;
    const easy = plan.mode === 'rolig' || plan.mode === 'langtur';
    UI.sound.summit();
    if (plan.embedded) { tclose(); cb && cb(complete); return; }
    const sh = UI.sheet({
      title: complete ? 'Ferdig! Hvordan gikk det?' : 'Hvordan gikk det?', sticky: true,
      body: `<p class="muted">${easy ? mins + ' minutter.' : plan.mode === 'gaalop' ? runsDone + ' av ' + plan.reps + ' løpedrag.' : runsDone + ' av ' + plan.reps + ' drag' + (plan.outdoor ? '.' : ' på ' + UI.nf1(plan.speed) + ' km/t.')}</p>
        <div class="gap mt2">${(easy ? [['passe', 'Det gikk fint'], ['tungt', 'Det var tungt']] : [['lett', 'Lett – klarte alt'], ['passe', 'Passe – klarte alt'], ['tungt', 'Tungt – klarte alt'], ['ikke', 'Klarte ikke alt']]).map(([k, n]) => `<button class="btn soft block" data-feel="${k}">${n}</button>`).join('')}</div>`,
    });
    $$('[data-feel]', sh.el).forEach(b => b.onclick = () => {
      const feel = b.dataset.feel; sh.close(); tclose();
      const kind = plan.mode === 'intervall' || plan.mode === 'terskel' || plan.mode === 'gaalop' || plan.mode === 'langtur' ? plan.mode : 'rolig';
      const w = { type: 'lop', title: plan.title, src: plan.src || 'klokke', dur: mins, len: plan.len, place: plan.place,
        run: easy ? { kind, sid: plan.sid, min: mins, speed: plan.outdoor ? null : plan.speed, feel } : { kind, sid: plan.sid, reps: runsDone, work: plan.work, rest: plan.rest, speed: plan.outdoor || kind === 'gaalop' ? null : plan.speed, walk: plan.walk, outdoor: plan.outdoor, stage: plan.stage, feel } };
      progress(plan.sid, feel, complete && (easy || runsDone >= plan.reps));
      App.finishWorkout(w);
      cb && cb(true);
    });
  }

  window.Player = { start, exerciseSheet, active: () => !!P };
  window.Timer = { start: tstart, active: () => !!T };
})();
