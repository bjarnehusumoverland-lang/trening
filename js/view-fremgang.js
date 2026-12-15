/* Driv – Fremgang: samlingen, vekt og statistikk. */
(function () {
  const { esc, $$ } = UI;
  const S = () => Store.S;

  const subnav = () => `<div class="subnav"><div class="seg big">${[['samling', 'Samling'], ['vaner', 'Vaner'], ['vekt', 'Vekt'], ['stat', 'Statistikk']].map(([k, n]) => `<button class="${App.sub.fremgang === k ? 'on' : ''}" data-a="go" data-tab="fremgang" data-sub="${k}">${n}</button>`).join('')}</div></div>`;

  // Utsnitt av fjellheimen for hver ting som kan låses opp
  const THUMB = {
    baal: '74 203 44 40', telt: '30 200 44 36', bjork: '4 184 46 46', kano: '128 184 44 26', brygge: '268 194 60 24', hytte: '306 186 56 42',
    lys: '306 180 56 48', rein: '106 162 44 24', badstue: '354 194 36 30', flagg: '292 178 36 42', orn: '-4 -8 28 16', lykter: '260 214 60 32',
    mane: '326 12 52 52', benk: '246 220 32 20', stjerneskudd: '292 0 54 26', moskus: '164 210 32 22', sno: '80 92 80 30', storvarde: '6 192 44 52', nordlys: '0 0 400 110',
  };
  function thumb(k) {
    let inner;
    if (k === 'sno') inner = '<path d="M80 122 L92 110 L104 122 Z M120 122 L150 104 L160 122 Z" fill="#6E7491"/><path d="M92 110 L84 116 L96 116 Z M150 104 L143 110 L156 110 Z" fill="#EEF0F4"/>';
    else if (k === 'nordlys') inner = '<defs><linearGradient id="tnl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7BF0B4" stop-opacity="0"/><stop offset=".55" stop-color="#57E0A0" stop-opacity=".7"/><stop offset="1" stop-color="#2FB4A0" stop-opacity="0"/></linearGradient></defs><path d="M0 70 C60 20 120 80 180 40 S300 10 400 50 L400 90 C300 50 220 100 160 80 S60 60 0 100 Z" fill="url(#tnl)"/>';
    else if (k === 'lys') inner = Scene.U.hytte(true);
    else inner = Scene.U[k] ? Scene.U[k]() : '';
    const glo = '<defs><radialGradient id="glo"><stop offset="0" stop-color="#F7C979" stop-opacity=".9"/><stop offset=".5" stop-color="#E8944F" stop-opacity=".3"/><stop offset="1" stop-color="#E8944F" stop-opacity="0"/></radialGradient><radialGradient id="maneglo"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".5"/><stop offset="1" stop-color="#FFF6DC" stop-opacity="0"/></radialGradient><linearGradient id="skudd" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>';
    return `<svg class="scene" viewBox="${THUMB[k]}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%">${glo}${inner}</svg>`;
  }

  function summitDates() {
    const P = DATA.PEAKS; const out = []; let acc = 0, i = 0, need = P[0].m;
    S().ledger.slice().sort((a, b) => a.ts - b.ts).forEach(e => { acc += e.hm; while (i < P.length && acc >= need) { out.push(e.d); i++; need += P[i] ? P[i].m : Infinity; } });
    return out;
  }

  function consSvg(c, lit) {
    const pts = c.s.map(([x, y]) => [8 + x * 84, 6 + y * 48]);
    return `<svg viewBox="0 0 100 60">${c.l.map(([a, b]) => a < lit && b < lit ? `<path d="M${pts[a][0]} ${pts[a][1]} L${pts[b][0]} ${pts[b][1]}" stroke="#F5D58F" stroke-opacity=".55" stroke-width=".8"/>` : '').join('')}${pts.map((p, i) => i < lit ? `<circle cx="${p[0]}" cy="${p[1]}" r="2.2" fill="#FFF4D2"/><circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#F5CF7E" opacity=".25"/>` : `<circle cx="${p[0]}" cy="${p[1]}" r="1.3" fill="#fff" opacity=".2"/>`).join('')}</svg>`;
  }

  function samling() {
    const lv = Store.level(Store.totalHm()); const total = Store.totalHm(); const dates = summitDates();
    const unlocked = App.unlockedSet(lv.done);
    const months = []; let m = D.month(D.today());
    for (let i = 0; i < 6; i++) { months.push(m); const [y, mo] = m.split('-').map(Number); m = mo === 1 ? (y - 1) + '-12' : y + '-' + String(mo - 1).padStart(2, '0'); }
    const consList = months.map(mm => ({ mm, c: E.constellationFor(mm), n: E.starsInMonth(mm) })).filter((x, i) => i === 0 || x.n);
    const fw = E.fullWeeks();
    const st = E.stats();
    return `<section class="hero"><button style="display:block;width:100%" data-a="go" data-tab="idag" aria-label="Til forsiden">${Scene.render(App.sceneParams())}</button>
      <div class="hero-foot"><div class="lvl-row"><span class="lvl-name">Fjellheimen din</span><span class="lvl-hm"><b class="num">${total.toLocaleString('nb-NO')}</b> hm totalt</span></div>
      <p style="font-size:.88rem;color:#C9C2B4;margin-top:6px">Stjernene er gode valg denne måneden. Varden er økter denne uka. Alt annet har du bygget ved å nå toppene.</p></div></section>

      <div class="section-h"><h2>Toppene</h2><span class="faint" style="font-weight:600">${lv.done} av ${DATA.PEAKS.length}</span></div>
      <section class="card"><div class="route">${DATA.PEAKS.map((p, i) => {
        const done = i < lv.done; const cur = i === lv.done && !lv.lap;
        return `<div class="peak-row ${done ? 'done' : cur ? 'cur' : 'locked'}"><span class="peak-dot">${ic(done ? 'check' : 'peak')}</span><span class="pn"><b>${esc(p.n)}</b><small>${p.m.toLocaleString('nb-NO')} moh · ${esc(p.sted)}${done && dates[i] ? ' · nådd ' + D.short(dates[i]) : ''}${cur ? ' · ' + Math.round(lv.into) + ' av ' + p.m + ' hm' : ''}</small>${cur ? `<div class="bar" style="height:6px;margin-top:6px"><i style="width:${lv.into / lv.need * 100}%"></i></div>` : ''}</span><span class="faint" style="font-size:.78rem;text-align:right;max-width:90px">${esc(DATA.UNLOCKS[p.u].n)}</span></div>`;
      }).join('')}</div></section>

      <div class="section-h"><h2>Det du har bygget</h2><span class="faint" style="font-weight:600">${lv.done} av ${DATA.PEAKS.length}</span></div>
      <div class="unlocks">${DATA.PEAKS.map((p, i) => { const k = p.u; const on = unlocked.has(k); return `<div class="unl ${on ? '' : 'locked'}"><div style="height:54px;border-radius:12px;overflow:hidden;background:#1C2A33;margin-bottom:6px;${on ? '' : 'filter:grayscale(1) brightness(.6)'}">${thumb(k)}</div>${esc(DATA.UNLOCKS[k].n)}<div class="faint" style="font-size:.7rem;font-weight:500">${on ? 'Bygget' : 'Ved ' + esc(p.n)}</div></div>`; }).join('')}</div>

      <div class="section-h"><h2>Stjernebilder</h2><span class="faint" style="font-weight:600">${st.constellations} fullført</span></div>
      <p class="muted" style="font-size:.9rem;margin:-4px 4px 10px">Hvert gode valg tenner en stjerne. Hver måned har sitt eget stjernebilde å fullføre.</p>
      <div class="cons-grid">${consList.map(x => `<div class="cons">${consSvg(x.c, Math.min(x.n, x.c.s.length))}<b style="display:block;color:#F3EDE2">${esc(x.c.n)}</b>${D.MONTHS[+x.mm.slice(5) - 1]} · ${x.n} ${x.n === 1 ? 'stjerne' : 'stjerner'}</div>`).join('')}</div>

      <div class="section-h"><h2>Ukevardene</h2><span class="faint" style="font-weight:600">${fw.length} fulle uker</span></div>
      <section class="card">${fw.length ? `<div class="vardes">${fw.map(w => `<svg viewBox="0 0 40 50" aria-label="Uke ${D.weekNo(w)}"><title>Uke ${D.weekNo(w)}</title>${Scene.smallVarde(20, 48, 0.55)}</svg>`).join('')}</div><p class="faint mt" style="font-size:.86rem">Beste rekke: ${st.bestStreak} ${st.bestStreak === 1 ? 'uke' : 'uker'} på rad. Varder blir stående, selv etter en tung uke.</p>` : `<p class="muted">Når du når ukemålet (${E.goal()} økter), blir ukas varde stående her for alltid.</p>`}</section>

      <div class="section-h"><h2>Merker</h2><span class="faint" style="font-weight:600">${Object.keys(S().badges).length} av ${DATA.BADGES.length}</span></div>
      <section class="card"><div class="badges">${DATA.BADGES.map(b => { const got = S().badges[b.id]; const pr = !got && E.badgeProgress(b.id); return `<div class="bdg ${got ? '' : 'locked'}" title="${esc(b.d)}"><div class="bi">${ic(b.g)}</div>${esc(b.n)}${got ? `<div class="faint" style="font-size:.68rem;font-weight:500">${D.short(got)}</div>` : pr ? `<div class="bp"><i style="width:${Math.min(100, pr[0] / pr[1] * 100)}%"></i></div>` : `<div class="faint" style="font-size:.68rem;font-weight:500">${esc(b.d)}</div>`}</div>`; }).join('')}</div></section>`;
  }

  function vekt() {
    const s = S(); const all = s.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1);
    const range = App.wRange; const from = range ? D.add(D.today(), -range) : '0000';
    const ws = all.filter(w => w.d >= from);
    const x0 = ws.length ? ws[0].d : D.today();
    const pts = ws.map(w => ({ x: D.diff(x0, w.d), y: w.kg }));
    const avg = ws.map(w => { const win = all.filter(v => v.d <= w.d && D.diff(v.d, w.d) < 7); return { x: D.diff(x0, w.d), y: win.reduce((a, v) => a + v.kg, 0) / win.length }; });
    const last = all[all.length - 1]; const tr = E.weightTrend();
    const xl = ws.length > 1 ? [{ x: 0, t: D.short(ws[0].d) }, { x: pts[pts.length - 1].x, t: D.short(ws[ws.length - 1].d) }] : [];
    const goal = s.profile.targetWeight;
    return `<section class="card"><div class="weight-hero"><div><div class="eyebrow">Nå</div><div class="big-num">${last ? UI.nf1(last.kg) : '–'}<small>kg</small></div>
      ${tr && tr.days >= 6 ? `<div class="trend ${tr.perWeek < -0.05 ? 'down' : tr.perWeek > 0.05 ? 'up' : ''}">${tr.perWeek < -0.05 ? '↓ ' + UI.nf(Math.abs(tr.perWeek)) + ' kg i uka' : tr.perWeek > 0.05 ? '↑ ' + UI.nf(tr.perWeek) + ' kg i uka' : '→ Stabilt'}</div><div class="faint" style="font-size:.8rem">snitt siste ${Math.min(28, tr.days)} dager</div>` : `<div class="faint" style="font-size:.88rem">${last ? 'Registrert ' + D.rel(last.d) : 'Ingen målinger ennå'}</div>`}</div>
      <button class="btn glo" data-a="weight">${ic('plus')} Registrer</button></div>
      ${goal && last ? `<p class="muted mt" style="font-size:.9rem">${Math.abs(last.kg - goal) < 0.25 ? 'Du er på målvekta di.' : UI.nf1(Math.abs(last.kg - goal)) + ' kg til målet på ' + UI.nf1(goal) + ' kg.'}</p>` : ''}
      <div class="chips mt2">${[[30, '30 dager'], [90, '3 mnd'], [365, '1 år'], [0, 'Alt']].map(([v, n]) => `<button class="chip ${range === v ? 'on' : ''}" data-a="wRange" data-v="${v}">${n}</button>`).join('')}</div>
      <div class="mt">${UI.lineChart(pts, { avg, target: goal || null, xLabels: xl, label: 'Vektutvikling', h: 170 })}</div>
      ${pts.length > 1 ? '<p class="faint" style="font-size:.8rem">Stiplet linje viser snittet siste sju dager. Det er trenden som betyr noe, ikke enkeltdagene.</p>' : ''}</section>
      <div class="section-h"><h2>Målinger</h2></div>
      <section class="card card-tight">${all.length ? `<div class="list">${all.slice().reverse().slice(0, 30).map(w => `<div class="li"><span class="grow"><span class="t num" style="display:block">${UI.nf1(w.kg)} kg</span><span class="s">${D.pretty(w.d)}</span></span><button class="icon-btn" data-a="wDel" data-d="${w.d}" aria-label="Slett måling">${ic('trash')}</button></div>`).join('')}</div>` : '<p class="empty">Registrer vekta di når det passer. Et anslag holder.</p>'}</section>`;
  }

  // Vaner og gode valg: det som er fint å registrere, men som ikke skal ligge som en liste på I dag.
  function vaner() {
    const s = S(); const t = D.today(); const L = s.habitLog[t] || [];
    const hs = s.habits.filter(h => h.on);
    const days = Array.from({ length: 7 }, (_, i) => D.add(t, i - 6));
    const done = hs.filter(h => L.includes(h.id)).length;
    const m = D.month(t); const cons = E.constellationFor(m); const stars = E.starsInMonth(m);
    const rows = hs.map(h => {
      const on = L.includes(h.id); const st = E.habitStreak(h.id);
      const n30 = Object.keys(s.habitLog).filter(d => s.habitLog[d].includes(h.id) && D.diff(d, t) < 30).length;
      return `<button class="li tap" data-a="habit" data-id="${h.id}" style="width:100%;text-align:left"><span class="ck ${on ? 'on' : ''}">${ic('check')}</span>
        <span class="grow"><span class="t" style="display:block">${esc(h.n)}</span><span class="days7" aria-label="${n30} av de siste 30 dagene">${days.map(d => `<i class="${(s.habitLog[d] || []).includes(h.id) ? 'on' : ''}${d === t ? ' t' : ''}"></i>`).join('')}</span></span>
        ${st ? `<span class="streak ${st >= 3 ? 'hot' : ''}">${ic('flame')} ${st}</span>` : ''}</button>`;
    }).join('');
    return `<p class="muted" style="font-size:.92rem;margin:0 4px 12px">Små ting som teller, når du vil. Hver vane gir +${DATA.HM.habit} hm, og hvert gode valg tenner en stjerne.</p>
      <div class="section-h" style="margin-top:6px"><h2>Vaner i dag</h2><span class="faint num" style="font-weight:600">${done} av ${hs.length}</span></div>
      <section class="card card-tight">${hs.length ? `<div class="list">${rows}</div>` : '<p class="empty">Ingen vaner er slått på.</p>'}
        <p class="faint" style="font-size:.8rem;padding:6px 2px 2px">Prikkene viser de siste sju dagene.</p></section>
      <div class="section-h"><h2>Gode valg</h2><span class="faint num" style="font-weight:600">${stars} ${stars === 1 ? 'stjerne' : 'stjerner'} i ${D.MONTHS[+m.slice(5) - 1]}</span></div>
      <section class="card card-tight">
        <div class="cons-now"><div class="cons">${consSvg(cons, Math.min(stars, cons.s.length))}</div><div><b>${esc(cons.n)}</b><div class="faint" style="font-size:.86rem">${stars >= cons.s.length ? 'Fullført denne måneden' : stars + ' av ' + cons.s.length + ' stjerner tent'}</div></div></div>
        <div class="list">${s.choices.map(c => App.choiceRow(c, t)).join('')}</div></section>
      <button class="link-btn mt" data-a="settings" style="margin-left:4px">Endre vaner og gode valg ${ic('chev')}</button>`;
  }

  function stat() {
    const st = E.stats(); const total = Store.totalHm();
    const wk = E.weeks(12).map((w, i, a) => ({ v: w.n, t: 'u' + D.weekNo(w.ws), full: w.full, hi: i === a.length - 1 }));
    const gs = E.groupState();
    const maxL = Math.max(...E.ORDER.map(g => gs[g].load), 1);
    const lifts = Object.values(DATA.EX).filter(ex => ['bb', 'db', 'machine'].includes(ex.load)).map(ex => ({ ex, b: E.best(ex.id) })).filter(x => x.b).sort((a, b) => b.b.v - a.b.v).slice(0, 8);
    const s = S();
    return `${Ukesum.archive()}
      <div style="height:20px"></div>
      <div class="stat-grid">
        <div class="stat"><b>${st.workouts}</b><span>økter totalt</span></div>
        <div class="stat"><b>${st.streak}</b><span>uker på rad med full varde</span></div>
        <div class="stat"><b>${st.prs}</b><span>personlige rekorder</span></div>
        <div class="stat"><b>${total.toLocaleString('nb-NO')}</b><span>høydemeter</span></div>
      </div>
      <div class="section-h"><h2>Økter per uke</h2></div>
      <section class="card">${UI.barChart(wk, { goal: E.goal(), label: 'Økter per uke' })}</section>
      <div class="section-h"><h2>Muskelbalanse</h2><span class="faint" style="font-weight:600">siste 14 dager</span></div>
      <section class="card"><div class="balance">${E.ORDER.map(g => `<div class="bal"><span>${esc(DATA.GROUPS[g])}</span><div class="bar"><i class="${gs[g].need > 0.6 ? 'low' : ''}" style="width:${gs[g].load / maxL * 100}%"></i></div><b>${Math.round(gs[g].load)}</b></div>`).join('')}</div>
        <p class="faint mt" style="font-size:.84rem">Sett per muskelgruppe (forrige uke teller halvt). Oransje er det som trenger litt mer, og det prioriterer forslagene.</p></section>
      <div class="section-h"><h2>Rekorder</h2></div>
      <section class="card card-tight">${lifts.length ? `<div class="list">${lifts.map(x => `<button class="li tap" data-a="exInfo" data-id="${x.ex.id}" style="width:100%;text-align:left"><span class="grow"><span class="t" style="display:block">${esc(x.ex.n)}</span><span class="s">${UI.nf(x.b.w)} kg × ${x.b.r} · ${D.rel(x.b.d)}</span></span><span class="pill okker">${UI.nf(Math.round(x.b.v))} kg 1RM</span></button>`).join('')}</div>` : '<p class="empty">Rekordene dine dukker opp her etter de første øktene.</p>'}</section>`;
  }

  Views.fremgang = () => {
    const sub = App.sub.fremgang;
    return `<header class="top"><div><h1 class="display">${{ samling: 'Samlingen din', vaner: 'Vaner og valg', vekt: 'Vekt', stat: 'Statistikk' }[sub]}</h1></div><button class="avatar" data-a="settings" aria-label="Innstillinger">${ic('settings')}</button></header>
      ${subnav()}${({ samling, vaner, vekt, stat }[sub] || samling)()}`;
  };

  A.wRange = el => { App.wRange = +el.dataset.v; App.render(); };
  A.wDel = el => {
    const d = el.dataset.d; const w = S().weights.find(x => x.d === d);
    S().weights = S().weights.filter(x => x.d !== d); Store.revoke('weight:' + d); Store.save(); App.render();
    UI.toast('Målingen er slettet.', { icon: 'trash', undo: () => { S().weights.push(w); Store.save(); App.render(); } });
  };
})();
