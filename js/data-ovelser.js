/* Driv – øvelsesbibliotek, programmer og figurstillinger.
   Muskelgrupper: bryst, rygg, skuldre, armer, bein, bakside, kjerne.
   req: bw = kroppsvekt, db = manualer, bench = manualer + benk, gym = treningssenter. */
(function () {
  const G = 89.5; // ankelhøyde når foten står på gulvet
  const stand = (x = 58) => ({ h: [x, 49.5], t: 180 });

  const GROUPS = {
    bryst: 'Bryst', rygg: 'Rygg', skuldre: 'Skuldre', armer: 'Armer',
    bein: 'Bein', bakside: 'Sete og bakside', kjerne: 'Kjerne',
  };

  const EX = {
    // ---------------- Senter / stang ----------------
    squat: {
      n: 'Knebøy', g: ['bein'], g2: ['bakside', 'kjerne'], req: 'gym', load: 'bb', kind: 'reps',
      reps: [8, 10], sets: 3, step: 2.5, rest: 120, start: 30,
      cues: ['Stanga hviler på øvre del av ryggen', 'Knærne følger tærne, sett deg ned og bak', 'Press opp gjennom hele foten'],
      fig: {
        props: [{ k: 'bar', r: 7.5 }],
        poses: [
          { h: [58, 49.5], t: 180, a1: { p: [52, 23], b: 1 }, l1: { p: [60, G] } },
          { h: [46, 66], t: 140, a1: { p: [60.5, 46], b: 1 }, l1: { p: [60, G] } },
        ],
      },
    },
    bench: {
      n: 'Benkpress', g: ['bryst'], g2: ['armer', 'skuldre'], req: 'gym', load: 'bb', kind: 'reps',
      reps: [5, 8], sets: 3, step: 2.5, rest: 120, start: 40,
      cues: ['Skulderbladene samlet og nede', 'Senk stanga kontrollert til nedre del av brystet', 'Føttene i gulvet, press rett opp'],
      fig: {
        shadowX: 50,
        props: [{ k: 'bench', x1: 14, x2: 76, y: 66 }, { k: 'bar' }],
        poses: [
          { h: [60, 62.5], t: -90, a1: { p: [35, 35], b: -1 }, l1: { p: [84, G] } },
          { h: [60, 62.5], t: -90, a1: { p: [38, 54], b: -1 }, l1: { p: [84, G] } },
        ],
      },
    },
    incline: {
      n: 'Skråbenkpress', g: ['bryst'], g2: ['skuldre', 'armer'], req: 'gym', load: 'bb', kind: 'reps',
      reps: [5, 8], sets: 3, step: 2.5, rest: 120, start: 35,
      cues: ['Benken på 30–45 grader', 'Senk stanga mot øvre del av brystet', 'Albuene litt inn mot kroppen'],
      fig: {
        shadowX: 55,
        props: [{ k: 'incline', pts: [[55, 66], [76, 66], [76, 70], [57, 70], [24, 45], [27, 41]], legs: 'M70 70 L70 92 M44 58 L40 92' }, { k: 'bar' }],
        poses: [
          { h: [60, 63.5], t: 232, a1: { p: [41, 17.5], b: -1 }, l1: { p: [84, G] } },
          { h: [60, 63.5], t: 232, a1: { p: [45, 39], b: -1 }, l1: { p: [84, G] } },
        ],
      },
    },
    deadlift: {
      n: 'Markløft', g: ['bakside'], g2: ['rygg', 'bein', 'kjerne'], req: 'gym', load: 'bb', kind: 'reps',
      reps: [6, 10], sets: 3, step: 5, rest: 150, start: 50,
      cues: ['Stanga tett inntil leggene', 'Rett rygg, brystet fram', 'Skyv gulvet bort og lås hoftene i toppen'],
      fig: {
        props: [{ k: 'bar', r: 9 }],
        poses: [
          { h: [44, 62], t: 108, a1: { p: [66, 83], b: -1 }, l1: { p: [62, G] } },
          { h: [57, 49.5], t: 180, a1: { p: [59.5, 50], b: -1 }, l1: { p: [62, G] } },
        ],
      },
    },
    dl_press: {
      n: 'Markløft + skulderpress', g: ['bakside', 'skuldre'], g2: ['rygg', 'bein', 'armer'], req: 'gym', load: 'bb', kind: 'reps',
      reps: [5, 7], sets: 3, step: 2.5, rest: 150, start: 30,
      cues: ['Løft stanga til hoftene med rett rygg', 'Ta den opp til skuldrene', 'Press rett over hodet, stram mage og sete'],
      fig: {
        dur: 4200,
        props: [{ k: 'bar', r: 9 }],
        poses: [
          { h: [44, 62], t: 108, a1: { p: [66, 83], b: -1 }, l1: { p: [62, G] } },
          { h: [57, 49.5], t: 180, a1: { p: [59.5, 50], b: -1 }, l1: { p: [62, G] } },
          { h: [57, 49.5], t: 180, a1: { p: [63, 19.5], b: -1 }, l1: { p: [62, G] } },
          { h: [57, 49.5], t: 180, a1: { p: [59, -6.5], b: -1 }, l1: { p: [62, G] } },
        ],
      },
    },
    row_machine: {
      n: 'Roing i maskin', g: ['rygg'], g2: ['armer'], req: 'gym', load: 'machine', kind: 'reps',
      reps: [5, 10], sets: 3, step: 2.5, rest: 90, start: 30,
      cues: ['Sitt høyt med rett rygg', 'Trekk håndtaket mot magen', 'Klem skulderbladene sammen'],
      fig: {
        shadowX: 55,
        props: [{ k: 'seat', x: 28, y: 73, w: 24, h: 5 }, { k: 'machine', d: 'M38 78 L38 92 M86 62 L90 90 M98 24 L98 92 M90 92 L106 92 M98 56 L92 56' }, { k: 'cable', to: [92, 56] }, { k: 'handle' }],
        poses: [
          { h: [40, 70], t: 158, a1: { p: [77, 55], b: -1 }, l1: { p: [80, 74], b: 1, ft: 180 } },
          { h: [40, 70], t: 186, a1: { p: [55, 58], b: -1 }, l1: { p: [80, 74], b: 1, ft: 180 } },
        ],
      },
    },
    lat_pulldown: {
      n: 'Nedtrekk', g: ['rygg'], g2: ['armer'], req: 'gym', load: 'machine', kind: 'reps',
      reps: [8, 12], sets: 3, step: 2.5, rest: 90, start: 30,
      cues: ['Bredt grep, brystet opp', 'Trekk stanga ned mot øvre del av brystet', 'Slipp kontrollert opp igjen'],
      fig: {
        props: [{ k: 'seat', x: 46, y: 60, w: 28, h: 5 }, { k: 'wbar' }, { k: 'cable', to: [60, -30] }],
        poses: [
          { front: true, h: [60, 58], a1: { p: [83, 2], b: -1 }, l1: { u: 14, l: -6 } },
          { front: true, h: [60, 58], a1: { p: [82, 26], b: -1 }, l1: { u: 14, l: -6 } },
        ],
      },
    },
    pullup: {
      n: 'Pull-ups', g: ['rygg'], g2: ['armer'], req: 'gym', load: 'bw', kind: 'reps',
      reps: [3, 8], sets: 3, rest: 120,
      cues: ['Heng med strake armer, skuldrene aktive', 'Trekk brystet mot stanga', 'Bruk strikk eller maskin hvis du trenger hjelp'],
      fig: {
        props: [{ k: 'pullbar', x1: 28, x2: 92, y: 6 }],
        poses: [
          { front: true, h: [60, 64], a1: { p: [81, 8], b: -1 }, l1: { u: 3, l: 2 } },
          { front: true, h: [60, 42], a1: { p: [81, 8], b: -1 }, l1: { u: 3, l: 2 } },
        ],
      },
    },
    dips: {
      n: 'Dips', g: ['armer'], g2: ['bryst', 'skuldre'], req: 'gym', load: 'bw', kind: 'reps',
      reps: [8, 12], sets: 2, rest: 90,
      cues: ['Start med strake armer', 'Senk til albuene er omtrent i 90 grader', 'Press opp med triceps'],
      fig: {
        props: [{ k: 'dipbar', x1: 50, x2: 74, y: 46 }],
        poses: [
          { h: [54, 42.7], t: 172, a1: { p: [60, 44], b: -1 }, l1: { u: -4, l: -70 } },
          { h: [50.4, 55.3], t: 160, a1: { p: [60, 44], b: -1 }, l1: { u: -12, l: -78 } },
        ],
      },
    },
    leg_curl: {
      minor: true, n: 'Lårcurl i maskin', g: ['bakside'], req: 'gym', load: 'machine', kind: 'reps',
      reps: [10, 12], sets: 2, step: 2.5, rest: 75, start: 20,
      cues: ['Hoftene ned i benken', 'Bøy knærne og trekk hælene mot setet', 'Senk sakte'],
      fig: {
        shadowX: 52,
        props: [{ k: 'bench', x1: 22, x2: 88, y: 67 }, { k: 'roller', dy: -4 }],
        poses: [
          { h: [46, 63.5], t: 90, nk: 25, a1: { u: 12, l: 40 }, l1: { u: -90, l: -90 } },
          { h: [46, 63.5], t: 90, nk: 25, a1: { u: 12, l: 40 }, l1: { u: -92, l: 158 } },
        ],
      },
    },
    // ---------------- Manualer / benk ----------------
    db_bench: {
      n: 'Brystpress med manualer', g: ['bryst'], g2: ['armer', 'skuldre'], req: 'bench', load: 'db', kind: 'reps',
      reps: [8, 12], sets: 3, step: 2, rest: 90, start: 12,
      cues: ['Ligg med føttene i gulvet', 'Senk manualene til siden av brystet', 'Press opp og litt inn mot hverandre'],
      fig: {
        shadowX: 50,
        props: [{ k: 'bench', x1: 14, x2: 76, y: 66 }, { k: 'db' }],
        poses: [
          { h: [60, 62.5], t: -90, a1: { p: [35, 35], b: -1 }, l1: { p: [84, G] } },
          { h: [60, 62.5], t: -90, a1: { p: [38, 56], b: -1 }, l1: { p: [84, G] } },
        ],
      },
    },
    incline_db: {
      n: 'Skråbenkpress med manualer', g: ['bryst'], g2: ['skuldre', 'armer'], req: 'bench', load: 'db', kind: 'reps',
      reps: [5, 10], sets: 3, step: 2, rest: 90, start: 12,
      cues: ['Benken på skrå (30–45 grader)', 'Manualene ned mot øvre del av brystet', 'Press opp med kontroll'],
      fig: {
        shadowX: 55,
        props: [{ k: 'incline', pts: [[55, 66], [76, 66], [76, 70], [57, 70], [24, 45], [27, 41]], legs: 'M70 70 L70 92 M44 58 L40 92' }, { k: 'db' }],
        poses: [
          { h: [60, 63.5], t: 232, a1: { p: [41, 17.5], b: -1 }, l1: { p: [84, G] } },
          { h: [60, 63.5], t: 232, a1: { p: [45, 41], b: -1 }, l1: { p: [84, G] } },
        ],
      },
    },
    db_row: {
      n: 'Enarms roing', g: ['rygg'], g2: ['armer'], req: 'bench', load: 'db', kind: 'side',
      reps: [8, 12], sets: 3, step: 2, rest: 75, start: 14,
      cues: ['Ett kne og én hånd på benken', 'Trekk manualen mot hofta', 'Hold ryggen rett og stille'],
      fig: {
        shadowX: 52,
        props: [{ k: 'bench', x1: 16, x2: 84, y: 70.5 }, { k: 'db1' }],
        poses: [
          { h: [41, 50.5], t: 93, a1: { p: [69, 77], b: -1 }, a2: { p: [75, 69.5], b: 1 }, l1: { p: [38, G] }, l2: { u: 1, l: -90 } },
          { h: [41, 50.5], t: 93, a1: { p: [58, 57], b: -1 }, a2: { p: [75, 69.5], b: 1 }, l1: { p: [38, G] }, l2: { u: 1, l: -90 } },
        ],
      },
    },
    goblet_squat: {
      n: 'Goblet squat', g: ['bein'], g2: ['bakside', 'kjerne'], req: 'db', load: 'db', kind: 'reps',
      reps: [8, 12], sets: 3, step: 2, rest: 90, start: 14,
      cues: ['Hold manualen inntil brystet', 'Sett deg dypt ned mellom hælene', 'Brystet opp hele veien'],
      fig: {
        props: [{ k: 'dbv' }],
        poses: [
          { h: [58, 49.5], t: 180, a1: { p: [64, 31], b: -1 }, l1: { p: [60, G] } },
          { h: [46, 66], t: 145, a1: { p: [69, 50], b: -1 }, l1: { p: [60, G] } },
        ],
      },
    },
    bw_squat: {
      n: 'Knebøy uten vekt', g: ['bein'], g2: ['bakside'], req: 'bw', load: 'bw', kind: 'reps',
      reps: [12, 20], sets: 3, rest: 60,
      cues: ['Føttene i skulderbreddes avstand', 'Armene fram for balanse', 'Sett deg ned som på en stol'],
      fig: {
        poses: [
          { h: [58, 49.5], t: 180, a1: { u: 6, l: 12 }, l1: { p: [60, G] } },
          { h: [46, 66], t: 145, a1: { u: 92, l: 95 }, l1: { p: [60, G] } },
        ],
      },
    },
    db_rdl: {
      n: 'Rumensk markløft med manualer', g: ['bakside'], g2: ['rygg'], req: 'db', load: 'db', kind: 'reps',
      reps: [8, 12], sets: 3, step: 2, rest: 90, start: 16,
      cues: ['Myke knær, skyv hoftene bakover', 'Manualene glir langs lårene', 'Kjenn strekk bak i lårene, reis deg med setet'],
      fig: {
        props: [{ k: 'db' }],
        poses: [
          { h: [57, 49.5], t: 180, a1: { p: [59, 49], b: -1 }, l1: { p: [60, G] } },
          { h: [47, 53], t: 106, a1: { p: [72, 77], b: -1 }, l1: { p: [60, G] } },
        ],
      },
    },
    split_squat: {
      n: 'Bulgarsk utfall', g: ['bein'], g2: ['bakside'], req: 'bench', load: 'db', kind: 'side',
      reps: [8, 12], sets: 3, step: 2, rest: 75, start: 8,
      cues: ['Bakerste fot hviler på benken', 'Senk deg rett ned', 'Fremre kne over foten, press opp gjennom hælen'],
      fig: {
        shadowX: 50,
        props: [{ k: 'bench', x1: 8, x2: 36, y: 67 }, { k: 'db' }],
        poses: [
          { h: [52, 50], t: 178, a1: { u: 3, l: 3 }, l1: { p: [66, G] }, l2: { p: [30, 63.5], b: 1, ft: -75 } },
          { h: [48, 64], t: 176, a1: { u: 3, l: 3 }, l1: { p: [66, G] }, l2: { p: [30, 63.5], b: 1, ft: -75 } },
        ],
      },
    },
    lunge: {
      n: 'Utfall', g: ['bein'], g2: ['bakside'], req: 'bw', load: 'db', kind: 'side',
      reps: [8, 12], sets: 3, step: 2, rest: 60,
      cues: ['Langt steg fram', 'Bakre kne nesten ned i gulvet', 'Hold manualer for ekstra vekt'],
      fig: {
        poses: [
          { h: [55, 50.5], t: 180, a1: { u: 3, l: 3 }, l1: { p: [72, G] }, l2: { p: [37, 86], b: 1, ft: 55 } },
          { h: [54, 66], t: 180, a1: { u: 3, l: 3 }, l1: { p: [72, G] }, l2: { p: [37, 86], b: 1, ft: 55 } },
        ],
      },
    },
    step_up: {
      n: 'Step-up på benk', g: ['bein'], g2: ['bakside'], req: 'bench', load: 'db', kind: 'side',
      reps: [8, 12], sets: 3, step: 2, rest: 60,
      cues: ['Hele foten på benken', 'Press deg opp med fremre bein', 'Gå kontrollert ned igjen'],
      fig: {
        shadowX: 64,
        props: [{ k: 'box', x1: 62, x2: 92, y: 70 }],
        poses: [
          { h: [52, 54], t: 168, a1: { u: 8, l: 14 }, l1: { p: [72, 67.5] }, l2: { p: [50, G] } },
          { h: [69, 28], t: 180, a1: { u: 2, l: 6 }, l1: { p: [72, 67.5] }, l2: { p: [70, 56], b: 1 } },
        ],
      },
    },
    db_ohp: {
      n: 'Skulderpress med manualer', g: ['skuldre'], g2: ['armer'], req: 'db', load: 'db', kind: 'reps',
      reps: [8, 10], sets: 3, step: 2, rest: 90, start: 10,
      cues: ['Stram mage og sete', 'Manualene starter ved skuldrene', 'Press rett opp over hodet'],
      fig: {
        props: [{ k: 'db' }],
        poses: [
          { h: [58, 49.5], t: 180, a1: { p: [64, 20], b: -1 }, l1: { p: [60, G] } },
          { h: [58, 49.5], t: 180, a1: { p: [60, -6], b: -1 }, l1: { p: [60, G] } },
        ],
      },
    },
    lateral_raise: {
      minor: true, n: 'Sidehev', g: ['skuldre'], req: 'db', load: 'db', kind: 'reps',
      reps: [10, 15], sets: 3, step: 1, rest: 60, start: 5,
      cues: ['Lett vekt, rolig tempo', 'Løft armene ut til siden til skulderhøyde', 'Lett bøy i albuene'],
      fig: {
        props: [{ k: 'db' }],
        poses: [
          { front: true, h: [60, 49.5], a1: { u: 10, l: 12 }, l1: { u: 4, l: 3 } },
          { front: true, h: [60, 49.5], a1: { u: 86, l: 92 }, l1: { u: 4, l: 3 } },
        ],
      },
    },
    db_curl: {
      minor: true, n: 'Bicepscurl', g: ['armer'], req: 'db', load: 'db', kind: 'reps',
      reps: [8, 12], sets: 3, step: 1, rest: 60, start: 8,
      cues: ['Albuene inntil kroppen', 'Bøy armene uten å svinge', 'Senk sakte'],
      fig: {
        props: [{ k: 'db' }],
        poses: [
          { h: [58, 49.5], t: 180, a1: { u: 2, l: 4 }, l1: { p: [60, G] } },
          { h: [58, 49.5], t: 180, a1: { u: -4, l: 148 }, l1: { p: [60, G] } },
        ],
      },
    },
    ohe: {
      minor: true, n: 'Fransk press over hodet', g: ['armer'], req: 'db', load: 'db', kind: 'reps',
      reps: [10, 12], sets: 3, step: 1, rest: 60, start: 10,
      cues: ['Hold én manual med begge hender', 'Senk den bak hodet', 'Strekk armene rett opp, albuene peker fram'],
      fig: {
        props: [{ k: 'db1' }],
        poses: [
          { h: [58, 49.5], t: 180, a1: { u: 168, l: -45 }, l1: { p: [60, G] } },
          { h: [58, 49.5], t: 180, a1: { u: 172, l: 176 }, l1: { p: [60, G] } },
        ],
      },
    },
    hip_thrust: {
      n: 'Hip thrust', g: ['bakside'], g2: ['bein'], req: 'bench', load: 'db', kind: 'reps',
      reps: [10, 15], sets: 3, step: 2, rest: 75, start: 16,
      cues: ['Skulderbladene mot benken', 'Manualen på hofta', 'Løft hoftene til kroppen er rett, klem setet'],
      fig: {
        shadowX: 45,
        props: [{ k: 'bench', x1: 4, x2: 30, y: 61 }, { k: 'hipdb' }],
        poses: [
          { h: [50, 77], t: -131, a1: { p: [52, 71], b: 1 }, l1: { p: [74, G] } },
          { h: [56, 57.5], t: -90, a1: { p: [57, 52], b: 1 }, l1: { p: [74, G] } },
        ],
      },
    },
    bench_dips: {
      minor: true, n: 'Benkdips', g: ['armer'], g2: ['skuldre'], req: 'bench', load: 'bw', kind: 'reps',
      reps: [10, 15], sets: 3, rest: 60,
      cues: ['Hendene på kanten av benken', 'Senk hoftene rett ned', 'Press opp med baksiden av armene'],
      fig: {
        shadowX: 50,
        props: [{ k: 'bench', x1: 14, x2: 46, y: 62 }],
        poses: [
          { h: [48, 61], t: 179, a1: { p: [45, 60.5], b: -1 }, l1: { p: [74, G] } },
          { h: [49, 75], t: 176, a1: { p: [45, 60.5], b: -1 }, l1: { p: [74, G] } },
        ],
      },
    },
    // ---------------- Kroppsvekt ----------------
    pushup: {
      n: 'Armhevinger', g: ['bryst'], g2: ['armer', 'skuldre', 'kjerne'], req: 'bw', load: 'bw', kind: 'reps',
      reps: [8, 15], sets: 3, rest: 60,
      cues: ['Kroppen rett som en planke', 'Senk brystet mot gulvet', 'På knærne er helt greit'],
      fig: {
        shadowX: 48,
        props: [{ k: 'mat', x1: 4, x2: 92 }],
        poses: [
          { h: [50, 74], t: 114, a1: { p: [76, 89.5], b: -1 }, l1: { p: [12, 86.5] } },
          { h: [51, 84], t: 98, a1: { p: [76, 89.5], b: -1 }, l1: { p: [12, 86.5] } },
        ],
      },
    },
    pike_pushup: {
      n: 'Pike push-up', g: ['skuldre'], g2: ['armer'], req: 'bw', load: 'bw', kind: 'reps',
      reps: [6, 12], sets: 3, rest: 60,
      cues: ['Hoftene høyt, kroppen som en omvendt V', 'Senk hodet mot gulvet foran hendene', 'Press opp med skuldrene'],
      fig: {
        shadowX: 52,
        props: [{ k: 'mat', x1: 16, x2: 92 }],
        poses: [
          { h: [50, 52], t: 58, nk: -20, a1: { p: [77, 89.5], b: -1 }, l1: { p: [30, 87] } },
          { h: [50, 53], t: 45, nk: -10, a1: { p: [77, 89.5], b: -1 }, l1: { p: [30, 87] } },
        ],
      },
    },
    plank: {
      n: 'Planke', g: ['kjerne'], req: 'bw', load: 'bw', kind: 'time',
      reps: [30, 60], sets: 3, rest: 45,
      cues: ['Albuene under skuldrene', 'Rett linje fra hode til hæl', 'Pust rolig og stram magen'],
      fig: {
        dur: 3600, shadowX: 48,
        props: [{ k: 'mat', x1: 4, x2: 96 }],
        poses: [
          { h: [48.5, 79.2], t: 101, a1: { u: 0, l: 90 }, l1: { p: [10, 87] } },
          { h: [48.5, 78.2], t: 100, a1: { u: 0, l: 90 }, l1: { p: [10, 87] } },
        ],
      },
    },
    glute_bridge: {
      n: 'Seteløft', g: ['bakside'], req: 'bw', load: 'bw', kind: 'reps',
      reps: [12, 20], sets: 3, rest: 45,
      cues: ['Ligg på ryggen med bøyde knær', 'Løft hoftene og klem setet', 'Senk rolig ned'],
      fig: {
        shadowX: 46,
        props: [{ k: 'mat', x1: 4, x2: 92 }],
        poses: [
          { h: [52, 85.5], t: -88, a1: { u: 92, l: 90 }, l1: { p: [72, G] } },
          { h: [51, 72], t: -60, a1: { u: 98, l: 92 }, l1: { p: [72, G] } },
        ],
      },
    },
    deadbug: {
      n: 'Dead bug', g: ['kjerne'], req: 'bw', load: 'bw', kind: 'side',
      reps: [8, 12], sets: 3, rest: 45,
      cues: ['Korsryggen presset mot gulvet', 'Strekk motsatt arm og bein sakte ut', 'Pust ut når du strekker'],
      fig: {
        shadowX: 44,
        props: [{ k: 'mat', x1: 0, x2: 96 }],
        poses: [
          { h: [56, 85.5], t: -90, a1: { u: 180, l: 180 }, a2: { u: 178, l: 178 }, l1: { u: 178, l: 90 }, l2: { u: 176, l: 90 } },
          { h: [56, 85.5], t: -90, a1: { u: -108, l: -104 }, a2: { u: 178, l: 178 }, l1: { u: 96, l: 94 }, l2: { u: 176, l: 90 } },
        ],
      },
    },
    superman: {
      n: 'Superman', g: ['rygg'], g2: ['bakside'], req: 'bw', load: 'bw', kind: 'reps',
      reps: [10, 15], sets: 3, rest: 45,
      cues: ['Ligg på magen med armene fram', 'Løft armer, bryst og bein samtidig', 'Hold et sekund på toppen'],
      fig: {
        shadowX: 50,
        props: [{ k: 'mat', x1: 0, x2: 104 }],
        poses: [
          { h: [44, 86], t: 90, nk: 8, a1: { u: 93, l: 91 }, l1: { u: -90, l: -90 } },
          { h: [44, 86], t: 78, nk: -4, a1: { u: 104, l: 106 }, l1: { u: -97, l: -100 } },
        ],
      },
    },
    mountain_climber: {
      n: 'Fjellklatrer', g: ['kjerne'], g2: ['bein'], req: 'bw', load: 'bw', kind: 'time',
      reps: [20, 40], sets: 3, rest: 45,
      cues: ['Start i armhevingsstilling', 'Dra knærne vekselvis mot brystet', 'Hold hoftene lave'],
      fig: {
        dur: 1500, loop: true, shadowX: 48,
        props: [{ k: 'mat', x1: 4, x2: 92 }],
        poses: [
          { h: [50, 74], t: 114, a1: { p: [76, 89.5], b: -1 }, l1: { p: [14, 86.5] }, l2: { p: [11, 86.5] } },
          { h: [51, 73], t: 112, a1: { p: [76, 89.5], b: -1 }, l1: { p: [50, 85], b: 1 }, l2: { p: [11, 86.5] } },
          { h: [50, 74], t: 114, a1: { p: [76, 89.5], b: -1 }, l1: { p: [14, 86.5] }, l2: { p: [11, 86.5] } },
          { h: [51, 73], t: 112, a1: { p: [76, 89.5], b: -1 }, l1: { p: [14, 86.5] }, l2: { p: [47, 85], b: 1 } },
        ],
      },
    },
    russian_twist: {
      n: 'Russiske twists', g: ['kjerne'], req: 'bw', load: 'bw', kind: 'side',
      reps: [15, 20], sets: 3, rest: 45,
      cues: ['Len deg litt bakover med rett rygg', 'Vri overkroppen fra side til side', 'Føttene i gulvet eller løftet'],
      fig: {
        dur: 2000, shadowX: 56,
        props: [{ k: 'mat', x1: 20, x2: 100 }],
        poses: [
          { h: [50, 85], t: 205, a1: { p: [60, 76], b: -1 }, l1: { u: 120, l: 55 } },
          { h: [50, 85], t: 207, a1: { p: [48, 64], b: -1 }, l1: { u: 120, l: 55 } },
        ],
      },
    },
    calf_raise: {
      minor: true, n: 'Tåhev', g: ['bein'], req: 'bw', load: 'bw', kind: 'reps',
      reps: [12, 15], sets: 2, rest: 45,
      cues: ['Stå på tærne så høyt du kan', 'Hold et øyeblikk i toppen', 'Senk hælene sakte, gjerne fra en trappekant'],
      fig: {
        dur: 2000,
        poses: [
          { h: [58, 49.5], t: 180, a1: { u: 3, l: 3 }, l1: { u: 0, l: 0, ft: 90 } },
          { h: [58, 44.5], t: 180, a1: { u: 3, l: 3 }, l1: { u: 0, l: 0, ft: 38 } },
        ],
      },
    },
    // ---------------- Kondisjon ----------------
    intervals: {
      n: 'Intervaller på mølle', g: [], req: 'gym', load: 'cardio', kind: 'cardio', rest: 180,
      cues: ['Løp hardt i fire minutter', 'Gå rolig mellom dragene', 'Siste drag skal kjennes tungt, men gjennomførbart'],
      fig: {
        dur: 760, loop: true,
        props: [{ k: 'tread', x1: 26, x2: 92 }],
        poses: [
          { h: [58, 48], t: 168, a1: { u: -40, l: 45 }, a2: { u: 38, l: 125 }, l1: { u: 32, l: 8 }, l2: { u: -26, l: -78 } },
          { h: [58, 45], t: 168, a1: { u: 0, l: 85 }, a2: { u: 0, l: 85 }, l1: { u: 4, l: -12 }, l2: { u: 42, l: -40 } },
          { h: [58, 48], t: 168, a1: { u: 38, l: 125 }, a2: { u: -40, l: 45 }, l1: { u: -26, l: -78 }, l2: { u: 32, l: 8 } },
          { h: [58, 45], t: 168, a1: { u: 0, l: 85 }, a2: { u: 0, l: 85 }, l1: { u: 42, l: -40 }, l2: { u: 4, l: -12 } },
        ],
      },
    },
  };

  // Figur for gåing (brukes i intervallklokka)
  const WALK = {
    dur: 1300, loop: true,
    poses: [
      { h: [58, 49.5], t: 178, a1: { u: -20, l: -5 }, a2: { u: 18, l: 30 }, l1: { u: 20, l: 10 }, l2: { u: -16, l: -30 } },
      { h: [58, 48.5], t: 178, a1: { u: 0, l: 10 }, a2: { u: 0, l: 10 }, l1: { u: 0, l: 0 }, l2: { u: 12, l: -18 } },
      { h: [58, 49.5], t: 178, a1: { u: 18, l: 30 }, a2: { u: -20, l: -5 }, l1: { u: -16, l: -30 }, l2: { u: 20, l: 10 } },
      { h: [58, 48.5], t: 178, a1: { u: 0, l: 10 }, a2: { u: 0, l: 10 }, l1: { u: 12, l: -18 }, l2: { u: 0, l: 0 } },
    ],
  };
  const RUN = { dur: 700, loop: true, poses: EX.intervals.fig.poses };


  // ---------------- Utvidet bibliotek ----------------
  // fig: 'annenId' gjenbruker figuren til en annen øvelse (props kan byttes ut).
  const MORE = {
    // Senter
    front_squat: {
      n: 'Frontknebøy', g: ['bein'], g2: ['kjerne'], req: 'gym', load: 'bb', kind: 'reps', reps: [6, 10], sets: 3, step: 2.5, rest: 120, start: 30,
      cues: ['Stanga hviler foran på skuldrene, albuene høyt', 'Sitt rett ned med oppreist overkropp', 'Press opp gjennom hele foten'],
      fig: { props: [{ k: 'bar', r: 7.5 }], poses: [
        { h: [58, 49.5], t: 180, a1: { p: [63, 22], b: -1 }, l1: { p: [60, G] } },
        { h: [47, 66], t: 150, a1: { p: [66, 41], b: -1 }, l1: { p: [60, G] } }] },
    },
    leg_press: {
      n: 'Beinpress', g: ['bein'], g2: ['bakside'], req: 'gym', load: 'machine', kind: 'reps', reps: [8, 12], sets: 3, step: 5, rest: 90, start: 60,
      cues: ['Hele ryggen mot ryggstøtten', 'Senk platen til knærne er omtrent i 90 grader', 'Press opp uten å låse knærne helt'],
      fig: { shadowX: 52, props: [{ k: 'incline', pts: [[52, 77], [28, 44], [24, 47], [48, 80]], legs: 'M44 80 L44 92 M30 60 L26 92' }, { k: 'machine', d: 'M66 64 L98 30 M72 70 L104 36' }, { k: 'sled' }],
        poses: [
          { h: [50, 73], t: 215, a1: { u: 25, l: 70 }, l1: { p: [72, 55], b: 1 } },
          { h: [50, 73], t: 215, a1: { u: 25, l: 70 }, l1: { p: [80, 47], b: 1 } }] },
    },
    leg_ext: {
      minor: true, n: 'Kneekstensjon i maskin', g: ['bein'], req: 'gym', load: 'machine', kind: 'reps', reps: [10, 15], sets: 3, step: 2.5, rest: 60, start: 20,
      cues: ['Sitt godt bak i setet', 'Strekk beina til de er nesten rette', 'Senk sakte tilbake'],
      fig: { shadowX: 56, props: [{ k: 'seat', x: 36, y: 64.5, w: 34, h: 5 }, { k: 'incline', pts: [[36, 64], [34, 30], [39, 30], [41, 64]] }, { k: 'machine', d: 'M50 70 L50 92' }, { k: 'roller', dx: 2, dy: -3 }],
        poses: [
          { h: [50, 62], t: 178, a1: { u: 12, l: 40 }, l1: { u: 90, l: 4 } },
          { h: [50, 62], t: 178, a1: { u: 12, l: 40 }, l1: { u: 90, l: 82 } }] },
    },
    rdl_bb: { n: 'Rumensk markløft med stang', g: ['bakside'], g2: ['rygg'], req: 'gym', load: 'bb', kind: 'reps', reps: [6, 10], sets: 3, step: 2.5, rest: 120, start: 40,
      cues: ['Myke knær, skyv hoftene bakover', 'Stanga glir tett langs lårene', 'Reis deg ved å skyve hoftene fram'], fig: 'db_rdl', props: [{ k: 'bar', r: 8 }] },
    ohp_bb: { n: 'Stående skulderpress med stang', g: ['skuldre'], g2: ['armer', 'kjerne'], req: 'gym', load: 'bb', kind: 'reps', reps: [5, 8], sets: 3, step: 2.5, rest: 120, start: 25,
      cues: ['Stram mage og sete', 'Press stanga rett opp forbi ansiktet', 'Lås armene over hodet'], fig: 'db_ohp', props: [{ k: 'bar', r: 7 }] },
    bb_row: {
      n: 'Stangroing', g: ['rygg'], g2: ['armer', 'bakside'], req: 'gym', load: 'bb', kind: 'reps', reps: [6, 10], sets: 3, step: 2.5, rest: 90, start: 30,
      cues: ['Len deg fram med rett rygg', 'Trekk stanga mot navlen', 'Senk kontrollert'],
      fig: { props: [{ k: 'bar', r: 7.5 }], poses: [
        { h: [47, 53], t: 112, a1: { p: [72, 70], b: -1 }, l1: { p: [60, G] } },
        { h: [47, 53], t: 112, a1: { p: [60, 56], b: -1 }, l1: { p: [60, G] } }] },
    },
    cable_row: { n: 'Sittende kabelroing', g: ['rygg'], g2: ['armer'], req: 'gym', load: 'machine', kind: 'reps', reps: [8, 12], sets: 3, step: 2.5, rest: 75, start: 30,
      cues: ['Sitt høyt med rett rygg', 'Trekk håndtaket inn mot magen', 'Slipp sakte fram uten å runde ryggen'], fig: 'row_machine' },
    face_pull: {
      minor: true, n: 'Face pull', g: ['skuldre'], g2: ['rygg'], req: 'gym', load: 'machine', kind: 'reps', reps: [12, 15], sets: 3, step: 2.5, rest: 60, start: 15,
      cues: ['Tauet i øyehøyde', 'Trekk mot ansiktet med albuene høyt', 'Klem skulderbladene sammen'],
      fig: { props: [{ k: 'machine', d: 'M104 -6 L104 92 M98 92 L110 92' }, { k: 'cable', to: [104, 20] }, { k: 'handle' }],
        poses: [
          { h: [57, 49.5], t: 183, a1: { p: [86, 21], b: 1 }, l1: { p: [60, G] } },
          { h: [56, 49.5], t: 186, a1: { p: [66, 13], b: 1 }, l1: { p: [60, G] } }] },
    },
    tri_pushdown: {
      minor: true, n: 'Triceps i kabel', g: ['armer'], req: 'gym', load: 'machine', kind: 'reps', reps: [10, 15], sets: 3, step: 2.5, rest: 60, start: 15,
      cues: ['Albuene inntil kroppen', 'Press håndtaket ned til armene er strake', 'La det gå sakte opp'],
      fig: { props: [{ k: 'machine', d: 'M78 -26 L78 92 M72 92 L84 92' }, { k: 'cable', to: [77, -22] }, { k: 'handle' }],
        poses: [
          { h: [56, 49.5], t: 176, a1: { u: 8, l: 160 }, l1: { p: [58, G] } },
          { h: [56, 49.5], t: 176, a1: { u: 8, l: 10 }, l1: { p: [58, G] } }] },
    },
    fly_machine: {
      minor: true, n: 'Brystflyes i maskin', g: ['bryst'], req: 'gym', load: 'machine', kind: 'reps', reps: [10, 15], sets: 3, step: 2.5, rest: 60, start: 20,
      cues: ['Rett rygg mot ryggstøtten', 'Før armene sammen foran brystet', 'Kjenn strekk i brystet på vei tilbake'],
      fig: { props: [{ k: 'seat', x: 49, y: 22, w: 22, h: 36 }, { k: 'seat', x: 44, y: 56, w: 32, h: 5 }],
        poses: [
          { front: true, h: [60, 58], a1: { u: 94, l: 176 }, l1: { u: 14, l: -6 } },
          { front: true, h: [60, 58], a1: { u: 40, l: 172 }, l1: { u: 14, l: -6 } }] },
    },
    chin_up: { n: 'Chin-ups (underhåndsgrep)', g: ['rygg'], g2: ['armer'], req: 'gym', load: 'bw', kind: 'reps', reps: [3, 8], sets: 3, rest: 120,
      cues: ['Grip stanga med håndflatene mot deg', 'Trekk brystet opp mot stanga', 'Senk deg helt ned med kontroll'], fig: 'pullup' },
    assisted_pullup: { n: 'Assistert pull-up', g: ['rygg'], g2: ['armer'], req: 'gym', load: 'machine', kind: 'reps', reps: [6, 10], sets: 3, step: 5, rest: 90, start: 30,
      cues: ['Mer motvekt gir mer hjelp', 'Trekk brystet mot stanga', 'Trapp ned hjelpen etter hvert'], fig: 'pullup' },
    knee_raise: {
      n: 'Kneløft i stang', g: ['kjerne'], req: 'gym', load: 'bw', kind: 'reps', reps: [8, 15], sets: 3, rest: 60,
      cues: ['Heng med aktive skuldre', 'Løft knærne mot brystet', 'Senk rolig uten å svinge'],
      fig: { props: [{ k: 'pullbar', x1: 42, x2: 84, y: 5 }], poses: [
        { h: [60, 58], t: 180, a1: { p: [62, 5.5], b: -1 }, l1: { u: 2, l: 2 } },
        { h: [60, 57], t: 186, a1: { p: [62, 5.5], b: -1 }, l1: { u: 96, l: 8 } }] },
    },
    back_ext: {
      n: 'Rygghev i benk', g: ['rygg'], g2: ['bakside'], req: 'gym', load: 'bw', kind: 'reps', reps: [10, 15], sets: 3, rest: 60,
      cues: ['Hoftene mot puten', 'Senk overkroppen med rett rygg', 'Løft til kroppen er rett, ikke lenger'],
      fig: { shadowX: 50, props: [{ k: 'incline', pts: [[47, 66], [58, 54], [62, 58], [51, 70]], legs: 'M55 64 L46 92 M22 90 L34 80' }],
        poses: [
          { h: [52, 60], t: 42, nk: -10, a1: { u: 30, l: 60 }, l1: { p: [30, 84], b: 1 } },
          { h: [52, 60], t: 140, a1: { u: 115, l: 70 }, l1: { p: [30, 84], b: 1 } }] },
    },
    close_grip_bench: { n: 'Smal benkpress', g: ['armer'], g2: ['bryst', 'skuldre'], req: 'gym', load: 'bb', kind: 'reps', reps: [6, 10], sets: 3, step: 2.5, rest: 90, start: 35,
      cues: ['Grep litt smalere enn skulderbredde', 'Albuene inntil kroppen', 'Press opp med triceps'], fig: 'bench' },
    sumo_deadlift: { n: 'Sumo markløft', g: ['bakside'], g2: ['bein', 'rygg'], req: 'gym', load: 'bb', kind: 'reps', reps: [5, 8], sets: 3, step: 5, rest: 150, start: 50,
      cues: ['Bred fotstilling, tærne litt ut', 'Grip innenfor knærne', 'Skyv knærne ut og reis deg'], fig: 'deadlift' },
    // Manualer og benk
    db_bent_row: { n: 'Foroverbøyd roing med manualer', g: ['rygg'], g2: ['armer'], req: 'db', load: 'db', kind: 'reps', reps: [8, 12], sets: 3, step: 2, rest: 75, start: 12,
      cues: ['Len deg fram med rett rygg', 'Trekk begge manualene mot hoftene', 'Senk kontrollert'], fig: 'bb_row', props: [{ k: 'db' }] },
    db_pullover: {
      n: 'Pullover', g: ['rygg'], g2: ['bryst'], req: 'bench', load: 'db', kind: 'reps', reps: [10, 12], sets: 3, step: 2, rest: 60, start: 12,
      cues: ['Hold én manual med begge hender over brystet', 'Senk den bak hodet med lett bøy i armene', 'Før den tilbake over brystet'],
      fig: { shadowX: 50, props: [{ k: 'bench', x1: 14, x2: 76, y: 66 }, { k: 'db1' }], poses: [
        { h: [60, 62.5], t: -90, a1: { u: 178, l: 176 }, l1: { p: [84, G] } },
        { h: [60, 62.5], t: -90, a1: { u: -84, l: -80 }, l1: { p: [84, G] } }] },
    },
    hammer_curl: { minor: true, n: 'Hammercurl', g: ['armer'], req: 'db', load: 'db', kind: 'reps', reps: [8, 12], sets: 3, step: 1, rest: 60, start: 8,
      cues: ['Tommelen peker opp hele veien', 'Albuene inntil kroppen', 'Senk sakte'], fig: 'db_curl' },
    kickback: {
      minor: true, n: 'Triceps kickback', g: ['armer'], req: 'db', load: 'db', kind: 'reps', reps: [10, 15], sets: 3, step: 1, rest: 60, start: 5,
      cues: ['Len deg fram med rett rygg', 'Overarmen langs kroppen', 'Strekk armen bakover og klem'],
      fig: { props: [{ k: 'db1' }], poses: [
        { h: [47, 53], t: 112, a1: { u: -70, l: 2 }, a2: { u: 12, l: 20 }, l1: { p: [60, G] } },
        { h: [47, 53], t: 112, a1: { u: -70, l: -72 }, a2: { u: 12, l: 20 }, l1: { p: [60, G] } }] },
    },
    front_raise: {
      minor: true, n: 'Fremhev', g: ['skuldre'], req: 'db', load: 'db', kind: 'reps', reps: [10, 15], sets: 3, step: 1, rest: 60, start: 5,
      cues: ['Lett vekt, stram mage', 'Løft armene rett fram til skulderhøyde', 'Senk sakte'],
      fig: { props: [{ k: 'db' }], poses: [
        { h: [58, 49.5], t: 180, a1: { u: 4, l: 4 }, l1: { p: [60, G] } },
        { h: [58, 49.5], t: 181, a1: { u: 92, l: 92 }, l1: { p: [60, G] } }] },
    },
    arnold_press: { n: 'Arnoldpress', g: ['skuldre'], g2: ['armer'], req: 'db', load: 'db', kind: 'reps', reps: [8, 12], sets: 3, step: 2, rest: 75, start: 8,
      cues: ['Start med håndflatene mot deg foran ansiktet', 'Vri hendene utover mens du presser opp', 'Vri tilbake på vei ned'], fig: 'db_ohp' },
    db_squat: {
      n: 'Knebøy med manualer', g: ['bein'], g2: ['bakside'], req: 'db', load: 'db', kind: 'reps', reps: [8, 12], sets: 3, step: 2, rest: 90, start: 12,
      cues: ['Manualene henger ved siden av kroppen', 'Sett deg ned og bak', 'Brystet opp, press opp gjennom hælene'],
      fig: { props: [{ k: 'db' }], poses: [
        { h: [58, 49.5], t: 180, a1: { u: 3, l: 3 }, l1: { p: [60, G] } },
        { h: [46, 66], t: 145, a1: { u: 6, l: 6 }, l1: { p: [60, G] } }] },
    },
    single_leg_rdl: {
      n: 'Ettbeins markløft', g: ['bakside'], g2: ['kjerne'], req: 'db', load: 'db', kind: 'side', reps: [8, 12], sets: 3, step: 2, rest: 60, start: 8,
      cues: ['Stå på ett bein med mykt kne', 'Len deg fram mens bakre bein går opp', 'Hold hoftene rett mot gulvet'],
      fig: { props: [{ k: 'db1' }], poses: [
        { h: [58, 49.5], t: 180, a1: { u: 3, l: 3 }, l1: { p: [60, G] }, l2: { u: -4, l: -6 } },
        { h: [54, 50], t: 100, a1: { u: 4, l: 4 }, l1: { p: [60, G] }, l2: { u: -80, l: -82 } }] },
    },
    incline_pushup: {
      n: 'Armhevinger med hendene på benk', g: ['bryst'], g2: ['armer', 'kjerne'], req: 'bench', load: 'bw', kind: 'reps', reps: [8, 15], sets: 3, rest: 60,
      cues: ['Hendene på kanten av benken', 'Kroppen rett fra hode til hæl', 'Senk brystet mot benken'],
      fig: { shadowX: 56, props: [{ k: 'bench', x1: 70, x2: 100, y: 66 }], poses: [
        { h: [55.8, 57.4], t: 137, a1: { p: [79, 65], b: -1 }, l1: { p: [28.4, 86.5] } },
        { h: [62.9, 66.2], t: 120.5, a1: { p: [79, 65], b: -1 }, l1: { p: [28.4, 86.5] } }] },
    },
    farmer_walk: { n: 'Bondegang', g: ['kjerne'], g2: ['armer'], req: 'db', load: 'db', kind: 'time', reps: [30, 60], sets: 3, step: 2, rest: 60, start: 16,
      cues: ['Tunge manualer i hver hånd', 'Gå med rak rygg og rolige skritt', 'Hold skuldrene nede og stram magen'], fig: 'WALK', props: [{ k: 'db' }] },
    // Kroppsvekt
    crunch: {
      n: 'Situps', g: ['kjerne'], req: 'bw', load: 'bw', kind: 'reps', reps: [12, 20], sets: 3, rest: 45,
      cues: ['Ligg med bøyde knær', 'Rull overkroppen opp mot knærne', 'Senk rolig ned'],
      fig: { shadowX: 46, props: [{ k: 'mat', x1: 4, x2: 92 }], poses: [
        { h: [52, 85.5], t: -90, a1: { u: -150, l: -30 }, l1: { p: [72, G] } },
        { h: [52, 85.5], t: -128, a1: { u: 176, l: 30 }, l1: { p: [72, G] } }] },
    },
    leg_raise: {
      n: 'Beinhev', g: ['kjerne'], req: 'bw', load: 'bw', kind: 'reps', reps: [8, 15], sets: 3, rest: 45,
      cues: ['Ligg på ryggen med armene langs kroppen', 'Løft strake bein opp mot taket', 'Senk sakte uten å svaie i korsryggen'],
      fig: { shadowX: 46, props: [{ k: 'mat', x1: 0, x2: 100 }], poses: [
        { h: [52, 85.5], t: -90, a1: { u: 92, l: 90 }, l1: { u: 95, l: 95 }, l2: { u: 95, l: 95 } },
        { h: [52, 85.5], t: -90, a1: { u: 92, l: 90 }, l1: { u: 172, l: 172 }, l2: { u: 172, l: 172 } }] },
    },
    bird_dog: {
      n: 'Fuglehund', g: ['kjerne'], g2: ['rygg'], req: 'bw', load: 'bw', kind: 'side', reps: [8, 12], sets: 3, rest: 45,
      cues: ['Stå på alle fire', 'Strekk motsatt arm og bein rett ut', 'Hold et øyeblikk, uten å vri hoftene'],
      fig: { shadowX: 50, props: [{ k: 'mat', x1: 6, x2: 100 }], poses: [
        { h: [40, 68], t: 105, a1: { u: 0, l: 0 }, a2: { u: 0, l: 0 }, l1: { u: 0, l: -90 }, l2: { u: 2, l: -88 } },
        { h: [40, 68], t: 102, a1: { u: 96, l: 96 }, a2: { u: 0, l: 0 }, l1: { u: 0, l: -90 }, l2: { u: -94, l: -94 } }] },
    },
    burpee: {
      n: 'Burpees', g: ['kjerne'], g2: ['bein', 'bryst'], req: 'bw', load: 'bw', kind: 'reps', reps: [6, 12], sets: 3, rest: 60,
      cues: ['Sett deg ned og plant hendene', 'Hopp bakover til planke', 'Hopp inn igjen og hopp opp med armene over hodet'],
      fig: { dur: 3400, loop: true, shadowX: 50, poses: [
        { h: [58, 49.5], t: 180, a1: { p: [59.5, 50], b: -1 }, l1: { p: [60, G] } },
        { h: [50, 74], t: 120, a1: { p: [74, 89.5], b: -1 }, l1: { p: [60, G] } },
        { h: [50, 74], t: 114, a1: { p: [76, 89.5], b: -1 }, l1: { p: [12, 86.5] } },
        { h: [50, 74], t: 120, a1: { p: [74, 89.5], b: -1 }, l1: { p: [60, G] } },
        { h: [58, 44], t: 180, a1: { p: [60, -12], b: -1 }, l1: { p: [60, 84] } }] },
    },
    jumping_jack: {
      n: 'Sprellemann', g: ['kjerne'], g2: ['bein'], req: 'bw', load: 'bw', kind: 'time', reps: [30, 45], sets: 3, rest: 30,
      cues: ['Hopp ut med beina og før armene over hodet', 'Hopp sammen igjen', 'Hold et jevnt, raskt tempo'],
      fig: { dur: 1100, poses: [
        { front: true, h: [60, 49.5], a1: { u: 8, l: 6 }, l1: { u: 3, l: 2 } },
        { front: true, h: [60, 47], a1: { u: 158, l: 170 }, l1: { u: 17, l: 14 } }] },
    },
    wall_sit: {
      n: 'Veggsitting', g: ['bein'], req: 'bw', load: 'bw', kind: 'time', reps: [30, 60], sets: 3, rest: 45,
      cues: ['Ryggen mot veggen', 'Lårene vannrett, knærne over anklene', 'Pust rolig og hold'],
      fig: { dur: 3600, props: [{ k: 'machine', d: 'M40 2 L40 92' }], poses: [
        { h: [46, 66], t: 180, a1: { u: 60, l: 88 }, l1: { p: [66, G] } },
        { h: [46, 65.4], t: 180, a1: { u: 60, l: 88 }, l1: { p: [66, G] } }] },
    },
    jump_squat: {
      n: 'Hoppknebøy', g: ['bein'], g2: ['bakside'], req: 'bw', load: 'bw', kind: 'reps', reps: [8, 12], sets: 3, rest: 60,
      cues: ['Sett deg ned i knebøy', 'Eksploder opp og hopp', 'Land mykt og gå rett ned i neste'],
      fig: { dur: 1500, poses: [
        { h: [46, 66], t: 145, a1: { u: -30, l: -20 }, l1: { p: [60, G] } },
        { h: [58, 41], t: 180, a1: { u: 160, l: 168 }, l1: { p: [60, 82] } }] },
    },
    diamond_pushup: { n: 'Diamantarmhevinger', g: ['armer'], g2: ['bryst'], req: 'bw', load: 'bw', kind: 'reps', reps: [6, 12], sets: 3, rest: 60,
      cues: ['Hendene tett sammen under brystet', 'Albuene inntil kroppen', 'Senk brystet mot hendene'], fig: 'pushup' },
    reverse_lunge: { n: 'Utfall bakover', g: ['bein'], g2: ['bakside'], req: 'bw', load: 'db', kind: 'side', reps: [8, 12], sets: 3, step: 2, rest: 60,
      cues: ['Ta et langt steg bakover', 'Senk bakre kne mot gulvet', 'Press tilbake med fremre bein'], fig: 'lunge' },
    sl_glute_bridge: { n: 'Ettbeins seteløft', g: ['bakside'], req: 'bw', load: 'bw', kind: 'side', reps: [8, 12], sets: 3, rest: 45,
      cues: ['Ett bein i gulvet, det andre strakt', 'Løft hoftene og klem setet', 'Hold hoftene rette'], fig: 'glute_bridge' },
  };
  Object.keys(MORE).forEach(k => {
    const ex = MORE[k];
    if (typeof ex.fig === 'string') {
      const src = ex.fig === 'WALK' ? WALK : EX[ex.fig].fig;
      ex.fig = Object.assign({}, src, { props: ex.props || src.props || [] }); delete ex.props; delete ex._vb;
    }
    EX[k] = ex;
  });

  const EQUIP = { bw: 'Kroppsvekt', db: 'Manualer og benk', bench: 'Manualer og benk', gym: 'Senter' };
  const equipOf = ex => ex.req === 'bench' ? 'db' : ex.req;

  Object.keys(EX).forEach(k => { EX[k].id = k; });

  // Brukerens egne programmer (fra chatten)
  const PROGRAMS = [
    {
      id: 'dag1', name: 'Dag 1', place: 'gym', tag: 'Helkropp · tung', builtin: true, rotate: true,
      items: [
        { ex: 'dl_press', reps: [7, 5, 5], w: 32.5 },
        { ex: 'bench', reps: [5, 5, 5], w: 60 },
        { ex: 'incline', reps: [5, 5, 5], w: 42 },
        { ex: 'row_machine', reps: [5, 5, 5], w: 39 },
        { ex: 'pullup', reps: [7, 3, 2] },
        { ex: 'squat', reps: [10, 10, 10], w: 35 },
        { ex: 'incline_db', reps: [5, 5, 5], w: 20 },
        { ex: 'db_curl', reps: [10, 10, 10], w: 12.5 },
        { ex: 'dips', reps: [12, 12], range: [10, 12] },
      ],
    },
    {
      id: 'dag2', name: 'Dag 2', place: 'gym', tag: 'Intervaller + styrke', builtin: true, rotate: true,
      items: [
        { ex: 'intervals', cardio: { reps: 4, work: 4, rest: 3 } },
        { ex: 'deadlift', reps: [10, 10, 10], range: [8, 10] },
        { ex: 'db_ohp', reps: [10, 10, 10], range: [8, 10] },
        { ex: 'pullup', reps: [0, 0, 0], max: true },
        { ex: 'russian_twist', reps: [20, 20, 20], range: [15, 20] },
        { ex: 'leg_curl', reps: [12, 12], range: [10, 12] },
        { ex: 'calf_raise', reps: [15, 15], range: [12, 15] },
      ],
    },
  ];

  window.DATA = Object.assign(window.DATA || {}, { EX, GROUPS, PROGRAMS, WALK, RUN, EQUIP, equipOf });
})();
