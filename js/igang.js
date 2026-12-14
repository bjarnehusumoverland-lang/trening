/* Driv – «Bare hjelp meg i gang». Etter mønster fra Stein for stein:
   velg det du utsetter, gjør starten mye mindre, legg merke til det du kjenner,
   gjør en avtale om noen få minutter, og se hva som faktisk skjedde.
   Det som er sagt én gang, spørres det ikke om igjen. */
(function () {
  const { esc, $, $$ } = UI;
  const S = () => Store.S;

  const PRESETS = [
    { id: 'ut', n: 'Komme meg ut døra', start: ['Ta på deg skoene.', 'Gå ut på trappa og stå der i ett minutt.', 'Gå til nærmeste hjørne og snu.'] },
    { id: 'rydde', n: 'Rydde eller vaske', start: ['Bær ut én pose søppel.', 'Rydd én flate: benken, bordet eller en stol.', 'Sett på oppvaskmaskinen eller fyll vasken.'] },
    { id: 'mat', n: 'Lage middag', start: ['Bestem hva det skal bli. Bare bestem.', 'Ta fram én kjele.', 'Sett på vann.'] },
    { id: 'melding', n: 'Svare på en melding', start: ['Åpne meldingen og les den. Ikke svar ennå.', 'Skriv tre ord. Ikke send.', 'Send «Har tenkt på deg. Svarer ordentlig snart.»'] },
    { id: 'telefon', n: 'Ta en telefon jeg gruer meg til', start: ['Finn nummeret og skriv det ned.', 'Skriv den første setningen du skal si.', 'Ring, og si at du ringer for å avtale et tidspunkt.'] },
    { id: 'post', n: 'Åpne posten eller nettbanken', start: ['Legg brevene i en bunke. Åpne ett.', 'Logg inn og se. Ikke betal noe ennå.', 'Skriv ned den ene regningen som haster mest.'] },
  ];
  const START = {
    okt: ['Ta på deg treningstøyet. Bare det.', 'Gjør ett sett av den første øvelsen.', 'Gå ut døra og gå i fem minutter.'],
    hus: ['Finn fram det du trenger. Bare det.', 'Gjør den aller minste delen: én hylle, én skuff, én flate.', 'Sett på en sang og gjør det til sangen er ferdig.'],
    egen: ['Finn fram det du trenger. Bare det.', 'Gjør de første to minuttene.', 'Skriv ned det aller første, lille trinnet.'],
  };
  const HINDER = [
    { id: 'tung', n: 'Tungt', svar: 'Tyngden er der før du begynner. Den letter sjelden av å vente, men ofte av å være i gang.' },
    { id: 'uro', n: 'Uro', svar: 'Uroen sier at dette betyr noe for deg. Den pleier å falle når du er noen minutter inne i det.' },
    { id: 'skam', n: 'Skam over at det har ligget lenge', svar: 'Jo lenger det har ligget, jo mer veier det. Men det er skammen som har vokst, ikke oppgaven.' },
    { id: 'redd', n: 'Redd for å gjøre det dårlig', svar: 'I dag er målet å gjøre det dårlig. En dårlig start kan forbedres. En start som ikke finnes, kan ikke det.' },
    { id: 'orker', n: 'Orker ikke', svar: 'Du trenger ikke orke hele greia. Du trenger bare å orke de neste minuttene.' },
    { id: 'ingenting', n: 'Ingenting spesielt', svar: 'Greit. Da er det bare å begynne.' },
  ];
  const UTFALL = [
    { id: 'stoppet', n: 'Jeg begynte, og stoppet da tiden var ute', ok: true, svar: 'Da gjorde du akkurat det som var avtalen. Det viktigste har allerede skjedd: du begynte mens ubehaget var der.' },
    { id: 'fortsatte', n: 'Jeg begynte, og fortsatte litt til', ok: true, svar: 'Det skjer ofte. Starten er det tyngste. Legg merke til at lysten kom etterpå, ikke før.' },
    { id: 'tungt', n: 'Jeg begynte, men det var tungt hele veien', ok: true, svar: 'Da gjorde du det på tross av, ikke på grunn av. Det teller minst like mye.' },
    { id: 'ikke', n: 'Jeg kom ikke i gang', ok: false, svar: 'Da vet vi noe nyttig. Det er informasjon, ikke et nederlag.' },
  ];
  const IKKE = [
    { id: 'mindre', n: 'Starten var for stor', svar: 'Da gjør vi den mindre.' },
    { id: 'tom', n: 'Kroppen var tom', svar: 'Da er hvile riktig i dag. Ingenting forsvinner. Prøv igjen en annen dag.' },
    { id: 'annet', n: 'Noe annet kom i veien', svar: 'Det skjer. Tingen ligger her til neste gang, med starten du valgte.' },
  ];

  function data() { const s = S(); s.igang = s.igang || { list: [], log: [] }; return s.igang; }

  // Det appen allerede vet du har foran deg i dag
  function today() {
    const out = []; const t = D.today(); const s = S();
    if (!s.workouts.some(w => w.d === t)) {
      const sug = App.suggestion && App.suggestion();
      out.push({ kind: 'okt', n: sug ? 'Dagens økt: ' + sug.title : 'Dagens økt' });
    }
    const log = s.house.extraLog[t] || {};
    if (!log.done) out.push({ kind: 'extra', n: DATA.EXTRA[E.extraIndex(t)].n });
    const cl = E.cleanToday().today.find(x => !x.done);
    if (cl) out.push({ kind: 'clean', ref: cl.key, n: cl.name + ' (' + cl.room.name.toLowerCase() + ')' });
    return out;
  }
  const startsFor = it => it.kind === 'okt' ? START.okt : it.kind === 'extra' || it.kind === 'clean' ? START.hus : ((PRESETS.find(p => p.id === it.preset) || {}).start || START.egen);

  function findOrAdd(x) {
    const L = data().list;
    let it = L.find(i => (x.kind === 'okt' || x.kind === 'extra') ? i.kind === x.kind : i.n.toLowerCase() === x.n.toLowerCase());
    if (!it) { it = { id: uid(), kind: x.kind || 'egen', preset: x.preset || null, ref: x.ref || null, n: x.n, start: null, hinder: null, ganger: 0 }; L.unshift(it); }
    else { it.n = x.n; if (x.ref) it.ref = x.ref; }
    Store.save(); return it;
  }

  let st = null;

  function open(pre) {
    if (st) return;
    st = { step: 'velg', item: null, start: null, hinder: null, min: 5, msg: null, utfall: null, ikke: null };
    if (pre) {
      const ctx = today().find(x => x.kind === pre.kind);
      if (ctx) { st.item = findOrAdd(ctx); st.step = 'krymp'; prefill(); }
    }
    const sh = UI.sheet({ full: true, cls: 'igang-sheet', body: '', sticky: true, onClose: () => { if (st) { clearInterval(st.iv); st = null; } } });
    st.sh = sh; draw();
  }

  function prefill() {
    st.start = st.item.start; st.hinder = st.item.hinder;
    if (st.item.min) st.min = st.item.min;
  }

  const STEPS = ['velg', 'krymp', 'hinder', 'avtale'];
  function head(back) {
    const i = STEPS.indexOf(st.step);
    return `<div class="ig-head"><button class="icon-btn" data-ig="${back ? 'back' : 'close'}" aria-label="${back ? 'Tilbake' : 'Lukk'}">${ic(back ? 'back' : 'x')}</button>
      ${i >= 0 ? `<div class="dots">${STEPS.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>` : '<span></span>'}
      <button class="icon-btn" data-ig="close" aria-label="Lukk" style="${back ? '' : 'visibility:hidden'}">${ic('x')}</button></div>`;
  }

  function draw() {
    const sh = st.sh; const L = data().list; let body = '';
    if (st.step === 'velg') {
      const ctx = today(); const mine = L.filter(i => !ctx.some(c => c.kind === i.kind && (i.kind === 'okt' || i.kind === 'extra')));
      body = `${head(false)}<div class="ig-body">
        <div class="eyebrow">Bare hjelp meg i gang</div><h2 class="ig-title">Hva er det du utsetter?</h2>
        <p class="muted">Velg én ting. Du tar én om gangen, og resten ligger her til du vil.</p>
        ${ctx.length ? `<div class="lbl ig-lbl">Fra dagen din</div><div class="ig-list">${ctx.map((c, k) => `<button class="ig-opt" data-ctx="${k}"><span class="ig-ic">${ic(c.kind === 'okt' ? 'dumbbell' : 'broom')}</span><span class="grow">${esc(c.n)}</span>${ic('chev')}</button>`).join('')}</div>` : ''}
        ${mine.length ? `<div class="lbl ig-lbl">Det du har lagt her</div><div class="ig-list">${mine.map(i => `<div class="ig-opt-wrap"><button class="ig-opt" data-item="${i.id}"><span class="ig-ic">${ic('sparkle')}</span><span class="grow">${esc(i.n)}${i.ganger ? `<small>Begynt ${i.ganger} ${i.ganger === 1 ? 'gang' : 'ganger'}</small>` : ''}</span>${ic('chev')}</button><button class="icon-btn" data-rm="${i.id}" aria-label="Fjern ${esc(i.n)}">${ic('x')}</button></div>`).join('')}</div>` : ''}
        <div class="lbl ig-lbl">Eller noe annet</div>
        <div class="chips">${PRESETS.filter(p => !L.some(i => i.preset === p.id)).map(p => `<button class="chip" data-pre="${p.id}">${ic('plus')} ${esc(p.n)}</button>`).join('')}</div>
        <div class="flex mt"><input class="input" id="igOwn" placeholder="Skriv det selv" enterkeyhint="done"><button class="btn soft" data-ig="own" style="min-height:50px">Legg til</button></div>
        ${st.msg ? `<p class="ig-msg">${esc(st.msg)}</p>` : ''}</div>`;
    } else if (st.step === 'krymp') {
      const opts = startsFor(st.item); const own = st.start && !opts.includes(st.start) ? st.start : null;
      body = `${head(true)}<div class="ig-body">
        <div class="ig-task">${esc(st.item.n)}</div>
        <h2 class="ig-title">Gjør det mindre. Mye mindre.</h2>
        <p class="muted">Du skal ikke gjøre hele greia. Bare velge den aller minste begynnelsen.${st.item.start ? ' Det som er merket, valgte du sist.' : ''}</p>
        <div class="ig-list mt2">${opts.concat(own ? [own] : []).map(o => `<button class="ig-opt ${st.start === o ? 'on' : ''}" data-start="${esc(o)}"><span class="ck ${st.start === o ? 'on' : ''}">${ic('check')}</span><span class="grow">${esc(o)}</span></button>`).join('')}</div>
        <div class="flex mt"><input class="input" id="igStart" placeholder="Eller skriv din egen, enda mindre" enterkeyhint="done"><button class="btn soft" data-ig="ownstart" style="min-height:50px">Bruk</button></div>
        ${st.msg ? `<p class="ig-msg">${esc(st.msg)}</p>` : ''}
        <div class="grow"></div><button class="btn primary block mt2" data-ig="next" ${st.start ? '' : 'disabled'}>Videre</button></div>`;
    } else if (st.step === 'hinder') {
      const h = HINDER.find(x => x.id === st.hinder);
      body = `${head(true)}<div class="ig-body">
        <div class="ig-task">${esc(st.start)}</div>
        <h2 class="ig-title">Hva kjenner du når du tenker på å begynne?</h2>
        <p class="muted">Du trenger ikke fjerne det. Bare legg merke til det.${st.item.hinder ? ' Det som er merket, kjente du sist.' : ''}</p>
        <div class="chips mt2">${HINDER.map(x => `<button class="chip ${st.hinder === x.id ? 'on' : ''}" data-hi="${x.id}">${esc(x.n)}</button>`).join('')}</div>
        ${h ? `<div class="ig-svar" aria-live="polite">${esc(h.svar)}</div>` : ''}
        <div class="grow"></div><button class="btn primary block mt2" data-ig="next" ${st.hinder ? '' : 'disabled'}>Videre</button></div>`;
    } else if (st.step === 'avtale') {
      body = `${head(true)}<div class="ig-body">
        <div class="ig-task">${esc(st.start)}</div>
        <h2 class="ig-title">Avtalen</h2>
        <p class="ig-avtale">Du gjør dette i <b>${st.min} minutter</b>. Når tiden er ute, har du lov til å slutte, med god samvittighet.</p>
        <div class="seg big mt2" role="group" aria-label="Minutter">${[2, 5, 10].map(m => `<button class="${st.min === m ? 'on' : ''}" data-min="${m}">${m} min</button>`).join('')}</div>
        <div class="grow"></div><button class="btn glo block mt2" data-ig="go">${ic('play')} Begynn nå</button></div>`;
    } else if (st.step === 'timer') {
      body = `<div class="ig-timer"><div class="ig-head"><span></span><span></span><button class="icon-btn" data-ig="close" aria-label="Avbryt">${ic('x')}</button></div>
        <div class="ig-tmain"><div class="eyebrow" style="color:#F2BD67">Bare dette</div><p class="ig-now">${esc(st.start)}</p>
        <div class="ig-ring"><div class="ig-glow"></div>${UI.ring(1, 240, 7, 'ig-r')}<div class="ig-time num" id="igTime" role="timer">${st.min}:00</div></div>
        <p class="ig-lyst">Du trenger ikke ha lyst. Du trenger bare å begynne.</p></div>
        <div class="ig-foot"><button class="btn block" data-ig="early">Jeg er i gang</button></div></div>`;
    } else if (st.step === 'etter') {
      const u = UTFALL.find(x => x.id === st.utfall);
      body = `${head(false)}<div class="ig-body">
        <div class="ig-task">${esc(st.start)}</div>
        <h2 class="ig-title">Hva skjedde?</h2>
        <p class="muted">Ingen svar er feil. Det handler om å legge merke til det.</p>
        <div class="ig-list mt2">${UTFALL.map(x => `<button class="ig-opt ${st.utfall === x.id ? 'on' : ''}" data-ut="${x.id}"><span class="ck ${st.utfall === x.id ? 'on' : ''}">${ic('check')}</span><span class="grow">${esc(x.n)}</span></button>`).join('')}</div>
        ${u ? `<div class="ig-svar" aria-live="polite">${esc(u.svar)}</div>` : ''}
        ${u && !u.ok ? `<div class="lbl ig-lbl">Hva var i veien?</div><div class="chips">${IKKE.map(x => `<button class="chip ${st.ikke === x.id ? 'on' : ''}" data-ik="${x.id}">${esc(x.n)}</button>`).join('')}</div>${st.ikke ? `<div class="ig-svar">${esc(IKKE.find(x => x.id === st.ikke).svar)}</div>` : ''}` : ''}
        <div class="grow"></div>
        ${u ? (u.ok ? `<button class="btn glo block mt2" data-ig="done">${ic('sparkle')} Videre</button>` : st.ikke === 'mindre' ? `<button class="btn primary block mt2" data-ig="smaller">Gjør starten mindre</button>` : st.ikke ? `<button class="btn primary block mt2" data-ig="close">Ferdig for nå</button>` : '') : ''}</div>`;
    } else if (st.step === 'ferdig') {
      const it = st.item; const t = D.today();
      const extraDone = (S().house.extraLog[t] || {}).done; const cleanDone = it.ref && S().house.cleanLog[it.ref] >= D.weekStart(t);
      body = `${head(false)}<div class="ig-body center">
        <div class="ig-spark">${ic('sparkle')}</div>
        <h2 class="ig-title" style="margin-top:18px">Du kom i gang.</h2>
        <p class="muted">Starten var det tyngste, og den har du gjort. ${it.ganger > 1 ? 'Det er ' + it.ganger + '. gang du kommer i gang med dette.' : ''}</p>
        <div class="cel-hm">+${DATA.HM.igang} hm</div>
        <div class="gap mt2" style="text-align:left">
          ${it.kind === 'okt' ? `<button class="btn glo block" data-ig="okt">${ic('play')} Fortsett med økta</button><button class="btn soft block" data-ig="logokt">${ic('stone')} Logg økta som gjort</button>` : ''}
          ${it.kind === 'extra' && !extraDone ? `<button class="btn mose block" data-ig="extra">${ic('check')} Ekstraoppgaven er gjort</button>` : ''}
          ${it.kind === 'clean' && !cleanDone ? `<button class="btn mose block" data-ig="clean">${ic('check')} Merk vasken som gjort</button>` : ''}
          ${it.kind === 'egen' ? `<button class="btn soft block" data-ig="remove">${ic('check')} Det er gjort, fjern det fra listen</button>` : ''}
          <button class="btn ${it.kind === 'egen' ? 'primary' : 'ghost'} block" data-ig="close">Ferdig</button>
        </div></div>`;
    }
    sh.set(body);
    wire();
  }

  function wire() {
    const el = st.sh.el; const L = data().list;
    const on = (sel, fn) => $$(sel, el).forEach(b => b.addEventListener('click', () => fn(b)));
    on('[data-ctx]', b => { st.item = findOrAdd(today()[+b.dataset.ctx]); prefill(); go('krymp'); });
    on('[data-item]', b => { st.item = L.find(i => i.id === b.dataset.item); prefill(); go('krymp'); });
    on('[data-pre]', b => { const p = PRESETS.find(x => x.id === b.dataset.pre); st.item = findOrAdd({ kind: 'egen', preset: p.id, n: p.n }); prefill(); go('krymp'); });
    on('[data-rm]', b => { data().list = L.filter(i => i.id !== b.dataset.rm); Store.save(); draw(); });
    on('[data-start]', b => { st.start = b.dataset.start; UI.haptic(6); draw(); });
    on('[data-hi]', b => { st.hinder = b.dataset.hi; UI.haptic(6); draw(); });
    on('[data-min]', b => { st.min = +b.dataset.min; draw(); });
    on('[data-ut]', b => { st.utfall = b.dataset.ut; st.ikke = null; UI.haptic(6); draw(); });
    on('[data-ik]', b => { st.ikke = b.dataset.ik; draw(); });
    const own = $('#igOwn', el);
    const addOwn = () => { const v = (own.value || '').trim(); if (!v) return; st.item = findOrAdd({ kind: 'egen', n: v }); prefill(); go('krymp'); };
    if (own) own.addEventListener('keydown', e => { if (e.key === 'Enter') addOwn(); });
    const ownStart = $('#igStart', el);
    const useOwnStart = () => { const v = (ownStart.value || '').trim(); if (v) { st.start = v; draw(); } };
    if (ownStart) ownStart.addEventListener('keydown', e => { if (e.key === 'Enter') useOwnStart(); });
    on('[data-ig]', b => {
      const k = b.dataset.ig;
      if (k === 'close') { if (st.step === 'etter' && st.utfall === 'ikke') save(false); st.sh.close(); }
      if (k === 'back') go(STEPS[Math.max(0, STEPS.indexOf(st.step) - 1)]);
      if (k === 'own') addOwn();
      if (k === 'ownstart') useOwnStart();
      if (k === 'next') go(STEPS[STEPS.indexOf(st.step) + 1]);
      if (k === 'go') startTimer();
      if (k === 'early') endTimer(false);
      if (k === 'smaller') { save(false); st.msg = 'Da gjør vi den mindre. Velg noe enda enklere.'; st.start = null; st.utfall = null; st.ikke = null; go('krymp'); }
      if (k === 'done') { save(true); go('ferdig'); UI.sound.chime(); UI.haptic([12, 40, 12]); }
      if (k === 'okt') { st.sh.close(); setTimeout(() => A.startSug(), 300); }
      if (k === 'logokt') { st.sh.close(); setTimeout(() => App.logSheet('styrke'), 300); }
      if (k === 'extra') { st.sh.close(); setTimeout(() => A.houseExtra(null), 300); }
      if (k === 'clean') { const ref = st.item.ref; st.sh.close(); setTimeout(() => A.clean({ dataset: { key: ref } }), 300); }
      if (k === 'remove') { data().list = data().list.filter(i => i.id !== st.item.id); Store.save(); st.sh.close(); UI.toast('Fjernet fra listen. Godt jobba.', { icon: 'check' }); }
    });
  }

  function go(step) { if (step !== 'krymp') st.msg = null; st.step = step; draw(); st.sh.el.scrollTop = 0; }

  function startTimer() {
    st.step = 'timer'; st.end = Date.now() + st.min * 60000; st.total = st.min * 60;
    st.item.start = st.start; st.item.hinder = st.hinder; st.item.min = st.min; Store.save();
    draw(); UI.sound.go(); UI.haptic(20);
    st.iv = setInterval(() => {
      if (!st) return;
      const left = (st.end - Date.now()) / 1000;
      if (left <= 0) { endTimer(true); return; }
      const t = $('#igTime', st.sh.el); if (t) t.textContent = UI.mmss(Math.ceil(left));
      const fg = st.sh.el.querySelector('.ig-r .ring-fg'); if (fg) { const c = +fg.getAttribute('stroke-dasharray'); fg.setAttribute('stroke-dashoffset', c * (1 - left / st.total)); }
    }, 250);
  }
  function endTimer(full) {
    clearInterval(st.iv); st.full = full;
    if (full) { UI.sound.summit(); UI.haptic([200, 80, 200]); }
    go('etter');
  }

  function save(begun) {
    const it = st.item; const t = D.today();
    data().log.push({ ts: Date.now(), d: t, item: it.id, n: it.n, start: st.start, hinder: st.hinder, min: st.min, utfall: st.utfall, ikke: st.ikke });
    if (begun) {
      it.ganger = (it.ganger || 0) + 1; it.last = t;
      Reward.give('igang', DATA.HM.igang, 'igang:' + Date.now(), it.n);
    }
    Store.save(true); App.render();
  }

  window.Igang = { open, today };
  A.igang = el => open(el && el.dataset && el.dataset.kind ? { kind: el.dataset.kind } : null);
})();
