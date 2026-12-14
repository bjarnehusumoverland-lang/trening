/* Driv – årshjul for innkjøp i Norge: ting det er lurt å kjøpe før de trengs.
   fra/til = MM-DD for når forslaget vises. Går vinduet over nyttår (fra > til), gjelder det fra høsten
   og inn i det nye året. r = romtyper forslaget forutsetter (f.eks. barnerom). s = årstiden det hører til. */
(function () {
  const SEASON = [
    // Før vinteren
    { id: 'refleks', n: 'Refleks til hele familien', fra: '09-01', til: '10-31', s: 'host', why: 'Med refleks blir du sett på rundt 140 meter. Uten blir du sett på 25–30 meter.' },
    { id: 'vinterklaer', n: 'Ull og vinterdress til barna', fra: '09-01', til: '10-31', s: 'host', r: ['barnerom'], why: 'Kjøp før de vanligste størrelsene blir utsolgt.' },
    { id: 'ved', n: 'Ved og opptenningsbriketter', fra: '09-01', til: '10-31', s: 'host', why: 'Om du har peis eller vedovn: tørr ved er lettest å få tak i før sesongen.' },
    { id: 'vinterdekk', n: 'Vinterdekk, hvis de gamle er slitt', fra: '09-15', til: '10-31', s: 'host', why: 'Vinterdekk må ha minst 3 mm mønster. Sjekk i god tid før dekkskiftet.' },
    { id: 'strosand', n: 'Strøsand eller strøgrus', fra: '09-20', til: '11-30', s: 'host', why: 'Kjøp før første glatte morgen. Når glatta kommer, går butikkene ofte tomme.' },
    { id: 'isskrape', n: 'Isskrape og snøkost til bilen', fra: '09-25', til: '11-30', s: 'host', why: 'Første frostmorgen kommer ofte før du venter den.' },
    { id: 'spyler', n: 'Frostsikker spylervæske', fra: '09-25', til: '12-15', s: 'host', why: 'Sommervæske fryser. Velg en som tåler minst minus 18 grader.' },
    { id: 'snoskuffe', n: 'Snøskuffe eller snøskyve', fra: '10-01', til: '11-30', s: 'host', why: 'Sjekk at den gamle er hel før snøen kommer.' },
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
    { id: 'sommerdekk', n: 'Sommerdekk, hvis de gamle er slitt', fra: '03-15', til: '04-30', s: 'var', why: 'Sommerdekk må ha minst 1,6 mm mønster.' },
    { id: 'sykkel', n: 'Sykkelslange, lappesaker og kjedeolje', fra: '03-25', til: '05-15', s: 'var', why: 'Gjør sykkelen klar før det blir fint vær og kø på verkstedet.' },
    { id: 'flatt', n: 'Flåttfjerner', fra: '04-01', til: '05-31', s: 'var', why: 'Flåtten våkner når det blir varmere. Ha én hjemme og én i sekken.' },
    { id: 'hage', n: 'Plantejord og frø', fra: '04-01', til: '05-20', s: 'var', why: 'Så inne i april, og plant ut når frostnettene er over.' },
    { id: 'flagg', n: 'Flagg, vimpler og ballonger til 17. mai', fra: '05-01', til: '05-15', s: 'var', why: 'Vimplene pleier å bli utsolgt de siste dagene før.' },
    { id: 'grill', n: 'Gass eller grillkull', fra: '05-01', til: '06-15', s: 'var', why: 'Sjekk gassflaska før første grillkveld.' },
    // Sommer
    { id: 'solkrem', n: 'Solkrem', fra: '05-20', til: '07-31', s: 'sommer', why: 'Velg faktor 30 eller høyere. Krem fra i fjor kan ha mistet noe av effekten.' },
    { id: 'mygg', n: 'Myggmiddel', fra: '06-01', til: '07-31', s: 'sommer', why: 'Til hytta, turen og lyse kvelder ute.' },
    { id: 'skole', n: 'Skolesaker til skolestart', fra: '08-01', til: '08-18', s: 'sommer', r: ['barnerom'], why: 'Kjøp før skolestart, da er utvalget størst.' },
  ];
  const SEASONS = { vinter: 'Vinter', var: 'Vår', sommer: 'Sommer', host: 'Høst' };

  window.DATA = Object.assign(window.DATA || {}, { SEASON, SEASONS });
})();
