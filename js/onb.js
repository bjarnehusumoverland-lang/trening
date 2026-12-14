/* Driv – velkomst: fem korte steg som gjør appen din. */
(function () {
  const { esc, $, $$ } = UI;
  const S = () => Store.S;
  let el = null, step = 0;
  const counts = Object.assign({}, DATA.DEFAULT_ROOMS);
  const STEPS = 5;

  function art(extra) {
    return Scene.render(Object.assign({ stones: 2, goal: 4, fullWeeks: 3, stars: 9, cons: DATA.CONSTELLATIONS[1], progress: 0.45, unlocked: new Set(['baal', 'telt', 'bjork', 'kano', 'hytte', 'lys', 'brygge']) }, extra || {}));
  }

  function draw() {
    const s = S(); E.runProg(); const p = s.profile; const o = p.sugOpts = p.sugOpts || { len: 'lang', place: 'gym', equip: 'db', kind: 'auto' };
    const dots = `<div class="dots">${Array.from({ length: STEPS }, (_, i) => `<i class="${i <= step - 1 ? 'on' : ''}"></i>`).join('')}</div>`;
    let body = '';
    if (step === 0) {
      body = `<div class="eyebrow">Velkommen til</div><h1>Driv</h1>
        <p>Trening, gode vaner og et ryddig hjem, samlet på ett sted. Alt du gjør, tar deg høyere opp på fjellet og bygger en fjellheim som blir din.</p>
        <p style="font-size:.92rem;color:#9FA9A8">Ingenting forsvinner, og ingen dager telles imot deg. Hvile er også en del av planen.</p>
        <div class="grow"></div><button class="btn primary block" data-o="next">Kom i gang</button>`;
    } else if (step === 1) {
      body = `${dots}<h1>Hva skal jeg kalle deg?</h1><p>Bare fornavnet holder.</p>
        <div class="field"><input id="oname" class="input" value="${esc(p.name)}" placeholder="Navnet ditt" autocomplete="given-name" enterkeyhint="next"></div>
        <button class="av-row mt2" data-o="avatar">${Avatar.portrait()}<span class="grow"><b>${Avatar.saved() ? 'Avataren din' : 'Lag avataren din'}</b><small>${Avatar.saved() ? 'Trykk for å endre' : 'Den gjør øvelsene sammen med deg'}</small></span>${ic('chev')}</button>
        <div class="grow"></div><button class="btn primary block" data-o="next">Videre</button>`;
    } else if (step === 2) {
      body = `${dots}<h1>Hvor ofte vil du trene?</h1><p>Ukevarden får like mange steiner. Den fylles én økt om gangen.</p>
        <div class="lbl">Økter i uka</div><div class="chips">${[2, 3, 4, 5, 6].map(n => `<button class="chip ${p.weeklyGoal === n ? 'on' : ''}" data-goal="${n}">${n}</button>`).join('')}</div>
        <div class="lbl">Hvorav løping</div><div class="chips">${[0, 1, 2, 3].map(n => `<button class="chip ${p.runGoal === n ? 'on' : ''}" data-run="${n}">${n}</button>`).join('')}</div>
        <div class="lbl">Løpeprogram</div><div class="chips">${DATA.RUN_TEMPLATES.map(t => `<button class="chip ${(s.runProg && s.runProg.tpl) === t.id ? 'on' : ''}" data-tpl="${t.id}">${esc(t.n)}</button>`).join('')}</div>
        <p style="font-size:.86rem;color:#9FA9A8;margin-top:8px">${esc((DATA.RUN_TEMPLATES.find(t => t.id === (s.runProg && s.runProg.tpl)) || DATA.RUN_TEMPLATES[0]).d)}</p>
        ${E.mainInterval() && E.mainInterval().where === 'molle' ? `<div class="lbl">Intervallfart på mølla nå</div>${UI.stepper('ospeed', E.mainInterval().speed, { step: 0.1, dec: 1, min: 4, max: 25, unit: 'km/t' })}
        <p style="font-size:.86rem;color:#9FA9A8">Klarer du alle dragene, øker farten med 0,2 km/t neste gang.</p>` : ''}
        <div class="grow"></div><button class="btn primary block" data-o="next">Videre</button>`;
    } else if (step === 3) {
      body = `${dots}<h1>Hvor trener du?</h1><p>Forslagene tilpasses utstyret ditt. Korte økter hjemme, lengre på senteret, eller det du selv velger.</p>
        <div class="lbl">Oftest</div><div class="chips"><button class="chip ${o.place === 'gym' ? 'on' : ''}" data-place="gym">${ic('gym')} Treningssenter</button><button class="chip ${o.place === 'home' ? 'on' : ''}" data-place="home">${ic('house')} Hjemme</button></div>
        <div class="lbl">Hjemme har jeg</div><div class="chips"><button class="chip ${p.homeEquip === 'db' ? 'on' : ''}" data-equip="db">Benk og manualer</button><button class="chip ${p.homeEquip === 'bw' ? 'on' : ''}" data-equip="bw">Bare kroppsvekt</button></div>
        <div class="flex mt2"><span class="grow" style="color:#C6CCC8">Benken kan stilles på skrå</span><button class="switch ${p.incline ? 'on' : ''}" data-o="incline" aria-label="Skråbenk"></button></div>
        <div class="grow"></div><button class="btn primary block" data-o="next">Videre</button>`;
    } else if (step === 4) {
      body = `${dots}<h1>Hvordan bor du?</h1><p>Da kan appen lage en vaskeplan og daglige ekstraoppgaver som passer rommene dine. Du kan finjustere senere.</p>
        <div class="mt">${['soverom', 'barnerom', 'bad', 'wc', 'kjokken', 'stue', 'gang', 'vaskerom', 'kontor', 'bod'].map(k => `<div class="room-row"><span>${esc(DATA.ROOMS[k].n)}</span>${UI.stepper('oroom_' + k, counts[k] || 0, { min: 0, max: 8 })}</div>`).join('')}</div>
        <div class="btn-row"><button class="btn ghost" data-o="skiphouse">Senere</button><button class="btn primary" data-o="house">Lagre</button></div>`;
    } else {
      const lv = Store.level(Store.totalHm());
      body = `${dots}<div class="eyebrow">Klar</div><h1>Du står ved foten av ${esc(lv.peak.n)}${p.name ? ', ' + esc(p.name) : ''}.</h1>
        <p>Hver økt legger en stein i ukevarden. Hvert gode valg tenner en stjerne. Alt gir høydemeter, og på hver topp bygger du noe nytt.</p>
        <p style="color:#F2BD67;font-weight:600">+${DATA.HM.start} hm for at du startet.</p>
        <div class="grow"></div><button class="btn primary block" data-o="done">Til fjellheimen</button>`;
    }
    el.classList.toggle('compact', step > 0);
    el.innerHTML = `<div class="onb-art">${step === 5 ? Scene.render(App.sceneParams()) : art()}</div><div class="onb-body">${body}</div>`;
    const n = $('#oname'); if (n) { setTimeout(() => n.focus(), 350); n.addEventListener('keydown', e => { if (e.key === 'Enter') { p.name = n.value.trim(); step++; draw(); } }); }
    $$('[data-goal]', el).forEach(b => b.onclick = () => { p.weeklyGoal = +b.dataset.goal; draw(); });
    $$('[data-run]', el).forEach(b => b.onclick = () => { p.runGoal = +b.dataset.run; draw(); });
    $$('[data-tpl]', el).forEach(b => b.onclick = () => {
      const t = DATA.RUN_TEMPLATES.find(x => x.id === b.dataset.tpl);
      s.runProg = { id: uid(), tpl: t.id, name: t.n, sessions: t.sessions.map(x => Object.assign({ id: uid() }, JSON.parse(JSON.stringify(x)), x.speed ? { startSpeed: x.speed } : {})) };
      p.runGoal = Math.max(p.runGoal || 0, Math.min(t.perWeek, p.weeklyGoal)); draw();
    });
    $$('[data-place]', el).forEach(b => b.onclick = () => { o.place = b.dataset.place; o.len = o.place === 'home' ? 'kort' : 'lang'; draw(); });
    $$('[data-equip]', el).forEach(b => b.onclick = () => { p.homeEquip = b.dataset.equip; o.equip = b.dataset.equip; draw(); });
  }

  onStep.ospeed = v => { const m = E.mainInterval(); if (m) { m.speed = v; m.startSpeed = v; } };
  Object.keys(DATA.ROOMS).forEach(k => { onStep['oroom_' + k] = v => { counts[k] = v; }; });

  function click(e) {
    const b = e.target.closest('[data-o]'); if (!b) return; const k = b.dataset.o; const s = S();
    if (k === 'next') { if (step === 1) s.profile.name = ($('#oname').value || '').trim(); step++; draw(); UI.haptic(6); }
    if (k === 'incline') { s.profile.incline = !s.profile.incline; draw(); }
    if (k === 'avatar') { const n = $('#oname'); if (n) s.profile.name = n.value.trim(); Avatar.edit({ z: 80, onDone: () => { if (el) draw(); } }); }
    if (k === 'house') {
      App.applyRoomCounts(counts); s.house.setup = true; s.house.setupWeek = D.weekStart(D.today()); s.house.setupDate = D.today();
      step++; finishPrep(); draw();
    }
    if (k === 'skiphouse') { step++; finishPrep(); draw(); }
    if (k === 'done') {
      el.classList.add('out'); el.style.transition = 'opacity .4s'; el.style.opacity = '0';
      setTimeout(() => { el.remove(); el = null; document.body.style.overflow = ''; App.render({ top: true }); }, 400);
      UI.sound.chime();
    }
  }

  function finishPrep() {
    const s = S();
    if (!s.onboarded) {
      s.onboarded = true; s.lastVisit = D.today(); E.runProg();
      s.house.extraStart = D.weekStart(D.today());
      Store.award('start', DATA.HM.start, 'start', 'Velkommen');
    }
    App.sug = null; Store.save(true);
  }

  window.Onb = {
    start() {
      if (el) return; step = 0;
      el = document.createElement('div'); el.className = 'onb'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Velkommen');
      document.body.appendChild(el); document.body.style.overflow = 'hidden';
      el.addEventListener('click', click);
      draw();
    },
  };
})();
