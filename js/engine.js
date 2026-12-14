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
    // Pauser mellom møter teller litt: en styrkeøvelse er et halvt sett for gruppen den jobber med.
    (S().micro || []).forEach(m => {
      const ago = D.diff(m.d, t); if (ago > 13 || ago < 0) return;
      const wt = ago < 7 ? 1 : 0.5;
      (m.moves || []).forEach(id => {
        const mv = window.Mikro && Mikro.MOVES[id]; if (!mv || mv.k !== 's') return;
        mv.g.forEach(g => { if (st[g]) st[g].load += 0.5 * wt; });
        (mv.g2 || []).forEach(g => { if (st[g]) st[g].load += 0.25 * wt; });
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

  function lastDoneDays(id) { const h = history(id); return h.length ? D.diff(h[h.length - 1].d, D.today()) : 99; }

  const GROUP_NAME = g => DATA.GROUPS[g].toLowerCase();
  function sinceText(days) { if (days >= 99) return 'på lenge'; if (days === 0) return 'i dag'; if (days === 1) return 'siden i går'; return 'på ' + days + ' dager'; }

  function lastOf(type) { const w = sorted().filter(x => x.type === type); return w[w.length - 1]; }

  // ---------- programmer ----------
  function programs() {
    const s = S(); const own = s.programs || []; const hidden = s.hiddenPrograms || [];
    const base = DATA.PROGRAMS.filter(p => !hidden.includes(p.id)).map(p => own.find(x => x.id === p.id) || p);
    return base.concat(own.filter(x => !DATA.PROGRAMS.some(b => b.id === x.id)));
  }
  const inPrograms = id => programs().some(p => p.items.some(i => i.ex === id));
  function lastProgramDay(id) { const w = sorted().filter(x => x.src === id); return w.length ? w[w.length - 1].d : null; }
  function programEquip(p) {
    const reqs = p.items.map(i => EX[i.ex] && EX[i.ex].req).filter(Boolean);
    if (reqs.includes('gym')) return 'full';
    if (reqs.some(r => r === 'db' || r === 'bench')) return 'db';
    return 'bw';
  }
  function programItems(prog) {
    return prog.items.filter(it => EX[it.ex]).map(it => {
      if (EX[it.ex].kind === 'cardio') { const m = mainInterval(); return { ex: it.ex, cardio: Object.assign({ speed: m ? m.speed : 10, walk: m ? m.walk : 6, sid: m ? m.id : null }, it.cardio) }; }
      const tg = target(it.ex, it); return { ex: it.ex, reps: tg.reps, w: tg.w, note: tg.note, up: tg.up, max: tg.max, range: it.range };
    });
  }
  function programEst(prog) { return estimate(prog.items.filter(it => EX[it.ex]).map(it => ({ ex: it.ex, reps: it.reps, cardio: it.cardio })), 90); }
  const fitsLen = (est, len) => len === 'kort' ? est <= 35 : est >= 30;
  function programCandidates(o) {
    return programs().filter(p => p.rotate !== false && (p.place || 'gym') === o.place && p.items.length && fitsLen(programEst(p), o.len) &&
      (o.place === 'gym' || (o.equip === 'bw' ? programEquip(p) === 'bw' : programEquip(p) !== 'full')));
  }
  function pickProgram(o) {
    const cands = programCandidates(o); if (!cands.length) return null;
    const gs = groupState(); const t = D.today(); let best = null;
    cands.forEach((p, i) => {
      const last = lastProgramDay(p.id); const since = last ? D.diff(last, t) : 99;
      const groups = [...new Set(p.items.map(it => EX[it.ex] && EX[it.ex].g[0]).filter(Boolean))];
      const need = groups.length ? groups.reduce((a, g) => a + Math.max(0, gs[g].need), 0) / groups.length : 0;
      const sc = Math.min(since, 14) + need * 3 - (since < 2 ? 10 : 0) - i * 0.01;
      if (!best || sc > best.sc) best = { p, sc, last };
    });
    const others = cands.filter(p => p !== best.p).map(p => ({ p, last: lastProgramDay(p.id) })).filter(x => x.last).sort((a, b) => a.last < b.last ? 1 : -1);
    let why;
    if (others.length && (!best.last || others[0].last >= best.last)) why = '«' + others[0].p.name + '» var sist (' + D.rel(others[0].last) + '). Nå er det «' + best.p.name + '» sin tur.';
    else if (!best.last) why = '«' + best.p.name + '» fra programmene dine er ikke gjort ennå.';
    else why = '«' + best.p.name + '» ble sist gjort ' + D.rel(best.last) + '.';
    return { prog: best.p, why };
  }
  function planFromProgram(prog, o, reasons) {
    const items = programItems(prog);
    const ups = items.filter(i => i.up).length;
    if (ups) reasons.push(ups + (ups === 1 ? ' øvelse er klar for et hakk opp.' : ' øvelser er klare for et hakk opp.'));
    const where = (prog.place || 'gym') === 'gym' ? 'på senteret' : 'hjemme';
    return { kind: 'styrke', title: prog.name, sub: (prog.tag ? prog.tag + ' · ' : '') + where, items, rest: 90, est: estimate(items, 90), src: prog.id, len: o.len, place: prog.place || 'gym', equip: o.equip, reasons, program: true };
  }
  function fromProgram(pid) {
    const prog = programs().find(p => p.id === pid); if (!prog) return null;
    const est = programEst(prog);
    return planFromProgram(prog, { len: est <= 30 ? 'kort' : 'lang', equip: (prog.place || 'gym') === 'gym' ? 'full' : programEquip(prog) }, []);
  }
  // Et balansert utkast til et nytt program
  function draftProgram(place, equip, len, extra) {
    const r = rng(hash(D.today() + place + equip + len) + (extra || 0) * 7919);
    const groups = len === 'kort' ? ['bein', 'rygg', 'bryst', 'kjerne'] : ['bein', 'bakside', 'rygg', 'bryst', 'skuldre', 'armer', 'kjerne'];
    const pool = Object.values(EX).filter(ex => allowed(ex, place, equip)); const used = new Set();
    return groups.map(g => {
      const c = pool.filter(ex => ex.g[0] === g && !used.has(ex.id)).map(ex => ({ ex, s: (ex.minor ? -0.8 : 0) + ((ex.g2 || []).length >= 2 ? 0.4 : 0) + (inPrograms(ex.id) ? 0.3 : 0) + (equip !== 'bw' && ex.load !== 'bw' ? 0.7 : 0) + r() }));
      if (!c.length) return null; c.sort((a, b) => b.s - a.s); const ex = c[0].ex; used.add(ex.id);
      return { ex: ex.id, reps: Array(ex.sets || 3).fill(ex.reps[1]), range: ex.reps.slice(), w: ['bb', 'db', 'machine'].includes(ex.load) ? ex.start : undefined };
    }).filter(Boolean);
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
        ex._s = 1 + (ex.minor ? -0.7 : 0) + (o.equip !== 'bw' && ex.load !== 'bw' ? 0.5 : 0) + (inPrograms(ex.id) ? 0.6 : 0) + (ld < 99 ? 0.35 : 0) - (ld < 4 ? 0.9 : 0) + ((ex.g2 || []).length >= 2 ? 0.3 : 0) + r() * 0.7;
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

  // ---------- løpeprogram ----------
  function runProg() {
    const s = S();
    if (!s.runProg) {
      const t = DATA.RUN_TEMPLATES[0]; const R = s.run || {};
      s.runProg = { id: uid(), tpl: t.id, name: t.n, sessions: t.sessions.map(x => Object.assign({ id: uid() }, x)) };
      const iv = s.runProg.sessions[0];
      if (R.speed) Object.assign(iv, { speed: R.speed, walk: R.walk ?? iv.walk, reps: R.reps ?? iv.reps, work: R.work ?? iv.work, rest: R.rest ?? iv.rest, warm: R.warm ?? iv.warm, cool: R.cool ?? iv.cool });
      s.runProg.sessions.forEach(x => { if (x.speed) x.startSpeed = (x === iv && R.startSpeed) || x.speed; });
      Store.save();
    }
    return s.runProg;
  }
  function mainInterval() { const P = runProg(); return P.sessions.find(x => x.type === 'intervall' && x.where === 'molle') || P.sessions.find(x => x.type === 'intervall') || null; }
  const isRunW = w => w.type === 'lop' || !!(w.run && w.run.kind);
  const isHardRun = w => !!(w.run && (w.run.kind === 'intervall' || w.run.kind === 'terskel'));
  const stageOf = s => DATA.STAGES[Math.min(s.stage || 0, DATA.STAGES.length - 1)];
  function sessionEst(s) {
    if (s.type === 'rolig' || s.type === 'langtur') return s.min;
    if (s.type === 'gaalop') { const st = stageOf(s); return 10 + st.reps * st.work + Math.max(0, st.reps - 1) * st.rest; }
    return (s.warm || 0) + s.reps * s.work + Math.max(0, s.reps - 1) * s.rest + (s.cool || 0);
  }
  const f1 = n => (Math.round(n * 10) / 10).toLocaleString('nb-NO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const fmin = n => (Math.round(n * 10) / 10).toLocaleString('nb-NO');
  function sessionSummary(s) {
    if (s.type === 'rolig') return s.min + ' min' + (s.where === 'molle' ? ' · ' + f1(s.speed) + ' km/t' : ' i pratetempo');
    if (s.type === 'langtur') return s.min + ' min' + (s.where === 'molle' ? ' · ' + f1(s.speed) + ' km/t' : ' rolig') + (s.max && s.min < s.max ? ' · mål ' + s.max : '');
    if (s.type === 'gaalop') { const st = stageOf(s); return 'Trinn ' + ((s.stage || 0) + 1) + ' av ' + DATA.STAGES.length + ' · ' + (st.rest ? st.reps + ' × ' + fmin(st.work) + ' min løp' : fmin(st.work) + ' min sammenhengende'); }
    return s.reps + ' × ' + fmin(s.work) + ' min' + (s.where === 'molle' ? ' · ' + f1(s.speed) + ' km/t' : ' · ' + (s.type === 'terskel' ? 'terskeltempo' : 'hardt'));
  }
  function runPlanFrom(s, len, reasons) {
    const short = len === 'kort';
    const p = { kind: 'lop', mode: s.type, sid: s.id, title: s.name, outdoor: s.where !== 'molle', speed: s.speed, walk: s.walk, reasons: reasons || [], src: 'lopeprogram', len };
    if (s.type === 'rolig' || s.type === 'langtur') { p.min = short ? Math.min(s.min, 25) : s.min; p.scaled = p.min < s.min; }
    else if (s.type === 'gaalop') { const st = stageOf(s); Object.assign(p, { reps: st.reps, work: st.work, rest: st.rest, warm: 5, cool: 5, stage: s.stage || 0 }); }
    else {
      Object.assign(p, { reps: s.reps, work: s.work, rest: s.rest, warm: s.warm || 0, cool: s.cool || 0 });
      if (short) {
        p.warm = Math.min(p.warm, 5); p.cool = Math.min(p.cool, 3);
        while (p.reps > 2 && p.warm + p.reps * p.work + (p.reps - 1) * p.rest + p.cool > 28) p.reps--;
        p.scaled = p.reps < s.reps;
      }
    }
    p.est = Math.round(p.min || (p.warm + p.reps * p.work + Math.max(0, p.reps - 1) * p.rest + p.cool));
    p.sub = sessionSummary(Object.assign({}, s, p.min ? { min: p.min } : s.type === 'gaalop' ? {} : { reps: p.reps }));
    if ((s.type === 'intervall' || s.type === 'terskel') && /×/.test(s.name) && !p.scaled) p.sub = DATA.RUN_TYPES[s.type].n + ' · ' + (s.where === 'molle' ? f1(s.speed) + ' km/t på mølla' : (s.type === 'terskel' ? 'terskeltempo ute' : 'hardt tempo ute'));
    if (p.scaled) p.reasons.push('Kortet ned for å passe en kort økt.');
    return p;
  }
  function runSuggest(o, reasons, thisWeek) {
    const P = runProg(); const ses = P.sessions;
    if (!ses.length) return runPlanFrom({ id: null, type: 'rolig', name: 'Rolig tur', where: 'ute', min: 30, speed: 8.5 }, o.len, reasons);
    const t = D.today(); const runs = sorted().filter(isRunW);
    const last = runs[runs.length - 1];
    const lastHard = last && isHardRun(last) && D.diff(last.d, t) <= 2;
    const hardWeek = thisWeek.filter(w => isRunW(w) && isHardRun(w)).length;
    const maxHard = (S().profile.runGoal || 1) >= 3 ? 2 : 1;
    const lastDone = id => { const w = runs.filter(x => x.run && x.run.sid === id).pop(); return w ? w.d : null; };
    const want = o.place === 'gym' ? 'molle' : 'ute';
    let pick = o.pickSid && ses.find(x => x.id === o.pickSid);
    if (!pick) {
      let best = null;
      ses.forEach((s, i) => {
        const ld = lastDone(s.id); const since = ld ? D.diff(ld, t) : 99; const hard = DATA.RUN_TYPES[s.type].hard; const est = sessionEst(s);
        const sc = Math.min(since, 14) + (s.where === want ? 4 : -2) + (hard ? (lastHard ? -20 : 0) + (hardWeek >= maxHard ? -15 : 2) : 0) + (o.len === 'kort' && est > 40 ? -3 : 0) + (o.len === 'lang' && est < 25 ? -3 : 0) - i * 0.1;
        if (!best || sc > best.sc) best = { s, sc };
      });
      pick = best.s;
    }
    const ld = lastDone(pick.id); const hard = DATA.RUN_TYPES[pick.type].hard;
    if (lastHard && !hard && ses.some(x => DATA.RUN_TYPES[x.type].hard)) reasons.push('Du hadde en hard løpeøkt ' + D.rel(last.d) + '. En rolig økt nå gir kroppen tid til å bli sterkere.');
    else if (!ld) reasons.push('«' + pick.name + '» fra løpeprogrammet ditt er ikke gjort ennå.');
    else if (D.diff(ld, t) >= 7) reasons.push('«' + pick.name + '» har ikke vært gjort på ' + D.diff(ld, t) + ' dager.');
    else reasons.push('Neste økt i løpeprogrammet «' + P.name + '».');
    if (pick.type === 'intervall' || pick.type === 'terskel') reasons.push(pick.where === 'molle' ? 'Fart på dragene: ' + f1(pick.speed) + ' km/t. Klarer du alle, øker den ' + (pick.type === 'intervall' ? '0,2' : '0,1') + ' km/t neste gang.' : (pick.type === 'intervall' ? 'Løp hardt i dragene og gå eller jogg rolig i pausene.' : 'Hold et tempo der du så vidt kan snakke.'));
    if (pick.type === 'langtur') reasons.push(pick.min + ' minutter rolig.' + (pick.max && pick.min < pick.max ? ' Går det fint, blir neste langtur ' + Math.min(pick.max, pick.min + 5) + ' min.' : ''));
    if (pick.type === 'gaalop') reasons.push('Trinn ' + ((pick.stage || 0) + 1) + ' av ' + DATA.STAGES.length + '. Går det greit, rykker du opp neste gang.');
    return runPlanFrom(pick, o.len, reasons);
  }
  // Progresjon etter en løpeøkt. Gir en kort tekst om neste gang.
  function progressRun(sid, feel, complete) {
    const s = sid && runProg().sessions.find(x => x.id === sid); if (!s) return null;
    s.done = (s.done || 0) + 1; const ok = complete && (feel === 'lett' || feel === 'passe'); let msg = null;
    if (s.type === 'intervall' && ok) {
      if (s.where === 'molle') { s.speed = Math.round((s.speed + 0.2) * 10) / 10; msg = 'Neste gang: ' + f1(s.speed) + ' km/t på dragene.'; }
      else if (feel === 'lett' && s.reps < 10) { s.reps++; msg = 'Neste gang: ' + s.reps + ' drag.'; }
    }
    if (s.type === 'terskel' && ok) {
      if (s.where === 'molle') { s.speed = Math.round((s.speed + 0.1) * 10) / 10; msg = 'Neste gang: ' + f1(s.speed) + ' km/t i terskeldragene.'; }
      else if (s.work < 20) { s.work += 1; msg = 'Neste gang: ' + s.reps + ' × ' + s.work + ' min.'; }
    }
    if (s.type === 'langtur' && complete && feel !== 'tungt' && (!s.max || s.min < s.max)) { s.min = Math.min(s.max || 999, s.min + 5); msg = 'Neste langtur: ' + s.min + ' minutter.'; }
    if (s.type === 'gaalop' && ok && (s.stage || 0) < DATA.STAGES.length - 1) { s.stage = (s.stage || 0) + 1; msg = 'Du rykker opp til trinn ' + (s.stage + 1) + ' av ' + DATA.STAGES.length + '.'; }
    Store.save();
    return msg;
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

    if (kind === 'lop') return runSuggest(o, reasons, thisWeek);

    if (!o.variation) {
      const pp = o.pickProgram ? { prog: programs().find(p => p.id === o.pickProgram), why: '' } : pickProgram(o);
      if (pp && pp.prog) { if (pp.why) reasons.push(pp.why); return planFromProgram(pp.prog, o, reasons); }
    }
    return strengthPlan(o, reasons);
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
  // Vaskeoppgavene som ikke er gjort denne uka, i rekkefølgen de foreslås: det som ble liggende først,
  // så dagens, så resten av uka. Innen samme dag kommer de minste først.
  function houseQueue() {
    const days = weekPlan(); if (!days) return [];
    const out = [];
    days.forEach((list, d) => list.forEach(it => { if (!it.done) out.push(Object.assign({}, it, { pday: d })); }));
    return out.sort((a, b) => a.pday - b.pday || a.min - b.min);
  }
  function houseDoneWeek() {
    const days = weekPlan(); if (!days) return [];
    return [].concat(...days).filter(it => it.done);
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
      prs: prCount(), speedGain: (m => m ? Math.round((m.speed - (m.startSpeed || m.speed)) * 10) / 10 : 0)(mainInterval()),
      choices: s.choiceLog.length, constellations: constellationsDone().length, habBest,
      extras: extrasDone(), weights: s.weights.length, peaks: Store.level(Store.totalHm()).done,
      igang: ((s.igang && s.igang.log) || []).filter(x => x.utfall && x.utfall !== 'ikke').length,
      mikro: (s.micro || []).length,
      sesong: window.Sesong ? Sesong.doneCount() : 0,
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
    vekt10: s => s.weights >= 10, igang: s => s.igang >= 1, igang10: s => s.igang >= 10, mikro10: s => s.mikro >= 10, sesong4: s => s.sesong >= 4, topp5: s => s.peaks >= 5, galdho: s => s.peaks >= DATA.PEAKS.length,
  };
  function checkBadges() {
    const st = stats(); const got = []; const B = S().badges;
    DATA.BADGES.forEach(b => { if (!B[b.id] && BADGE_TEST[b.id] && BADGE_TEST[b.id](st)) { B[b.id] = D.today(); got.push(b); } });
    if (got.length) Store.save();
    return got;
  }
  function badgeProgress(id) {
    const st = stats();
    const m = { okt10: [st.workouts, 10], okt25: [st.workouts, 25], okt50: [st.workouts, 50], okt100: [st.workouts, 100], varde4: [st.bestStreak, 4], rekord10: [st.prs, 10], stjerne10: [st.choices, 10], stjerne100: [st.choices, 100], vane7: [st.habBest, 7], vane30: [st.habBest, 30], hus7: [st.extras, 7], hus14: [st.extras, 14], hus28: [st.extras, 28], hus56: [st.extras, 56], vekt10: [st.weights, 10], topp5: [st.peaks, 5], igang10: [st.igang, 10], mikro10: [st.mikro, 10], sesong4: [st.sesong, 4] };
    return m[id] || null;
  }

  // ---------- vekt ----------
  function weightTrend() {
    const w = S().weights.slice().sort((a, b) => a.d < b.d ? -1 : 1); if (w.length < 2) return null;
    const last = w[w.length - 1]; const from = w.filter(x => D.diff(x.d, last.d) <= 28);
    const first = from[0]; const days = D.diff(first.d, last.d) || 1;
    return { perWeek: (last.kg - first.kg) / days * 7, days, last, first };
  }

  window.E = { houseQueue, houseDoneWeek,
    rng, hash, fmtKg, sorted, inWeek, weekCount, weeks, fullWeeks, weekStreak, history, best, e1rm, target, groupState, suggest, fromProgram,
    alternatives, allowed, estimate, roomTypes, extraIndex, swapExtra, extrasDone, cleanItems, weekPlan, cleanToday, maintList,
    habitStreak, choicesOn, starsInMonth, constellationFor, constellationsDone, stats, checkBadges, badgeProgress, weightTrend, goal, cap, ORDER,
    programs, programEst, programEquip, draftProgram, pickProgram, runProg, mainInterval, sessionEst, sessionSummary, runPlanFrom, runSuggest, progressRun, isRunW,
  };
})();
