/* Driv – lagring og hjelpefunksjoner for datoer. Alt lagres lokalt på enheten. */
(function () {
  const KEY = 'driv:v1';
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const D = {
    today: () => ymd(new Date()),
    ymd, parse,
    add: (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); },
    diff: (a, b) => Math.round((parse(b) - parse(a)) / 864e5), // b - a i dager
    dow: s => (parse(s).getDay() + 6) % 7, // 0 = mandag
    weekStart: s => { const d = parse(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); },
    weekNo: s => {
      const d = parse(s); const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
      const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
      return Math.ceil(((t - y0) / 864e5 + 1) / 7);
    },
    month: s => s.slice(0, 7),
    DAYS: ['mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag', 'søndag'],
    DAYS_S: ['Ma', 'Ti', 'On', 'To', 'Fr', 'Lø', 'Sø'],
    MONTHS: ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'],
    pretty: s => { const d = parse(s); return D.DAYS[D.dow(s)] + ' ' + d.getDate() + '. ' + D.MONTHS[d.getMonth()]; },
    short: s => { const d = parse(s); return d.getDate() + '. ' + D.MONTHS[d.getMonth()].slice(0, 3); },
    rel: s => {
      const n = D.diff(s, D.today());
      if (n === 0) return 'i dag'; if (n === 1) return 'i går'; if (n < 7 && n > 1) return 'for ' + n + ' dager siden';
      return D.short(s);
    },
  };

  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

  function fresh() {
    const t = D.today();
    return {
      v: 1, onboarded: false, created: t,
      profile: {
        name: '', weeklyGoal: 4, runGoal: 1, dbStep: 2.5, theme: 'auto', calm: false, sound: true, haptics: true,
        targetWeight: null, homeEquip: 'db', incline: true, homeShort: true,
      },
      run: { speed: 10.0, walk: 6.0, reps: 4, work: 4, rest: 3, warm: 5, cool: 4 },
      workouts: [], weights: [],
      habits: [
        { id: 'vann', n: 'Drikke nok vann', on: true },
        { id: 'gaa', n: 'Gå en tur ute', on: true },
        { id: 'frukt', n: 'Frukt eller grønt til måltidene', on: true },
        { id: 'sove', n: 'I seng før kl. 23', on: true },
      ],
      habitLog: {},
      choices: [
        { id: 'snacks', n: 'Droppet usunn snacks', max: 3 },
        { id: 'kveld', n: 'Ingen sen kveldsmat', max: 1 },
        { id: 'brus', n: 'Vann i stedet for brus', max: 2 },
      ],
      choiceLog: [],
      house: {
        setup: false, rooms: [], routines: DATA.ROUTINES.map(n => ({ id: uid(), n })),
        routineLog: {}, extraLog: {}, cleanLog: {}, maintLog: {}, weekPlan: {}, extraStart: D.weekStart(t),
      },
      ledger: [], badges: {}, peaksSeen: 0, programs: [], sugSeed: 0, lastVisit: t,
    };
  }

  // Slår sammen lagrede data med standardverdier, slik at nye felt alltid finnes.
  function merge(base, saved) {
    if (Array.isArray(base) || saved == null || typeof base !== 'object') return saved == null ? base : saved;
    const o = Object.assign({}, base);
    for (const k in saved) o[k] = (k in base && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) ? merge(base[k], saved[k]) : saved[k];
    return o;
  }

  let S;
  try { S = merge(fresh(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); } catch (e) { S = fresh(); }

  let timer = 0;
  function save(now) {
    clearTimeout(timer);
    const w = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn('Kunne ikke lagre', e); } };
    if (now) w(); else timer = setTimeout(w, 120);
  }
  window.addEventListener('pagehide', () => save(true));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') save(true); });

  // ---------- høydemeter ----------
  function award(k, hm, ref, label) {
    if (!hm) return 0;
    S.ledger.push({ id: uid(), d: D.today(), ts: Date.now(), k, hm, ref: ref || null, label: label || '' });
    save();
    return hm;
  }
  function revoke(ref) {
    if (!ref) return 0; let n = 0;
    S.ledger = S.ledger.filter(e => { if (e.ref === ref) { n += e.hm; return false; } return true; });
    save(); return n;
  }
  const totalHm = () => S.ledger.reduce((a, e) => a + e.hm, 0);
  const hmOn = d => S.ledger.filter(e => e.d === d).reduce((a, e) => a + e.hm, 0);

  function level(total) {
    const P = DATA.PEAKS; let left = total; let i = 0;
    while (i < P.length && left >= P[i].m) { left -= P[i].m; i++; }
    if (i < P.length) return { done: i, idx: i, peak: P[i], into: left, need: P[i].m, lap: 0 };
    const last = P[P.length - 1]; const lap = Math.floor(left / last.m) + 1;
    return { done: P.length, idx: P.length - 1, peak: last, into: left % last.m, need: last.m, lap };
  }

  function exportJson() { return JSON.stringify(S, null, 1); }
  function importJson(txt) {
    const o = JSON.parse(txt); if (!o || typeof o !== 'object' || !o.profile) throw new Error('Filen ser ikke ut som en Driv-sikkerhetskopi.');
    S = merge(fresh(), o); window.Store.S = S; save(true);
  }
  function reset() { S = fresh(); window.Store.S = S; save(true); }

  window.D = D; window.uid = uid;
  window.Store = { get S() { return S; }, set S(v) { S = v; }, save, award, revoke, totalHm, hmOn, level, exportJson, importJson, reset, fresh };
})();
