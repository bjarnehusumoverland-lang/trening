/* Driv – ukesoppsummering. Når uka er ferdig, får du se hva du fikk til: det positive først, med konkrete
   ting du kan være fornøyd med, og til slutt ett lite, vennlig tips til neste uke. Den kommer av seg selv
   første gang du åpner appen i en ny uke, kan ses søndag kveld, og alle ukene ligger i Fremgang. */
(function () {
  const { esc } = UI;
  const S = () => Store.S;
  const nf = n => n.toLocaleString('nb-NO');
  const inW = (d, ws) => d >= ws && d <= D.add(ws, 6);
  const range = ws => D.short(ws) + '–' + D.short(D.add(ws, 6));
  const capF = s => s ? s[0].toUpperCase() + s.slice(1) : s;

  // Alt som skjedde i uka som starter ws (mandag).
  function build(ws) {
    const s = S(); const we = D.add(ws, 6); const prevWs = D.add(ws, -7);
    const led = s.ledger.filter(e => inW(e.d, ws));
    const hm = led.reduce((a, e) => a + e.hm, 0);
    const before = s.ledger.filter(e => e.d < ws).reduce((a, e) => a + e.hm, 0);
    const lvA = Store.level(before), lvB = Store.level(before + hm);
    const peaksReached = []; for (let i = lvA.done; i < Math.min(lvB.done, DATA.PEAKS.length); i++) peaksReached.push(DATA.PEAKS[i]);
    const ws_ = s.workouts.filter(w => inW(w.d, ws));
    const goal = E.goal(); const full = ws_.length >= goal;
    const prevN = s.workouts.filter(w => inW(w.d, prevWs)).length;
    const prs = [].concat(...ws_.map(w => (w.prs || []).map(p => Object.assign({ d: w.d }, p))));
    const ints = w => w.run && w.run.kind === 'intervall' && w.run.speed;
    const speedNow = Math.max(0, ...ws_.filter(ints).map(w => w.run.speed));
    const speedBefore = Math.max(0, ...s.workouts.filter(w => w.d < ws && ints(w)).map(w => w.run.speed));
    const runs = ws_.filter(w => w.type === 'lop').length;
    const mins = ws_.reduce((a, w) => a + (w.dur || 0), 0);
    const count = k => led.filter(e => e.k === k).length;
    const names = k => [...new Set(led.filter(e => e.k === k).map(App.doneName).filter(Boolean))];
    const seasonDone = [...new Set(led.filter(e => e.k === 'sesong' && /^ssf:/.test(e.ref || '')).map(App.doneName))];
    const habits = s.habits.filter(h => h.on).map(h => ({ h, n: Object.keys(s.habitLog).filter(d => inW(d, ws) && s.habitLog[d].includes(h.id)).length }));
    const habitChecks = habits.reduce((a, x) => a + x.n, 0);
    const allHabitDays = led.filter(e => e.k === 'habits').length;
    const choices = s.choiceLog.filter(c => inW(c.d, ws)).length;
    const days = new Set(led.filter(e => e.k !== 'start').map(e => e.d)).size;
    const prevDays = new Set(s.ledger.filter(e => inW(e.d, prevWs) && e.k !== 'start').map(e => e.d)).size;
    const weights = s.weights.filter(w => inW(w.d, ws)).sort((a, b) => a.d < b.d ? -1 : 1);
    const wPrev = s.weights.filter(w => w.d < ws).sort((a, b) => a.d < b.d ? -1 : 1).pop();
    return {
      ws, we, hm, lvB, peaksReached, n: ws_.length, goal, full, prevN, prs, speedNow, speedBefore, runs, mins,
      extras: count('extra'), cleans: names('clean'), maint: names('maint'), routines: count('routine'), seasonDone, seasonSteps: led.filter(e => e.k === 'sesong' && /^ss:/.test(e.ref || '')).length,
      habits, habitChecks, allHabitDays, choices, mikro: count('mikro'), days, prevDays, weights, wPrev, igang: count('igang'),
      empty: !led.some(e => e.k !== 'start'),
    };
  }

  // Det du kan være fornøyd med: konkret og sant, sortert etter hva som betyr mest.
  function highlights(w) {
    const H = []; const add = (score, icon, t, s) => H.push({ score, icon, t, s });
    if (w.peaksReached.length) add(96, 'peak', 'Du nådde toppen av ' + w.peaksReached.map(p => p.n).join(' og ') + '.', w.peaksReached.map(p => nf(p.m) + ' moh · ' + p.sted).join(' · '));
    if (w.full) add(95, 'cairn', 'Ukevarden ble full: ' + w.n + ' av ' + w.goal + ' økter.', w.mins ? nf(w.mins) + ' minutter trening til sammen.' : '');
    else if (w.n) add(70, 'stone', (w.n === 1 ? 'Én økt' : w.n + ' økter') + ' i varden.', w.mins ? nf(w.mins) + ' minutter trening til sammen.' : '');
    if (w.prs.length) add(88, 'bolt', (w.prs.length === 1 ? 'En ny rekord' : w.prs.length + ' nye rekorder') + '.', w.prs.slice(0, 3).map(p => DATA.EX[p.ex].n + (p.w ? ' ' + UI.nf(p.w) + ' kg' : '') + ' × ' + p.r).join(', '));
    if (w.speedNow && w.speedBefore && w.speedNow > w.speedBefore + 0.05) add(84, 'run', 'Intervallfarten gikk opp til ' + UI.nf1(w.speedNow) + ' km/t.', 'Fra ' + UI.nf1(w.speedBefore) + ' km/t. Det er kondisjon som bygges.');
    if (w.n > w.prevN && w.prevN > 0) add(66, 'stone', (w.n - w.prevN === 1 ? 'Én økt mer' : (w.n - w.prevN) + ' økter mer') + ' enn uka før.', '');
    if (w.seasonDone.length) add(78, 'calendar', 'Ferdig med ' + w.seasonDone.map(n => '«' + n + '»').join(' og ') + '.', 'Sesongprosjekt i boks før fristen.');
    if (w.days >= 5) add(76, 'check', 'Du gjorde noe ' + w.days + ' av 7 dager.', w.days > w.prevDays && w.prevDays ? 'Flere dager enn uka før. Det er sånn vaner bygges.' : 'Det er sånn vaner bygges.');
    else if (w.days >= 3) add(52, 'check', 'Du gjorde noe ' + w.days + ' av 7 dager.', 'Små ting, flere dager, er det som virker over tid.');
    const home = w.extras + w.cleans.length + w.maint.length;
    if (home >= 3) add(72, 'broom', home + ' ting gjort hjemme.', [w.extras ? (w.extras === 1 ? 'én liten ting' : w.extras + ' små ting') : '', w.cleans.length ? (w.cleans.length === 1 ? 'én bonusrunde' : w.cleans.length + ' bonusrunder') : '', w.maint.length ? 'vedlikehold' : ''].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()) + (w.cleans.length ? ': ' + w.cleans.slice(0, 2).map(n => n.split(' · ')[0].toLowerCase()).join(' og ') : '') + '.');
    else if (home) add(48, 'broom', (home === 1 ? 'Én ting' : home + ' ting') + ' gjort hjemme.', 'Hver lille ting holder hjemmet i gang.');
    const best = w.habits.slice().sort((a, b) => b.n - a.n)[0];
    if (best && best.n >= 5) add(68, 'leaf', '«' + best.h.n + '» ' + best.n + ' av 7 dager.', best.n === 7 ? 'Hver eneste dag.' : 'Nesten hver dag.');
    if (w.allHabitDays >= 2) add(62, 'leaf', 'Alle vanene ble gjort ' + w.allHabitDays + ' dager.', '');
    if (w.choices >= 3) add(56, 'star', w.choices + ' gode valg tente ' + w.choices + ' stjerner.', '');
    if (w.mikro >= 2) add(50, 'clock', w.mikro + ' pauser med bevegelse mellom møter.', '');
    if (w.routines >= 7) add(46, 'check', w.routines + ' daglige rutiner krysset av.', '');
    if (w.igang) add(54, 'play', 'Du kom i gang med noe ' + (w.igang === 1 ? 'én gang' : w.igang + ' ganger') + ' med «Bare hjelp meg i gang».', 'Starten er det tyngste. Den tok du.');
    const target = S().profile.targetWeight;
    if (target && w.weights.length && w.wPrev) {
      const last = w.weights[w.weights.length - 1].kg; const moved = Math.abs(w.wPrev.kg - target) - Math.abs(last - target);
      if (moved >= 0.2) add(58, 'scale', UI.nf1(moved) + ' kg nærmere målvekta.', 'Det er trenden over tid som betyr noe, og den går riktig vei.');
    } else if (w.weights.length >= 2) add(40, 'scale', 'Du registrerte vekta ' + w.weights.length + ' ganger.', 'Jevne målinger gir en trend du kan stole på.');
    if (w.hm && !w.peaksReached.length) add(44, 'peak', '+' + nf(w.hm) + ' høydemeter.', nf(w.lvB.need - Math.round(w.lvB.into)) + ' hm igjen til ' + w.lvB.peak.n + '.');
    return H.sort((a, b) => b.score - a.score);
  }

  // Ett lite tips til neste uke, vennlig og konkret.
  function tip(w) {
    const gs = E.groupState(); const weak = E.ORDER.filter(g => gs[g].since >= 10 && gs[g].load < 1);
    const low = w.habits.filter(x => x.n <= 2).sort((a, b) => a.n - b.n)[0];
    if (w.empty) return 'Én liten ting er nok til å komme i gang igjen. Start med dagens lille ting hjemme, eller en pause på to minutter.';
    if (!w.n) return 'Prøv å legge én økt tidlig i uka. Da er varden i gang før uka blir travel.';
    if (!w.full && w.goal - w.n === 1) return 'Du var én økt fra full varde. Legg den første økta tidlig i uka, så har du god margin.';
    if (!w.full) return 'Legg første økt tidlig i uka. Da er det lettere å fylle varden.';
    if (S().profile.runGoal > 0 && !w.runs) return 'En løpeøkt neste uke gir god balanse. Forslaget på I dag tar den med.';
    const NN = { bein: 'Beina', bakside: 'Setet', rygg: 'Ryggen', bryst: 'Brystet', skuldre: 'Skuldrene', armer: 'Armene', kjerne: 'Magen' };
    if (weak.length) return (NN[weak[0]] || capF(weak[0])) + ' har fått lite den siste tida. Forslagene tar hensyn til det neste uke.';
    if (low && S().habits.filter(h => h.on).length) return '«' + low.h.n + '» ble det ' + (low.n === 0 ? 'ikke tid til' : low.n === 1 ? 'én dag' : low.n + ' dager') + '. Én dag ekstra er et fint mål.';
    return 'Fortsett som nå. Det du gjør, virker.';
  }

  function headline(w) {
    if (w.empty) return 'En rolig uke';
    if (w.peaksReached.length) return 'Ny topp: ' + w.peaksReached[w.peaksReached.length - 1].n;
    if (w.full) return 'Ukevarden ble full';
    if (w.days >= 5) return 'En jevn og god uke';
    if (w.prs.length) return 'Sterkere enn før';
    return 'Steg for steg';
  }

  function body(ws) {
    const w = build(ws); const hs = highlights(w); const current = ws === D.weekStart(D.today());
    const p = App.sceneParams({ stones: w.n, goal: w.goal, cheer: !w.empty, vb: '118 104 216 146' });
    const home = w.extras + w.cleans.length + w.maint.length + w.seasonSteps;
    return `<div class="cel-art">${Scene.render(p)}</div>
      <div class="ws-head"><div class="eyebrow">Uke ${D.weekNo(ws)} · ${range(ws)}${current ? ' · så langt' : ''}</div>
        <h2 class="cel-title" style="margin-top:4px">${esc(headline(w))}</h2>
        <p class="cel-sub">${w.empty ? 'Hvile er også en del av planen. Ingenting er tapt.' : 'Du var aktiv ' + w.days + ' av 7 dager og fikk +' + nf(w.hm) + ' høydemeter.'}</p></div>
      ${w.empty ? '' : `<div class="kv ws-kv"><div><b>${w.n} av ${w.goal}</b><span>økter</span></div><div><b>${home}</b><span>ting hjemme</span></div><div><b>${w.habitChecks + w.choices}</b><span>vaner og valg</span></div></div>`}
      ${hs.length ? `<div class="lbl tips-lbl">Det du kan være fornøyd med</div><div class="list">${hs.slice(0, 5).map(h => `<div class="li ws-hl">${ic(h.icon, 'lead-ic')}<span class="grow"><span class="t">${esc(h.t)}</span>${h.s ? `<span class="s">${esc(h.s)}</span>` : ''}</span></div>`).join('')}</div>` : ''}
      <div class="ws-tip"><div class="lbl">${current ? 'Resten av uka' : 'Et lite tips til neste uke'}</div><p>${esc(tip(w))}</p></div>
      <button class="btn primary block mt2" data-x="ok">${current ? 'Lukk' : 'Til den nye uka'}</button>`;
  }

  function open(ws, close) {
    const sh = UI.sheet({ cls: 'celebrate ws-sheet', body: body(ws), onClose: close });
    sh.el.querySelector('[data-x=ok]').onclick = sh.close;
    const seen = S().weekSummary = S().weekSummary || {}; seen[ws] = D.today(); Store.save();
    setTimeout(() => { UI.sound.chime(); UI.haptic([10, 40, 10]); }, 500);
    return sh;
  }

  // Første gang appen åpnes i en ny uke: vis forrige uke, hvis det skjedde noe og den ikke er sett.
  function maybeShow() {
    const s = S(); if (!s.onboarded) return;
    const last = D.add(D.weekStart(D.today()), -7);
    if (s.created && s.created > D.add(last, 6)) return; // appen fantes ikke den uka
    if ((s.weekSummary || {})[last]) return;
    const w = build(last); if (w.empty) { (s.weekSummary = s.weekSummary || {})[last] = 'tom'; Store.save(); return; }
    App.enqueue(close => open(last, close));
  }

  // Søndag kveld: uka er nesten i boks.
  function todayCard() {
    const now = new Date(); const t = D.today(); const ws = D.weekStart(t);
    if (D.dow(t) !== 6 || now.getHours() < 17) return '';
    const w = build(ws); if (w.empty) return '';
    return `<section class="card card-tight"><button class="av-invite" data-a="ukesum" data-ws="${ws}"><span class="ss-ic">${ic('star')}</span><span class="grow"><b>Uka er nesten i boks</b><small>Se hva du har fått til denne uka.</small></span>${ic('chev')}</button></section>`;
  }

  // Fremgang: alle ukene, den nyeste først.
  function archive() {
    const t = D.today(); const cur = D.weekStart(t); const rows = [];
    for (let i = 0; i < 12; i++) {
      const ws = D.add(cur, -7 * i); if (S().created && D.add(ws, 6) < S().created) break;
      const w = build(ws); if (w.empty && i) continue;
      const home = w.extras + w.cleans.length + w.maint.length;
      rows.push(`<button class="li tap" data-a="ukesum" data-ws="${ws}" style="width:100%;text-align:left"><span class="grow"><span class="t" style="display:block">${i ? 'Uke ' + D.weekNo(ws) : 'Denne uka'} <span class="faint" style="font-weight:500;font-size:.86rem">${range(ws)}</span></span><span class="s">${w.empty ? 'Ingenting ennå' : [w.n ? w.n + (w.n === 1 ? ' økt' : ' økter') : '', '+' + nf(w.hm) + ' hm', home ? home + ' ting hjemme' : ''].filter(Boolean).join(' · ')}</span></span>${w.full ? `<span class="pill mose">${ic('check')} Full varde</span>` : ''}${ic('chev')}</button>`);
    }
    return `<div class="section-h"><h2>Ukene dine</h2></div><section class="card card-tight"><div class="list">${rows.join('')}</div></section>`;
  }

  A.ukesum = el => open(el.dataset.ws);
  window.Ukesum = { build, highlights, tip, open, maybeShow, todayCard, archive };
})();
