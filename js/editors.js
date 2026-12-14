/* Driv – øvelsesbibliotek, programbygger og løpeprogram. */
(function () {
  const { esc, $, $$ } = UI;
  const S = () => Store.S;
  const EX = DATA.EX;
  const EQ_OPTS = [['alle', 'Alle'], ['bw', 'Kroppsvekt'], ['db', 'Manualer og benk'], ['gym', 'Senter']];
  const weighted = ex => ['bb', 'db', 'machine'].includes(ex.load);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  // ---------- biblioteket ----------
  function libList(st, onlyHome) {
    const q = norm(st.q || '');
    return Object.values(EX).filter(ex => ex.kind !== 'cardio'
      && (!onlyHome || ex.req !== 'gym')
      && (st.eq === 'alle' || DATA.equipOf(ex) === st.eq)
      && (st.g === 'alle' || ex.g[0] === st.g || (ex.g2 || []).includes(st.g))
      && (!q || norm(ex.n).includes(q) || ex.g.concat(ex.g2 || []).some(g => norm(DATA.GROUPS[g]).includes(q))))
      .sort((a, b) => (a.g[0] === st.g ? 0 : 1) - (b.g[0] === st.g ? 0 : 1) || E.ORDER.indexOf(a.g[0]) - E.ORDER.indexOf(b.g[0]) || (a.minor ? 1 : 0) - (b.minor ? 1 : 0));
  }
  function libCards(list, o = {}) {
    if (!list.length) return '<p class="empty" style="grid-column:1/-1">Ingen øvelser passer. Prøv et annet søk eller filter.</p>';
    return list.map(ex => {
      const b = E.best(ex.id); const sel = o.sel && o.sel.has(ex.id); const had = o.had && o.had.has(ex.id);
      return `<button class="lib-card${sel ? ' sel' : ''}${had ? ' had' : ''}" ${o.attr || 'data-a="exInfo"'} data-id="${ex.id}" aria-pressed="${sel ? 'true' : 'false'}">
        ${o.sel ? `<span class="lib-check">${ic('check')}</span>` : ''}<div class="fig-box" data-fig="${ex.id}"></div><b>${esc(ex.n)}</b>
        <small>${esc(DATA.EQUIP[ex.req])} · ${esc(DATA.GROUPS[ex.g[0]])}${b && !o.sel ? '<br>Beste: ' + (b.w ? UI.nf(b.w) + ' kg × ' : '') + b.r : ''}${had ? '<br>I programmet' : ''}</small></button>`;
    }).join('');
  }
  function libControls(st, o = {}) {
    const eqs = o.onlyHome ? EQ_OPTS.filter(x => x[0] !== 'gym') : EQ_OPTS;
    return `<div class="search">${ic('search')}<input type="search" class="lib-q" placeholder="Søk etter øvelse eller muskel" value="${esc(st.q || '')}" aria-label="Søk i øvelser" enterkeyhint="search"></div>
      <div class="seg mt" role="group" aria-label="Utstyr">${eqs.map(([k, n]) => `<button class="${st.eq === k ? 'on' : ''}" data-libeq="${k}">${n}</button>`).join('')}</div>
      <div class="hscroll mt">${[['alle', 'Alle muskler']].concat(E.ORDER.map(g => [g, DATA.GROUPS[g]])).map(([k, n]) => `<button class="chip ${st.g === k ? 'on' : ''}" data-libg="${k}">${n}</button>`).join('')}</div>`;
  }
  // Kobler søk og filtre til et område. redraw() tegner bare rutenettet på nytt.
  function wireLib(root, st, redraw) {
    const q = $('.lib-q', root);
    if (q) q.addEventListener('input', () => { st.q = q.value; redraw(); });
    $$('[data-libeq]', root).forEach(b => b.onclick = () => { st.eq = b.dataset.libeq; $$('[data-libeq]', root).forEach(x => x.classList.toggle('on', x === b)); redraw(); });
    $$('[data-libg]', root).forEach(b => b.onclick = () => { st.g = b.dataset.libg; $$('[data-libg]', root).forEach(x => x.classList.toggle('on', x === b)); redraw(); });
  }

  // Øvelser-fanen
  App.libState = App.libState || { q: '', eq: 'alle', g: 'alle' };
  function libView() {
    const st = App.libState; const list = libList(st);
    return `<div id="libTop">${libControls(st)}</div>
      <p class="faint mt mb" id="libCount" style="font-size:.86rem">${list.length} øvelser · trykk for å se utførelsen</p>
      <div class="lib" id="libGrid">${libCards(list)}</div>`;
  }
  function libAfter() {
    const root = $('#libTop'); if (!root) return;
    wireLib(root, App.libState, () => {
      const list = libList(App.libState);
      $('#libGrid').innerHTML = libCards(list); $('#libCount').textContent = list.length + ' øvelser · trykk for å se utførelsen';
      App.mountFigs($('#libGrid'));
    });
  }

  // Velger flere øvelser til et program
  function pick(o) {
    const st = { q: '', eq: 'alle', g: 'alle' }; const sel = new Set(); const had = new Set(o.had || []);
    const sh = UI.sheet({ title: 'Velg øvelser', full: true, cls: 'picker', body: '' });
    sh.set(`<p class="muted" style="font-size:.92rem">${o.onlyHome ? 'Viser øvelser du kan gjøre hjemme.' : 'Hele biblioteket. Filtrer på utstyr og muskler.'}</p>
      <div id="pkTop" class="mt">${libControls(st, { onlyHome: o.onlyHome })}</div>
      <div class="lib mt" id="pkGrid"></div>
      <div class="pk-foot"><button class="btn glo block" id="pkOk" disabled>Velg øvelser</button></div>`);
    const grid = $('#pkGrid', sh.el); const ok = $('#pkOk', sh.el);
    const redraw = () => {
      grid.innerHTML = libCards(libList(st, o.onlyHome), { sel, had, attr: 'data-pick' }); App.mountFigs(grid);
      $$('[data-pick]', grid).forEach(b => b.onclick = () => {
        const id = b.dataset.id; if (sel.has(id)) sel.delete(id); else sel.add(id);
        b.classList.toggle('sel', sel.has(id)); b.setAttribute('aria-pressed', sel.has(id)); UI.haptic(6); count();
      });
    };
    const count = () => { ok.disabled = !sel.size; ok.textContent = sel.size ? 'Legg til ' + sel.size + (sel.size === 1 ? ' øvelse' : ' øvelser') : 'Velg øvelser'; };
    wireLib($('#pkTop', sh.el), st, redraw); redraw();
    ok.onclick = () => { const ids = [...sel]; sh.close(); o.onPick(ids); };
  }

  // ---------- programbyggeren ----------
  function itemText(it) {
    const ex = EX[it.ex]; if (!ex) return '';
    if (ex.kind === 'cardio') { const c = it.cardio || {}; return (c.reps || 4) + ' × ' + (c.work || 4) + ' min intervaller'; }
    const reps = it.reps || []; const n = reps.length || ex.sets || 3;
    const unit = ex.kind === 'time' ? ' s' : ex.kind === 'side' ? ' per side' : '';
    let r;
    if (it.max) r = 'maks';
    else if (it.range && it.range[0] !== it.range[1]) r = it.range[0] + '–' + it.range[1];
    else if (reps.length && reps.some(x => x !== reps[0])) r = reps.join('-');
    else r = reps[0] || ex.reps[1];
    return n + ' × ' + r + unit + (it.w ? ' · ' + UI.nf(it.w) + ' kg' : '');
  }
  App.itemText = itemText;

  function newItem(id) {
    const ex = EX[id];
    return { ex: id, reps: Array(ex.sets || 3).fill(ex.reps[1]), range: ex.reps.slice(), w: weighted(ex) ? ex.start : undefined };
  }

  function coverage(items) {
    const prim = new Set(), sec = new Set();
    items.forEach(it => { const ex = EX[it.ex]; if (!ex) return; ex.g.forEach(g => prim.add(g)); (ex.g2 || []).forEach(g => sec.add(g)); });
    return { prim, sec };
  }

  function editProgram(prog, opts = {}) {
    const isNew = !prog;
    const builtin = prog && DATA.PROGRAMS.some(p => p.id === prog.id);
    const d = JSON.parse(JSON.stringify(prog || opts.base || { id: uid(), name: '', place: App.sugOpts ? App.sugOpts().place : 'gym', rotate: true, items: [] }));
    if (opts.items) d.items = opts.items;
    if (d.rotate == null) d.rotate = true;
    let open = -1; let draftN = 0;
    const sh = UI.sheet({ title: isNew ? 'Nytt program' : 'Endre program', full: true, cls: 'progedit', body: '' });
    const draw = () => {
      const cov = coverage(d.items); const missing = E.ORDER.filter(g => !cov.prim.has(g));
      const est = d.items.length ? E.programEst(d) : 0;
      sh.set(`<div class="field"><label for="peName">Navn</label><input id="peName" class="input" value="${esc(d.name)}" placeholder="F.eks. Hjemme overkropp"></div>
        <div class="field"><div class="lbl">Hvor</div><div class="seg big"><button class="${d.place === 'home' ? 'on' : ''}" data-pl="home">${ic('house')} Hjemme</button><button class="${d.place !== 'home' ? 'on' : ''}" data-pl="gym">${ic('gym')} Senter</button></div></div>
        <div class="setting mt"><div><div class="t">Med i dagens forslag</div><div class="s">Appen foreslår programmet når sted og lengde passer, i rotasjon med de andre</div></div><button class="switch ${d.rotate ? 'on' : ''}" data-x="rot" aria-label="Med i forslagene"></button></div>
        <div class="eyebrow mt2">Muskelgrupper</div>
        <div class="chips mt cover">${E.ORDER.map(g => `<span class="pill ${cov.prim.has(g) ? 'glo' : cov.sec.has(g) ? 'half' : ''}">${esc(DATA.GROUPS[g])}</span>`).join('')}</div>
        <p class="faint" style="font-size:.84rem;margin-top:6px">${!d.items.length ? 'Legg til øvelser selv, eller la appen lage et balansert forslag du kan justere.' : missing.length ? 'Ikke dekket: ' + missing.map(g => DATA.GROUPS[g].toLowerCase()).join(', ') + '.' : 'Alle muskelgruppene er dekket.'}</p>
        <div class="flex space mt2"><span class="eyebrow">Øvelser</span><span class="faint" style="font-size:.86rem;font-weight:600">${d.items.length ? d.items.length + ' øvelser · ca. ' + est + ' min' : ''}</span></div>
        <div class="pe-list">${d.items.map((it, i) => rowHtml(it, i, i === open)).join('') || '<p class="empty">Ingen øvelser ennå.</p>'}</div>
        <div class="btn-row"><button class="btn soft" data-x="add">${ic('plus')} Legg til</button><button class="btn soft" data-x="draft">${ic('sparkle')} ${d.items.length ? 'Nytt forslag' : 'Lag forslag'}</button></div>
        ${builtin ? `<button class="btn ghost block mt" data-x="reset">Tilbakestill til originalen</button>` : ''}
        ${!isNew ? `<button class="btn ghost block mt" data-x="del">${ic('trash')} ${builtin ? 'Skjul programmet' : 'Slett programmet'}</button>` : ''}
        <div class="pk-foot"><button class="btn glo block" data-x="save" ${d.items.length ? '' : 'disabled'}>${isNew ? 'Lagre programmet' : 'Lagre endringene'}</button></div>`);
      App.mountFigs(sh.el);
      const nm = $('#peName', sh.el); nm.addEventListener('input', () => { d.name = nm.value; });
      $$('[data-pl]', sh.el).forEach(b => b.onclick = () => {
        d.place = b.dataset.pl;
        if (d.place === 'home') { const n0 = d.items.length; d.items = d.items.filter(it => EX[it.ex].req !== 'gym'); if (d.items.length < n0) UI.toast('Øvelser som krever senter ble fjernet.', { icon: 'info' }); }
        draw();
      });
      $('[data-x=rot]', sh.el).onclick = () => { d.rotate = !d.rotate; draw(); };
      $('[data-x=add]', sh.el).onclick = () => pick({ onlyHome: d.place === 'home', had: d.items.map(i => i.ex), onPick: ids => { ids.forEach(id => d.items.push(newItem(id))); open = -1; draw(); } });
      $('[data-x=draft]', sh.el).onclick = () => {
        const go = () => { draftN++; d.items = E.draftProgram(d.place === 'home' ? 'home' : 'gym', d.place === 'home' ? S().profile.homeEquip || 'db' : 'full', 'lang', draftN); open = -1; draw(); };
        if (d.items.length) UI.confirmSheet('Lage nytt forslag?', 'Øvelsene i listen byttes ut med et nytt, balansert forslag.', go, { yes: 'Lag forslag' }); else go();
      };
      $$('[data-row]', sh.el).forEach(b => b.onclick = () => { const i = +b.dataset.row; open = open === i ? -1 : i; draw(); });
      $$('[data-mv]', sh.el).forEach(b => b.onclick = e => { e.stopPropagation(); const [i, dir] = b.dataset.mv.split(':').map(Number); const j = i + dir; if (j < 0 || j >= d.items.length) return; [d.items[i], d.items[j]] = [d.items[j], d.items[i]]; open = open === i ? j : open; draw(); });
      $$('[data-rm]', sh.el).forEach(b => b.onclick = () => { d.items.splice(+b.dataset.rm, 1); open = -1; draw(); });
      $$('[data-maxt]', sh.el).forEach(b => b.onclick = () => { const it = d.items[+b.dataset.maxt]; it.max = !it.max; draw(); });
      $('[data-x=save]', sh.el).onclick = () => {
        d.name = (d.name || '').trim() || (d.place === 'home' ? 'Hjemmeprogram' : 'Senterprogram');
        d.tag = d.tag || (d.place === 'home' ? 'Hjemme' : '');
        const own = S().programs; const k = own.findIndex(p => p.id === d.id);
        if (k >= 0) own[k] = d; else own.push(d);
        S().hiddenPrograms = (S().hiddenPrograms || []).filter(x => x !== d.id);
        Store.save(true); App.sug = null; sh.close(); App.render();
        UI.toast('«' + esc(d.name) + '» er lagret.' + (d.rotate ? ' Det kommer med i forslagene når det passer.' : ''), { icon: 'list' });
      };
      const del = $('[data-x=del]', sh.el);
      if (del) del.onclick = () => UI.confirmSheet(builtin ? 'Skjule programmet?' : 'Slette programmet?', 'Øktene du har gjort, blir liggende i loggen.' + (builtin ? ' Du kan hente det fram igjen senere.' : ''), () => {
        S().programs = S().programs.filter(p => p.id !== d.id);
        if (builtin) S().hiddenPrograms = [...new Set((S().hiddenPrograms || []).concat(d.id))];
        Store.save(true); App.sug = null; sh.close(); App.render();
      }, { yes: builtin ? 'Skjul' : 'Slett', danger: !builtin });
      const rs = $('[data-x=reset]', sh.el);
      if (rs) rs.onclick = () => UI.confirmSheet('Tilbakestille?', 'Programmet får tilbake de opprinnelige øvelsene og vektene.', () => { S().programs = S().programs.filter(p => p.id !== d.id); Store.save(true); App.sug = null; sh.close(); App.render(); }, { yes: 'Tilbakestill' });
    };
    // trinnvelgere i åpen rad
    onStep.peSets = (v, st) => { const it = d.items[+st.dataset.i]; const r = it.reps || []; it.reps = Array.from({ length: v }, (_, k) => r[k] ?? r[r.length - 1] ?? EX[it.ex].reps[1]); draw(); };
    onStep.peLo = (v, st) => { const it = d.items[+st.dataset.i]; const hi = it.range ? it.range[1] : Math.max(...it.reps); it.range = [Math.min(v, hi), hi]; draw(); };
    onStep.peHi = (v, st) => { const it = d.items[+st.dataset.i]; const lo = it.range ? it.range[0] : Math.min(...it.reps); it.range = [Math.min(lo, v), v]; it.reps = it.reps.map(() => v); draw(); };
    onStep.peW = (v, st) => { d.items[+st.dataset.i].w = v; };
    draw();
  }

  function rowHtml(it, i, open) {
    const ex = EX[it.ex]; if (!ex) return '';
    const head = `<div class="pe-row"><button class="pe-main" data-row="${i}" aria-expanded="${open}"><div class="fig-box" data-fig="${it.ex}" data-still="1"></div><span class="grow"><span class="t">${esc(ex.n)}</span><span class="s">${esc(itemText(it))}</span></span></button>
      <div class="pe-mv"><button class="icon-btn" data-mv="${i}:-1" aria-label="Flytt opp">${ic('back')}</button><button class="icon-btn" data-mv="${i}:1" aria-label="Flytt ned">${ic('chev')}</button></div></div>`;
    if (!open) return head;
    if (ex.kind === 'cardio') return head + `<div class="pe-edit"><p class="faint">Intervallene følger løpeprogrammet ditt.</p><button class="btn ghost small" data-rm="${i}">${ic('trash')} Fjern</button></div>`;
    const reps = it.reps || []; const lo = it.range ? it.range[0] : Math.min(...reps); const hi = it.range ? it.range[1] : Math.max(...reps);
    const unit = ex.kind === 'time' ? 's' : ''; const step = ex.kind === 'time' ? 5 : 1;
    const pyramid = !it.range && reps.some(x => x !== reps[0]);
    return head + `<div class="pe-edit">
      <div class="setting"><span class="t">Sett</span>${UI.stepper('peSets', reps.length, { min: 1, max: 8, data: `data-i="${i}"` })}</div>
      ${pyramid ? `<p class="faint" style="font-size:.84rem;padding:4px 0">Fast oppsett: ${reps.join('-')}. Endrer du repetisjonene, blir det et intervall.</p>` : ''}
      ${it.max ? '' : `<div class="setting"><span class="t">${ex.kind === 'time' ? 'Sekunder fra' : 'Reps fra'}</span>${UI.stepper('peLo', lo, { min: 1, max: 300, step, unit, data: `data-i="${i}"` })}</div>
      <div class="setting"><span class="t">${ex.kind === 'time' ? 'Sekunder til' : 'Reps til'}</span>${UI.stepper('peHi', hi, { min: 1, max: 300, step, unit, data: `data-i="${i}"` })}</div>`}
      ${weighted(ex) ? `<div class="setting"><div><div class="t">Startvekt</div><div class="s">Brukes til du har gjort øvelsen</div></div>${UI.stepper('peW', it.w ?? ex.start ?? 10, { min: 0, max: 400, step: ex.load === 'db' ? (S().profile.dbStep || 2.5) : (ex.step || 2.5), dec: 1, unit: 'kg', data: `data-i="${i}"` })}</div>` : ''}
      ${ex.load === 'bw' && ex.kind === 'reps' ? `<div class="setting"><span class="t">Så mange som mulig</span><button class="switch ${it.max ? 'on' : ''}" data-maxt="${i}" aria-label="Maks repetisjoner"></button></div>` : ''}
      <div class="flex mt"><button class="btn ghost small" data-rm="${i}">${ic('trash')} Fjern</button><span class="grow"></span><button class="link-btn" data-a="exInfo" data-id="${it.ex}">Se utførelsen ${ic('chev')}</button></div></div>`;
  }

  // ---------- løpeprogram ----------
  const f1 = n => UI.nf1(n);
  function sessionRow(s) {
    const T = DATA.RUN_TYPES[s.type];
    return `<div class="ses-row"><button class="ses-main" data-a="runSes" data-id="${s.id}"><span class="kind-badge ${T.hard ? 'lop-hard' : 'lop'}">${ic(T.icon)}</span><span class="grow"><span class="t">${esc(s.name)}</span><span class="s">${esc(E.sessionSummary(s))} · ca. ${Math.round(E.sessionEst(s))} min</span></span></button>
      <button class="icon-btn play" data-a="runStart" data-id="${s.id}" aria-label="Start ${esc(s.name)}">${ic('play')}</button></div>`;
  }
  App.sessionRow = sessionRow;

  function editSession(sid, o = {}) {
    const P = E.runProg(); const orig = sid && P.sessions.find(x => x.id === sid);
    const d = JSON.parse(JSON.stringify(orig || Object.assign({ id: uid(), type: o.type || 'intervall', where: 'ute' }, DATA.RUN_DEFAULTS[o.type || 'intervall'])));
    const sh = UI.sheet({ title: orig ? 'Endre løpeøkt' : 'Ny løpeøkt', body: '' });
    const draw = () => {
      const T = DATA.RUN_TYPES[d.type]; const molle = d.where === 'molle';
      const st = d.type === 'gaalop' ? DATA.STAGES[d.stage || 0] : null;
      const step = (name, val, opt) => UI.stepper(name, val, opt);
      sh.set(`<div class="field"><div class="lbl">Type</div><div class="chips">${Object.entries(DATA.RUN_TYPES).map(([k, t]) => `<button class="chip ${d.type === k ? 'on' : ''}" data-ty="${k}">${ic(t.icon)} ${t.n}</button>`).join('')}</div><p class="faint" style="font-size:.86rem;margin-top:6px">${esc(T.d)}</p></div>
        <div class="field"><label for="rsName">Navn</label><input id="rsName" class="input" value="${esc(d.name)}"></div>
        ${d.type !== 'gaalop' ? `<div class="field"><div class="lbl">Hvor</div><div class="seg big"><button class="${molle ? 'on' : ''}" data-wh="molle">Tredemølle</button><button class="${!molle ? 'on' : ''}" data-wh="ute">Ute</button></div></div>` : ''}
        <div class="card mt" style="box-shadow:none;background:var(--papir-2)">
        ${d.type === 'intervall' || d.type === 'terskel' ? `
          <div class="setting"><span class="t">Antall drag</span>${step('rsReps', d.reps, { min: 1, max: 20 })}</div>
          <div class="setting"><span class="t">Drag</span>${step('rsWork', d.work, { step: 0.5, dec: 1, min: 0.5, max: 30, unit: 'min' })}</div>
          <div class="setting"><span class="t">Pause</span>${step('rsRest', d.rest, { step: 0.5, dec: 1, min: 0.5, max: 10, unit: 'min' })}</div>
          <div class="setting"><span class="t">Oppvarming</span>${step('rsWarm', d.warm || 0, { min: 0, max: 20, unit: 'min' })}</div>
          <div class="setting"><span class="t">Nedjogg</span>${step('rsCool', d.cool || 0, { min: 0, max: 20, unit: 'min' })}</div>
          ${molle ? `<div class="setting"><span class="t">Fart i dragene</span>${step('rsSpeed', d.speed, { step: 0.1, dec: 1, min: 4, max: 25, unit: 'km/t' })}</div>
          <div class="setting"><span class="t">Fart i pausene</span>${step('rsWalk', d.walk, { step: 0.1, dec: 1, min: 2, max: 14, unit: 'km/t' })}</div>` : ''}` : ''}
        ${d.type === 'rolig' || d.type === 'langtur' ? `
          <div class="setting"><span class="t">${d.type === 'langtur' ? 'Varighet nå' : 'Varighet'}</span>${step('rsMin', d.min, { step: 5, min: 5, max: 240, unit: 'min' })}</div>
          ${d.type === 'langtur' ? `<div class="setting"><div><div class="t">Mål</div><div class="s">Langturen øker 5 min til hit</div></div>${step('rsMax', d.max || 80, { step: 5, min: 10, max: 300, unit: 'min' })}</div>` : ''}
          ${molle ? `<div class="setting"><span class="t">Fart</span>${step('rsSpeed', d.speed || 8.5, { step: 0.1, dec: 1, min: 4, max: 20, unit: 'km/t' })}</div>` : ''}` : ''}
        ${d.type === 'gaalop' ? `
          <div class="setting"><span class="t">Trinn</span>${step('rsStage', (d.stage || 0) + 1, { min: 1, max: DATA.STAGES.length })}</div>
          <p class="muted" style="font-size:.9rem;padding:6px 0 2px">${st.rest ? st.reps + ' × ' + UI.nf(st.work) + ' min løp, med ' + UI.nf(st.rest) + ' min gange mellom.' : UI.nf(st.work) + ' minutter sammenhengende løping.'} Fem minutter rask gange før og etter.</p>` : ''}
        </div>
        <p class="faint center mt" style="font-size:.88rem">Ca. ${Math.round(E.sessionEst(d))} minutter</p>
        <div class="btn-row">${orig ? `<button class="btn ghost" data-x="del">${ic('trash')}</button>` : ''}<button class="btn glo" data-x="save">Lagre</button></div>`);
      const nm = $('#rsName', sh.el); nm.addEventListener('input', () => { d.name = nm.value; });
      $$('[data-ty]', sh.el).forEach(b => b.onclick = () => {
        const ty = b.dataset.ty; if (ty === d.type) return;
        const keep = { id: d.id, where: d.where }; Object.keys(d).forEach(k => delete d[k]);
        Object.assign(d, keep, { type: ty }, JSON.parse(JSON.stringify(DATA.RUN_DEFAULTS[ty]))); draw();
      });
      $$('[data-wh]', sh.el).forEach(b => b.onclick = () => { d.where = b.dataset.wh; if (d.where === 'molle' && !d.speed) d.speed = DATA.RUN_DEFAULTS[d.type].speed || 8.5; draw(); });
      $('[data-x=save]', sh.el).onclick = () => {
        d.name = (d.name || '').trim() || DATA.RUN_TYPES[d.type].n;
        if (d.speed && !d.startSpeed) d.startSpeed = d.speed;
        if (d.type === 'gaalop') d.where = 'ute';
        const k = P.sessions.findIndex(x => x.id === d.id);
        if (k >= 0) P.sessions[k] = d; else P.sessions.push(d);
        Store.save(true); App.sug = null; sh.close(); App.render();
      };
      const del = $('[data-x=del]', sh.el);
      if (del) del.onclick = () => UI.confirmSheet('Slette økta?', 'Løpeturene du har gjort, blir liggende i loggen.', () => { P.sessions = P.sessions.filter(x => x.id !== d.id); Store.save(true); App.sug = null; sh.close(); App.render(); }, { yes: 'Slett', danger: true });
    };
    const set = k => v => { d[k] = v; draw(); };
    onStep.rsReps = set('reps'); onStep.rsWork = set('work'); onStep.rsRest = set('rest'); onStep.rsWarm = set('warm'); onStep.rsCool = set('cool');
    onStep.rsSpeed = set('speed'); onStep.rsWalk = set('walk'); onStep.rsMin = set('min'); onStep.rsMax = set('max');
    onStep.rsStage = v => { d.stage = v - 1; draw(); };
    draw();
  }

  function editRunProgram() {
    const P = E.runProg(); const p = S().profile;
    const sh = UI.sheet({ title: 'Løpeprogrammet', body: '' });
    const draw = () => {
      sh.set(`<div class="field"><label for="rpName">Navn</label><input id="rpName" class="input" value="${esc(P.name)}"></div>
        <div class="setting mt"><div><div class="t">Løpeøkter i uka</div><div class="s">Appen sørger for at de kommer med i forslagene</div></div>${UI.stepper('rpWeek', p.runGoal ?? 1, { min: 0, max: 6 })}</div>
        <p class="muted mt" style="font-size:.9rem">Programmet går i rotasjon. Appen veksler mellom øktene, unngår to harde økter på rad og velger mølle eller ute etter hvor du er.</p>
        <button class="btn glo block mt2" data-x="ok">Ferdig</button>`);
      const nm = $('#rpName', sh.el); nm.addEventListener('input', () => { P.name = nm.value.trim() || P.name; Store.save(); });
      $('[data-x=ok]', sh.el).onclick = () => { sh.close(); App.render(); };
    };
    onStep.rpWeek = v => { p.runGoal = v; App.sug = null; Store.save(); };
    draw();
  }

  function chooseRunTemplate() {
    const sh = UI.sheet({
      title: 'Velg løpeprogram',
      body: `<p class="muted">Velg et ferdig program og juster det etterpå, eller start med et tomt. Historikken din beholdes.</p>
        <div class="gap mt2">${DATA.RUN_TEMPLATES.map(t => `<button class="card tpl" data-tpl="${t.id}"><div class="flex space"><h3 class="display" style="font-size:1.25rem">${esc(t.n)}</h3><span class="pill fjord">${t.perWeek} i uka</span></div>
          <p class="muted" style="font-size:.9rem;margin-top:4px">${esc(t.d)}</p>
          <div class="chips mt">${t.sessions.map(s => `<span class="pill ${DATA.RUN_TYPES[s.type].hard ? 'glo' : 'mose'}">${esc(s.name)}</span>`).join('')}</div></button>`).join('')}
          <button class="card tpl" data-tpl="tom"><h3 class="display" style="font-size:1.25rem">Lag ditt eget</h3><p class="muted" style="font-size:.9rem;margin-top:4px">Start med en rolig tur og legg til øktene du vil ha.</p></button></div>`,
    });
    $$('[data-tpl]', sh.el).forEach(b => b.onclick = () => {
      const id = b.dataset.tpl; const t = DATA.RUN_TEMPLATES.find(x => x.id === id);
      UI.confirmSheet('Bytte løpeprogram?', 'Øktene i dagens program byttes ut. Løpeturene du har gjort, blir liggende i loggen.', () => {
        const src = t || { id: 'egen', n: 'Mitt løpeprogram', perWeek: S().profile.runGoal || 2, sessions: [Object.assign({ type: 'rolig', where: 'ute' }, DATA.RUN_DEFAULTS.rolig)] };
        S().runProg = { id: uid(), tpl: src.id, name: src.n, sessions: src.sessions.map(x => Object.assign({ id: uid() }, JSON.parse(JSON.stringify(x)), x.speed ? { startSpeed: x.speed } : {})) };
        S().profile.runGoal = src.perWeek; Store.save(true); App.sug = null; sh.close(); App.render();
        UI.toast('Løpeprogrammet er nå «' + esc(src.n) + '».', { icon: 'run' });
      }, { yes: 'Bytt program' });
    });
  }

  window.Edit = { libView, libAfter, pick, editProgram, editSession, editRunProgram, chooseRunTemplate, itemText, newItem };
})();
