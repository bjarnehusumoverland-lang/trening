/* Driv – belønninger: høydemeter, toppene, fjellheimen, stjernebilder og merker. */
(function () {
  // Høydemeter (hm) for hver handling
  const HM = {
    workout: 50, longBonus: 15, pr: 10, choice: 10, habit: 5, allHabits: 10,
    extra: 20, routine: 2, clean: 8, maint: 15, weight: 3, weekVarde: 100, start: 50, igang: 10, mikro: 10, sesongSteg: 8, sesongFerdig: 25,
  };

  // Ruta: hver topp krever sin egen høyde i høydemeter. Når du når toppen, bygger du noe nytt.
  const PEAKS = [
    { n: 'Reinebringen', m: 448, sted: 'Lofoten', u: 'baal' },
    { n: 'Preikestolen', m: 604, sted: 'Rogaland', u: 'telt' },
    { n: 'Segla', m: 639, sted: 'Senja', u: 'bjork' },
    { n: 'Ulriken', m: 643, sted: 'Bergen', u: 'kano' },
    { n: 'Trolltunga', m: 1180, sted: 'Odda', u: 'brygge' },
    { n: 'Stetind', m: 1392, sted: 'Tysfjord', u: 'hytte' },
    { n: 'Romsdalshornet', m: 1550, sted: 'Romsdalen', u: 'lys' },
    { n: 'Slogen', m: 1564, sted: 'Sunnmøre', u: 'rein' },
    { n: 'Hårteigen', m: 1690, sted: 'Hardangervidda', u: 'badstue' },
    { n: 'Besseggen', m: 1743, sted: 'Jotunheimen', u: 'flagg' },
    { n: 'Jiehkkevárri', m: 1834, sted: 'Lyngen', u: 'orn' },
    { n: 'Skåla', m: 1848, sted: 'Loen', u: 'lykter' },
    { n: 'Store Vengetind', m: 1852, sted: 'Romsdalen', u: 'mane' },
    { n: 'Gaustatoppen', m: 1883, sted: 'Telemark', u: 'benk' },
    { n: 'Store Austanbotntind', m: 2204, sted: 'Hurrungane', u: 'stjerneskudd' },
    { n: 'Snøhetta', m: 2286, sted: 'Dovrefjell', u: 'moskus' },
    { n: 'Store Styggedalstind', m: 2387, sted: 'Hurrungane', u: 'sno' },
    { n: 'Store Skagastølstind', m: 2405, sted: 'Hurrungane', u: 'storvarde' },
    { n: 'Galdhøpiggen', m: 2469, sted: 'Jotunheimen', u: 'nordlys' },
  ];

  const UNLOCKS = {
    baal: { n: 'Bålplass', d: 'Et bål som brenner ved leiren din.' },
    telt: { n: 'Telt', d: 'Et telt å hvile i mellom turene.' },
    bjork: { n: 'Bjørkeholt', d: 'Tre bjørker vokser opp ved vannet.' },
    kano: { n: 'Kano', d: 'En kano ligger klar ved vannkanten.' },
    brygge: { n: 'Brygge', d: 'En brygge ut i vannet.' },
    hytte: { n: 'Fjellhytte', d: 'Din egen hytte på fjellet.' },
    lys: { n: 'Lys i vinduet', d: 'Røyk fra pipa og varmt lys i vinduet.' },
    rein: { n: 'Reinsdyr', d: 'En flokk rein beiter i lia.' },
    badstue: { n: 'Badstue', d: 'En liten badstue nede ved vannet.' },
    flagg: { n: 'Flaggstang', d: 'Flagget til topps ved hytta.' },
    orn: { n: 'Kongeørn', d: 'En ørn sirkler over toppene.' },
    lykter: { n: 'Lyktesti', d: 'Lykter lyser opp stien ned til vannet.' },
    mane: { n: 'Fullmåne', d: 'Månen står opp over fjellet.' },
    benk: { n: 'Utsiktsbenk', d: 'En benk med utsikt over alt du har bygget.' },
    stjerneskudd: { n: 'Stjerneskudd', d: 'Stjerneskudd over himmelen.' },
    moskus: { n: 'Moskus', d: 'En moskus fra Dovrefjell har funnet veien hit.' },
    sno: { n: 'Snø på toppene', d: 'Hvite tinder i det fjerne.' },
    storvarde: { n: 'Storvarden', d: 'En stor varde som viser vei for andre.' },
    nordlys: { n: 'Nordlys', d: 'Nordlyset danser over fjellheimen din.' },
  };

  // Månedens stjernebilde: hvert gode valg tenner neste stjerne. Koordinater 0..1.
  const CONSTELLATIONS = [
    { n: 'Orion', s: [[0.22, 0.08], [0.74, 0.16], [0.40, 0.50], [0.50, 0.47], [0.60, 0.44], [0.30, 0.92], [0.80, 0.86]], l: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]] },
    { n: 'Karlsvogna', s: [[0.0, 0.30], [0.20, 0.24], [0.36, 0.30], [0.50, 0.42], [0.54, 0.74], [0.86, 0.80], [0.90, 0.48]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
    { n: 'Kassiopeia', s: [[0.0, 0.32], [0.24, 0.74], [0.50, 0.44], [0.74, 0.82], [1.0, 0.36]], l: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { n: 'Svanen', s: [[0.50, 0.0], [0.50, 0.40], [0.08, 0.30], [0.92, 0.50], [0.50, 1.0]], l: [[0, 1], [1, 4], [2, 1], [1, 3]] },
    { n: 'Lyren', s: [[0.15, 0.10], [0.35, 0.35], [0.70, 0.40], [0.85, 0.90], [0.45, 0.85]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]] },
    { n: 'Løven', s: [[0.10, 0.20], [0.20, 0.05], [0.38, 0.12], [0.40, 0.40], [0.30, 0.60], [0.80, 0.55], [0.95, 0.80], [0.62, 0.85]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [7, 4]] },
  ];

  // Merker: test(st) får statistikk og svarer true/false.
  const BADGES = [
    { id: 'forste', n: 'Første stein', d: 'Fullfør din første økt', g: 'stone' },
    { id: 'okt10', n: 'Ti økter', d: 'Fullfør 10 økter', g: 'stone' },
    { id: 'okt25', n: 'Tjuefem økter', d: 'Fullfør 25 økter', g: 'stone' },
    { id: 'okt50', n: 'Femti økter', d: 'Fullfør 50 økter', g: 'stone' },
    { id: 'okt100', n: 'Hundre økter', d: 'Fullfør 100 økter', g: 'stone' },
    { id: 'varde1', n: 'Første fulle varde', d: 'Nå ukemålet ditt én gang', g: 'cairn' },
    { id: 'varde4', n: 'Fire uker på rad', d: 'Nå ukemålet fire uker på rad', g: 'cairn' },
    { id: 'rekord', n: 'Ny rekord', d: 'Sett din første personlige rekord', g: 'bolt' },
    { id: 'rekord10', n: 'Rekordjeger', d: 'Sett ti personlige rekorder', g: 'bolt' },
    { id: 'fart', n: 'Ett hakk raskere', d: 'Øk intervallfarten med 1 km/t', g: 'run' },
    { id: 'stjerne10', n: 'Stjernestøv', d: 'Ta ti gode valg', g: 'star' },
    { id: 'stjernebilde', n: 'Stjernebilde', d: 'Fullfør et stjernebilde', g: 'star' },
    { id: 'stjerne100', n: 'Melkeveien', d: 'Ta hundre gode valg', g: 'star' },
    { id: 'vane7', n: 'Vanedyr', d: 'Hold en vane sju dager på rad', g: 'leaf' },
    { id: 'vane30', n: 'Ny rutine', d: 'Hold en vane 30 dager på rad', g: 'leaf' },
    { id: 'hus7', n: 'Sju små løft', d: 'Fullfør sju ekstraoppgaver', g: 'home' },
    { id: 'hus14', n: 'God flyt', d: 'Fullfør 14 ekstraoppgaver', g: 'home' },
    { id: 'hus28', n: 'Hjemmebane', d: 'Fullfør 28 ekstraoppgaver', g: 'home' },
    { id: 'hus56', n: 'Ordensmester', d: 'Fullfør 56 ekstraoppgaver', g: 'home' },
    { id: 'igang', n: 'Kom i gang', d: 'Begynn på noe med «Bare hjelp meg i gang»', g: 'play' },
    { id: 'igang10', n: 'Gnistmaker', d: 'Kom i gang ti ganger', g: 'flame' },
    { id: 'mikro10', n: 'Pausemester', d: 'Ta ti pauser med bevegelse mellom møter', g: 'clock' },
    { id: 'sesong4', n: 'Årstidene', d: 'Bli ferdig med fire sesongprosjekter', g: 'calendar' },
    { id: 'vekt10', n: 'Holder oversikten', d: 'Registrer vekta ti ganger', g: 'scale' },
    { id: 'topp5', n: 'Fem topper', d: 'Bestig fem topper', g: 'peak' },
    { id: 'galdho', n: 'Galdhøpiggen', d: 'Nå Norges høyeste topp', g: 'peak' },
  ];

  const PRAISE = {
    workout: ['Steinen er lagt i varden din.', 'Det teller. Hver eneste gang.', 'Gjort er gjort. Godt jobba.', 'En stein til. Varden vokser.', 'Kroppen husker dette.'],
    choice: ['Et lite valg. En ny stjerne.', 'Godt valgt. Det merkes over tid.', 'Den stjernen er din.', 'Små valg, stor himmel.'],
    habit: ['Litt hver dag.', 'Sånn bygges vaner.', 'Huket av.'],
    house: ['Ti minutter som varer.', 'Huset takker.', 'Litt orden, mye ro.'],
  };

  window.DATA = Object.assign(window.DATA || {}, { HM, PEAKS, UNLOCKS, CONSTELLATIONS, BADGES, PRAISE });
})();
