/* Driv – Husplanen: romtyper, vaskeoppgaver, ekstraoppgaver, rutiner og vedlikehold. */
(function () {
  // Vaskeoppgaver som kan knyttes til rom. min = omtrentlig tid i minutter.
  const CLEAN = {
    stov: { n: 'Støvsuge', min: 8 },
    gulv: { n: 'Vaske gulvet', min: 10 },
    overflater: { n: 'Tørke støv og overflater', min: 8 },
    toalett: { n: 'Vaske toalettet', min: 6 },
    dusj: { n: 'Vaske dusjen', min: 10 },
    servant: { n: 'Servant og speil', min: 5 },
    sengetoy: { n: 'Skifte sengetøy', min: 10 },
    benk: { n: 'Fronter, håndtak og benker', min: 8 },
  };

  // w = hver uke, 2w = annenhver uke, m = hver måned
  const FREQ = { w: { n: 'Hver uke', days: 7 }, '2w': { n: 'Annenhver uke', days: 14 }, m: { n: 'Hver måned', days: 28 } };

  const ROOMS = {
    soverom: { n: 'Soverom', tasks: { stov: 'w', overflater: '2w', sengetoy: '2w', gulv: 'm' } },
    barnerom: { n: 'Barnerom', tasks: { stov: 'w', overflater: '2w', sengetoy: '2w', gulv: 'm' } },
    bad: { n: 'Bad', tasks: { toalett: 'w', dusj: 'w', servant: 'w', gulv: 'w' } },
    wc: { n: 'Toalett', tasks: { toalett: 'w', servant: 'w', gulv: '2w' } },
    kjokken: { n: 'Kjøkken', tasks: { stov: 'w', gulv: 'w', benk: 'w' } },
    stue: { n: 'Stue', tasks: { stov: 'w', overflater: '2w', gulv: '2w' } },
    spisestue: { n: 'Spisestue', tasks: { stov: 'w', overflater: '2w', gulv: '2w' } },
    gang: { n: 'Gang og entré', tasks: { stov: 'w', gulv: 'w' } },
    vaskerom: { n: 'Vaskerom', tasks: { stov: '2w', gulv: '2w', overflater: 'm' } },
    kontor: { n: 'Kontor', tasks: { stov: '2w', overflater: '2w' } },
    gjesterom: { n: 'Gjesterom', tasks: { stov: '2w', overflater: 'm', sengetoy: 'm' } },
    bod: { n: 'Bod eller kjeller', tasks: { stov: 'm', gulv: 'm' } },
  };

  const DEFAULT_ROOMS = { soverom: 1, barnerom: 1, bad: 1, kjokken: 1, stue: 1, gang: 1 };

  // Åtte uker med ekstraoppgaver på omtrent ti minutter. r = romtyper oppgaven forutsetter (tom = alle hjem).
  const EXTRA = [
    // Uke 1
    { n: 'Rydd én hylle i kjøleskapet', r: ['kjokken'] },
    { n: 'Rengjør platetoppen og sprutsonen', r: ['kjokken'] },
    { n: 'Rydd skuffen under vasken', r: ['kjokken'] },
    { n: 'Finn faste plasser til småting som flyter', r: [] },
    { n: 'Rydd én flate som samler rot', r: [] },
    { n: 'Sorter én lekekasse', r: ['barnerom'] },
    { n: 'Brett og legg bort en kurv med klær', r: [] },
    // Uke 2
    { n: 'Tørk av kjøkkenfrontene', r: ['kjokken'] },
    { n: 'Rydd medisinskapet og kast det som er gått ut', r: ['bad', 'wc'] },
    { n: 'Tørk av dørkarmer og lister i gangen', r: ['gang'] },
    { n: 'Sorter sko og yttertøy i gangen', r: ['gang'] },
    { n: 'Rydd én kjøkkenskuff', r: ['kjokken'] },
    { n: 'Vask mikrobølgeovnen innvendig', r: ['kjokken'] },
    { n: 'Gå gjennom posten og papirbunken', r: [] },
    // Uke 3
    { n: 'Rydd under vasken på badet', r: ['bad'] },
    { n: 'Tørk støv på toppen av skap og hyller', r: [] },
    { n: 'Rydd nattbordet', r: ['soverom'] },
    { n: 'Sorter én skuff i kommoden', r: ['soverom'] },
    { n: 'Vask søppelbøtta', r: ['kjokken'] },
    { n: 'Tørk av lysbrytere og dørhåndtak', r: [] },
    { n: 'Rydd én hylle i stua', r: ['stue'] },
    // Uke 4
    { n: 'Rengjør sluket i dusjen', r: ['bad'] },
    { n: 'Rydd krydderhylla', r: ['kjokken'] },
    { n: 'Støvsug under sofaen', r: ['stue'] },
    { n: 'Rydd skuffen med ledninger og ladere', r: [] },
    { n: 'Sorter ut klær som er blitt for små', r: ['barnerom'] },
    { n: 'Vask speil og glassflater', r: [] },
    { n: 'Rydd i fryseren', r: ['kjokken'] },
    // Uke 5
    { n: 'Tørk av kjøkkenvifta', r: ['kjokken'] },
    { n: 'Rydd én hylle i garderoben', r: ['soverom'] },
    { n: 'Rengjør såpeskuffen i vaskemaskinen', r: ['vaskerom', 'bad'] },
    { n: 'Rydd i boden i ti minutter', r: ['bod'] },
    { n: 'Vask putetrekk og pledd', r: ['stue'] },
    { n: 'Gi lekene i stua en fast plass', r: ['barnerom'] },
    { n: 'Tørk av vinduskarmene', r: [] },
    // Uke 6
    { n: 'Rydd i matskapet og sjekk datoer', r: ['kjokken'] },
    { n: 'Rengjør filteret i oppvaskmaskinen', r: ['kjokken'] },
    { n: 'Gå gjennom håndklær og kluter', r: ['bad'] },
    { n: 'Rydd under senga', r: ['soverom'] },
    { n: 'Tørk støv av lampene', r: [] },
    { n: 'Sorter bøker og blader', r: ['stue'] },
    { n: 'Tøm og rydd veska eller sekken du bruker mest', r: [] },
    // Uke 7
    { n: 'Avkalk vannkokeren eller kaffetrakteren', r: ['kjokken'] },
    { n: 'Rydd i baderomsskapet', r: ['bad'] },
    { n: 'Tørk av dørene på begge sider', r: [] },
    { n: 'Rydd skrivebordet', r: ['kontor'] },
    { n: 'Sorter tegnesaker og hobbyting', r: ['barnerom'] },
    { n: 'Rist teppene og vask dørmatta', r: ['gang'] },
    { n: 'Gi bort eller kast fem ting du ikke trenger', r: [] },
    // Uke 8
    { n: 'Rengjør ovnsdøra og stekebrettene', r: ['kjokken'] },
    { n: 'Tørk av radiatorer og panelovner', r: [] },
    { n: 'Rydd i vaskerommet', r: ['vaskerom'] },
    { n: 'Gå gjennom hudpleie og hygieneartikler', r: ['bad'] },
    { n: 'Sorter garderoben: kast eller gi bort', r: ['soverom'] },
    { n: 'Rydd én skuff eller kurv med «diverse»', r: [] },
    { n: 'Planlegg neste ukes middager og rydd kjøleskapet før handling', r: ['kjokken'] },
  ];

  const ROUTINES = ['Re opp sengen', 'Rydde bort ting som ligger fremme', 'Bytte mikrofiberklut', 'Sjekke søppelet'];

  // Vedlikehold: d = antall dager mellom hver gang.
  const MAINT = [
    { id: 'hand', n: 'Vask håndklær, kluter og oppvaskbørste', d: 7, r: [] },
    { id: 'kjol', n: 'Rengjør kjøleskapet', d: 30, r: ['kjokken'] },
    { id: 'sluk', n: 'Rens sluket på badet', d: 30, r: ['bad'] },
    { id: 'opps', n: 'Rengjør oppvaskmaskinen', d: 30, r: ['kjokken'] },
    { id: 'kalk', n: 'Avkalk vannkoker og kaffetrakter', d: 30, r: ['kjokken'] },
    { id: 'sopp', n: 'Vask søppelbøttene', d: 30, r: ['kjokken'] },
    { id: 'ovn', n: 'Rengjør ovnen', d: 90, r: ['kjokken'] },
    { id: 'vifte', n: 'Rens filteret i kjøkkenvifta', d: 90, r: ['kjokken'] },
    { id: 'vindu', n: 'Vask vinduer innvendig', d: 90, r: [] },
    { id: 'vask', n: 'Rengjør vaskemaskinen (trommel og pakning)', d: 90, r: ['vaskerom', 'bad'] },
    { id: 'lister', n: 'Tørk av lister, dørkarmer og dører', d: 90, r: [] },
    { id: 'royk', n: 'Test røykvarslerne', d: 90, r: [] },
    { id: 'madr', n: 'Støvsug og luft madrassene', d: 90, r: ['soverom'] },
    { id: 'bod', n: 'Rydd i boden eller kjelleren', d: 90, r: ['bod'] },
    { id: 'dyner', n: 'Vask dyner og puter', d: 180, r: ['soverom'] },
  ];

  window.DATA = Object.assign(window.DATA || {}, { CLEAN, FREQ, ROOMS, DEFAULT_ROOMS, EXTRA, ROUTINES, MAINT });
})();
