/* Driv – sesongprosjekter: det som skal gjøres gjennom året (boden, utekranen, dekkene, julepynten …),
   delt opp i små steg som kan tas over flere dager. Prosjektene ligger i Husplanen under «Sesongen nå»,
   dukker opp som helgeprosjekt på I dag, og henger sammen med tipsene, utstyret og handlelista.
   Årshjulet viser alt du kan gjøre og kjøpe, og lar deg si hva hjemmet ditt har (bil, hage, hus, barn). */
(function () {
  const { esc } = UI;
  const S = () => Store.S;
  const T = () => DATA.SEASON_TASKS;
  const find = id => T().find(x => x.id === id);
  const st = () => (S().seasonTasks = S().seasonTasks || {});
  const rec = it => { const r = st()[it.id]; return r && r.y === Aar.year(it, D.today()) ? r : null; };
  const ensure = it => rec(it) || (st()[it.id] = { y: Aar.year(it, D.today()), steps: [] });
  const stepsDone = it => (rec(it) || {}).steps || [];
  const isDone = it => !!(rec(it) || {}).done;
  const isSkip = it => !!(rec(it) || {}).skip;
  const nextStep = it => { const dn = stepsDone(it); const i = it.steg.findIndex((_, k) => !dn.includes(k)); return i < 0 ? null : it.steg[i]; };
  const lower = s => s.charAt(0).toLowerCase() + s.slice(1);

  // I sesong nå, og ikke gjort eller hoppet over i år. Påbegynte først, så kortest tid igjen.
  function now() {
    const d = D.today();
    return T().filter(it => Aar.inWindow(it, d) && Aar.fits(it) && !isDone(it) && !isSkip(it))
      .sort((a, b) => (stepsDone(b).length > 0) - (stepsDone(a).length > 0) || Aar.daysLeft(a, d) - Aar.daysLeft(b, d));
  }

  // ---------- Husplanen: «Sesongen nå» ----------
  function row(it) {
    const n = stepsDone(it).length;
    return `<button class="li tap ss-row" data-a="sesongOpen" data-id="${it.id}" style="width:100%;text-align:left"><span class="grow"><span class="t">${esc(it.n)}</span><span class="s">Ca. ${it.min} min · lurt før ${D.short(Aar.end(it, D.today()))}</span>${n ? `<span class="ss-bar"><i style="width:${(n / it.steg.length * 100).toFixed(0)}%"></i></span>` : ''}</span><span class="faint num ss-n">${n ? n + ' av ' + it.steg.length : ''}</span>${ic('chev')}</button>`;
  }
  function section() {
    const list = now();
    if (!list.length) return `<div class="section-h"><h2>Sesongen nå</h2><button class="link" data-a="seasonAll">Årshjulet</button></div>
      <section class="card card-tight"><p class="faint" style="font-size:.9rem;padding:4px 2px">Ingenting som haster akkurat nå. Årshjulet viser hva som kommer.</p></section>`;
    return `<div class="section-h"><h2>Sesongen nå</h2><button class="link" data-a="seasonAll">Årshjulet</button></div>
      <section class="card card-tight"><div class="list">${list.slice(0, 3).map(row).join('')}</div>
        ${list.length > 3 ? `<details class="more"><summary class="tune-btn">Vis flere (${list.length - 3}) ${ic('down')}</summary><div class="list">${list.slice(3).map(row).join('')}</div></details>` : ''}
        <p class="faint" style="font-size:.84rem;padding:8px 2px 2px">Ta ett steg om gangen. Det holder å bli ferdig før fristen.</p></section>`;
  }

  // ---------- I dag: helgeprosjekt, eller når fristen nærmer seg ----------
  function todayCard() {
    const list = now(); if (!list.length) return '';
    const it = list[0]; const d = D.today(); const weekend = D.dow(d) >= 5; const left = Aar.daysLeft(it, d);
    if (!weekend && left > 5) return '';
    const n = stepsDone(it).length;
    return `<section class="card card-tight"><button class="av-invite" data-a="sesongOpen" data-id="${it.id}"><span class="ss-ic">${ic(Aar.IC[it.s])}</span><span class="grow"><b>${weekend ? 'Helgeprosjekt' : 'Snart for sent'}: ${esc(lower(it.n))}</b><small>${n && nextStep(it) ? 'Neste steg: ' + esc(lower(nextStep(it))) : 'Ca. ' + it.min + ' min, delt i ' + it.steg.length + ' små steg'}</small></span>${ic('chev')}</button></section>`;
  }

  // ---------- prosjektarket ----------
  let sheet = null, openId = null;
  function buyRow(b) {
    return `<div class="li gear-row"><span class="grow t">${esc(b.n)}</span>${Shop.has(b.n) ? `<span class="pill mose">${ic('check')} På lista</span>` : `<button class="btn soft small" data-x="buy" data-id="${b.id}">${ic('plus')} Liste</button>`}</div>`;
  }
  function body(it) {
    const d = D.today(); const r = rec(it) || { steps: [] }; const dn = r.steps || [];
    const buy = (it.buy || []).map(id => DATA.SEASON.find(x => x.id === id)).filter(x => x && Aar.fits(x));
    const miss = Tips.missing(it.g || []);
    return `<p class="faint" style="margin-top:-6px">${DATA.SEASONS[it.s]} · ca. ${it.min} min · lurt før ${D.short(Aar.end(it, d))}</p>
      ${r.done ? `<p class="ss-done">${ic('check')} Ferdig for i år.</p>` : `<p class="muted" style="font-size:.92rem;margin-top:6px">Du trenger ikke ta alt på én gang. Kryss av steg for steg.</p>`}
      <div class="list mt">${it.steg.map((x, i) => { const on = dn.includes(i); return `<button class="li tap ${on ? 'on' : ''}" data-x="step" data-i="${i}" style="width:100%;text-align:left"><span class="ck ${on ? 'on' : ''}">${ic('check')}</span><span class="grow t" style="font-weight:500">${esc(x)}</span></button>`; }).join('')}</div>
      ${it.t ? `<p class="tip-line"><b>Spar tid:</b> ${esc(it.t)}</p>` : ''}
      ${(it.g || []).length || buy.length ? `<div class="lbl tips-lbl">Du trenger</div><div class="list">${(it.g || []).map(Tips.gearRow).join('')}${buy.map(buyRow).join('')}</div>
        ${miss.length > 1 ? `<button class="btn soft block mt" data-x="addall">${ic('plus')} Legg utstyret som mangler på handlelista</button>` : ''}` : ''}
      ${it.shop ? `<button class="btn soft block mt2" data-x="shop">${ic('list')} Åpne handlelista</button>` : ''}
      <div class="tune-row" style="margin-top:18px">${r.done ? '<button class="tune-btn" data-x="reopen">Angre ferdig</button><span></span>' : `<button class="tune-btn" data-x="skip">Ikke i år</button>${dn.length < it.steg.length ? `<button class="tune-btn" data-x="finish">${ic('check')} Allerede gjort</button>` : ''}`}</div>`;
  }
  function complete(it, viaSteps) {
    const r = ensure(it); r.done = true; r.steps = it.steg.map((_, i) => i);
    Reward.give('sesong', DATA.HM.sesongFerdig, 'ssf:' + it.id + ':' + r.y, 'Ferdig: ' + it.n);
    UI.sound.chime(); UI.haptic([10, 40, 10]);
    UI.toast((viaSteps ? 'Sesongprosjektet er ferdig. ' : 'Ført som gjort. ') + '<span class="faint">' + esc(it.n) + '</span>', { icon: 'check', hm: DATA.HM.sesongFerdig });
    E.checkBadges().forEach(b => App.enqueue(close => Cel.badge(b, close)));
  }
  function open(id) {
    const it = find(id); if (!it) return; openId = id;
    sheet = UI.sheet({ title: esc(it.n), cls: 'tips-sheet ss-sheet', body: body(it), onClose: () => { sheet = null; openId = null; } });
    sheet.el.addEventListener('click', e => {
      const b = e.target.closest('[data-x]'); if (!b || !sheet || !sheet.el.contains(b)) return;
      const x = b.dataset.x; const r = ensure(it);
      if (x === 'step') {
        const i = +b.dataset.i; const ref = 'ss:' + it.id + ':' + r.y + ':' + i;
        if (r.steps.includes(i)) {
          r.steps = r.steps.filter(k => k !== i); Store.revoke(ref);
          if (r.done) { r.done = false; Store.revoke('ssf:' + it.id + ':' + r.y); }
        } else {
          r.steps.push(i); Reward.give('sesong', DATA.HM.sesongSteg, ref, it.n, { el: b }); UI.sound.tap(); UI.haptic(8);
          if (r.steps.length === it.steg.length) complete(it, true);
        }
      } else if (x === 'finish') complete(it, false);
      else if (x === 'reopen') {
        // Tilbake til «nesten ferdig»: det siste steget blir åpent igjen, så prosjektet kan fullføres på nytt.
        r.done = false; Store.revoke('ssf:' + it.id + ':' + r.y);
        const last = r.steps.pop(); if (last != null) Store.revoke('ss:' + it.id + ':' + r.y + ':' + last);
      }
      else if (x === 'skip') {
        r.skip = true; Store.save(); sheet.close(); App.render(); refreshYear();
        UI.toast('Skjult til neste år.', { icon: 'check', undo: () => { r.skip = false; Store.save(); App.render(); refreshYear(); } });
        return;
      } else if (x === 'buy') { const s = Shop.addSeason(b.dataset.id); if (s) UI.toast(esc(s.n) + ' står på handlelista.', { icon: 'list' }); }
      else if (x === 'addall') { const m = Tips.missing(it.g || []); m.forEach(g => Shop.add(DATA.GEAR[g], { gear: g, src: it.n })); UI.toast((m.length === 1 ? 'Én ting' : m.length + ' ting') + ' står på handlelista.', { icon: 'list' }); }
      else if (x === 'shop') { sheet.close(); App.go('hjem', 'shop'); return; }
      else if (!Tips.gearAction(x, b.dataset.g, it.n)) return;
      Store.save(); sheet.set(body(it)); App.render(); refreshYear();
    });
  }
  A.sesongOpen = el => open(el.dataset.id);

  // ---------- årshjulet: hele året, å gjøre og å kjøpe ----------
  let year = null;
  function yearRow(it) {
    const r = rec(it); const n = stepsDone(it).length; const nowIn = Aar.inWindow(it, D.today());
    const status = r && r.done ? `<span class="pill mose">${ic('check')} Gjort</span>`
      : r && r.skip ? `<span class="faint" style="font-size:.84rem">Skjult i år</span>`
      : n ? `<span class="faint num" style="font-size:.84rem">${n} av ${it.steg.length}</span>`
      : nowIn ? '<span class="pill glo">Nå</span>' : '';
    return `<button class="li tap season-row" data-a="sesongOpen" data-id="${it.id}" style="width:100%;text-align:left"><span class="grow"><span class="t">${esc(it.n)}</span><span class="s">${Aar.span(it)} · ca. ${it.min} min</span></span><span class="season-act">${status}${ic('chev')}</span></button>`;
  }
  function yearBody() {
    const tags = DATA.TAGS;
    return `<p class="muted">Det som er lurt å gjøre og kjøpe gjennom året. Forslagene dukker opp i Husplanen og på handlelista når det er tid.</p>
      <div class="lbl tips-lbl">Hjemmet ditt</div>
      <div class="chips">${Object.keys(tags).map(k => `<button class="chip ${Aar.tagOn(k) ? 'on' : ''}" data-x="tag" data-k="${k}" aria-pressed="${Aar.tagOn(k)}">${esc(tags[k])}</button>`).join('')}</div>
      <p class="faint" style="font-size:.84rem;margin-top:6px">Det du slår av, blir borte fra forslagene.</p>
      ${Aar.order().map(s => {
        const todo = T().filter(it => it.s === s && Aar.fits(it)); const buy = DATA.SEASON.filter(it => it.s === s && Aar.fits(it));
        if (!todo.length && !buy.length) return '';
        return `<div class="ss-season"><div class="ss-season-h">${ic(Aar.IC[s])} ${DATA.SEASONS[s]}</div>
          ${todo.length ? `<div class="lbl tips-lbl">Gjøre</div><div class="list">${todo.map(yearRow).join('')}</div>` : ''}
          ${buy.length ? `<div class="lbl tips-lbl">Kjøpe</div><div class="list">${buy.map(Shop.yearRow).join('')}</div>` : ''}</div>`;
      }).join('')}`;
  }
  function refreshYear() { if (year && !year.closed) year.set(yearBody()); }
  A.seasonAll = () => {
    year = UI.sheet({ title: 'Årshjulet', cls: 'season-sheet', body: yearBody(), onClose: () => { year = null; } });
    year.el.addEventListener('click', e => {
      const b = e.target.closest('[data-x=tag]'); if (!b) return;
      const p = S().profile; p.homeTags = p.homeTags || {}; const k = b.dataset.k; p.homeTags[k] = !Aar.tagOn(k);
      Store.save(); refreshYear(); App.render(); UI.haptic(6);
    });
  };
  App.aarChanged = () => { refreshYear(); if (sheet && !sheet.closed && openId) sheet.set(body(find(openId))); App.render(); };

  window.Sesong = { now, section, todayCard, open, doneCount: () => Object.values(st()).filter(r => r.done).length };
})();
