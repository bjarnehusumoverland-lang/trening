/* Driv – årshjulet: det som er lurt å kjøpe og gjøre gjennom året i Norge.
   fra/til = MM-DD for når forslaget vises. Går vinduet over nyttår (fra > til), gjelder det fra høsten og
   inn i det nye året. s = årstiden det hører til. tag = hva det forutsetter (bil, hage, hus eller barn),
   r = romtyper det forutsetter. Hjemmet ditt bestemmer hva som vises (se TAGS). */
(function () {
  // ---------- innkjøp ----------
  const SEASON = [
    // Før vinteren
    { id: 'refleks', n: 'Refleks til hele familien', fra: '09-01', til: '10-31', s: 'host', why: 'Med refleks blir du sett på rundt 140 meter. Uten blir du sett på 25–30 meter.' },
    { id: 'vinterklaer', n: 'Ull og vinterdress til barna', fra: '09-01', til: '10-31', s: 'host', tag: 'barn', why: 'Kjøp før de vanligste størrelsene blir utsolgt.' },
    { id: 'ved', n: 'Ved og opptenningsbriketter', fra: '09-01', til: '10-31', s: 'host', tag: 'hus', why: 'Om du har peis eller vedovn: tørr ved er lettest å få tak i før sesongen.' },
    { id: 'vinterdekk', n: 'Vinterdekk, hvis de gamle er slitt', fra: '09-15', til: '10-31', s: 'host', tag: 'bil', why: 'Vinterdekk må ha minst 3 mm mønster. Sjekk i god tid før dekkskiftet.' },
    { id: 'strosand', n: 'Strøsand eller strøgrus', fra: '09-20', til: '11-30', s: 'host', why: 'Kjøp før første glatte morgen. Når glatta kommer, går butikkene ofte tomme.' },
    { id: 'isskrape', n: 'Isskrape og snøkost til bilen', fra: '09-25', til: '11-30', s: 'host', tag: 'bil', why: 'Første frostmorgen kommer ofte før du venter den.' },
    { id: 'spyler', n: 'Frostsikker spylervæske', fra: '09-25', til: '12-15', s: 'host', tag: 'bil', why: 'Sommervæske fryser. Velg en som tåler minst minus 18 grader.' },
    { id: 'snoskuffe', n: 'Snøskuffe eller snøskyve', fra: '10-01', til: '11-30', s: 'host', tag: 'hus', why: 'Sjekk at den gamle er hel før snøen kommer.' },
    { id: 'lys', n: 'Stearinlys og ekstra lyspærer', fra: '10-01', til: '11-15', s: 'host', why: 'Mørketida kommer, og det er greit å ha på lager om strømmen går.' },
    { id: 'brodder', n: 'Brodder til skoene', fra: '10-15', til: '12-31', s: 'host', why: 'Glatte fortau kommer brått. Brodder er billig forsikring mot fall.' },
    { id: 'fuglemat', n: 'Fuglemat til småfuglene', fra: '11-15', til: '02-28', s: 'vinter', why: 'Når snøen dekker bakken, blir fuglebrettet godt besøkt.' },
    { id: 'royk', n: '9 V-batterier til røykvarslerne', fra: '11-15', til: '12-01', s: 'vinter', why: '1. desember er røykvarslerens dag. Da er det lett å huske å bytte.' },
    // Vinter
    { id: 'julelys', n: 'Lyslenke og juletrefot', fra: '11-25', til: '12-15', s: 'vinter', why: 'Sjekk at lysene fra i fjor virker før du trenger dem.' },
    { id: 'strosand2', n: 'Påfyll av strøsand', fra: '01-05', til: '03-15', s: 'vinter', why: 'Det er ofte glatt langt ut i mars. Sjekk hvor mye som er igjen.' },
    { id: 'smoring', n: 'Skismøring', fra: '01-20', til: '02-20', s: 'vinter', why: 'Ha det klart før vinterferien i uke 8 og 9.' },
    { id: 'pollen', n: 'Allergitabletter til pollensesongen', fra: '02-15', til: '04-15', s: 'var', why: 'Or og hassel blomstrer tidlig. Ha dem klare før plagene starter.' },
    { id: 'paske', n: 'Solkrem og solbriller til påskefjellet', fra: '03-01', til: '04-10', s: 'var', why: 'Sola på snøen tar mer enn du tror.' },
    // Vår
    { id: 'varvask', n: 'Grønnsåpe og vindusnal til vårrengjøringa', fra: '03-15', til: '04-30', s: 'var', why: 'Vårsola viser alt støv og alle vinduer.' },
    { id: 'sommerdekk', n: 'Sommerdekk, hvis de gamle er slitt', fra: '03-15', til: '04-30', s: 'var', tag: 'bil', why: 'Sommerdekk må ha minst 1,6 mm mønster.' },
    { id: 'sykkel', n: 'Sykkelslange, lappesaker og kjedeolje', fra: '03-25', til: '05-15', s: 'var', why: 'Gjør sykkelen klar før det blir fint vær og kø på verkstedet.' },
    { id: 'flatt', n: 'Flåttfjerner', fra: '04-01', til: '05-31', s: 'var', why: 'Flåtten våkner når det blir varmere. Ha én hjemme og én i sekken.' },
    { id: 'hage', n: 'Plantejord og frø', fra: '04-01', til: '05-20', s: 'var', tag: 'hage', why: 'Så inne i april, og plant ut når frostnettene er over.' },
    { id: 'flagg', n: 'Flagg, vimpler og ballonger til 17. mai', fra: '05-01', til: '05-15', s: 'var', why: 'Vimplene pleier å bli utsolgt de siste dagene før.' },
    { id: 'grill', n: 'Gass eller grillkull', fra: '05-01', til: '06-15', s: 'var', tag: 'hage', why: 'Sjekk gassflaska før første grillkveld.' },
    // Sommer
    { id: 'solkrem', n: 'Solkrem', fra: '05-20', til: '07-31', s: 'sommer', why: 'Velg faktor 30 eller høyere. Krem fra i fjor kan ha mistet noe av effekten.' },
    { id: 'mygg', n: 'Myggmiddel', fra: '06-01', til: '07-31', s: 'sommer', why: 'Til hytta, turen og lyse kvelder ute.' },
    { id: 'skole', n: 'Skolesaker til skolestart', fra: '08-01', til: '08-18', s: 'sommer', tag: 'barn', why: 'Kjøp før skolestart, da er utvalget størst.' },
  ];

  // ---------- sesongprosjekter: det som skal gjøres ----------
  // min = omtrentlig tid til sammen. steg = små biter som kan tas over flere dager. t = ett tips.
  // g = utstyr (nøkler i GEAR), buy = innkjøp fra listen over som hører med, shop = åpne handlelista.
  const SEASON_TASKS = [
    // Høst
    { id: 'regntoy', n: 'Vask og impregner regntøy og turjakker', fra: '09-01', til: '10-15', s: 'host', min: 20,
      steg: ['Vask etter vaskelappen, med lite tøyvask.', 'Spray på impregnering mens plagget er fuktig.', 'Tørk på lav varme i trommelen om lappen tillater det. Varmen gjør impregneringen sterkere.'],
      t: 'Når vannet ikke lenger perler seg på jakka, er det tid.', g: ['toyvask', 'impregnering'] },
    { id: 'barn_vinter', n: 'Sjekk at vinterklærne til barna passer', fra: '09-15', til: '10-31', s: 'host', tag: 'barn', min: 20,
      steg: ['Prøv vinterdress, votter, lue og støvler.', 'Lag en liste over det som er for lite.', 'Gi bort det som er for lite, og skriv resten på handlelista.'],
      t: 'Bruktmarkeder og byttedager har mye vinterklær i september.', g: ['poser'], buy: ['vinterklaer'] },
    { id: 'hagemobler_inn', n: 'Ta inn hagemøbler og puter', fra: '09-15', til: '10-20', s: 'host', tag: 'hage', min: 30,
      steg: ['Vask møblene og la dem tørke helt.', 'Ta puter og parasoll inn i en tørr bod eller kjeller.', 'Dekk til eller stable møblene som må stå ute.'],
      t: 'Puter som legges bort fuktige, blir mugne. Vent på en tørr dag.', g: ['allrens', 'skrubbeborste'] },
    { id: 'bod_host', n: 'Bytt utstyr i boden til vinteren', fra: '09-15', til: '10-31', s: 'host', r: ['bod'], min: 60,
      steg: ['Ta ut sykler, grill og sommerleker, og legg dem samlet.', 'Kast eller gi bort det som er ødelagt eller ikke ble brukt i år.', 'Sett sommerutstyret bakerst, gjerne i merkede bokser.', 'Sett ski, akebrett og snøskuffe fremst, der du lett når dem.'],
      t: 'Ta et bilde av boden når den er ferdig. Da vet du hvor alt står til våren.', g: ['esker', 'etiketter', 'poser'], buy: ['snoskuffe'] },
    { id: 'skap_host', n: 'Bytt fra sommer- til vinterklær i skapet', fra: '09-20', til: '10-31', s: 'host', min: 30,
      steg: ['Vask sommerklærne før de legges bort.', 'Gi bort det som ikke ble brukt i år.', 'Legg dem i bokser eller vakuumposer, og ta fram vinterklærne.'],
      t: 'Legg en lavendelpose i boksen. Møll liker ikke lukten.', g: ['esker', 'vakuumposer', 'poser'] },
    { id: 'utekran_host', n: 'Steng utekranen før frosten', fra: '10-01', til: '11-01', s: 'host', tag: 'hus', min: 10,
      steg: ['Steng stoppekranen inne for utekranen.', 'Åpne utekranen og la den renne tom.', 'Ta inn hageslangen og la den tørke.'],
      t: 'Vann som fryser i røret, kan sprenge det. Det er en dyr skade.', g: [] },
    { id: 'dekk_vinter', n: 'Bytt til vinterdekk', fra: '10-15', til: '11-15', s: 'host', tag: 'bil', min: 45,
      steg: ['Bestill time på verksted i god tid, eller finn fram jekk og nøkkel.', 'Sjekk mønsterdybden. Vinterdekk må ha minst 3 mm.', 'Etterstram hjulboltene etter noen mil.'],
      t: 'Bytt før første snøfall der du bor, ikke etter.', g: [], buy: ['vinterdekk', 'spyler', 'isskrape'] },
    { id: 'takrenner_host', n: 'Rens takrennene', fra: '10-15', til: '11-20', s: 'host', tag: 'hus', min: 60,
      steg: ['Vent til løvet har falt.', 'Bruk en stødig stige, og ha noen til å holde den.', 'Ta ut løv og skitt med hansker eller en liten spade.', 'Spyl renna og sjekk at nedløpet er åpent.'],
      t: 'Tette takrenner gir is og vann i veggen om vinteren.', g: ['hansker', 'botte'] },
    // Vinter
    { id: 'jul_fram', n: 'Finn fram julepynten', fra: '11-20', til: '12-08', s: 'vinter', min: 30,
      steg: ['Hent julekassene fra boden.', 'Test lyslenkene før de henges opp.', 'Kast det som er ødelagt, og skriv det som mangler på handlelista.'],
      t: 'Sett de tomme kassene tilbake med en gang, så står de klare i januar.', g: [], buy: ['julelys'] },
    { id: 'royk_sjekk', n: 'Test røykvarslerne og sjekk brannslukkeren', fra: '11-25', til: '12-05', s: 'vinter', min: 15,
      steg: ['Trykk på testknappen på hver røykvarsler.', 'Bytt batteri der den piper svakt.', 'Sjekk at nålen på brannslukkeren står på grønt, og vend pulverapparatet noen ganger.'],
      t: '1. desember er røykvarslerens dag. Gjør det samme dag hvert år.', g: ['batteri'], buy: ['royk'] },
    { id: 'jul_plass', n: 'Gjør plass i kjøleskap og fryser før jul', fra: '12-08', til: '12-22', s: 'vinter', min: 30,
      steg: ['Ta én hylle eller skuff om gangen.', 'Bruk opp eller kast det som har stått lenge.', 'Skriv det du trenger til julematen på handlelista.'],
      t: 'Lag middag av restene i fryseren uka før jul.', g: ['fryseposer'], shop: true },
    { id: 'jul_bort', n: 'Rydd bort julepynten', fra: '01-06', til: '01-25', s: 'vinter', min: 40,
      steg: ['Vikle lyslenkene rundt en pappbit, så floker de seg ikke.', 'Pakk skjør pynt i avispapir.', 'Merk kassene og sett dem innerst i boden.'],
      t: 'Skriv på kassa hva som var ødelagt, så husker du å kjøpe nytt til neste år.', g: ['esker', 'etiketter'] },
    { id: 'ski', n: 'Gjør klar ski og vinterutstyr', fra: '01-10', til: '02-15', s: 'vinter', min: 30,
      steg: ['Sjekk bindinger og skistøvler.', 'Rens gammel smøring og legg på ny.', 'Se over staver, votter og sekk.'],
      t: 'Gjør det en kveld før vinterferien, ikke morgenen dere drar.', g: [], buy: ['smoring'] },
    { id: 'ventiler', n: 'Rens ventiler og bytt filter', fra: '02-01', til: '03-31', s: 'vinter', min: 30,
      steg: ['Ta av og vask ventilene på badet og kjøkkenet.', 'Bytt filter i ventilasjonsanlegget om du har det.', 'Støvsug rundt ventilene.'],
      t: 'Skitne filtre gir dårligere luft og høyere strømregning.', g: ['stovsuger', 'oppvaskmiddel'] },
    // Vår
    { id: 'bod_var', n: 'Bytt utstyr i boden til sommeren', fra: '04-01', til: '05-15', s: 'var', r: ['bod'], min: 60,
      steg: ['Rengjør og tørk ski, akebrett og snøskuffe.', 'Sett vinterutstyret bakerst, gjerne i merkede bokser.', 'Ta fram sykler, grill og sommerleker.', 'Kast eller gi bort det som ikke ble brukt i vinter.'],
      t: 'Smør skiene med lagringsvoks før de settes bort, så tørker ikke sålene ut.', g: ['esker', 'etiketter', 'poser'] },
    { id: 'dekk_sommer', n: 'Bytt til sommerdekk', fra: '04-01', til: '05-01', s: 'var', tag: 'bil', min: 45,
      steg: ['Bestill time, eller finn fram jekk og nøkkel.', 'Sjekk mønsterdybden. Sommerdekk må ha minst 1,6 mm.', 'Vask vinterdekkene og lagre dem kjølig og mørkt.'],
      t: 'Piggdekk må av innen første mandag etter andre påskedag, eller innen 1. mai i Nordland, Troms og Finnmark.', g: [], buy: ['sommerdekk'] },
    { id: 'sykkel_klar', n: 'Gjør sykkelen klar', fra: '04-01', til: '05-15', s: 'var', min: 30,
      steg: ['Pump dekkene og se etter sprekker.', 'Rens og olje kjedet.', 'Sjekk bremser, lys og ringeklokke.'],
      t: 'En liten sjekk hjemme sparer deg for kø på verkstedet i mai.', g: [], buy: ['sykkel'] },
    { id: 'vinduer_var', n: 'Vask vinduene', fra: '04-01', til: '05-31', s: 'var', min: 60,
      steg: ['Tørk av karmene først.', 'Vask glasset med lunkent vann og en dråpe oppvaskmiddel.', 'Trekk av med vindusnal og tørk kantene.'],
      t: 'Vask en overskyet dag. I sol tørker vannet før du rekker å trekke av.', g: ['vindusnal', 'glassklut', 'botte', 'oppvaskmiddel'], buy: ['varvask'] },
    { id: 'vinterklaer_bort', n: 'Vask og legg bort vinterklær og -sko', fra: '04-15', til: '05-31', s: 'var', min: 40,
      steg: ['Vask dresser, luer og votter etter vaskelappen.', 'Rens og impregner skoene før de settes bort.', 'Legg det i bokser, og noter hva som blir for lite til neste vinter.'],
      t: 'Noter størrelsene nå. Da vet du hva som trengs når høsten kommer.', g: ['toyvask', 'esker', 'impregnering'] },
    { id: 'utekran_var', n: 'Åpne utekranen igjen', fra: '04-20', til: '05-20', s: 'var', tag: 'hus', min: 10,
      steg: ['Åpne stoppekranen inne.', 'Sjekk at det ikke drypper fra rør eller kran.', 'Koble til hageslangen.'],
      t: 'Drypper det inne etter vinteren, kan røret ha frosset. Følg med noen dager.', g: [] },
    { id: 'hagemobler_ut', n: 'Sett ut og vask hagemøblene', fra: '04-25', til: '05-31', s: 'var', tag: 'hage', min: 45,
      steg: ['Vask møblene med grønnsåpe og børste.', 'Olje treverket hvis det er grått og tørt.', 'Sett ut putene når det er tørt og varmt.'],
      t: 'Olje en tørr dag, og la det trekke inn før møblene brukes.', g: ['gronnsape', 'skrubbeborste', 'botte'] },
    { id: 'grill_rens', n: 'Rengjør grillen', fra: '04-25', til: '05-31', s: 'var', tag: 'hage', min: 30,
      steg: ['Varm opp grillen og børst ristene mens de er varme.', 'Tøm fettbrettet og asken.', 'Sjekk slangen til gassflaska for sprekker.'],
      t: 'Pensle risten med litt olje etterpå, så setter det seg mindre neste gang.', g: ['grillborste', 'avfetting'], buy: ['grill'] },
    // Sommer
    { id: 'tur', n: 'Klargjør tur- og hytteutstyr', fra: '05-20', til: '06-30', s: 'sommer', min: 45,
      steg: ['Sett opp teltet og sjekk at alt er med.', 'Luft soveposer og liggeunderlag.', 'Fyll på førstehjelpsskrinet og sjekk primusen.'],
      t: 'Ha en fast turkasse med det som alltid skal med. Da går pakkingen fort.', g: ['esker'], buy: ['mygg', 'solkrem'] },
    { id: 'terrasse', n: 'Olje eller beis terrassen', fra: '06-01', til: '08-15', s: 'sommer', tag: 'hage', min: 120,
      steg: ['Vask terrassen og la den tørke et par dager.', 'Olje med pensel eller rulle i tørt vær, langs bordene.', 'La det tørke før møblene settes tilbake.'],
      t: 'Olje i skyggen eller om kvelden, ikke i stekende sol.', g: ['terrasseolje'] },
  ];

  const SEASONS = { vinter: 'Vinter', var: 'Vår', sommer: 'Sommer', host: 'Høst' };
  // Det hjemmet ditt har. Brukes til å vise bare det som gjelder deg.
  const TAGS = { bil: 'Bil', hage: 'Hage eller uteplass', hus: 'Enebolig eller rekkehus', barn: 'Barn' };

  window.DATA = Object.assign(window.DATA || {}, { SEASON, SEASON_TASKS, SEASONS, TAGS });
})();
