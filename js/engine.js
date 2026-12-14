/* Driv – motoren: øktforslag, progresjon, husplan, statistikk og merker. */
(function () {
  const S = () => Store.S;
  const EX = DATA.EX;
  const GROUP_TARGET = { bryst: 9, rygg: 10, skuldre: 6, armer: 8, bein: 9, bakside: 8, kjerne: 6 };
  const ORDER = ['bein', 'bakside', 'rygg', 'bryst', 'skuldre', 'armer', 'kjerne'];

  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const round = (x, step) => Math.round(x / step) * step;
  const fmtKg = w => (w == null ? '' : (Math.round(w * 10) / 10).toLocaleString('nb-NO'));

  // ---------- økter og uker ----------
  const sorted = () => S().workouts.slice().sort((a, b) => (a.ts || 0) - (b.ts || 0));
  const inWeek = ws => S().workouts.filter(w => D.weekStart(w.d) === ws);
  const weekCount = ws => inWeek(ws).length;
  const goal = () => S().profile.weeklyGoal || 4;

  function weeks(n) {
    const out = []; let ws = D.weekStart(D.today());
    for (let i = 0; i < n; i++) { out.unshift({ ws, n: weekCount(ws), full: weekCount(ws) >= goal() }); ws = D.add(ws, -7); }
    return out;
  }
  function fullWeeks() {
    const m = {}; S().workouts.forEach(w => { const k = D.weekStart(w.d); m[k] = (m[k] || 0) + 1; });
    return Object.keys(m).filter(k => m[k] >= goal()).sort();
  }
  function weekStreak() {
    let ws = D.weekStart(D.today()); let n = 0;
    if (weekCount(ws) < goal()) ws = D.add(ws, -7);
    while (weekCount(ws) >= goal()) { n++; ws = D.add(ws, -7); }
    return n;
  }

  // ---------- historikk per øvelse ----------
  function history(exId) {
    const out = [];
    sorted().forEach(w => (w.items || []).forEach(it => {
      if (it.ex !== exId) return;
      const sets = (it.sets || []).filter(s => s.done);
      if (sets.length) out.push({ d: w.d, ts: w.ts, sets, wid: w.id });
    }));
    return out;
  }
  const e1rm = (w, r) => (w || 0) * (1 + (r || 0) / 30);
  function best(exId, beforeTs) {
    let b = null;
    history(exId).forEach(h => {
      if (beforeTs && h.ts >= beforeTs) return;
      h.sets.forEach(s => {
        const v = EX[exId] && EX[exId].load === 'bw' ? (s.r || 0) : e1rm(s.w, s.r);
        if (!b || v > b.v) b = { v, w: s.w, r: s.r, d: h.d };
      });
    });
    return b;
  }

  function stepFor(ex) { return ex.load === 'db' ? (S().profile.dbStep || 2) : (ex.step || 2.5); }

  // Mål for neste gang: vekt og repetisjoner, med en kort forklaring.
  function target(exId, item, opts = {}) {
    const ex = EX[exId]; item = item || {};
    const nSets = opts.sets || (item.reps ? item.reps.length : ex.sets || 3);
    const range = item.range || (item.reps && !item.max ? [Math.min(...item.reps), Math.max(...item.reps)] : ex.reps) || [8, 12];
    const scheme = item.reps && !item.max && !item.range ? item.reps.slice() : null;
    const hist = history(exId); const last = hist[hist.length - 1];
    const weighted = ['bb', 'db', 'machine'].includes(ex.load);
    const fill = v => Array.from({ length: nSets }, () => v);
    if (ex.kind === 'cardio') return { cardio: true };
    if (!last) {
      if (item.max) return { w: null, reps: fill(0), max: true, note: 'Så mange du klarer i hvert sett.' };
      const w = weighted ? (item.w != null ? item.w : ex.start || null) : null;
      return {
        w, reps: scheme || fill(ex.kind === 'time' ? range[0] : range[1]), first: !item.w,
        note: weighted ? (item.w != null ? 'Startvekt fra programmet ditt.' : 'Første gang: velg en vekt du klarer med god teknikk.') : 'Første gang: finn et nivå som kjennes passe tungt.',
      };
    }
    const lastSets = last.sets; const lastW = Math.max(...lastSets.map(s => s.w || 0));
    const goalReps = scheme || fill(range[1]);
    const achieved = goalReps.every((r, i) => ((lastSets[i] || lastSets[lastSets.length - 1] || {}).r || 0) >= r);
    if (item.max) {
      const reps = fill(0).map((_, i) => ((lastSets[i] || {}).r || 0));
      return { w: null, reps, max: true, note: 'Sist: ' + lastSets.map(s => s.r).join(', ') + '. Prøv å slå minst ett av settene.' };
    }
    if (ex.kind === 'time') {
      const t = Math.max(...lastSets.map(s => s.r || 0));
      return { w: null, reps: fill(achieved ? t + 5 : t), up: achieved, note: achieved ? 'Du klarte målet sist. Prøv fem sekunder lenger.' : 'Samme tid som sist, med god form.' };
    }
    if (weighted && lastW > 0) {
      if (achieved) {
        const st = stepFor(ex); const w = round(lastW + st, ex.load === 'db' ? 0.5 : 0.25);
        return { w, reps: scheme || fill(range[0]), up: true, note: 'Du klarte alt sist (' + fmtKg(lastW) + ' kg). Prøv ' + fmtKg(w) + ' kg i dag.' };
      }
      const reps = scheme ? scheme : goalReps.map((r, i) => Math.min(range[1], ((lastSets[i] || lastSets[lastSets.length - 1]).r || range[0]) + 1));
      return { w: lastW, reps, note: 'Samme vekt som sist. Sikt på én repetisjon mer.' };
    }
    // kroppsvekt
    if (achieved) {
      const reps = goalReps.map((r, i) => Math.max(r, (lastSets[i] || {}).r || 0));
      const k = reps.indexOf(Math.min(...reps)); reps[k] += 1;
      return { w: null, reps, up: true, note: 'Du klarte alt sist. Én repetisjon mer på ett av settene.' };
    }
    const reps = goalReps.map((r, i) => Math.min(r, ((lastSets[i] || {}).r || 0) + 1) || r);
    return { w: null, reps, note: 'Sist: ' + lastSets.map(s => s.r).join(', ') + '. Litt mer enn sist er nok.' };
  }

  // ---------- muskelbelastning ----------
  function groupState() {
    const t = D.today(); const st = {};
    ORDER.forEach(g => st[g] = { load: 0, since: 99 });
    S().workouts.forEach(w => {
      const ago = D.diff(w.d, t); if (ago > 13 || ago < 0) return;
      const wt = ago < 7 ? 1 : 0.5;
      (w.items || []).forEach(it => {
        const ex = EX[it.ex]; if (!ex) return;
        const n = (it.sets || []).filter(s => s.done).length; if (!n) return;
        ex.g.forEach(g => { if (st[g]) { st[g].load += n * wt; st[g].since = Math.min(st[g].since, ago); } });
        (ex.g2 || []).forEach(g => { if (st[g]) st[g].load += n * wt * 0.5; });
      });
    });
    ORDER.forEach(g => {
      const s = st[g];
      s.need = (GROUP_TARGET[g] - s.load) / GROUP_TARGET[g] + Math.min(s.since, 10) * 0.08 - (s.since < 2 ? 1.2 : 0);
    });
    return st;
  }

  function allowed(ex, place, equip) {
    if (ex.kind === 'cardio') return false;
    if (equip === 'bw') return ex.req === 'bw';
    if (equip === 'db') {
      if (ex.id === 'incline_db' && !S().profile.incline) return false;
      return ex.req === 'bw' || ex.req === 'db' || ex.req === 'bench';
    }
    return true;
  }

  const inPrograms = id => DATA.PROGRAMS.concat(S().programs || []).some(p => p.items.some(i => i.ex === id));
  function lastDoneDays(id) { const h = history(id); return h.length ? D.diff(h[h.length - 1].d, D.today()) : 99; }

  const GROUP_NAME = g => DATA.GROUPS[g].toLowerCase();
  function sinceText(days) { if (days >= 99) return 'på lenge'; if (days === 0) return 'i dag'; if (days === 1) return 'siden i går'; return 'på ' + days + ' dager'; }

  function lastOf(type) { const w = sorted().filter(x => x.type === type); return w[w.length - 1]; }

  function programDue() {
    const last = id => { const w = sorted().filter(x => x.src === id); return w.length ? w[w.length - 1].d : null; };
    const a = last('dag1'), b = last('dag2');
    if (!a && !b) return { id: 'dag1', why: 'Du starter med Dag 1 fra programmet ditt.' };
    if (!b) return { id: 'dag2', why: 'Dag 1 er gjort. Nå er det Dag 2 sin tur.' };
    if (!a) return { id: 'dag1', why: 'Dag 2 er gjort. Nå er det Dag 1 sin tur.' };
    return a <= b ? { id: 'dag1', why: 'Dag 2 var sist (' + D.rel(b) + '). Nå er det Dag 1 sin tur.' } : { id: 'dag2', why: 'Dag 1 var sist (' + D.rel(a) + '). Nå er det Dag 2 sin tur.' };
  }

  function estimate(items, rest) {
    let m = 4;
    items.forEach(it => {
      const ex = EX[it.ex];
      if (ex.kind === 'cardio') { const c = it.cardio || {}; m += (c.reps || 4) * ((c.work || 4) + (c.rest || 3)) + 3; return; }
      const n = (it.reps || []).length || 3;
      m += n * (ex.kind === 'time' ? 0.9 : 0.8) * (ex.kind === 'side' ? 1.6 : 1) + n * (rest || ex.rest || 75) / 60;
    });
    return Math.round(m / 5) * 5;
  }

  function strengthPlan(o, reasons) {
    const seed = hash(D.today()) + (S().sugSeed || 0) * 7919; const r = rng(seed);
    const gs = groupState();
    const short = o.len === 'kort';
    const nEx = short ? 4 : (o.equip === 'full' ? 7 : 6);
    const pool = Object.values(EX).filter(ex => allowed(ex, o.place, o.equip));
    const rank = ORDER.slice().sort((a, b) => gs[b].need - gs[a].need);
    const chosen = []; const used = new Set();
    const pick = g => {
      const cands = pool.filter(ex => ex.g[0] === g && !used.has(ex.id));
      if (!cands.length) return null;
      cands.forEach(ex => {
        const ld = lastDoneDays(ex.id);
        ex._s = 1 + (ex.minor ? -0.7 : 0) + (inPrograms(ex.id) ? 0.6 : 0) + (ld < 99 ? 0.35 : 0) - (ld < 4 ? 0.9 : 0) + ((ex.g2 || []).length >= 2 ? 0.3 : 0) + r() * 0.7;
      });
      cands.sort((a, b) => b._s - a._s);
      used.add(cands[0].id); return cands[0];
    };
    let round_ = 0;
    while (chosen.length < nEx && round_ < 3) {
      for (const g of rank) { if (chosen.length >= nEx) break; if (round_ > 0 && gs[g].need < 0.2) continue; const ex = pick(g); if (ex) chosen.push(ex); }
      round_++;
    }
    chosen.sort((a, b) => ORDER.indexOf(a.g[0]) - ORDER.indexOf(b.g[0]));
    const sets = short ? 3 : 3; const rest = short ? 60 : 90;
    const items = chosen.map(ex => {
      const t = target(ex.id, null, { sets });
      return { ex: ex.id, reps: t.reps, w: t.w, note: t.note, up: t.up, max: t.max };
    });
    const top = rank.slice(0, 2);
    if (gs[top[0]].since >= 2) reasons.push(cap(GROUP_NAME(top[0])) + ' og ' + GROUP_NAME(top[1]) + ' har ikke vært trent ' + sinceText(Math.min(gs[top[0]].since, gs[top[1]].since)) + '.');
    const rested = ORDER.filter(g => gs[g].since < 2);
    if (rested.length) reasons.push(cap(rested.slice(0, 2).map(GROUP_NAME).join(' og ')) + ' får hvile etter forrige økt.');
    const ups = items.filter(i => i.up).length;
    if (ups) reasons.push(ups === 1 ? 'Én øvelse er klar for mer vekt eller flere repetisjoner.' : ups + ' øvelser er klare for et hakk opp.');
    const place = o.place === 'gym' ? 'på senteret' : (o.equip === 'bw' ? 'hjemme uten utstyr' : 'hjemme med benk og manualer');
    const title = short ? 'Kort styrkeøkt' : 'Styrkeøkt';
    return { kind: 'styrke', title, sub: cap(rank.slice(0, 3).map(GROUP_NAME).join(', ')) + ' · ' + place, items, rest, est: estimate(items, rest), src: 'forslag', len: o.len, place: o.place, equip: o.equip, reasons };
  }

  function runPlan(o, reasons, thisWeek) {
    const R = S().run; const short = o.len === 'kort'; const outdoor = o.place !== 'gym';
    const intervalsThisWeek = thisWeek.filter(w => w.type === 'lop' && w.run && w.run.kind === 'intervall').length;
    if (intervalsThisWeek >= 1 && thisWeek.filter(w => w.type === 'lop').length >= 1 && !o.forceIntervals) {
      const min = short ? 20 : 35;
      reasons.push('Du har allerede hatt intervaller denne uka. En rolig tur bygger utholdenhet uten å slite.');
      return { kind: 'lop', mode: 'rolig', title: 'Rolig løpetur', sub: min + ' minutter i pratetempo', min, est: min, outdoor, len: o.len, place: o.place, reasons, src: 'forslag' };
    }
    const reps = short ? 3 : R.reps, work = short ? 3 : R.work, rest = short ? 2 : R.rest;
    const warm = short ? 4 : R.warm, cool = short ? 3 : R.cool;
    const est = warm + reps * (work + rest) + cool;
    const sp = R.speed.toLocaleString('nb-NO', { minimumFractionDigits: 1 });
    reasons.push(outdoor ? 'Intervaller ute: løp hardt i dragene og gå rolig i pausene.' : 'Neste fart på mølla: ' + sp + ' km/t. Klarer du alle dragene, øker den med 0,2 km/t neste gang.');
    return { kind: 'lop', mode: 'intervall', title: (short ? 'Korte intervaller ' : 'Intervaller ') + reps + ' × ' + work, sub: outdoor ? 'Ute · ca. ' + est + ' min' : sp + ' km/t løp · ' + R.walk.toLocaleString('nb-NO', { minimumFractionDigits: 1 }) + ' km/t gange', reps, work, rest, warm, cool, speed: R.speed, walk: R.walk, est, outdoor, len: o.len, place: o.place, reasons, src: 'forslag' };
  }

  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

  // Hovedfunksjonen: hva bør jeg trene i dag?
  function suggest(o) {
    o = Object.assign({ len: 'lang', place: 'gym', equip: 'full', kind: 'auto' }, o || {});
    if (o.place === 'gym') o.equip = 'full'; else if (o.equip === 'full') o.equip = 'db';
    const t = D.today(); const ws = D.weekStart(t);
    const thisWeek = inWeek(ws); const lastWeek = inWeek(D.add(ws, -7));
    const isRun = w => w.type === 'lop' || !!(w.run && w.run.kind);
    const runs = thisWeek.filter(isRun).length;
    const runGoal = S().profile.runGoal ?? 1;
    const left = Math.max(0, goal() - thisWeek.length);
    const lastW = sorted().slice(-1)[0];
    const lastRun = sorted().filter(w => w.type === 'lop' || (w.run && w.run.kind)).pop();
    const daysSinceRun = lastRun ? D.diff(lastRun.d, t) : 99;
    const reasons = [];
    let kind = o.kind;
    if (kind === 'auto') {
      const needRun = runs < runGoal;
      const lastWasRun = lastW && isRun(lastW) && D.diff(lastW.d, t) <= 1;
      const strengthThisWeek = thisWeek.filter(w => w.type === 'styrke').length;
      if (needRun && !lastWasRun && (left <= runGoal - runs || strengthThisWeek >= 1 || (daysSinceRun >= 7 && daysSinceRun < 99 && D.dow(t) >= 3))) {
        kind = 'lop';
        reasons.push(runs === 0 ? 'Ingen løpeøkt ennå denne uka. Det gir god variasjon nå.' : 'Én løpeøkt til gir uka god balanse.');
      } else {
        kind = 'styrke';
        if (lastWasRun) reasons.push('Du løp ' + D.rel(lastW.d) + ', så i dag passer styrke.');
      }
    }
    if (thisWeek.length) reasons.unshift('Du har ' + thisWeek.length + ' av ' + goal() + ' økter denne uka.');
    else if (lastWeek.length) reasons.unshift('Ny uke. Forrige uke ble det ' + lastWeek.length + (lastWeek.length === 1 ? ' økt.' : ' økter.'));

    if (kind === 'lop') return runPlan(o, reasons, thisWeek);

    if (o.place === 'gym' && o.len === 'lang' && !o.variation) {
      const due = programDue(); const prog = DATA.PROGRAMS.find(p => p.id === due.id);
      reasons.push(due.why);
      const items = prog.items.map(it => {
        if (EX[it.ex].kind === 'cardio') { const R = S().run; return { ex: it.ex, cardio: Object.assign({ speed: R.speed, walk: R.walk }, it.cardio) }; }
        const tg = target(it.ex, it); return { ex: it.ex, reps: tg.reps, w: tg.w, note: tg.note, up: tg.up, max: tg.max, range: it.range };
      });
      const ups = items.filter(i => i.up).length;
      if (ups) reasons.push(ups + (ups === 1 ? ' øvelse er klar for et hakk opp.' : ' øvelser er klare for et hakk opp.'));
      return { kind: 'styrke', title: prog.name, sub: prog.tag + ' · på senteret', items, rest: 90, est: estimate(items, 100), src: prog.id, len: 'lang', place: 'gym', equip: 'full', reasons, program: true };
    }
    return strengthPlan(o, reasons);
  }

  function fromProgram(pid) {
    const prog = DATA.PROGRAMS.concat(S().programs || []).find(p => p.id === pid); if (!prog) return null;
    const items = prog.items.map(it => {
      if (EX[it.ex].kind === 'cardio') { const R = S().run; return { ex: it.ex, cardio: Object.assign({ speed: R.speed, walk: R.walk }, it.cardio) }; }
      const tg = target(it.ex, it); return { ex: it.ex, reps: tg.reps, w: tg.w, note: tg.note, up: tg.up, max: tg.max, range: it.range };
    });
    return { kind: 'styrke', title: prog.name, sub: prog.tag || '', items, rest: 90, est: estimate(items, 90), src: prog.id, len: 'lang', place: prog.place || 'gym', reasons: [], program: true };
  }

  function alternatives(exId, place, equip) {
    const ex = EX[exId];
    return Object.values(EX).filter(o => o.id !== exId && o.kind !== 'cardio' && o.g[0] === ex.g[0] && allowed(o, place, equip || (place === 'gym' ? 'full' : S().profile.homeEquip)));
  }

  // ---------- husplanen ----------
  function roomTypes() {
    const H = S().house;
    if (H.setup && H.rooms.length) return new Set(H.rooms.map(r => r.type));
    return new Set(Object.keys(DATA.DEFAULT_ROOMS));
  }

  function extraIndex(date) {
    const H = S().house; const log = H.extraLog[date];
    if (log && log.i != null) return log.i;
    const start = H.extraStart || D.weekStart(H.setupDate || S().created || date);
    const weeksIn = Math.max(0, Math.floor(D.diff(start, D.weekStart(date)) / 7));
    const base = ((weeksIn % 8) * 7 + D.dow(date)) % DATA.EXTRA.length;
    return nextApplicable(base);
  }
  function applicable(i) { const r = DATA.EXTRA[i].r; const have = roomTypes(); return !r.length || r.some(x => have.has(x)); }
  function nextApplicable(i, skip) {
    for (let k = 0; k < DATA.EXTRA.length; k++) { const j = (i + k) % DATA.EXTRA.length; if (applicable(j) && (!skip || !skip.has(j))) return j; }
    return i;
  }
  function swapExtra(date) {
    const H = S().house; const cur = extraIndex(date);
    const ws = D.weekStart(date); const used = new Set();
    for (let k = 0; k < 7; k++) { const d = D.add(ws, k); if (d !== date && H.extraLog[d] && H.extraLog[d].i != null) used.add(H.extraLog[d].i); }
    used.add(cur);
    const j = nextApplicable(cur + 7, used);
    H.extraLog[date] = Object.assign({}, H.extraLog[date], { i: j, done: false });
    Store.save(); return j;
  }
  const extrasDone = () => Object.values(S().house.extraLog).filter(x => x.done).length;

  function cleanItems() {
    const H = S().house; const out = [];
    H.rooms.forEach(room => Object.entries(room.tasks || {}).forEach(([task, cfg]) => {
      if (!cfg || !cfg.on) return;
      out.push({ key: room.id + ':' + task, room, task, freq: cfg.f || 'w', day: cfg.day == null ? null : cfg.day, min: DATA.CLEAN[task].min, name: DATA.CLEAN[task].n });
    }));
    return out;
  }
  function dueDate(item, ws) {
    const H = S().house; const last = H.cleanLog[item.key]; const days = DATA.FREQ[item.freq].days;
    if (last) return D.add(last, days - 2); // to dagers slingringsmonn
    const h = hash(item.key); const off = item.freq === 'w' ? 0 : item.freq === '2w' ? (h % 2) * 7 : (h % 4) * 7;
    return D.add(H.setupWeek || ws, off);
  }
  function doneInWeek(item, ws) { const last = S().house.cleanLog[item.key]; return last && last >= ws && last <= D.add(ws, 6) ? last : null; }

  // Fordeler ukens vaskeoppgaver jevnt på dagene. Planen lagres slik at den ikke hopper rundt.
  function weekPlan(ws) {
    ws = ws || D.weekStart(D.today());
    const H = S().house; if (!H.setup) return null;
    H.weekPlan[ws] = H.weekPlan[ws] || {}; const plan = H.weekPlan[ws];
    const items = cleanItems(); const t = D.today(); const todayDow = ws === D.weekStart(t) ? D.dow(t) : 0;
    const days = Array.from({ length: 7 }, () => []);
    const load = Array(7).fill(0);
    const week = [];
    items.forEach(it => {
      const done = doneInWeek(it, ws);
      const due = dueDate(it, ws);
      if (!done && due > D.add(ws, 6)) return;
      if (plan[it.key] == null) {
        if (done) plan[it.key] = D.dow(done);
        else if (it.day != null) plan[it.key] = it.day;
        else plan[it.key] = -1; // fordeles under
      }
      week.push(Object.assign({}, it, { done }));
    });
    week.forEach(it => { if (plan[it.key] >= 0) load[plan[it.key]] += it.min; });
    week.filter(it => plan[it.key] === -1).sort((a, b) => b.min - a.min).forEach(it => {
      let bestD = todayDow, bestL = 1e9;
      for (let d = todayDow; d < 7; d++) { const cap = d >= 5 ? 1.35 : 1; const l = load[d] / cap; if (l < bestL - 0.01) { bestL = l; bestD = d; } }
      plan[it.key] = bestD; load[bestD] += it.min;
    });
    week.forEach(it => days[plan[it.key]].push(it));
    Store.save();
    return days;
  }
  function cleanToday() {
    const days = weekPlan(); if (!days) return { today: [], earlier: [] };
    const dw = D.dow(D.today());
    const earlier = []; for (let d = 0; d < dw; d++) days[d].forEach(it => { if (!it.done) earlier.push(it); });
    return { today: days[dw], earlier };
  }
  function maintList() {
    const have = roomTypes(); const H = S().house; const t = D.today();
    return DATA.MAINT.filter(m => !m.r.length || m.r.some(x => have.has(x))).map(m => {
      const last = H.maintLog[m.id]; const due = last ? D.add(last, m.d) : null;
      return Object.assign({}, m, { last, due, over: !last || due <= t, left: due ? D.diff(t, due) : null });
    }).sort((a, b) => (a.over === b.over ? (a.left ?? -1) - (b.left ?? -1) : a.over ? -1 : 1));
  }

  // ---------- vaner og valg ----------
  function habitStreak(id) {
    const L = S().habitLog; let d = D.today(); let n = 0;
    if (!(L[d] || []).includes(id)) d = D.add(d, -1);
    while ((L[d] || []).includes(id)) { n++; d = D.add(d, -1); }
    return n;
  }
  const choicesOn = (d, id) => S().choiceLog.filter(c => c.d === d && (!id || c.c === id)).length;
  const starsInMonth = m => S().choiceLog.filter(c => D.month(c.d) === m).length;
  function constellationFor(m) { const [y, mo] = m.split('-').map(Number); return DATA.CONSTELLATIONS[(y * 12 + mo) % DATA.CONSTELLATIONS.length]; }
  function constellationsDone() {
    const m = {}; S().choiceLog.forEach(c => { const k = D.month(c.d); m[k] = (m[k] || 0) + 1; });
    return Object.keys(m).filter(k => m[k] >= constellationFor(k).s.length).sort();
  }

  // ---------- rekorder og merker ----------
  function prCount() { return S().workouts.reduce((a, w) => a + (w.prs ? w.prs.length : 0), 0); }

  function stats() {
    const s = S();
    const habBest = Math.max(0, ...s.habits.map(h => longestHabit(h.id)));
    return {
      workouts: s.workouts.length, fullWeeks: fullWeeks().length, streak: weekStreak(), bestStreak: bestWeekStreak(),
      prs: prCount(), speedGain: Math.round(((s.run.speed || 10) - (s.run.startSpeed || s.run.speed || 10)) * 10) / 10,
      choices: s.choiceLog.length, constellations: constellationsDone().length, habBest,
      extras: extrasDone(), weights: s.weights.length, peaks: Store.level(Store.totalHm()).done,
    };
  }
  function bestWeekStreak() {
    const fw = fullWeeks(); let best = 0, cur = 0, prev = null;
    fw.forEach(w => { cur = prev && D.diff(prev, w) === 7 ? cur + 1 : 1; best = Math.max(best, cur); prev = w; });
    return best;
  }
  function longestHabit(id) {
    const days = Object.keys(S().habitLog).filter(d => S().habitLog[d].includes(id)).sort();
    let best = 0, cur = 0, prev = null;
    days.forEach(d => { cur = prev && D.diff(prev, d) === 1 ? cur + 1 : 1; best = Math.max(best, cur); prev = d; });
    return best;
  }
  const BADGE_TEST = {
    forste: s => s.workouts >= 1, okt10: s => s.workouts >= 10, okt25: s => s.workouts >= 25, okt50: s => s.workouts >= 50, okt100: s => s.workouts >= 100,
    varde1: s => s.fullWeeks >= 1, varde4: s => s.bestStreak >= 4, rekord: s => s.prs >= 1, rekord10: s => s.prs >= 10, fart: s => s.speedGain >= 1,
    stjerne10: s => s.choices >= 10, stjernebilde: s => s.constellations >= 1, stjerne100: s => s.choices >= 100,
    vane7: s => s.habBest >= 7, vane30: s => s.habBest >= 30,
    hus7: s => s.extras >= 7, hus14: s => s.extras >= 14, hus28: s => s.extras >= 28, hus56: s => s.extras >= 56,
    vekt10: s => s.weights >= 10, topp5: s => s.peaks >= 5, galdho: s => s.peaks >= DATA.PEAKS.length,
  };
  function checkBadges() {
    const st = stats(); const got = []; const B = S().badges;
    DATA.BADGES.forEach(b => { if (!B[b.id] && BADGE_TEST[b.id] && BADGE_TEST[b.id](st)) { B[b.id] = D.today(); got.push(b); } });
    if (got.length) Store.save();
    return got;
  }
  function badgeProgress(id) {
    const st = stats();
    const m = { okt10: [st.workouts, 10], okt25: [st.workouts, 25], okt50: [st.workouts, 50], okt100: [st.workouts, 100], varde4: [st.bestStreak, 4], rekord10: [st.prs, 10], stjerne10: [st.choices, 10], stjerne100: [st.choices, 100], vane7: [st.habBest, 7], vane30: [st.habBest, 30], hus7: [st.extras, 7], hus14: [st.extras, 14], hus28: [st.extras, 28], hus56: [st.extras, 56], vekt10: [st.weights, 10], topp5: [st.peaks, 5] };
    return m[id] || null;
  }

  // ---------- vekt ----------
  function weightTrend() {
    const w = S().weights.slice().sort((a, b) => a.d < b.d ? -1 : 1); if (w.length < 2) return null;
    const last = w[w.length - 1]; const from = w.filter(x => D.diff(x.d, last.d) <= 28);
    const first = from[0]; const days = D.diff(first.d, last.d) || 1;
    return { perWeek: (last.kg - first.kg) / days * 7, days, last, first };
  }

  window.E = {
    rng, hash, fmtKg, sorted, inWeek, weekCount, weeks, fullWeeks, weekStreak, history, best, e1rm, target, groupState, suggest, fromProgram,
    alternatives, allowed, estimate, roomTypes, extraIndex, swapExtra, extrasDone, cleanItems, weekPlan, cleanToday, maintList,
    habitStreak, choicesOn, starsInMonth, constellationFor, constellationsDone, stats, checkBadges, badgeProgress, weightTrend, programDue, goal, cap, ORDER,
  };
})();
