/* Driv – løping: økttyper, trinnene i gå/løp og ferdige løpeprogrammer. */
(function () {
  const RUN_TYPES = {
    intervall: { n: 'Intervaller', hard: true, icon: 'bolt', d: 'Harde drag med pauser. Mest kondisjon per minutt.' },
    terskel: { n: 'Terskel', hard: true, icon: 'flame', d: 'Lange drag i et tempo der du så vidt kan snakke.' },
    rolig: { n: 'Rolig tur', hard: false, icon: 'leaf', d: 'Pratetempo. Bygger grunnform og gir restitusjon.' },
    langtur: { n: 'Langtur', hard: false, icon: 'peak', d: 'Lengre og rolig. Blir litt lengre hver gang.' },
    gaalop: { n: 'Gå/løp', hard: false, icon: 'run', d: 'Gå og løp vekselvis, trinn for trinn mot sammenhengende løping.' },
  };

  // Gå/løp: reps × (løp work min + gå rest min). rest 0 = sammenhengende.
  const STAGES = [
    { reps: 8, work: 1, rest: 1.5 },
    { reps: 6, work: 1.5, rest: 2 },
    { reps: 5, work: 2, rest: 2 },
    { reps: 4, work: 3, rest: 1.5 },
    { reps: 3, work: 5, rest: 2 },
    { reps: 3, work: 6, rest: 1.5 },
    { reps: 2, work: 10, rest: 2 },
    { reps: 2, work: 12, rest: 1 },
    { reps: 1, work: 20, rest: 0 },
    { reps: 1, work: 25, rest: 0 },
    { reps: 1, work: 30, rest: 0 },
  ];

  // where: molle = tredemølle (med fart i km/t), ute = utendørs (tempo etter følelse)
  const RUN_TEMPLATES = [
    {
      id: 'kondis', n: 'Kondis 4 × 4', perWeek: 2,
      d: 'Klassiske 4 × 4-intervaller på mølla, og en rolig tur som motvekt. Godt for kondisjon og helse.',
      sessions: [
        { type: 'intervall', name: '4 × 4 intervaller', where: 'molle', reps: 4, work: 4, rest: 3, warm: 5, cool: 4, speed: 10.0, walk: 6.0 },
        { type: 'rolig', name: 'Rolig tur', where: 'ute', min: 30, speed: 8.5 },
      ],
    },
    {
      id: 'null5', n: 'Fra null til 5 km', perWeek: 3,
      d: 'Gå og løp vekselvis. Går det greit, rykker du ett trinn opp, helt til du løper 30 minutter sammenhengende.',
      sessions: [{ type: 'gaalop', name: 'Gå/løp', where: 'ute', stage: 0 }],
    },
    {
      id: 'mot10', n: 'Mot 10 km', perWeek: 3,
      d: 'Intervaller for fart, terskel for utholdenhet og en langtur som vokser fem minutter om gangen.',
      sessions: [
        { type: 'intervall', name: '6 × 3 min', where: 'ute', reps: 6, work: 3, rest: 2, warm: 8, cool: 5, speed: 11.0, walk: 6.5 },
        { type: 'terskel', name: 'Terskel 2 × 10 min', where: 'ute', reps: 2, work: 10, rest: 3, warm: 8, cool: 5, speed: 10.5, walk: 7.5 },
        { type: 'langtur', name: 'Langtur', where: 'ute', min: 45, max: 80, speed: 9.0 },
      ],
    },
    {
      id: 'fart', n: 'Fart og variasjon', perWeek: 3,
      d: 'Korte, raske drag, terskel og en rolig tur. For deg som vil bli raskere.',
      sessions: [
        { type: 'intervall', name: '10 × 1 min', where: 'molle', reps: 10, work: 1, rest: 1, warm: 8, cool: 5, speed: 12.0, walk: 6.0 },
        { type: 'terskel', name: 'Terskel 3 × 8 min', where: 'molle', reps: 3, work: 8, rest: 2, warm: 6, cool: 4, speed: 10.5, walk: 7.0 },
        { type: 'rolig', name: 'Rolig tur', where: 'ute', min: 35, speed: 8.5 },
      ],
    },
  ];

  // Standardverdier når du lager en ny økt av en type
  const RUN_DEFAULTS = {
    intervall: { name: 'Intervaller', reps: 4, work: 4, rest: 3, warm: 5, cool: 4, speed: 10.0, walk: 6.0 },
    terskel: { name: 'Terskel', reps: 2, work: 10, rest: 3, warm: 8, cool: 5, speed: 10.0, walk: 7.0 },
    rolig: { name: 'Rolig tur', min: 30, speed: 8.5 },
    langtur: { name: 'Langtur', min: 45, max: 80, speed: 9.0 },
    gaalop: { name: 'Gå/løp', stage: 0 },
  };

  window.DATA = Object.assign(window.DATA || {}, { RUN_TYPES, STAGES, RUN_TEMPLATES, RUN_DEFAULTS });
})();
