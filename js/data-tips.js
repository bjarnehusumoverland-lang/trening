/* Driv – tips til husoppgavene: slik gjør du det raskt, og utstyret du trenger.
   s = stegene, t = ett tips som sparer tid, g = utstyr (nøkler i GEAR), shop = oppgaven handler om handlelista.
   En oppgave kan låne tipsene til en annen med '@maint:id' eller '@clean:id'. */
(function () {
  const GEAR = {
    mikrofiber: 'Mikrofiberkluter',
    allrens: 'Allrengjøringsmiddel',
    sprayflaske: 'Sprayflaske',
    baderens: 'Baderomsrengjøring',
    toalettrens: 'Toalettrens',
    toalettborste: 'Toalettbørste',
    skrubbeborste: 'Liten skrubbebørste',
    nal: 'Nal til dusjveggene',
    vindusnal: 'Vindusnal',
    glassklut: 'Glassklut',
    glassrens: 'Glassrens',
    oppvaskmiddel: 'Oppvaskmiddel',
    svamp: 'Svamp med skrubbeside',
    skurekrem: 'Skurekrem',
    mopp: 'Gulvmopp med mikrofiber',
    botte: 'Bøtte',
    gronnsape: 'Grønnsåpe',
    stovsuger: 'Støvsuger',
    stovkost: 'Støvkost',
    natron: 'Natron',
    sitronsyre: 'Sitronsyre',
    hansker: 'Gummihansker',
    skrape: 'Skrape til platetopp',
    slukrens: 'Slukrenser eller hårfanger',
    avfetting: 'Avfettingsmiddel',
    oppvaskmaskinrens: 'Maskinrens til oppvaskmaskinen',
    vaskemaskinrens: 'Maskinrens til vaskemaskinen',
    toyvask: 'Tøyvask',
    sengetoy: 'Et ekstra sett sengetøy',
    poser: 'Søppelsekker og poser',
    esker: 'Oppbevaringsbokser eller kurver',
    etiketter: 'Etiketter og tusj',
    skuffeinnsats: 'Skuffeinnsats',
    borrelaas: 'Borrelåsbånd til ledninger',
    fryseposer: 'Fryseposer',
    mappe: 'Mappe eller perm',
    batteri: 'Batteri til røykvarsleren',
    impregnering: 'Impregneringsspray',
    vakuumposer: 'Vakuumposer til klær',
    grillborste: 'Grillbørste',
    terrasseolje: 'Terrasseolje og pensel',
  };

  const clean = {
    stov: { s: ['Rydd løse ting opp fra gulvet først, så går resten fort.', 'Start i det innerste hjørnet og jobb deg mot døra.', 'Ta lister og under møbler med munnstykket annenhver gang.'], t: 'Tøm beholderen eller bytt pose når den er halvfull. Da suger den mye bedre.', g: ['stovsuger'] },
    gulv: { s: ['Støvsug først, ellers flytter du bare skitten rundt.', 'Ha en skvett grønnsåpe i lunkent vann. Mindre er mer.', 'Vri moppen godt og vask fra innerst i rommet mot døra.'], t: 'En godt oppvridd mikrofibermopp er nok på de fleste gulv, og gulvet er tørt på få minutter.', g: ['mopp', 'botte', 'gronnsape'] },
    overflater: { s: ['Jobb ovenfra og ned: hyller, så bord, så lister.', 'Bruk en lett fuktet mikrofiberklut. Den binder støvet i stedet for å spre det.', 'Brett kluten i fire, så har du åtte rene sider.'], t: 'Ta hele rommet i én runde med samme klut i stedet for å gå fram og tilbake.', g: ['mikrofiber', 'allrens'] },
    toalett: { s: ['Ha toalettrens under kanten og la det virke mens du tar resten.', 'Tørk ovenfra og ned: sisterne, lokk, sete og til slutt foten.', 'Skrubb skålen med børsten og trekk ned.'], t: 'Ha en egen klut, gjerne i egen farge, som bare brukes på toalettet.', g: ['toalettrens', 'toalettborste', 'mikrofiber', 'hansker'] },
    dusj: { s: ['Spray baderomsrengjøring på vegger, kraner og glass, og la det virke et par minutter.', 'Skrubb fuger og hjørner med en liten børste.', 'Skyll med dusjen og trekk av vannet med nalen.'], t: 'Trekk av veggene med nalen etter hver dusj. Da får kalk og mugg nesten ikke feste.', g: ['baderens', 'skrubbeborste', 'nal', 'hansker'] },
    servant: { s: ['Spray på servant og kran, og la det virke mens du tar speilet.', 'Tørk speilet med fuktig klut og poler med en tørr.', 'Tørk over servant og kran, og avslutt med tørr klut.'], t: 'En tørr klut over kranen til slutt gjør at det ser rent ut lenge.', g: ['baderens', 'mikrofiber', 'glassklut'] },
    sengetoy: { s: ['Ta av alt på én gang og legg det rett i vaskemaskinen.', 'Luft dyna og puta i vinduet mens du finner fram nytt sett.', 'Vreng dynetrekket, ta tak i hjørnene på dyna gjennom trekket og rist det på plass.'], t: 'Med to sett sengetøy slipper du å vente på vasken.', g: ['toyvask', 'sengetoy'] },
    benk: { s: ['Rydd benken først og sett ting på plass.', 'Tørk med allrengjøring, ovenfra og ned.', 'Ta håndtakene ekstra. Det er der fettet sitter.'], t: 'Bland allrens og vann i en sprayflaske, så står den alltid klar.', g: ['allrens', 'mikrofiber', 'sprayflaske'] },
  };

  const maint = {
    hand: { s: ['Vask håndklær og kluter på 60 grader.', 'Legg oppvaskbørsten i oppvaskmaskinen, eller i kokende vann et par minutter.'], t: 'Bytt kjøkkenkluten oftere enn du tror. Mikrofiberkluter tåler mange vask.', g: ['toyvask', 'mikrofiber'] },
    kjol: { s: ['Ta ut én hylle om gangen og kast det som er gått ut.', 'Vask hyller og skuffer med lunkent vann og litt oppvaskmiddel.', 'Tørk godt før maten settes tilbake.'], t: 'Ta det rett før du handler. Da er kjøleskapet nesten tomt.', g: ['oppvaskmiddel', 'svamp', 'mikrofiber'] },
    sluk: { s: ['Ta av risten og fjern hår og smuss.', 'Skrubb sluket med en liten børste og baderomsrengjøring.', 'Skyll godt med varmt vann.'], t: 'En hårfanger i sluket gjør denne jobben nesten unødvendig.', g: ['slukrens', 'skrubbeborste', 'baderens', 'hansker'] },
    opps: { s: ['Ta ut filteret og skyll det under springen.', 'Tørk av gummipakningen rundt døra.', 'Kjør et tomt program med maskinrens.'], t: 'Et rent filter gir renere oppvask. Det tar to minutter.', g: ['oppvaskmaskinrens', 'skrubbeborste'] },
    kalk: { s: ['Fyll vannkokeren halvveis med vann og en spiseskje sitronsyre.', 'Kok opp og la det stå en halvtime.', 'Skyll godt, og kok opp rent vann én gang før bruk.'], t: 'Sitronsyre er billig, lukter ingenting og virker bedre enn eddik. Til kaffetrakteren kjører du samme blanding gjennom.', g: ['sitronsyre'] },
    sopp: { s: ['Tøm bøtta og skyll den i dusjen eller ute.', 'Vask med oppvaskmiddel og børste.', 'La den tørke helt før du setter i ny pose.'], t: 'Et ark avispapir i bunnen suger opp søl.', g: ['oppvaskmiddel', 'skrubbeborste', 'hansker'] },
    ovn: { s: ['Rør natron og litt vann til en grøt og smør den på innsiden av ovnen.', 'La det virke over natta.', 'Tørk ut med fuktig klut, og bruk svampen der det sitter fast.'], t: 'Natron er skånsomt og luktfritt. Ovnsrens går raskere, men lukter sterkt.', g: ['natron', 'svamp', 'hansker'] },
    vifte: { s: ['Ta ut fettfilteret.', 'Vask det i oppvaskmaskinen, eller bløtlegg i varmt vann med oppvaskmiddel.', 'Tørk av viftehetta med avfettingsmiddel.'], t: 'De fleste filtre av metall tåler oppvaskmaskin. Sjekk bruksanvisningen.', g: ['avfetting', 'oppvaskmiddel', 'mikrofiber'] },
    vindu: { s: ['Tørk av karmen først.', 'Vask glasset med lunkent vann og en dråpe oppvaskmiddel.', 'Trekk av med vindusnal og tørk kantene.'], t: 'Vask vinduer en overskyet dag. I sol tørker vannet før du rekker å trekke av.', g: ['vindusnal', 'glassklut', 'botte', 'oppvaskmiddel'] },
    vask: { s: ['Tørk rent inne i gummipakningen.', 'Ta ut og skyll såpeskuffen.', 'Kjør et tomt program på 90 grader med maskinrens.'], t: 'La døra og såpeskuffen stå på gløtt etter vask, så slipper du lukt.', g: ['vaskemaskinrens', 'mikrofiber', 'skrubbeborste'] },
    lister: { s: ['Støvsug listene med børstemunnstykket.', 'Tørk med lett fuktet klut og litt allrens.', 'Ta dørkarmer og dører ovenfra og ned.'], t: 'Ta hele boligen i én runde med samme bøtte, så blir det fort gjort.', g: ['allrens', 'mikrofiber', 'botte'] },
    royk: { s: ['Trykk på testknappen til den piper.', 'Piper den svakt eller ikke i det hele tatt, bytt batteri.'], t: 'Bytt batteri samme dag hvert år, for eksempel 1. desember.', g: ['batteri'] },
    madr: { s: ['Dryss litt natron over madrassen og la det ligge en halvtime.', 'Støvsug med møbelmunnstykket.', 'Snu eller roter madrassen, og la den lufte uten sengetøy.'], t: 'Natronet tar lukt, og støvsugeren tar natronet.', g: ['natron', 'stovsuger'] },
    bod: { s: ['Sett en timer og ta én hylle eller ett hjørne.', 'Kast, gi bort, eller samle i bokser.', 'Merk boksene, så finner du fram neste gang.'], t: 'Gjennomsiktige bokser med etikett gjør boden lett å bruke.', g: ['esker', 'etiketter', 'poser'] },
    dyner: { s: ['Sjekk vaskelappen. De fleste dyner tåler 60 grader.', 'Bruk litt mindre tøyvask enn vanlig.', 'Tørk med et par tennisballer i tørketrommelen, eller ute på en tørr dag.'], t: 'Dyna må bli helt tørr helt inn, ellers blir den klumpete og lukter.', g: ['toyvask'] },
  };

  const rydd = (s, t, g) => ({ s, t, g: g || ['poser'] });
  const extra = {
    // Uke 1
    'Rydd én hylle i kjøleskapet': { s: ['Ta ut alt på hylla.', 'Kast det som er gått ut eller har stått for lenge.', 'Tørk hylla med fuktig klut og litt oppvaskmiddel.', 'Sett det som må spises først, fremst.'], t: 'Ta det rett før du handler, så vet du også hva som mangler.', g: ['oppvaskmiddel', 'mikrofiber'] },
    'Rengjør platetoppen og sprutsonen': { s: ['La platetoppen bli kald.', 'Fjern fastbrent med skrapen, holdt nesten flatt.', 'Tørk over med litt skurekrem og fuktig klut, og poler med en tørr.', 'Ta flisene bak med allrens.'], t: 'Tørk av sprut mens det er ferskt, så slipper du skrapen neste gang.', g: ['skrape', 'skurekrem', 'mikrofiber', 'allrens'] },
    'Rydd skuffen under vasken': rydd(['Ta alt ut og kast tomme flasker.', 'Tørk av bunnen og sjekk at det ikke drypper.', 'Samle like ting i bokser.'], 'Én boks til oppvask og én til rengjøring holder lenge.', ['esker', 'mikrofiber']),
    'Finn faste plasser til småting som flyter': rydd(['Samle småtingene i én kurv.', 'Gi hver ting en fast plass nær der du bruker den.', 'Det som ikke får plass, kan gå.'], 'En liten kurv per kategori gjør det lett å holde orden.', ['esker', 'etiketter']),
    'Rydd én flate som samler rot': rydd(['Velg én flate: benk, kommode eller bord.', 'Ta alt bort og tørk av.', 'Sett tilbake bare det som skal bo der. Resten får en plass, eller går ut.'], 'En kurv for «skal et annet sted» gjør det raskt.', ['esker', 'mikrofiber']),
    'Sorter én lekekasse': rydd(['Tøm kassa på gulvet.', 'Kast det som er ødelagt, og legg til side det barna har vokst fra.', 'Samle småbiter i egne poser eller bokser.'], 'Bytt leker i rotasjon: noen i boden, noen fremme. Da blir de spennende igjen.', ['esker', 'poser']),
    'Brett og legg bort en kurv med klær': { s: ['Sett på en sang eller en podkast.', 'Brett rett ned i bunker per person eller skuff.', 'Legg bort med en gang, så bunkene ikke blir stående.'], t: 'Brett mens klærne er nyvasket og varme. Da blir det færre skrukker.', g: [] },
    // Uke 2
    'Tørk av kjøkkenfrontene': { s: ['Spray allrens på kluten, ikke rett på frontene.', 'Tørk ovenfra og ned, skap for skap.', 'Ta håndtakene ekstra og avslutt med tørr klut.'], t: 'Varmt vann og en dråpe oppvaskmiddel løser fett bedre enn mye middel.', g: ['allrens', 'mikrofiber', 'sprayflaske'] },
    'Rydd medisinskapet og kast det som er gått ut': rydd(['Ta ut alt.', 'Sjekk datoene og legg utgått medisin i en pose.', 'Lever posen på apoteket, ikke i søpla.'], 'Skriv det du må kjøpe nytt av rett på handlelista.', ['poser']),
    'Tørk av dørkarmer og lister i gangen': '@maint:lister',
    'Sorter sko og yttertøy i gangen': rydd(['Ta fram alt som står og henger.', 'Sett bort det som ikke er i sesong.', 'Gi bort det ingen bruker.'], 'En kurv per person til luer og votter sparer mye leting.', ['esker', 'poser']),
    'Rydd én kjøkkenskuff': rydd(['Ta alt ut og tørk skuffen.', 'Kast det som er dobbelt eller ødelagt.', 'Bruk en innsats eller små bokser, så holder det seg.'], 'Det du bruker hver dag, legges fremst.', ['skuffeinnsats', 'mikrofiber']),
    'Vask mikrobølgeovnen innvendig': { s: ['Sett inn en bolle vann med en sitronskive eller en skvett eddik.', 'Kjør på full effekt i tre minutter, og la døra være lukket ett minutt til.', 'Tørk ut med fuktig klut. Dampen har løst det meste.'], t: 'Ta ut tallerkenen og vask den i oppvaskmaskinen.', g: ['mikrofiber'] },
    'Gå gjennom posten og papirbunken': rydd(['Ha en pose og en mappe klar.', 'Ta hvert ark én gang: kast det, gjør det nå, eller legg det i mappa.', 'Ta bilde av det du må ta vare på, men ikke trenger på papir.'], 'Det som tar under to minutter, gjør du med en gang.', ['mappe', 'poser']),
    // Uke 3
    'Rydd under vasken på badet': rydd(['Ta alt ut og kast tomme og gamle produkter.', 'Tørk av bunnen.', 'Samle like ting i bokser.'], 'En boks med reserver gjør det lett å se hva som må kjøpes.', ['esker', 'mikrofiber']),
    'Tørk støv på toppen av skap og hyller': { s: ['Bruk en stol eller gardintrapp som står stødig.', 'Ta støvet med en lett fuktet klut, ikke en tørr.', 'Støvsug gulvet etterpå.'], t: 'Legg bakepapir på toppen av kjøkkenskapene. Neste gang bytter du bare arket.', g: ['mikrofiber', 'stovkost'] },
    'Rydd nattbordet': rydd(['Ta alt av, og tøm skuffen.', 'Sett bort kopper og glass, og kast det du ikke trenger.', 'La bare det du bruker hver kveld bli igjen.'], 'En liten skål til smykker og ladeledning gjør bordet ryddig.', ['mikrofiber']),
    'Sorter én skuff i kommoden': rydd(['Tøm skuffen.', 'Legg til side det som er slitt eller ikke blir brukt.', 'Brett på høykant, så ser du alt med en gang.'], 'Høykant gir plass til mer og holder orden lenger.', ['poser']),
    'Vask søppelbøtta': '@maint:sopp',
    'Tørk av lysbrytere og dørhåndtak': { s: ['Spray allrens på kluten.', 'Gå én runde i hele boligen: brytere, håndtak og fjernkontroller.', 'Tørk over med tørr klut.'], t: 'Her er flest hender innom. Ti minutter gjør stor forskjell i forkjølelsestida.', g: ['allrens', 'mikrofiber'] },
    'Rydd én hylle i stua': rydd(['Ta alt av hylla og tørk av.', 'Sett tilbake færre ting enn du tok av.', 'Gi bort eller flytt resten.'], 'Litt luft mellom tingene gjør at hylla ser ryddig ut.', ['mikrofiber', 'poser']),
    // Uke 4
    'Rengjør sluket i dusjen': '@maint:sluk',
    'Rydd krydderhylla': rydd(['Ta ut alt og sjekk datoene.', 'Kast gammelt, og slå sammen det du har to av.', 'Sett det du bruker mest fremst.'], 'Skriv det som er tomt rett på handlelista.', ['etiketter', 'mikrofiber']),
    'Støvsug under sofaen': { s: ['Ta av putene og støvsug sprekkene.', 'Bruk det flate munnstykket under sofaen.', 'Se etter fjernkontroller og leker mens du er der.'], t: 'Dytt sofaen litt ut en gang i blant, så får du med alt.', g: ['stovsuger'] },
    'Rydd skuffen med ledninger og ladere': rydd(['Ta ut alt og finn ut hva hver ledning hører til.', 'Kast ledninger til ting du ikke har lenger.', 'Kveil og fest resten.'], 'Merk laderne med en lapp, så slipper du å lete.', ['borrelaas', 'etiketter']),
    'Sorter ut klær som er blitt for små': rydd(['Ta én skuff eller hylle om gangen.', 'Legg det som er for lite i en pose.', 'Gi bort, selg eller lever til innsamling.'], 'Ha en fast pose i skapet til klær som er blitt for små.', ['poser']),
    'Vask speil og glassflater': { s: ['Tørk med fuktig mikrofiberklut.', 'Poler med en tørr glassklut.', 'Ta glassbord og glassdører i samme runde.'], t: 'Rent vann og mikrofiber holder. Glassrens trengs bare der det er fett.', g: ['glassklut', 'mikrofiber', 'glassrens'] },
    'Rydd i fryseren': rydd(['Ta ut én skuff om gangen.', 'Kast det som er frostbrent eller som ingen vet hva er.', 'Merk posene med innhold og dato.'], 'Ha en liste på frysedøra over det som er der, så blir det brukt.', ['fryseposer', 'etiketter']),
    // Uke 5
    'Tørk av kjøkkenvifta': '@maint:vifte',
    'Rydd én hylle i garderoben': rydd(['Ta alt ut av hylla.', 'Legg til side det du ikke har brukt på et år.', 'Brett og sett tilbake det du faktisk bruker.'], 'Like bunker med det mest brukte øverst gjør morgenen enklere.', ['poser']),
    'Rengjør såpeskuffen i vaskemaskinen': { s: ['Trekk ut skuffen helt. Ofte er det en knapp bak.', 'Skyll den i varmt vann og skrubb med en liten børste.', 'Tørk av åpningen i maskinen før du setter skuffen inn.'], t: 'La skuffen stå på gløtt etter vask, så tørker den.', g: ['skrubbeborste', 'mikrofiber'] },
    'Rydd i boden i ti minutter': '@maint:bod',
    'Vask putetrekk og pledd': { s: ['Sjekk vaskelappene.', 'Vask trekkene vrengt, med glidelåsen igjen.', 'Rist pleddene godt før de legges tilbake.'], t: 'Fyll maskinen med alt fra stua, så holder det med ett program.', g: ['toyvask'] },
    'Gi lekene i stua en fast plass': rydd(['Samle alle lekene i stua.', 'Velg én kurv eller hylle som er lekenes plass.', 'Det som ikke får plass, går tilbake til barnerommet.'], 'En kurv uten lokk er lettest for barna å rydde i selv.', ['esker']),
    'Tørk av vinduskarmene': { s: ['Ta bort tingene i karmen.', 'Støvsug støv og døde insekter.', 'Tørk med fuktig klut og litt allrens.'], t: 'Ta ett rom om gangen, og sett færre ting tilbake.', g: ['allrens', 'mikrofiber', 'stovsuger'] },
    // Uke 6
    'Rydd i matskapet og sjekk datoer': { s: ['Ta ut én hylle om gangen.', 'Sett det som snart går ut, fremst.', 'Skriv det som mangler på handlelista.'], t: 'Det du ser, blir brukt. Sett like ting sammen.', g: ['esker'], shop: true },
    'Rengjør filteret i oppvaskmaskinen': '@maint:opps',
    'Gå gjennom håndklær og kluter': rydd(['Legg alt fram.', 'Slitte håndklær kan bli kluter til grovt arbeid.', 'Behold det du faktisk bruker.'], 'To håndklær per person er nok for de fleste.', ['poser']),
    'Rydd under senga': rydd(['Trekk ut alt.', 'Støvsug under senga.', 'Sett tilbake bare det som ligger i bokser.'], 'Lave bokser med lokk holder støvet ute.', ['esker', 'stovsuger']),
    'Tørk støv av lampene': { s: ['Slå av lampene og la dem bli kalde.', 'Tørk skjermene med lett fuktet klut eller støvkost.', 'Ta pærene forsiktig med en tørr klut.'], t: 'Rene lamper gir merkbart mer lys.', g: ['mikrofiber', 'stovkost'] },
    'Sorter bøker og blader': rydd(['Ta én hylle om gangen.', 'Gi bort det du ikke kommer til å lese igjen.', 'Lever gamle blader til papirgjenvinning.'], 'Bibliotek og bruktbutikker tar gjerne imot bøker.', ['poser']),
    'Tøm og rydd veska eller sekken du bruker mest': rydd(['Tøm alt ut på et bord.', 'Kast kvitteringer og søppel.', 'Legg tilbake bare det du trenger hver dag.'], 'En liten pung til småting gjør det lett å bytte veske.', []),
    // Uke 7
    'Avkalk vannkokeren eller kaffetrakteren': '@maint:kalk',
    'Rydd i baderomsskapet': rydd(['Ta alt ut og kast det som er gammelt.', 'Tørk av hyllene.', 'Sett det du bruker hver dag i øyehøyde.'], 'Samle reserver i én boks, så ser du hva som må kjøpes.', ['esker', 'mikrofiber']),
    'Tørk av dørene på begge sider': { s: ['Start rundt håndtaket, der er det mest fingermerker.', 'Tørk ovenfra og ned med allrens.', 'Ta karmen til slutt.'], t: 'Ta alle dørene i én runde med samme bøtte.', g: ['allrens', 'mikrofiber', 'botte'] },
    'Rydd skrivebordet': rydd(['Ta alt av bordet.', 'Kast papir du ikke trenger, og legg resten i en mappe.', 'Tørk av, og sett tilbake bare det du bruker daglig.'], 'Et tomt bord om kvelden gjør det lettere å begynne neste dag.', ['mappe', 'mikrofiber']),
    'Sorter tegnesaker og hobbyting': rydd(['Test tusjene og kast de som er tørre.', 'Samle like ting i egne bokser.', 'Gi bort det ingen bruker.'], 'Gjennomsiktige bokser gjør at barna finner fram selv.', ['esker', 'poser']),
    'Rist teppene og vask dørmatta': { s: ['Rist teppene ute.', 'Støvsug gulvet under dem.', 'Vask dørmatta i maskinen hvis den tåler det, eller spyl den ute.'], t: 'En god matte ute og en inne holder mye skitt unna.', g: ['stovsuger'] },
    'Gi bort eller kast fem ting du ikke trenger': rydd(['Gå en runde med en pose.', 'Finn fem ting du ikke har brukt på et år.', 'Sett posen ved døra, så den blir med ut neste gang.'], 'Fem ting i uka blir over 250 ting i året.', ['poser']),
    // Uke 8
    'Rengjør ovnsdøra og stekebrettene': { s: ['Bløtlegg brettene i varmt vann med oppvaskmiddel.', 'Smør natrongrøt på glasset i døra og la det virke en stund.', 'Tørk av glasset og skrubb brettene.'], t: 'Bakepapir på brettene sparer deg for mye skrubbing.', g: ['natron', 'svamp', 'oppvaskmiddel'] },
    'Tørk av radiatorer og panelovner': { s: ['Slå dem av og la dem bli kalde.', 'Støvsug mellom ribbene med det smale munnstykket.', 'Tørk over med fuktig klut.'], t: 'Rene ovner varmer bedre og lukter ikke brent støv.', g: ['stovsuger', 'mikrofiber'] },
    'Rydd i vaskerommet': '@maint:bod',
    'Gå gjennom hudpleie og hygieneartikler': rydd(['Ta fram alt.', 'Kast det som er gammelt eller har skilt seg.', 'Samle reservene på ett sted.'], 'De fleste kremer holder rundt et år etter åpning. Se på det lille boks-symbolet på emballasjen.', ['poser', 'esker']),
    'Sorter garderoben: kast eller gi bort': rydd(['Ta én del om gangen: gensere, bukser, kjoler.', 'Det du ikke har brukt på et år, kan gå.', 'Lever til innsamling samme uke.'], 'Snu kleshengerne bakvendt. Når du har brukt et plagg, henger du det riktig vei. Etter et halvt år ser du hva du faktisk bruker.', ['poser']),
    'Rydd én skuff eller kurv med «diverse»': rydd(['Tøm den på et bord.', 'Gi hver ting en fast plass, eller la den gå.', 'Det som blir igjen, er den nye diverse-skuffen.'], 'En diverse-skuff er helt fint, så lenge alt får plass.', ['esker']),
    'Planlegg neste ukes middager og rydd kjøleskapet før handling': { s: ['Se hva som er i kjøleskapet og bør brukes først.', 'Velg fire eller fem middager for uka.', 'Skriv det som mangler på handlelista.'], t: 'Faste middagsdager, som fisk på mandag og suppe på torsdag, gjør planleggingen raskere.', g: [], shop: true },
  };

  const TIPS = { clean, maint, extra };
  // Finn tipsene til en oppgave. kind: clean | maint | extra, key: oppgavenøkkel eller navnet på ekstraoppgaven.
  function tip(kind, key) {
    let t = TIPS[kind] && TIPS[kind][key];
    if (typeof t === 'string') { const [k, id] = t.slice(1).split(':'); t = TIPS[k][id]; }
    return t || null;
  }

  window.DATA = Object.assign(window.DATA || {}, { GEAR, TIPS, tip });
})();
