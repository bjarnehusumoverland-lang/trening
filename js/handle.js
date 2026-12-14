/* Driv – handlelista og tipsene til husoppgavene.
   Utstyr du mangler kan legges rett på handlelista. Når en ting fra utstyrslista krysses av som kjøpt,
   huskes det at du har den, så tipsene slutter å spørre. */
(function () {
  const { esc, $ } = UI;
  const S = () => Store.S;
  const list = () => (S().shop = S().shop || []);
  const gear = () => (S().gear = S().gear || {});
  const norm = n => String(n || '').trim().toLowerCase();

  const Shop = {
    items: list,
    open: () => list().filter(i => !i.done),
    has: n => list().some(i => !i.done && norm(i.n) === norm(n)),
    onList: g => list().some(i => !i.done && i.gear === g),
    add(n, o = {}) {
      n = String(n || '').trim(); if (!n) return null;
      let it = list().find(i => norm(i.n) === norm(n));
      if (it) { it.done = false; it.ts = Date.now(); }
      else { it = { id: uid(), n: n[0].toUpperCase() + n.slice(1), done: false, ts: Date.now() }; list().unshift(it); }
      if (o.gear) it.gear = o.gear; if (o.src) it.src = o.src; if (o.note) it.note = o.note;
      const h = S().shopHist = S().shopHist || {}; const k = norm(n);
      h[k] = { n: it.n, c: (h[k] ? h[k].c : 0) + 1, ts: Date.now() };
      Store.save(); return it;
    },
    toggle(id) {
      const it = list().find(i => i.id === id); if (!it) return null;
      it.done = !it.done;
      if (it.done && it.gear) gear()[it.gear] = 'har';
      Store.save(); return it;
    },
    remove(id) { const it = list().find(i => i.id === id); S().shop = list().filter(i => i.id !== id); Store.save(); return it; },
    clearDone() { const n = list().filter(i => i.done).length; S().shop = list().filter(i => !i.done); Store.save(); return n; },
    // Det du ofte kjøper og som ikke står på lista nå.
    suggestions(max = 8) {
      const h = S().shopHist || {};
      return Object.values(h).filter(x => !list().some(i => norm(i.n) === norm(x.n))).sort((a, b) => b.c - a.c || b.ts - a.ts).slice(0, max);
    },
    text: () => Shop.open().map(i => '- ' + i.n).join('\n'),
  };

  // ---------- tips ----------
  const owned = g => gear()[g] === 'har';
  function resolve(kind, key) {
    if (kind === 'extra') { const ex = DATA.EXTRA[+key]; return ex ? { t: DATA.tip('extra', ex.n), title: ex.n } : null; }
    if (kind === 'clean') return DATA.CLEAN[key] ? { t: DATA.tip('clean', key), title: DATA.CLEAN[key].n } : null;
    if (kind === 'maint') { const m = DATA.MAINT.find(x => x.id === key); return m ? { t: DATA.tip('maint', key), title: m.n } : null; }
    return null;
  }

  const Tips = {
    has: (kind, key) => { const r = resolve(kind, key); return !!(r && r.t); },
    // Lenken under en oppgave. sub: valgfri linje øverst i arket (rom og tid).
    link(kind, key, sub) {
      if (!Tips.has(kind, key)) return '';
      return `<button class="tip-link" data-a="tips" data-kind="${kind}" data-key="${esc(key)}"${sub ? ` data-sub="${esc(sub)}"` : ''}>${ic('info')} Tips og utstyr</button>`;
    },
    open(kind, key, sub) {
      const r = resolve(kind, key); if (!r || !r.t) return;
      const t = r.t; const title = r.title;
      const missing = () => t.g.filter(g => !owned(g) && !Shop.onList(g));
      const gearRow = g => {
        const name = DATA.GEAR[g];
        const st = owned(g) ? `<button class="gear-ok" data-x="unown" data-g="${g}" aria-label="${esc(name)}: du har dette. Trykk for å angre.">${ic('check')} Har</button>`
          : Shop.onList(g) ? `<span class="pill mose">${ic('check')} På lista</span>`
          : `<span class="gear-act"><button class="btn ghost small" data-x="own" data-g="${g}">Har det</button><button class="btn soft small" data-x="add" data-g="${g}">${ic('plus')} Liste</button></span>`;
        return `<div class="li gear-row"><span class="grow t">${esc(name)}</span>${st}</div>`;
      };
      const draw = () => {
        const miss = missing();
        return `${sub ? `<p class="faint" style="margin-top:-6px">${esc(sub)}</p>` : ''}
          <div class="lbl tips-lbl">Slik gjør du det</div>
          <ol class="steps">${t.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
          ${t.t ? `<p class="tip-line"><b>Spar tid:</b> ${esc(t.t)}</p>` : ''}
          ${t.g.length ? `<div class="lbl tips-lbl">Du trenger</div><div class="list">${t.g.map(gearRow).join('')}</div>
            ${miss.length > 1 ? `<button class="btn soft block mt" data-x="addall">${ic('plus')} Legg alt som mangler på handlelista</button>` : ''}` : ''}
          ${t.shop ? `<button class="btn soft block mt2" data-x="shop">${ic('list')} Åpne handlelista</button>` : ''}`;
      };
      const sh = UI.sheet({ title: esc(title), cls: 'tips-sheet', body: draw() });
      sh.el.addEventListener('click', e => {
        const b = e.target.closest('[data-x]'); if (!b || !sh.el.contains(b)) return;
        const x = b.dataset.x, g = b.dataset.g;
        if (x === 'own') gear()[g] = 'har';
        else if (x === 'unown') delete gear()[g];
        else if (x === 'add') { Shop.add(DATA.GEAR[g], { gear: g, src: title }); UI.toast(esc(DATA.GEAR[g]) + ' står på handlelista.', { icon: 'list' }); }
        else if (x === 'addall') { const m = missing(); m.forEach(k => Shop.add(DATA.GEAR[k], { gear: k, src: title })); UI.toast((m.length === 1 ? 'Én ting' : m.length + ' ting') + ' står på handlelista.', { icon: 'list' }); }
        else if (x === 'shop') { sh.close(); App.go('hjem', 'shop'); return; }
        else return;
        Store.save(); UI.haptic(6); sh.set(draw()); App.render();
      });
    },
  };

  A.tips = el => Tips.open(el.dataset.kind, el.dataset.key, el.dataset.sub);

  // ---------- årshjulet: det som er lurt å kjøpe før det trengs ----------
  const md = d => d.slice(5);
  const inWindow = (it, d) => it.fra <= it.til ? md(d) >= it.fra && md(d) <= it.til : md(d) >= it.fra || md(d) <= it.til;
  // Et vindu som går over nyttår (nov–feb) hører til året det startet.
  const seasonYear = (it, d) => { const y = +d.slice(0, 4); return it.fra > it.til && md(d) <= it.til ? y - 1 : y; };
  const sstate = () => (S().season = S().season || {});
  const seasonStatus = (it, d) => { const st = sstate()[it.id]; return st && st.y === seasonYear(it, d) ? st.s : null; };
  const endDate = (it, d) => { const y = +d.slice(0, 4); const e = y + '-' + it.til; return e < d ? (y + 1) + '-' + it.til : e; };
  const SEASON_IC = { vinter: 'snow', host: 'leaf', var: 'leaf', sommer: 'sun' };
  const fits = it => { if (!it.r) return true; const rooms = E.roomTypes(); return it.r.some(r => rooms.has(r)); };
  // I sesong nå, ikke avgjort ennå i år, og ikke allerede på lista. Det med kortest tid igjen først.
  Shop.seasonNow = () => {
    const d = D.today();
    return DATA.SEASON.filter(it => inWindow(it, d) && fits(it) && !seasonStatus(it, d) && !Shop.has(it.n))
      .sort((a, b) => D.diff(d, endDate(a, d)) - D.diff(d, endDate(b, d)));
  };
  // Ikonet følger årstiden vi er i nå.
  Shop.seasonIcon = () => { const m = +D.today().slice(5, 7); return m === 12 || m <= 2 ? 'snow' : m >= 6 && m <= 8 ? 'sun' : 'leaf'; };
  function seasonRow(it) {
    const d = D.today();
    return `<div class="li season-row"><span class="grow"><span class="t">${esc(it.n)}</span><span class="s">${esc(it.why)}</span><span class="due">Lurt før ${D.short(endDate(it, d))}</span></span>
      <span class="season-act"><button class="icon-btn sm" data-a="seasonSkip" data-id="${it.id}" aria-label="Ikke aktuelt: ${esc(it.n)}">${ic('x')}</button><button class="btn soft small" data-a="seasonAdd" data-id="${it.id}">${ic('plus')} Liste</button></span></div>`;
  }
  function seasonBlock() {
    const now = Shop.seasonNow();
    if (!now.length) return `<button class="tune-btn season-all" data-a="seasonAll">${ic('calendar')} Årshjul for innkjøp ${ic('chev')}</button>`;
    return `<div class="section-h"><h2>Lurt å kjøpe nå</h2><button class="link" data-a="seasonAll">Hele året</button></div>
      <section class="card card-tight"><div class="list">${now.slice(0, 3).map(seasonRow).join('')}</div>
        ${now.length > 3 ? `<details class="more"><summary class="tune-btn">Vis flere (${now.length - 3}) ${ic('down')}</summary><div class="list">${now.slice(3).map(seasonRow).join('')}</div></details>` : ''}</section>`;
  }
  const findSeason = id => DATA.SEASON.find(x => x.id === id);
  A.seasonAdd = el => {
    const it = findSeason(el.dataset.id); if (!it) return; const d = D.today();
    Shop.add(it.n, { note: 'Årshjulet · ' + DATA.SEASONS[it.s].toLowerCase() }); sstate()[it.id] = { y: seasonYear(it, d), s: 'lagt' }; Store.save();
    refresh(); if (seasonSheet && !seasonSheet.closed) seasonSheet.set(seasonAll()); UI.haptic(6);
    UI.toast(esc(it.n) + ' står på handlelista.', { icon: 'list' });
  };
  A.seasonSkip = el => {
    const it = findSeason(el.dataset.id); if (!it) return; const d = D.today(); const prev = sstate()[it.id];
    sstate()[it.id] = { y: seasonYear(it, d), s: 'hopp' }; Store.save(); refresh(); if (seasonSheet && !seasonSheet.closed) seasonSheet.set(seasonAll());
    UI.toast('Skjult resten av sesongen.', { icon: 'check', undo: () => { if (prev) sstate()[it.id] = prev; else delete sstate()[it.id]; Store.save(); refresh(); if (seasonSheet && !seasonSheet.closed) seasonSheet.set(seasonAll()); } });
  };
  A.seasonUndo = el => { delete sstate()[el.dataset.id]; Store.save(); refresh(); if (seasonSheet && !seasonSheet.closed) seasonSheet.set(seasonAll()); };

  // Hele året, fra årstiden vi er i nå.
  let seasonSheet = null;
  function seasonAll() {
    const d = D.today(); const m = +d.slice(5, 7);
    const cur = m >= 9 && m <= 11 ? 'host' : m === 12 || m <= 2 ? 'vinter' : m <= 5 ? 'var' : 'sommer';
    const order = ['host', 'vinter', 'var', 'sommer']; const start = order.indexOf(cur);
    const seq = order.slice(start).concat(order.slice(0, start));
    const y = d.slice(0, 4);
    const rowA = it => {
      const st = seasonStatus(it, d); const on = Shop.has(it.n); const now = inWindow(it, d);
      const act = on ? `<span class="pill mose">${ic('check')} På lista</span>`
        : st === 'hopp' ? `<button class="tune-btn" data-a="seasonUndo" data-id="${it.id}">Angre</button>`
        : `<button class="btn soft small" data-a="seasonAdd" data-id="${it.id}">${ic('plus')} Liste</button>`;
      return `<div class="li season-row ${st === 'hopp' ? 'skipped' : ''}"><span class="grow"><span class="t">${esc(it.n)}${now && !st && !on ? ' <span class="pill glo">Nå</span>' : ''}</span><span class="s">${D.short(y + '-' + it.fra)}–${D.short(y + '-' + it.til)}${st === 'hopp' ? ' · skjult i år' : ''}</span></span><span class="season-act">${act}</span></div>`;
    };
    return `<p class="muted">Ting det er lurt å kjøpe før du trenger dem. Forslagene dukker opp på handlelista når det er tid.</p>
      ${seq.map(s => { const items = DATA.SEASON.filter(it => it.s === s && fits(it)); return items.length ? `<div class="lbl tips-lbl">${ic(SEASON_IC[s])} ${DATA.SEASONS[s]}</div><div class="list">${items.map(rowA).join('')}</div>` : ''; }).join('')}`;
  }
  A.seasonAll = () => { seasonSheet = UI.sheet({ title: 'Årshjul for innkjøp', cls: 'season-sheet', body: seasonAll(), onClose: () => { seasonSheet = null; } }); };

  // ---------- handlelista som visning (Hjem → Handleliste) ----------
  function row(i) {
    const sub = i.src ? `Til «${esc(i.src)}»` : i.note ? esc(i.note) : '';
    return `<div class="li shop-row ${i.done ? 'done' : ''}"><button class="shop-main" data-a="shopToggle" data-id="${i.id}"><span class="ck ${i.done ? 'on' : ''}">${ic('check')}</span><span class="grow"><span class="t">${esc(i.n)}</span>${sub ? `<span class="s">${sub}</span>` : ''}</span></button><button class="icon-btn sm" data-a="shopDel" data-id="${i.id}" aria-label="Fjern ${esc(i.n)}">${ic('x')}</button></div>`;
  }
  function body() {
    const items = list(); const open = items.filter(i => !i.done); const done = items.filter(i => i.done);
    const sug = Shop.suggestions();
    return `${sug.length ? `<div class="hscroll shop-sug" aria-label="Ofte kjøpt">${sug.map(x => `<button class="chip" data-a="shopAdd" data-n="${esc(x.n)}">${ic('plus')} ${esc(x.n)}</button>`).join('')}</div>` : ''}
      <section class="card card-tight mt">${open.length ? `<div class="list">${open.map(row).join('')}</div>` : `<p class="empty">Lista er tom. Skriv inn det du trenger, eller legg til utstyr fra tipsene i Husplanen.</p>`}
        ${done.length ? `<details class="more"${App.shopDoneOpen ? ' open' : ''}><summary class="tune-btn" data-a="shopDoneOpen">I kurven (${done.length}) ${ic('down')}</summary><div class="list">${done.map(row).join('')}</div><button class="btn ghost small" style="margin:8px 0 4px" data-a="shopClear">Tøm kurven</button></details>` : ''}
      </section>
      ${seasonBlock()}`;
  }
  Shop.view = () => `<form class="shop-add" id="shopForm" autocomplete="off"><input class="input" id="shopIn" placeholder="Legg til en vare" aria-label="Legg til en vare" enterkeyhint="done"><button class="btn primary" type="submit" aria-label="Legg til">${ic('plus')}</button></form>
    <div id="shopBody">${body()}</div>`;
  // Oppdaterer bare lista, så tastaturet blir stående oppe mens du skriver inn flere ting.
  function refresh() { const b = $('#shopBody'); if (b) { b.innerHTML = body(); const c = $('[data-sub=shop] .count'); if (c) c.textContent = Shop.open().length || ''; } else App.render(); }

  App.afterRender = App.afterRender || [];
  App.afterRender.push(() => {
    const f = $('#shopForm'); if (!f || f.dataset.w) return; f.dataset.w = '1';
    f.addEventListener('submit', e => {
      e.preventDefault(); const inp = $('#shopIn');
      if (Shop.add(inp.value)) { inp.value = ''; refresh(); UI.haptic(6); }
      inp.focus();
    });
  });

  A.shopAdd = el => { Shop.add(el.dataset.n); refresh(); UI.haptic(6); };
  A.shopToggle = el => {
    const it = Shop.toggle(el.dataset.id); refresh(); UI.haptic(6);
    if (it && it.done && it.gear) UI.toast(esc(it.n) + ' er lagt til i utstyret ditt.', { icon: 'check' });
  };
  A.shopDel = el => { const it = Shop.remove(el.dataset.id); refresh(); if (it) UI.toast(esc(it.n) + ' er fjernet.', { icon: 'trash', undo: () => { list().unshift(it); Store.save(); refresh(); } }); };
  A.shopClear = () => { const n = Shop.clearDone(); App.shopDoneOpen = false; refresh(); UI.toast(n === 1 ? 'Én vare er fjernet fra kurven.' : n + ' varer er fjernet fra kurven.', { icon: 'check' }); };
  A.shopDoneOpen = el => { App.shopDoneOpen = !App.shopDoneOpen; const d = el.closest('details'); if (d) d.open = App.shopDoneOpen; };
  A.shopShare = async () => {
    const txt = Shop.text(); if (!txt) { UI.toast('Lista er tom.', { icon: 'list' }); return; }
    try {
      if (navigator.share) { await navigator.share({ title: 'Handleliste', text: txt }); return; }
      await navigator.clipboard.writeText(txt); UI.toast('Lista er kopiert. Lim den inn der du vil.', { icon: 'check' });
    } catch (e) { if (e && e.name !== 'AbortError') UI.toast('Kunne ikke dele lista.', { icon: 'x' }); }
  };

  window.Shop = Shop; window.Tips = Tips;
})();
