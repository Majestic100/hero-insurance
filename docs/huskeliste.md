# Huskeliste

Alt, der skal besluttes, gennemgås eller vendes med andre, før siden går
live. Listen opdateres løbende, når nye spørgsmål dukker op.

Markering: **[Blokerer lancering]** skal være løst, før siden må tage imod
rigtige leads.

## Med partnerne

- [ ] **Nyt valgfrit felt: "Hvad betaler du ca. om måneden i dag?"** (2026-12-15)
  på alle typer undtagen ejerskifte. Udfyldes fra prisberegneren på
  forsiden og går med til partneren og GoHighLevel (i svarene). Det er kundens
  skøn, ikke en præcis pris. Fortæl
  partnerne, at feltet kan være tomt.
- [ ] **Hvor hurtigt ringer partneren?** Forsiden siger "En rådgiver ringer
  dig op" uden tid, indtil du skriver en tidsramme, som partnerne holder,
  fx "inden for 1 hverdag". Kode: `PARTNER_CALL_TIMEFRAME` i
  `src/config/site.ts`.

- [ ] **Kortere spørgeflow, fortæl partnerne det** (2026-12-15). Det får
  partnerne nu, som de ikke fik før, eller som er ændret:
  - Navn kommer som fornavn og efternavn som før, men kunden skriver det i
    ét felt. Vi deler ved sidste mellemrum ("Anne Marie Hansen" bliver
    fornavn "Anne Marie", efternavn "Hansen").
  - Kunden skriver sin adresse i ét felt ("Din adresse") med forslag fra
    adresseregistret (2026-12-17). Vejnavn og husnummer, postnummer og by
    sendes som før. Er en boligadresse allerede valgt (hus, indbo, ejerskifte
    eller fritidshus), genbruges den med en "Ret adresse"-knap. Bemærk: ved
    fritidshus og ejerskifte er det boligens adresse, som kunden kan rette,
    hvis de bor et andet sted.
  - By kommer fra adressen, ellers fra postnummeret, og kan være tom.
  - Boligtype, areal, byggeår og tagtype kommer fra BBR, når adressen er
    valgt på listen. Kunden kan rette dem. Mangler BBR tagtypen, står der
    "Ved ikke". Med etage og dør (fx "Jyllands Allé 20 st 1") hentes
    lejlighedens eget areal.
  - Indbo: "Ejer eller lejer du?" er forvalgt, når BBR er klar (andel,
    almen bolig eller udlejet, eller privat ejer, der selv bor der). Ellers
    intet forvalg. Kunden kan altid ændre det.
  - Partnerne og GHL kan se, om hvert boligtal kom fra BBR, blev rettet af
    kunden eller blev udfyldt af kunden.
  - Båd: kun type, mærke og model og værdi er krævet. Resten er valgfrit.
  - MC: mærke, model og årgang kommer fra nummerpladen. Uden nummerplade
    vælger kunden dem selv.
  - Camping: nummerpladen er første spørgsmål, og mærke, model og årgang
    spørges ikke, når den findes. Værdien er et interval (fx
    "200.000-350.000 kr."), ikke et beløb (2026-12-17).
  - Rejse: afbestilling er valgfri.
  - Ejerskifte: tilstandsrapport er valgfri.
  - Liv: forsikringssum er nu et interval med "Ved ikke", ikke et beløb.
  - Ny type: Sundhedsforsikring. BA Agentur får alle typer, så de får også
    den. Spørg, om de vil have den.
  Kode: `src/config/forms/steps/`.
- [ ] **Campingdækning forvalgt til "Ansvar og kasko"** (2026-12-15). Der er
  ingen leads endnu at tælle på. Ret den, hvis tallene senere viser noget
  andet. Kode: `src/config/forms/steps/caravan.ts`.

- [x] **Spørgsmålene pr. forsikringstype** (2026-11-10): vi spørger om det
  samme som Findforsikring eller mere, så partnerne har det, de plejer at
  få. De kan stadig bede om ændringer.
  Kode: `src/config/forms/steps/` (én fil pr. type).
- [x] **Intervaller og svarmuligheder** (løst 2026-11-10 uden at kende
  partnernes prisgrupper): fine intervaller kan altid lægges sammen til
  grove, men grove kan aldrig deles. Derfor: **beløb** hvor brugeren kender
  tallet (bådens og campingvognens værdi, livsforsikringssum, salgspris),
  og **finere intervaller** hvor brugeren gætter (kørsel om året i trin af
  5.000 km op til 30.000, så 30-40.000 og over 40.000; indboets værdi i
  trin op til over 1,5 mio. kr.). Bruger en partner andre grupper, kan vi
  oversætte ved levering. Kode: `src/config/forms/steps/`.
- [x] **Listen over forsikringsselskaber** i "Nuværende selskab": udvidet til
  46 selskaber efter Findforsikrings liste (2026-11-10). Codan og
  Topdanmark er bevaret, fordi mange stadig kender deres police under det
  navn. Kode: `src/config/forms/insurers.ts`.
- [x] **Bildata til partnerne** (løst 2026-11-10 som Findforsikring): ved
  nummerplade får partnerne faste felter (mærke, model, variant, årgang,
  drivmiddel, motor i kW, vægt, stelnummer, første indregistrering, leasing,
  seneste syn) og alt det øvrige fra Motorregistret. **Årgang** tages fra
  registeret, ellers fra stelnummeret (10. tegn, fx hos VW-koncernen),
  ellers fra første indregistrering; feltet `model_year_source` siger
  hvilken.
- [x] **Tagtyper** (besluttet 2026-11-10, som Findforsikring): Hårdt tag,
  Fladt tag, Stråtag, Andet og Ved ikke. BBR's tagmateriale oversættes
  automatisk (tegl, beton, eternit og metal er hårdt tag; tagpap er fladt
  tag; strå er stråtag). Kode: `ROOF_TYPES` i
  `src/config/forms/steps/shared.ts`.
- [x] **Skadefri år eller år med bil i eget navn** (besluttet 2026-11-10,
  som Findforsikring): kun år med bil i eget navn, valgfrit under "Vis
  flere detaljer". Skadefri år er fjernet fra bilforsikringen (MC beholder
  det).
- [x] **Fri tekst til selskaberne** (besluttet 2026-11-10): beholdes, som hos
  Findforsikring og Forsikringsportalen, med advarslen om helbred i
  hjælpeteksten.
- [x] **Medlemskab af fagforening eller forening** (bygget 2026-11-10, som
  Findforsikring): valgfrit spørgsmål på kontakttrinnet. Vælger brugeren en
  fagforening, kræves et særskilt, udtrykkeligt samtykke (GDPR art. 9), der
  gemmes som bevis; FDM, Ældresagen og andre foreninger kræver det ikke.
  Advokaten skal godkende samtykketeksten (`consentMembership` i
  `src/config/forms/consents.ts`).
- [x] **Fødselsår** (besluttet 2026-11-10): vi beholder fødselsåret.
  Findforsikring spørger kun om alder, så det er mindst lige så godt.
- [x] **Nummerplade til MC, ATV og knallert** (besluttet 2026-11-10, som
  Findforsikring): valgfri; brugeren kan fortsætte uden.
- [ ] **Levering af leads (modul 8):** vi har bygget en standard, som vi
  kan tilbyde alle partnere: hvert lead sendes med det samme som signeret
  JSON til partnerens HTTPS-adresse, og ved fejl prøver vi igen i op til to
  døgn. Beskrivelsen til partnerne står i `src/lib/delivery/README.md`.
  Kan de tage imod det, eller kræver nogen e-mail eller fil? Svarene sendes
  som koder (fx `annual`, `europe`); vil de hellere have teksterne?
- [ ] **E-mail fra siden (bygget 2026-11-23):** leads kan nu sendes til en
  partner på e-mail (en læsbar e-mail med kontaktoplysninger, svar og
  samtykke), og du får en e-mail, hvis et lead ikke kan leveres. Det
  sender via jeres e-mail hos Simply.com. Det skal du gøre i Vercel
  (Settings > Environment Variables, kun **Production**):
  `SMTP_USER` = afsenderadressen (anbefaling: opret
  leads@blivgodtforsikret.dk hos Simply, så kunde-e-mails ikke blandes med
  leads), `SMTP_PASSWORD` = dens kodeord, og `ALERT_EMAIL` =
  kontakt@blivgodtforsikret.dk. Partnerens adresse sættes som
  `PARTNER_<ID>_EMAIL`, når Claude har sat partneren op. Send ikke
  kodeordet til Claude.
- [ ] **Første partner: forsikringsformidler hos Tryg (aftale indgået,
  2026-11-18).** Partneren skal have alle leads, uanset forsikringstype
  (dit valg, 2026-12-09), og leads sendes på e-mail. Claude mangler for at sætte dem op: det navn, der skal stå
  på partnerlisten, deres registrering hos Finanstilsynet, hvilke af de 12
  forsikringstyper de vil have, og hvordan de vil modtage leads. Vi har
  bygget levering som signeret JSON til en HTTPS-adresse; kan de ikke tage
  imod det, skal vi vælge e-mail eller GoHighLevel (skal bygges).
  **Send dem `docs/partnere/partnerinformation.pdf`** (2026-11-30): den
  forklarer, hvad de får og hvordan, viser et eksempel på en lead-e-mail
  og har de spørgsmål, de skal svare på.
- [x] **Fordeling (markedspraksis, 2026-11-10):** op til 3 partnere pr. lead,
  ligesom Findforsikring og Forsikringsportalen. Partnerne prioriteres i
  den rækkefølge, de står i `src/config/partners.ts`; først så hver valgt
  forsikring får mindst ét selskab, derefter fyldes op. Samtykketeksten
  siger "op til 3". Hvem der får hvilke typer, afgøres af aftalerne.
- [ ] **Resultat pr. lead (feedback til Meta):** partnerne skal fortælle os,
  hvordan det gik med hvert lead (fx kontaktet, tilbud givet, solgt), så vi
  kan sende de gode leads tilbage til Meta og optimere annoncerne efter dem
  (modul 8). Bygget som API: kontaktet, tilbud givet, solgt, ikke
  interesseret, kunne ikke træffes og ugyldigt. Kan de levere dem? **Vigtigt:**
  Meta bruger kun hændelser, der kommer inden for få dage efter klikket, så
  partnerne skal melde "kontaktet" og "tilbud givet" hurtigt (helst samme
  dag), ikke først når der er solgt.
- [ ] **Partnernes tekniske kontakt og nøgler:** for hver partner skal vi
  have en HTTPS-adresse til levering, og de skal have en hemmelig nøgle til
  signaturen og en API-nøgle til resultater (vi laver dem).

- [ ] **Pris: enkelt lead mod pakke** (2026-12-30, Sinans idé). Aftal en
  højere pris, når leadet har to eller flere forsikringer. `partner_prices`
  har i dag én pris pr. partner, så pakkeprisen kræver en lille
  databaseændring, når den er aftalt.
- [ ] **Links til bilforhandlere og køberrådgivere** (2026-12-30, Sinans
  idé). Virker uden ny kode, fx
  `/lp/bil?utm_source=forhandler&utm_medium=qr&utm_campaign=<navn>`. Spørg
  advokaten om forhandlerens betaling og rolle, før I betaler pr. lead:
  forhandleren må ikke rådgive om forsikring.
- [ ] **SMS lige efter formularen** (2026-12-30). GoHighLevel-kontoen har kun
  et amerikansk nummer. Et svar på "formiddag eller eftermiddag" kræver et
  dansk nummer, og svaret skal nå rådgiveren, som i dag kun får e-mail.

## Juridisk (advokat eller GDPR-rådgiver)

- [ ] **Betingelser side om side (`/guide/forsikringsbetingelser`)**
  (2026-12-30, live, ikke en blokering). Læseren vælger bil eller indbo og to
  eller tre af Tryg, If (tidligere Topdanmark) og GF og ser, hvad der står i
  betingelserne. Tilbage:
  1. Spørg advokaten: må vi vise dækning hos navngivne selskaber side om side
     i et interaktivt værktøj uden formular, priser og vinder, når vi får
     betaling pr. lead og vores partner formidler for Tryg? Det er tættere på
     forsikringsformidling end de to sider om navngivne selskaber. Er svaret
     nej, tages siden ned.
  2. Et menneske læser de 35 punkter igennem mod selskabernes PDF'er. Claude
     har gjort det, men ingen person endnu. Sidetal står ved hvert punkt.
  3. Tjek for nye betingelser hver tredje måned, første gang i marts 2027.
     Kode: `src/config/terms-comparison.ts`.
- [ ] **Prisspænd til `/lp/pristjek` ("Betaler du for meget?")** (2026-12-30).
  Siden er bygget, men findes ikke på det live site (404), før der står
  dokumenterede tal i `src/config/pristjek-ranges.ts`: min og max i kr. pr.
  år for bil, elbil, hus og indbo, med kilde. En type uden tal vises ikke.
  Spørg advokaten først: siden siger "Du betaler sandsynligvis mere end
  normalt", og det er tættere på rådgivning end et prisinterval (regel 7 i
  CLAUDE.md, undtagelsen i lov om forsikringsformidling).
- [ ] **"Få 3 tilbud" på de nye landingssider** (2026-12-30). Overskrifterne
  på `/lp/prisstigning`, `/lp/elbil`, `/lp/huskoeb`, `/lp/unge-bilister`,
  `/lp/55-plus`, `/lp/privatleasing` og `/lp/pristjek` og knappen "Få mine 3
  tilbud" på alle `/lp`-sider lover 3 tilbud, mens resten af siden siger "op til 3", og der kun er én partner
  i `src/config/partners.ts`. Løses med flere partnere (også på ejerskifte)
  eller med "op til 3" i overskriften, før der købes annoncer.
- [ ] **Prisberegneren på forsiden: "Andre med bilforsikring betaler typisk
  X til Y kr. om måneden"** (2026-12-15). Linjen er skjult, til tallene er
  udfyldt. Få advokaten til at bekræfte, at et generelt prisinterval pr.
  type ikke tæller som at "vise priser" efter undtagelsen i lov om
  forsikringsformidling (regel 7 i CLAUDE.md), før du udfylder dem. Tallene
  skal være dokumenterede. Kode: `src/config/price-estimates.ts`.
- [ ] **Rigtige cases på forsiden** (2026-12-15). Sektionen er skjult, til der
  er mindst 2 cases med kundens tilladelse og dokumenterede priser (fornavn,
  by, typer, pris før og efter, citat). Kode: `src/config/customer-cases.ts`.

- [ ] **Sidevisninger og formulartrin til Meta fra vores server (2026-12-09,
  ikke en blokering):** med marketingsamtykke sendes PageView og
  QuoteStepViewed nu både af Metas kode i browseren og af vores server
  (samme event-id, så Meta tæller én gang), så de også kommer frem, når en
  adblocker stopper Metas kode. Serveren sender sidens adresse, IP-adresse,
  browsertype og Metas cookie-id'er. Privatlivspolitikken har fået et
  afsnit om det. Bed advokaten se det igennem. Kode:
  `src/app/api/meta-event/route.ts`.
- [ ] **Partner-status som hjemmeside-events i Meta (2026-12-09, ikke en
  blokering):** med marketingsamtykke gemmer vi nu kundens IP-adresse,
  browsertype og sideadresse sammen med forespørgslen (slettes efter 12
  måneder med resten af forespørgslen), så "kontaktet", "tilbud givet" og
  "solgt" kan sendes til Meta som hjemmeside-events og bruges til at
  optimere annoncerne. Privatlivspolitikken er opdateret (afsnittet om
  Meta og om sletning). Bed advokaten se teksten igennem, og om formålet
  er dækket af samtykket. Kode: `src/lib/delivery/outcome-meta.ts`.
- [ ] **Trin-tælleren uden samtykke (2026-12-09, ikke en blokering):**
  formularen sender "trin X blev vist" til vores server for alle besøgende
  uden at spørge, fordi der intet gemmes på eller læses fra brugerens
  enhed (ingen cookie, ingen lokal lagring, intet id), og serveren kun
  gemmer et antal pr. dag. Det svarer til de anonyme målinger, som fx det
  franske datatilsyn tillader uden samtykke. Forbehold: EDPB's vejledning
  2/2023 læser cookiereglen bredt (også et script, der sender data), så
  spørg advokaten ved lejlighed, om det er i orden, eller om det skal
  nævnes i cookiepolitikken. Kode: `src/lib/tracking/funnel.ts`.
- [x] **Fakta på forsikringssiderne (2026-12-09):** to linjer bygger på
  regler, vi ikke har en kilde til på siden: at ansvarsforsikring er
  lovpligtig for "motorbåde, der kan sejle hurtigt" (`/baadforsikring`),
  og at hundeansvar "kan være med i din indboforsikring"
  (`/dyreforsikring`). Bed en partner eller advokaten bekræfte ordlyden.
  Kode: `src/config/landing-pages.ts`. Godkendt af advokaten (2026-12-09).
- [x] **Fem Trustpilot-stjerner uden anmeldelser (2026-12-01):** forsiden
  viser fem grønne stjerner ved "Vi er nye", før der er en eneste
  anmeldelse. Det kan læses som en 5-stjernet vurdering (vildledende efter
  markedsføringslovens § 5), og Trustpilots brandregler tillader kun
  stjerner, der viser den faktiske score. Godkendt af advokaten, og du
  beholder dem (dit valg, 2026-12-09). Claudes forbehold: Trustpilot kan
  selv kræve dem fjernet. Kode: `TrustpilotStars` i
  `src/components/marketing/reviews-section.tsx`.
- [x] **[Blokerer lancering] Gennemgå de juridiske sider (skrevet
  2026-11-10):** `/privatlivspolitik`, `/samtykke`, `/cookiepolitik`,
  `/betingelser`, `/om-os`, `/kontakt` og `/partnere` (kan ses på
  blivgodtforsikret.dk). Skrevet ud fra, hvad siden faktisk gør i
  dag. Særlige spørgsmål til advokaten:
  - Privatlivspolitikken lover sletning af forespørgslen efter **12
    måneder** og af samtykkebevis (navn, e-mail, telefon og samtykker)
    efter **5 år**. Er det de rigtige frister? Sletningen er bygget og kører
    hver dag. (Begge konkurrenter gemmer alt i 5 år; vi sletter mere og
    tidligere.)
  - Er vi **fælles dataansvarlige med Meta** for Pixel og Conversions API
    (som skrevet), og dækker EU-US Data Privacy Framework overførslen til
    Vercel og Meta?
  - **Betingelserne** siger, at vi ikke sælger forsikringer og ikke
    rådgiver. Passer det med svaret om Finanstilsynet nedenfor? Godkendt af advokaten (2026-11-18).
- [x] **[Blokerer lancering] Advokaten skal se ændringen med
  forsikringsformidlere (2026-11-18):** I samarbejder også med
  forsikringsformidlere (mæglere og agenter), så samtykket, partnerlisten,
  privatlivspolitikken, betingelserne og samtykkesiden siger nu
  "forsikringsselskaber og forsikringsformidlere". Samtykket til
  partnerne har version 2026-11-18.4, samtykket om medlemskab
  2026-11-18.2. Advokaten godkendte teksterne med kun forsikringsselskaber,
  så den nye modtagerkategori skal godkendes. Efter Claudes læsning dækker
  undtagelsen i lov om forsikringsformidling § 1, stk. 3, nr. 3 også
  levering til formidlere; bed advokaten bekræfte det. Godkendt af advokaten (2026-12-09).
- [x] **Samtykket vises nu i kort form (2026-11-30, dit ønske):** i
  formularen står "Ja tak, kontakt mig med tilbud." og "Dit samtykke kan
  altid trækkes tilbage." Hele teksten åbner i et vindue ("Læs
  samtykket"), hvor man også kan give samtykket. Det er den fulde tekst,
  der gemmes med leadet (version 2026-11-30.1, samme ordlyd som før).
  Vis advokaten den nye visning sammen med de andre ændringer. Godkendt af advokaten (2026-12-09).
- [x] **Formularen husker nu også kontaktoplysningerne (2026-11-30, dit
  ønske, som Findforsikring):** navn, telefon, e-mail, adresse,
  fødselsår og RKI gemmes i browserens sessionStorage, så kunden ikke
  skal udfylde igen efter "tilbage", et besøg på en anden side eller en
  genindlæsning. Det bliver på kundens enhed og slettes, når formularen er
  sendt, eller fanen lukkes. Samtykker og fagforening gemmes aldrig.
  Cookiepolitikken er opdateret; vis advokaten det. Godkendt af advokaten (2026-12-09).
- [x] **Privatlivspolitikken nævner nu Simply.com** (2026-11-23) som
  leverandør af e-mail, fordi leads kan sendes til partnere på e-mail.
  Vis advokaten ændringen sammen med ændringen om formidlere. Godkendt af advokaten (2026-12-09).
- [ ] **Brug kun formidlere, der er registreret hos Finanstilsynet:** tjek
  hver formidler i Finanstilsynets virksomhedsregister, før de kommer på
  partnerlisten, og skriv det ind i partneraftalen. Partnerlisten viser,
  om en partner er selskab eller formidler (`kind` i
  `src/config/partners.ts`).
- [ ] **Privatlivspolitikken så kort som muligt (dit ønske, 2026-11-10; tages
  til sidst sammen med advokaten).** Den er indtil videre skrevet udførligt
  og ændres ikke mere nu. Til sidst kortes den ned, fx med kategorier
  ("databehandlere i EU og USA") i stedet for leverandørnavne. GDPR art. 13
  kræver dog stadig: dataansvarlig, formål og retsgrundlag, modtagere,
  overførsel uden for EU, opbevaringstid, rettigheder og klage til
  Datatilsynet. Kode: `src/app/privatlivspolitik/page.tsx`.
- [x] **[Blokerer lancering] Samtykketeksten** er skrevet om efter
  markedspraksis (2026-11-10): op til 3 selskaber fra partnerlisten (med
  link til `/partnere`), telefon, e-mail og SMS, vores egen opfølgning, og
  tilbagetrækning via kontakt@blivgodtforsikret.dk. Findforsikring
  navngiver 51 mulige modtagere; Forsikringsportalen nævner ingen navne
  ("op til 3 udbydere"). Advokaten skal godkende. Kode:
  `src/config/forms/consents.ts`. Godkendt af advokaten (2026-11-18).
- [x] **[Blokerer lancering] Samtykke til markedsføring** (nyhedsbrev mv.)
  skal overholde markedsføringslovens § 10. Kode: samme fil. Godkendt af advokaten (2026-11-18).
- [ ] **Ny tekst til samtykke til markedsføring (2026-12-10, ikke set af
  advokaten):** udvidet fra "nyheder på e-mail" til e-mail, SMS og
  opkald, med Hero Media (Bliv Godt Forsikret, CVR 42472808) som afsender
  og afmelding på hver kanal. Stadig frivillig, ikke krydset af og adskilt
  fra samtykket til tilbud. Kun vores egen markedsføring om forsikring:
  vil partnerne markedsføre sig gennem os, skal de stå med navn i teksten.
  Send gerne teksten til advokaten. Kode: `src/config/forms/consents.ts`
  (version 2026-12-10.1). Privatlivspolitikken er opdateret med det samme.
- [x] **[Blokerer lancering] Kræver det registrering hos Finanstilsynet?**
  Research (2026-11-10, ikke juridisk rådgivning):
  - **Hverken Findforsikring eller Forsikringsportalen er registreret** i
    Finanstilsynets register. Samlino er registreret, men de viser priser
    og sammenligner.
  - **Loven har en undtagelse, der passer på os:** lov om
    forsikringsformidling § 1, stk. 3, nr. 3: "levering af data og
    oplysninger om potentielle forsikringstagere" til forsikringsselskaber
    eller forsikringsformidlere er ikke omfattet, så længe vi ikke gør mere for at hjælpe aftalen på
    plads.
  - **Vi bliver kun ved med at være undtaget, hvis vi:** ikke rådgiver,
    ikke viser priser, rangeringer eller sammenligninger, ikke kalder os
    "sammenligningstjeneste", ikke indhenter eller viser tilbud, og bliver
    betalt pr. lead (ikke pr. solgt forsikring). Det står nu som en fast
    regel for udviklingen.
  - Det gælder også liv og ulykke. Hold pensions- og opsparingsprodukter
    ude, og spørg aldrig om helbred eller familiens sygdomme.
  - **Partnerne vil spørge** (de må kun bruge formidlere med tilladelse,
    § 3, stk. 7). **Anbefaling:** bed Finanstilsynet om en skriftlig
    bekræftelse af, at modellen ikke kræver tilladelse, eller få advokaten
    til at skrive et kort notat. Det kan vises til partnerne. Godkendt af advokaten (2026-11-18).
- [x] **Opbevaringstid (bygget 2026-11-10):** hver dag slettes forespørgslen
  12 måneder efter (svar, adresse, fødselsår, RKI, Meta-id'er), og efter 5
  år slettes også navn, e-mail, telefon og samtykker. Bekræft fristerne med
  advokaten. Ændres de, er det én linje: `src/config/retention.ts`
  (privatlivspolitikken følger med automatisk). Godkendt af advokaten (2026-11-18).
- [x] **Databehandleraftaler med Supabase, Vercel og GoHighLevel**
  (tjekket 2026-12-09): de følger af vilkårene, intet at acceptere
  separat. Supabase-projektet ligger i Frankfurt (`eu-central-1`, tjekket),
  og Vercel Functions er låst til `fra1` i `vercel.json`. Supabase-logs og
  support kan være uden for EU, og GoHighLevel gemmer i USA (DPF);
  privatlivspolitikken siger det nu.
- [ ] **Aftaler med partnerne** om, hvem der er dataansvarlig for hvad.
- [x] **Hele leadet i GoHighLevel (2026-11-10, dit valg):** GHL får alle
  data på leadet (også adresse, fødselsår, RKI og svarene), så du kan
  hjælpe kunden, når du ringer. GHL er amerikansk. Er det i orden efter
  GDPR's princip om dataminimering, og skal GHL slette efter de samme
  frister som os (12 måneder / 5 år)? Privatlivspolitikken siger nu, at
  GHL får hele forespørgslen. Godkendt af advokaten (2026-11-18).
- [x] **Opfølgning på e-mail, SMS og telefon (modul 9):** vi kontakter
  brugeren efter et par dage for at høre, om selskaberne har ringet, på
  grundlag af legitim interesse (ikke markedsføring). Privatlivspolitikken
  siger det nu. Er det nok, eller skal det stå i samtykket? Godkendt af advokaten (2026-11-18).
- [x] **Bevis for samtykke:** vi gemmer tidspunkt, den præcise tekst og
  versionen. Er det nok, eller skal IP-adresse også gemmes? (Ingen af
  konkurrenterne skriver, at de gemmer IP-adresse.) Godkendt af advokaten (2026-11-18).
- [ ] **Samtykkebevis med IP-adresse (2026-12-30, dit ønske, ikke en
  blokering, ikke set af advokaten):** hvert lead får et bevis med tidspunkt,
  IP-adresse, browser, side, nøjagtig tekst og modtagere, uanset cookievalg.
  Partneren får teksten, siden, et bevis-id og et fingeraftryk, men ikke
  IP-adressen, som først udleveres, hvis samtykket bliver anfægtet. Spørg
  advokaten: må IP-adressen gemmes i 5 år sammen med samtykket, og skal
  beviset slettes før, hvis kunden trækker samtykket tilbage?
  Privatlivspolitikken er opdateret. Kode: `src/lib/leads/consent-proof.ts`.
- [x] **[Blokerer lancering] Cookie-banner og tracking-samtykke:** teksten
  skal gennemgås, også fordi vi med samtykke sender hashede kontaktdata
  (e-mail, telefon, navn, postnummer og by) til Meta for at måle og optimere
  annoncer. Aldrig forsikringssvarene. Kode: `src/components/consent-banner.tsx`. Godkendt af advokaten (2026-11-18).
- [x] **Cookie-dialog midt på skærmen (2026-12-09, efter dit ønske, som
  totteland.dk):** slået til 2026-12-09, efter at advokaten har set den.
  "Accepter" er en udfyldt knap, "Kun nødvendige" har kant, og "Tilpas
  cookies" er et link. Teksten er i Tottelands stil og skriver "tredjeparter,
  såsom vores marketingpartnere" (dit valg); Meta og Microsoft nævnes under
  "Tilpas cookies" og i cookiepolitikken. `NEXT_PUBLIC_CONSENT_MODAL=0` i
  Vercel giver den gamle bjælke nederst tilbage. Kode:
  `src/components/consent-banner.tsx`.
- [ ] **Brand:** navnet er Bliv Godt Forsikret (2026-11-18), og
  blivgodtforsikret.dk er købt. Logoet er et hvidt B i en dybblå cirkel
  (#004A7C) med navnet ved siden af (2026-12-31). B'et bruges alene i browserfanen,
  som iPhone-ikon, i chatten og som profilbillede.
  Logopakken (SVG, PNG, billeder til sociale medier og en brandguide)
  ligger i `brand/`: læg den i en delt mappe (Google Drive) og i Canva
  Brand Kit, så alle henter logoet samme sted. **Skift selv
  profilbillede og cover** på Facebook, Instagram og Trustpilot til de nye
  filer i `brand/sociale-medier/`.
  godtforsikret.dk er registreret med DNS hos Simply.com, men uden side:
  tjek, om det er dit, så kan det sendes videre til blivgodtforsikret.dk.
- [x] **Varemærketjek på "Bliv Godt Forsikret":** droppet (dit valg,
  2026-12-09); ikke en bekymring for dig. Siden og annoncerne skal stadig
  sige, at forsikringen og tilbuddene kommer fra selskaberne.
- [x] **kontakt@blivgodtforsikret.dk er oprettet** (2026-11-18, hos
  Simply.com). Siden og samtykketeksterne bruger den nu (samtykket til
  partnerne har version 2026-11-18.3, samtykket om medlemskab
  2026-11-18.1; kun e-mailadressen er ændret).
- [x] **Instagram:** https://www.instagram.com/blivgodtforsikret/
  (2026-11-18), linket i bunden af siden og på kontaktsiden.
- [x] **Facebook-siden er oprettet** (2026-11-18):
  https://www.facebook.com/profile.php?id=61596918560784. Linket i bunden
  af siden og på kontaktsiden. Giv den gerne et brugernavn
  (facebook.com/blivgodtforsikret), så sender Claude det nye link med.
  Tilknyt siden og Instagram til Meta Business Manager, så annoncerne
  kører fra Bliv Godt Forsikret.
- [ ] **Brug ikke "Nemforsikring..." som navn** (2026-11-18):
  nemforsikring.dk ejes af Gjensidige. nemforsikringstilbud.dk kan
  beholdes og sendes videre til blivgodtforsikret.dk, eller udløbe.
- [x] **Firmaoplysninger (2026-12-09, dit valg: Hero Media indtil videre):**
  siderne viser nu Hero Media, CVR 42472808, Grønnegade 111, 9. th., 8000
  Aarhus C (fra CVR-registret). Hero Media er en enkeltmandsvirksomhed, så
  du hæfter personligt, og adressen står offentligt på siden. Skal et ApS
  stå for siden senere, er det én linje: `COMPANY` i `src/config/site.ts`.
  Tjek, at adressen stadig er den rigtige i CVR-registret.
- [x] **E-mailen kontakt@nemforsikringstilbud.dk er oprettet** (2026-11-10).
- [x] **Dokumentation for "Spar op til 3.300 kr. om året"** (2026-11-18):
  I har den, og den ligger hos jer. Ordlyden på siden skal passe til
  dokumentationen ("op til" = det højeste, "i gennemsnit" = gennemsnittet).
  Kode: `SAVINGS_CLAIM` i `src/config/site.ts`.
- [x] **Forsidens overskrift viser igen ét fast beløb** (2026-12-15):
  "Spar op til 3.300 kr. om året", som resten af siden. De skiftende beløb
  (2.500 til 7.600 kr.) er fjernet, så advokaten skal ikke længere tage
  stilling til det højeste tal. Kode: `SAVINGS_UP_TO_KR` i
  `src/config/site.ts`.
- [x] **Hastelinjen på forsiden er fjernet** (2026-12-15): "Hver måned,
  du venter, kan koste dig op til 275 kr." står ikke længere på forsiden.
- [ ] **Dokumentation for "2 ud af 3 sparer penge"** (2026-12-15): står
  i USP-båndet under forsidens top. Ejeren har tallet; gem dokumentationen
  (hvor mange, hvilken periode, hvordan "sparer" er målt), så det kan vises,
  hvis nogen klager (markedsføringsloven). Kode: `src/components/marketing/usp-highlights.tsx`.
- [ ] **Forsiden og siderne pr. forsikringstype** (`/bilforsikring`,
  `/indboforsikring`, `/husforsikring`, `/ulykkesforsikring`): gennemgå
  overskrifter, tekster og spørgsmål og svar. Kode: `src/app/page.tsx` og
  `src/config/landing-pages.ts`. Ingen brugertal, Trustpilot eller
  kundeudtalelser, før vi har rigtige tal. Logoer fra partnerne kommer på,
  når partnerne er på plads.
- [ ] **Siderne pr. forsikringstype (alle 12, 2026-11-10):** de 8 nye
  (`/rejseforsikring`, `/fritidshusforsikring`, `/mc-forsikring`,
  `/baadforsikring`, `/campingforsikring`, `/dyreforsikring`,
  `/livsforsikring`, `/ejerskifteforsikring`) skal også gennemgås.
  Teksterne er generelle fakta om forsikringerne; tjek især dem om
  lovkrav (ansvar for hunde, knallerter og både, ejerskifte).
- [x] **Trustpilot er oprettet** (2026-11-18):
  https://dk.trustpilot.com/review/blivgodtforsikret.dk. Linket i bunden
  af siden og på kontaktsiden. Undersøgelsen i modul 9 (GoHighLevel) beder
  tilfredse brugere om en anmeldelse; linket står i
  `src/lib/integrations/ghl/README.md`. GHL får nu også `search_reason`
  og kampagnen (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`,
  `utm_term`, `utm_id`, `landing_page`), så du kan se pr. kontakt, hvilken
  annonce den kom fra. Vis først stjerner på siden, når
  der er rigtige anmeldelser.
- [ ] **Anmeldelser på forsiden (live 2026-11-30):** sektionen "Det siger
  brugerne" står under "Sådan virker det". Indtil der er anmeldelser,
  beder den folk skrive den første på Trustpilot. Send Claude TrustScore,
  antal anmeldelser og de anmeldelser, der skal vises (navn som på
  Trustpilot, dato, stjerner, tekst og link til anmeldelsen). Kun rigtige anmeldelser fra
  Trustpilot, med link. Kode: `src/config/reviews.ts`.
- [ ] **USP-sektionen (bygget 2026-11-30):** et blåt bånd under toppen
  af forsiden og forsikringssiderne med tre kort: antal brugere,
  besparelse (op til 3.300 kr.) og Trustpilot. Indtil vi har tal, viser
  kortet om brugere "Op til 3 tilbud", og Trustpilot-kortet beder om en
  anmeldelse. Send Claude antallet af brugere (et tal, I kan dokumentere,
  fx antal forespørgsler), så kommer det på. Kode: `USERS_COUNT` og
  `SAVINGS_UP_TO_KR` i `src/config/site.ts`, Trustpilot fra
  `src/config/reviews.ts`.
- [ ] **Prisstigningssiden og listicle'n (2026-12-08):** to nye sider til
  den primære målgruppe (husstande med alle forsikringer samme sted i
  mange år, se ICP-dokumentet): `/forsikringen-er-steget` og
  `/guide/tid-til-nye-tilbud` ("7 tegn på, at det er tid til at hente nye
  tilbud"). Forsiden åbner nu med, at forsikringer stiger automatisk, og
  "Er der sket noget nyt?" starter med "Prisen på din forsikring er
  steget". Tallene (425, 443 og 240 kr. for kunder med 10+ års
  anciennitet, 9 ud af 10 har alt samme sted, 40 % og 27 % forhandlede)
  er fra Konkurrence- og Forbrugerstyrelsens rapport fra april 2025 og
  pressemødet, med kilde på siderne. **Vis advokaten begge sider:** de må
  ikke kunne læses som råd om at skifte (Finanstilsynet), og påstanden
  "betaler du ofte mere end en ny kunde" skal holde efter
  markedsføringsloven. Tjek også om KFST's markedsefterforskning (startet
  2025) har givet nye tal, før annoncerne starter.
  Billederne på guiderne er AI-genererede fotos (skiftet 2026-12-30 til
  21 nye i høj opløsning, Seedream 5.5, ét til hver guide) af opdigtede
  personer. Sæt aldrig citater, navne eller
  "kunde" ved dem, så de ikke kan læses som rigtige kunder. Skift dem
  gerne ud med egne fotos senere.
- [x] **Listicles til annoncer (2026-12-09):** tre artikler kun til
  betalt trafik, med `noindex`, så de ikke konkurrerer med siderne ovenfor
  i Google: `/artikel/derfor-stiger-din-forsikring` (for dyre priser),
  `/artikel/forsikring-naar-du-koeber-bil` (bilskifte) og
  `/artikel/forsikring-naar-du-koeber-bolig` (boligkøb). Annoncetekster og
  UTM-links ligger i "Meta-annoncer til listicles". Godkendt af advokaten
  (2026-12-09). UTM'er og landingsside gemmes på leadet
  (`leads.attribution`), og privatlivspolitikken nævner det. Annoncerne
  starter, når CVR og adresse står på siden.
- [ ] **Sider om livsbegivenheder (2026-12-08):** `/forsikring-ved-boligkoeb`,
  `/forsikring-til-ny-bil` (med et afsnit om elbiler),
  `/forsikring-ved-sammenflytning` og oversigten
  `/guide/hvornaar-skifte-forsikring` med alle de typiske anledninger.
  Fakta har kilde på siden (Bolius, borger.dk, FDM, Danmarks Statistik,
  KFST). **Vis advokaten siderne** sammen med de to ovenfor, især
  overskriften "Hvornår skal du skifte forsikring?" (siden svarer bevidst
  ikke for læseren) og afsnittet om ejerskifteforsikring. Billederne er
  AI-fotos af opdigtede personer (samme regel som ovenfor). Bevidst
  udeladt indtil partnerne har sagt ja: skader, opsagte kunder og unge
  bilister.
- [ ] **Spørgsmålet "Hvad fik dig til at søge tilbud i dag?" (2026-12-08):**
  valgfrit, sidst på kontakttrinnet, gemmes i `leads.search_reason`.
  Migrationen `20261208120000_search_reason.sql` er kørt på dev og
  produktion (dit OK 2026-12-08) og testet begge steder. Svaret sendes med
  til partnerne (`contact.search_reason`) og GoHighLevel (`search_reason`);
  lav gerne et felt til det i GHL. Efter 4 til 6 uger med trafik kan vi
  se, hvilke anledninger der giver leads.
- [ ] **Nye sektioner på forsiden (2026-11-30, 2026-12-08):** "Er der
  sket noget nyt?" (genveje fra fx "Du har købt bil" og "Du flytter" ind
  i formularen med forsikringen valgt; erstattede sektionen med de tre
  udfordringer 2026-12-08) og "Det får du ud af at bruge Bliv Godt
  Forsikret" (uden os / med os og fire gode råd). Læs teksterne igennem.
  Når opfølgningen i GoHighLevel giver tal (fx hvor mange fik tilbud, og
  hvor meget de sparede), kan de komme på her.
- [ ] **SEO og AEO (audit 2026-12-28):** strukturerede data, titler på
  højst 60 tegn, brødkrummer, links i brødteksten, `/llms.txt`, en H1 på
  `/tilbud` og et direkte svar på "Hvad dækker ...?" på alle 13 sider.
  Læs svarene igennem, og bed om indeksering af `/sundhedsforsikring` i
  Search Console. `http://www` går stadig gennem to redirects: Vercel
  skifter altid til https først, og det kan ikke slås fra. `/ejerskifteforsikring`
  lover ikke "op til 3" i titlen, før der er flere partnere på ejerskifte.
  Nye sider med dit OK (2026-12-28): `/lejlighedsforsikring` (åbner
  formularen med Indbo) og `/elbilforsikring` (nummerpladefelt som
  `/bilforsikring`). Se efter 2 til 3 måneder i Search Console, om de
  konkurrerer med `/indboforsikring` og `/forsikring-til-ny-bil`.
- [x] **"Op til 3 tilbud" og partnerlisten** (2026-12-28): teksten bliver
  stående, for der kommer flere partnere. Send navn, CVR og typer, så
  tilføjes de i `src/config/partners.ts`. Ny brødtekst skriver "tilbud".
  Senere samme dag fjernet på forsiden, `/fritidshusforsikring`, i
  topbjælken, footeren, chatten og de 3 trin. Står stadig på de øvrige
  forsikringssider, guiderne, `/tilbud`, `/llms.txt` og i samtykketeksten.
- [ ] **Forsiden og `/fritidshusforsikring`** (2026-12-28): nye sektioner om
  at sammenligne, de 13 forsikringer og samlerabat, og en længere side om
  sommerhusforsikring. Læs dem igennem. Forsidens titel begynder nu med
  "Sammenlign forsikringer": det er kunden, der sammenligner. Kald os aldrig
  en sammenligningstjeneste.
- [ ] **Længere tekst på `/bilforsikring`, `/husforsikring` og
  `/indboforsikring`** (2026-12-28): læs dem igennem, gerne med en partner,
  især afsnittene om friskade, stråtag og tabellen med dækning og tilvalg
  på indbo. Der står ingen priser. Bil og hus sigter efter "billig ..." i
  Google, så se i Search Console, om klikkene også bliver til leads.
- [ ] **Længere tekst på `/baadforsikring`, `/dyreforsikring`,
  `/livsforsikring` og guiden om at skifte forsikring** (2026-12-28): læs dem
  igennem, gerne med en partner, især lovkravene for speedbåde og heste
  (mark- og vejfredsloven § 4 b) og afsnittene om opsigelse og skift efter en
  skade.
- [ ] **Længere tekst på `/campingforsikring` og `/ejerskifteforsikring`**
  (2026-12-28): læs dem igennem, gerne med en partner, især afsnittene om
  sælgers ansvar, 5 eller 10 år og stilstand.
- [ ] **Længere tekst på `/forsikring-ved-boligkoeb`, `/forsikring-til-ny-bil`,
  `/forsikring-ved-sammenflytning`, `/ulykkesforsikring`, `/rejseforsikring`,
  `/mc-forsikring` og `/sundhedsforsikring`, og de nye guider
  `/guide/samlerabat` og `/guide/spare-paa-forsikringer`** (2026-12-28): læs
  dem igennem, gerne med en partner, især ATV uden nummerplader, det blå
  sygesikringskort og ejerskifteforsikring ved køb af bolig. Tallene om
  loyale kunder er fra Konkurrence- og Forbrugerstyrelsen (april 2025).
- [ ] **Besparelsespåstande på de samme sider:** "2 ud af 3 sparer penge"
  står på alle syv ældre sider, og "Spar op til 3.300 kr. om året" står på
  ulykke, rejse, MC og sundhed. Skal de blive stående?
- [x] **Kilde på `/sundhedsforsikring`** (2026-12-28): Din Sundhedsforsikring
  bliver stående som kilde (dit valg), selv om de selv sælger forsikringer.
- [x] **Redaktionel standard på `/om-os`** (bekræftet af dig 2026-12-28):
  fakta, tal og regler tjekkes i kilderne, før en guide udgives, kilder og
  dato står på hver guide, fejl rettes, og ingen kan købe en placering. Ret
  datoen i bylinen, hver gang en guide ændres.
- [x] **`/om-os`, `/partnere` og guideoversigten `/guide`** (godkendt af dig
  2026-12-28). Teksten om partnere bygges af `src/config/partners.ts`, så
  antal og navne følger med, når der kommer flere.
- [ ] **Nye og udvidede guider** `/forsikringen-er-steget`,
  `/guide/tid-til-nye-tilbud`, `/guide/forsikring-ved-boligsalg` og
  `/guide/forsikringstjek` (2026-12-28): læs dem igennem, gerne med en
  partner, især afsnittene om varsling af prisstigninger, refusion af
  ejerskifteforsikring og hvilke forsikringer der er lovpligtige.
- [x] **Forbeholdet under opsigelsesdato-beregneren** (rettet efter dit ønske
  2026-12-28): "Det præcise varsel og et eventuelt gebyr afhænger af dit
  selskabs betingelser. Tjek din police."
- [ ] **Nye guider** `/guide/ansvar-delkasko-kasko`, `/guide/selvrisiko` og
  `/guide/forsikring-til-unge` (2026-12-29): læs dem igennem, gerne med en
  partner. Spørg især, hvad partnerens delkasko dækker, fordi ordet ikke har
  en fast betydning, og om der er en særlig selvrisiko ved skybrud.
- [ ] **Nye guider** `/guide/boerneforsikring`, `/guide/cykelforsikring`,
  `/guide/forsikring-ved-skilsmisse` og `/guide/anmeld-skade` (2026-12-29):
  læs dem igennem, gerne med en partner. Spørg især, hvor længe den, der
  flytter efter en skilsmisse, er dækket af den gamle indboforsikring, og
  om nyfødte er dækket gratis. Hver guide har siden
  2026-12-30 sit eget billede.
- [ ] **"op til 3" står stadig** i samtykket, på `/samtykke`,
  `/privatlivspolitik`, i kvitteringen på e-mail og i artiklerne til
  annoncer (`/artikel/...`). De juridiske tekster skal kun ændres sammen
  med en ny samtykkeversion.
- [ ] **Bliv partner** (`/bliv-partner`): gennemgå teksten. Henvendelser går
  til kontakt-e-mailen.
- [ ] **Tekster** på forsiden og i formularen (overskrifter, hjælpetekster).
- [ ] **Kvittering til kunden (bygget 2026-11-30):** takkesiden viser nu
  en kvittering (referencenummer, tidspunkt, forsikringer, telefon og
  e-mail, og hvordan man retter dem). Kunden får også kvitteringen på
  e-mail, så snart `SMTP_USER` og `SMTP_PASSWORD` er sat i Vercel (samme
  afsender som leads til partnerne; svar går til kontakt-e-mailen).
  Referencenummeret er starten af forespørgslens id (`submission_id` i
  databasen), så I kan finde leadet, når en kunde skriver. Vis advokaten,
  at vi sender en kvittering (almindelig servicemail, intet samtykke
  krævet).

- [ ] **Chat med et rigtigt menneske** (2026-12-08): På computer er der nu
  en guidet chat i højre hjørne (rund knap med logoet). Den spørger, hvad
  man vil have tilbud på, svarer på tre faste spørgsmål og sender videre
  til formularen. Der svarer ingen person, så den har intet ansigt og intet
  "online" (det ville være vildledende). Før en rigtig chat kommer på: hvem svarer og hvornår, værktøj
  (fx GoHighLevels webchat, som I allerede har), cookiesamtykke til den og
  en kort guide om aldrig at give råd om, hvilken forsikring man skal vælge
  (ellers kræver det tilladelse fra Finanstilsynet). "Online" må kun vises,
  når nogen faktisk er logget ind.

- [ ] **Værdi pr. lead i Meta (2026-12-09):** hvert lead sendes til Meta
  med en værdi ud fra det, kunden valgte i formularen: 500 kr. med mindst
  én af bil, hus, indbo eller fritidshus (ellers 250 kr.), +100 kr. pr.
  ekstra forsikring, +100 kr. hvis de har svaret på, hvorfor de søger, højst
  800 kr. Bevidst lavt sat (Tryg betaler 800-1200 kr. for et godt lead).
  Samme værdi følger leadet til kontaktet, tilbud og solgt. Justér tallene i
  `src/config/meta-values.ts`, når aftalen med Tryg er på plads. Prisen pr.
  lead må kun afhænge af det, kunden har oplyst, ikke af om der bliver
  solgt (undtagelsen fra Finanstilsynet).

- [ ] **Siderne om navngivne selskaber (2026-12-30):** tjek fakta igen senest
  juni 2027, og når et selskab skifter navn eller ejer. Får vi en ny
  partner, skal teksten "Vores egen interesse" rettes (en test fejler, til
  det er gjort). Spørg gerne Finanstilsynet, om siderne er i orden:
  vurderingen er vores egen research, ikke et svar fra dem.

## Konti og adgang

- [ ] **Google Ads-måling (slået til 2026-12-30).** Tag `AW-18666435257`,
  konverteringen "Lead". Cookiebanneret, cookiepolitikken og
  privatlivspolitikken nævner nu Google, og alle bliver spurgt om samtykke
  igen. Mangler: teksterne om Google er nye og ikke set af advokaten, og
  den første rigtige konvertering skal ses i Google Ads. Slukkes med
  `NEXT_PUBLIC_GOOGLE_ADS_ID=off` i Vercel og en ny deploy.

- [ ] **Landingssider til annoncer: `/lp/bil`, `/lp/hus`, `/lp/indbo` og
  `/lp/saml` (2026-12-30).** Tre ting, før annoncerne peger på dem:
  1. ~~Opret kontaktfeltet `lp_slug` i GoHighLevel~~ Gjort 2026-12-30.
  2. **UTM på alle annoncelinks**, fx
     `/lp/bil?utm_source=meta&utm_medium=paid_social&utm_campaign=...&utm_content=...&utm_id={{ad.id}}`.
     På Google: `utm_source=google&utm_medium=cpc`.
  3. **Test med rigtige opslag efter lancering**: en nummerplade og en
     adresse. Opslagene kan kun prøves med nøglerne i Vercel.

- [ ] **Annonceforbrug og indtjening pr. lead (2026-12-17).** Supabase
  henter nu selv forbruget pr. annonce og dag fra Meta (ingen Windsor.ai,
  Make eller Google Sheet) og regner omkostning pr. lead, omsætning og
  margin ud. Forslaget er, at Supabase er stedet for alle tal, og
  GoHighLevel er arbejdsværktøjet. Fire ting til dig:
  1. ~~Databaseændring i produktion~~ (`20261217120000_ad_spend_and_lead_revenue.sql`):
     kørt 2026-12-17 med dit OK.
  2. **Token til Meta** (systembruger med `ads_read` på annoncekontoen
     "Bliv Godt Forsikret I Ad account", 1302425435313698) og to
     miljøvariabler i Vercel: `META_ADS_ACCESS_TOKEN`, `META_AD_ACCOUNT_ID`.
     Grok-prompt: `prompts/grok-meta-annoncedata-vercel.md` i projektmappen.
  3. **`utm_id={{ad.id}}` i URL-parametrene på alle Meta-annoncer**, ellers
     kan et lead ikke kobles til annoncens forbrug.
  4. **Prisen pr. lead pr. partner** (fx BA Agentur), og om et "Dårligt
     lead" krediteres. Indtil prisen står i `partner_prices`, viser
     rapporten omsætning som tom, ikke 0 kr.

- [ ] **Bilflowet, 2026-12-15: tre ting til dig.**
  1. ~~Databaseændring i produktion~~ (`20261215120000_funnel_completed_event.sql`):
     kørt 2026-12-15 med dit OK. "Trin gennemført" tælles nu ved siden af
     "trin vist".
  2. **Trustpilot-linjen ved knapperne** vises først, når score og antal
     anmeldelser står i `src/config/reviews.ts` (`trustScore`,
     `totalReviews`, `updatedAt`). Brug de rigtige tal fra Trustpilot.
  3. **Testlead til GoHighLevel**: skal sendes på blivgodtforsikret.dk, så det
     lander i produktion og hos partneren. Giv besked til BA Agentur først,
     eller sig til, så laver vi det sammen.
- [ ] **Partnerne får færre oplysninger om bilen** (2026-12-15): hvem der
  kører mest, km om året, drivmiddel og årgang er nu valgfri (bilen og
  dækningen er de eneste krav). Spørg BA Agentur, om de kan give tilbud
  uden dem, eller om nogle skal være krævet igen.
- [ ] **"Hvad fik dig til at søge tilbud i dag?" står nu på takkesiden**
  (2026-12-15). Svaret gemmes på samme lead, men partneren og
  GoHighLevel har allerede fået leadet, så de ser det ikke. Det er nu kun
  til vores egne tal.

- [x] **Slå tællingen af trin i tilbudsformularen til (2026-12-09, færdig
  2026-12-11):** tal for, hvor mange der starter, ser hvert trin og sender,
  for alle besøgende, også dem der afviser cookies. Tallene ligger ikke
  længere på hjemmesiden (siden `/intern/tragt` er fjernet 2026-12-11), men
  i dit private dashboard i Claude, "Bliv Godt Forsikret – tal", sammen med
  leads, kampagner, forsikringstyper og partnernes status. Det henter kun
  tal, med din egen Supabase-forbindelse.

- [x] **Slet `STATS_KEY` i Vercel (2026-12-11, færdig 2026-12-11):**
  variablen bruges ikke længere, efter at tragt-siden er fjernet.

- [ ] **Udvid dashboardet "Bliv Godt Forsikret – tal" (2026-12-11, venter):**
  dashboardet viser i dag besøg, formularens trin, leads, kampagner,
  forsikringstyper og partnernes status. Testtallene er slettet, så det
  starter på 0. Ideer, i den rækkefølge vi anbefaler (start med 1 og 3, når
  annoncerne kører):
  1. **Annoncekroner fra Meta:** forbrug pr. kampagne, så dashboardet viser
     pris pr. lead, pr. tilbud og pr. salg.
  2. **Værdi mod forbrug:** forventet værdi pr. kampagne (lead-værdierne i
     `src/config/meta-values.ts`) mod det, den koster.
  3. **Landingssider:** hvilke sider og artikler giver flest sendte
     formularer (tællingen gemmer allerede landingssiden).
  4. **Partnernes svartid:** hvor hurtigt leads bliver kontaktet, og hvor
     mange aldrig bliver det. Kan bruges i prisforhandlingen med Tryg.
  5. **Kundernes svar fra mailen efter 3 dage:** kontaktet, tilbud og
     tilfredshed. Kræver at "Opfølgning svar" er slået til.
  6. **Advarsel:** besked i Slack eller på mail, hvis annoncer kører, men der
     ikke kommer leads i 24 timer.

  Brug i hverdagen: den første uge med annoncer kigger du dagligt på "Hvor
  folk falder fra"; derefter ugentligt på kampagnetabellen, og flytter penge
  til de kampagner, der giver tilbud, ikke bare leads.

- [ ] **Statusknapper i partnerens e-mail og automatisk flytning i GHL
  (2026-12-09):** partneren får fire knapper i hver lead-e-mail (Kontaktet,
  Tilbud givet, Solgt, Dårligt lead). Et klik åbner en lille side, hvor de
  bekræfter (og kan skrive en grund ved Dårligt lead). Status gemmes,
  Tilbud givet/Kontaktet/Solgt sendes til Meta, og leadet flyttes selv i
  pipelinen "Leads Tryg" i GHL (oprettet 2026-12-09). Mangler:
  1. ~~Databaseændringen i produktion~~: kørt 2026-12-09 (dit OK).
  2. Vercel (Production): `LEAD_STATUS_SECRET` (mindst 32 tilfældige
     tegn), `GHL_API_TOKEN` (GHL > Settings > Private Integrations, med
     adgang til Contacts (skriv) og Opportunities (læs og skriv)) og
     `GHL_LOCATION_ID` = `uMqqzJwUq21AUMFdWR6D`.
  3. ~~Partneren lagt ind~~ (2026-12-09): BA Agentur (CVR 44711230,
     Aarhus N), selvstændig formidler for Tryg, står på partnerlisten som
     forsikringsformidler, får alle typer på e-mail, pipeline "Leads Tryg".
     Tryg er indforstået (dig). Mangler `PARTNER_TRYG_EMAIL` i Vercel
     (Production) og SMTP. Test først med din egen adresse, skift så til
     formidlerens.
- [x] **Databaseændringerne for GHL og medlemskab er kørt i produktion**
  (2026-11-10, efter test på dev).
- [ ] **Service-SMS og markedsføring i GoHighLevel (2026-12-10):** en
  SMS lige efter formularen (vi har modtaget din forespørgsel, og hvem der
  ringer), og tagget `markedsfoering-ja` på kontakter med samtykke, som
  alle nurture-forløb skal starte fra. Kræver `GHL_INBOUND_WEBHOOK_URL` i
  Vercel og et SMS-nummer eller afsendernavn i GHL. Prompts i
  projektfilerne: `prompts/claude-ghl-service-sms-og-markedsfoering.md`
  (GHL, til Claude) og `prompts/grok-vercel-ghl-webhook.md` (Vercel, til
  Grok).
- [ ] **GoHighLevel-felter `utm_id` og `utm_term` (2026-12-18):** leadet
  sender nu også annonce-id (`utm_id`, Meta `{{ad.id}}`) og søgeordet
  (`utm_term`) til GHL. Nøglerne hedder præcis `utm_id` og `utm_term`, både
  i webhook-payloaden og som brugerdefinerede felter (uden `contact.` foran).
  Tjek at de to felter findes i "Bliv Godt Forsikret", og at inbound-webhooken
  mapper de samme navne. Et felt der mangler i GHL bliver sprunget over.
- [ ] **Sæt opfølgningen op i GoHighLevel (modul 9, til sidst):** brugerdefinerede
  felter, et spørgeskema og to workflows (opfølgning efter 3 dage og
  svarene tilbage til os), plus to nøgler i Vercel:
  `GHL_INBOUND_WEBHOOK_URL` og `GHL_FEEDBACK_SECRET`. Trin for trin:
  `src/lib/integrations/ghl/README.md`. Indtil da er opfølgningen slået fra,
  og alt andet virker.
- [x] **Databaseændringen for automatisk sletning er kørt i produktion**
  (2026-11-10, efter test på dev). Sletningen kører hver dag.
- [x] **Databaseændringen for RKI er kørt** på dev og produktion
  (2026-11-10). RKI-svaret gemmes nu på leadet og sendes med til partnerne.
- [x] **Ingen test-adresse længere** (2026-12-09, dit valg): ændringer
  vises kun på blivgodtforsikret.dk, når de er merget.
- [x] **Test-adresserne er ryddet op** (2026-12-09): `test.blivgodtforsikret.dk`
  er fjernet fra Vercel, og `test`-posten er slettet hos Simply for begge
  domæner. Adresserne rammer nu Simplys `*`-post (en fejlside), som alle
  andre ukendte underdomæner. Hoveddomænet er tjekket bagefter.
- [x] **Kobl blivgodtforsikret.dk på Production ved lanceringen** (koblet på 2026-12-09; ikke
  før samtykketekst, privatlivspolitik og første partner er på plads).
  Vercel > projektet >
  Settings > Domains > Add, tilføj både `blivgodtforsikret.dk` og
  `www.blivgodtforsikret.dk` (lad www viderestille til uden www, eller
  omvendt). Sæt derefter de DNS-poster, Vercel viser, hos den udbyder, hvor
  domænet er købt. Kobles kun på Production. Meta: tilføj og verificer
  domænet i Business Manager (Brand Safety > Domains), så Pixel-hændelser
  fra domænet tælles.

- [x] **Supabase er opgraderet til Pro** (2026-11-10): daglige backups af
  produktion, ingen automatisk pause. Dev ligger i samme organisation og
  koster ca. $10/md; det er fint. Sikkerhedsgennemgang af begge projekter
  kørt: ingen problemer.
- [x] **[Blokerer lancering] Opgrader Vercel til Pro** (ca. $20 om måneden).
  Hobby-planen må kun bruges ikke-kommercielt, og siden er kommerciel. Gjort (2026-11-18).
- [x] **"BotID Deep Analysis" er slået til** (2026-11-18): Vercel >
  projektet > Firewall > Rules. Basisversionen af BotID kører allerede og
  stopper almindelige bots; Deep Analysis stopper også de avancerede
  ($1 pr. 1.000 tjek).
- [x] **Datafordeler (modul 6):** adgang og API-nøgler er på plads (én pr.
  miljø: Production, Preview og lokal). Postnummer udfylder nu byen.
- [x] **Adresse- og BBR-opslag (modul 6):** hus, indbo og fritidshus
  starter nu med boligens adresse. Vælges den på listen, udfyldes
  boligareal, byggeår og tagtype fra BBR, og adressen genbruges på
  "Dine oplysninger". Brugeren kan altid rette tallene.
- [x] **Indbo i lejlighed:** Når kunden vælger en adresse med etage og
  dør (fx "Jyllands Allé 20, st. 1"), hentes lejlighedens eget areal fra
  BBR's enhed (testet på blivgodtforsikret.dk 2026-12-17: 43 m²). Ejer,
  andelshaver eller lejer forvælges for huse ud fra ejerforholdet i BBR,
  og kunden kan altid ændre det. For lejligheder forvælges intet, fordi
  registret ikke siger, om den besøgende bor til leje.
- [x] **MotorAPI-nøgle (nummerplader, modul 6):** `MOTORAPI_API_KEY` er
  sat i Vercel for Production og Preview (2026-11-02). Tjek selv, at det
  virker: vælg Bilforsikring i formularen, skriv en rigtig nummerplade,
  og se, at mærke, model og årgang bliver udfyldt.
- [ ] **Vores egen kopi af Motorregistret** i stedet for MotorAPI, så ingen
  udenfor ser, hvilke nummerplader vi slår op. Ugentligt job, der henter
  Motorstyrelsens statistikudtræk (100+ GB XML), og en tabel i Supabase.
  Supabase Pro er nu på plads (2026-11-10). Anbefaling: byg det efter
  lanceringen; MotorAPI virker til at starte med.
- [x] **Meta (modul 7):** Pixel `2223771328169512` og Conversions API-token
  ligger i Vercel (Production og Preview). Preview sender kun test-events
  (`META_TEST_EVENT_CODE`). Lead fra serveren er bekræftet i Events Manager.
- [ ] **Hold øje med matchkvaliteten (EMQ)** for Lead i Events Manager, når
  der kommer rigtige leads. Den bør ligge højt (6 eller mere).
- [x] **Databaseændringen for modul 8 er kørt i produktionen** (2026-11-03).
  Tabellerne til levering og resultater findes nu på både dev og produktion.
- [x] **`CRON_SECRET` i Vercel (Production)** er sat (2026-11-03) og
  testet: den daglige kørsel, der prøver fejlede leveringer igen, virker.
- [x] **Hyppigere genforsøg efter Vercel Pro:** på Hobby må cron kun køre én
  gang i døgnet, så et lead, der fejler, kan vente op til et døgn. Med Pro
  ændres `vercel.json` til hvert 5. minut. Gjort (2026-11-18): genforsøg, resultater til Meta, GoHighLevel og sletning kører nu hvert 5. minut.
- [x] **Besked ved fejlede leveringer** (bygget 2026-11-23): en e-mail til
  `ALERT_EMAIL`, når et lead ikke kan leveres efter alle forsøg (kun
  id'er og fejlkode, ingen persondata). Kræver SMTP-opsætningen ovenfor.
- [ ] **Hvilken Meta-hændelse skal kampagnerne optimere efter?** Gode leads
  sendes som `LeadContacted`, `LeadQuoted` og `LeadSold`. I Events Manager
  laves en tilpasset konvertering på den, vi vælger (anbefaling:
  `LeadQuoted`, fordi den kommer hurtigt og siger noget om kvaliteten).
- [ ] **Microsoft Clarity (bygget 2026-12-09, slået fra):** heatmaps og
  optagelser af besøg. Koden er klar: cookiebanneret får en ekstra kategori
  "Statistik" og en knap "Vælg selv", og Clarity indlæses kun efter et ja.
  Formularen og kvitteringen er skjult i optagelserne. Sådan slår du det til:
  1. ~~Opret et projekt på clarity.microsoft.com~~ Gjort 2026-12-09:
     "Bliv Godt Forsikret", projekt-id `zqdt66flcj`, kategori "B2C
     Services" (ikke "Financial Services & Insurance", som kræver, at man
     accepterer Claritys ekstra vilkår om følsomme data; det har vi ikke
     brug for).
  2. ~~Masking: **Strict**~~ Gjort 2026-12-09.
  3. ~~Ingen integrationer~~ Tjekket 2026-12-09: Microsoft Ads, Google Ads
     og Google Analytics er "Not Connected". Lad dem være det.
  4. ~~Advokaten godkender teksterne~~ Godkendt af advokaten (2026-12-09):
     banneret, afsnittet "Statistik" i cookiepolitikken og afsnittet om
     Microsoft Clarity i privatlivspolitikken.
  5. ~~Sæt `NEXT_PUBLIC_CLARITY_PROJECT_ID` i Vercel og redeploy~~ Gjort
     og tjekket live 2026-12-09: intet sendes før et valg, kun Clarity
     indlæses ved "Statistik", og formularen er skjult i optagelserne.
  6. ~~Opdater datoen~~ Sker automatisk: begge politikker viser "9.
     december 2026", når Clarity er slået til.
- [ ] **Andre tracking-værktøjer (modul 7):** skal vi bruge GA4 eller andet
  end Meta?

## Lanceringsdagen (tjekliste)

Gå punkterne igennem i rækkefølge, når alle punkter med **[Blokerer
lancering]** er løst.

1. [ ] **Mindst én partner er sat op:** leveringsadresse, hemmelig nøgle og
   API-nøgle ligger i Vercel (kun Production), og partneren har modtaget et
   testlead.
2. [x] **kontakt@blivgodtforsikret.dk virker,** og siden og
   samtykketeksterne bruger den (2026-11-18).
3. [x] **Kobl blivgodtforsikret.dk og www.blivgodtforsikret.dk på Vercel
   Production** (2026-12-09, www viderestiller til blivgodtforsikret.dk) og sæt DNS-posterne (se "Konti og adgang").
4. [x] **Åbn https://blivgodtforsikret.dk/api/health** (ok 2026-12-09): både `supabase` og
   `database` skal sige `ok`.
5. [ ] **Søgemaskiner:** Google holdes ude, indtil produktionen kører på
   blivgodtforsikret.dk. Lav en **Redeploy** i Vercel efter punkt 3, og åbn
   så https://blivgodtforsikret.dk/robots.txt (skal sige `Allow: /`). Tilføj domænet i Google Search Console og indsend
   https://blivgodtforsikret.dk/sitemap.xml. Test-adressen holdes uden for
   Google automatisk.
   Sæt også `hero-insurance-rho.vercel.app` til at viderestille til
   blivgodtforsikret.dk i Vercel (Settings > Domains > Edit > Redirect),
   så Google ikke ser de samme sider på to adresser.
   Tjekket udefra 2026-12-09: robots.txt siger `Allow: /`, sitemap og
   canonical bruger blivgodtforsikret.dk, og vercel.app-adressen, www og
   http viderestiller (308). Mangler kun Google Search Console.
6. [ ] **Meta:** verificer domænet i Business Manager (Brand Safety >
   Domains), og tjek i Events Manager, at Pixel og Conversions API sender
   fra det nye domæne.
   Status 2026-12-09: domænet er verificeret under Hero Media. Pixlen
   sender PageView fra blivgodtforsikret.dk, først når den besøgende har
   trykket "Accepter" (tjekket uden at sende data til Meta). Lead kan først
   tjekkes med testleadet i punkt 8.
   **Gjort 2026-12-09, tjekket: e-mailen sendes ikke længere.** Slå "Automatisk avanceret matchning" fra for e-mail (Events Manager
   > datasættet 2223771328169512 > Indstillinger). Lige nu læser pixlen
   kontakt@blivgodtforsikret.dk i bunden af siden og sender den som
   den besøgendes e-mail med hver hændelse, så Meta kan koble alle
   besøgende til den samme e-mail. Den rigtige e-mail sendes stadig med
   Lead fra serveren (Conversions API).
7. [ ] **Delingsbillede:** indsæt adressen i Facebooks Sharing Debugger
   (developers.facebook.com/tools/debug) og tryk "Scrape Again".
8. [ ] **Et rigtigt testlead fra mobilen:** udfyld formularen på
   blivgodtforsikret.dk med dine egne oplysninger. Tjek, at takkesiden vises,
   at Lead kommer i Events Manager, at partneren får leadet, og at det
   kommer i GoHighLevel (hvis sat op).
9. [x] **"BotID Deep Analysis" er slået til** (2026-11-18).
10. [ ] **Start annoncerne.**

## Besluttet

Beslutninger, vi har truffet, så vi ikke diskuterer dem igen.

- 2026-12-30: Betingelser side om side (`/guide/forsikringsbetingelser`) går
  live uden at vente på advokaten og en menneskelig gennemlæsning (ejeren).
  Samme regler som de andre sider om navngivne selskaber: kun fakta med
  sidetal, ingen priser på forsikringen, vinder, formular eller tilbudsknap.
- 2026-12-30: Sider om navngivne selskaber (`/guide/tryg-eller-alka` og
  `/guide/if-topdanmark-eller-gf`) har kun fakta med kilder: ingen priser,
  rabatsatser, karakterer, vinder eller logoer, og ingen formular eller
  tilbudsknap, heller ikke i menu, bund eller chat. Formular og
  sammenligning på samme side kan være forsikringsformidling, som kræver
  tilladelse (EIOPA Q&A 3168). Tekst: `src/config/company-pages.ts`.
- 2026-12-30: Dokumenteret samtykkebevis på hvert lead (som TrustedForm), som
  vi selv bygger i stedet for at købe. Sådan findes og kontrolleres et bevis:
  `src/lib/delivery/README.md` (Consent proof).
- 2026-12-30: Landingssiderne er et system: en ny side er ét punkt i
  `src/config/lp-pages.ts` (artikler i `src/config/lp-guides.ts`).
  `?by=Aarhus` i linket sætter byen i overskriften og sendes med som `lp_by`.
  `/lp/55-plus` starter med indbo og spørger også om hus, når BBR ikke siger
  lejlighed. Artiklerne er mærket "Annonce fra Bliv Godt Forsikret".
- 2026-12-30: Fire landingssider mere: `/lp/prisstigning`, `/lp/elbil`,
  `/lp/huskoeb` og `/lp/pristjek`. Huskøb sender altid både hus og
  ejerskifte og spørger kun ekstra om salgsprisen. Kundens nuværende pris,
  perioden og beregnerens resultat sendes til GoHighLevel som
  `current_price`, `current_price_period` og `pristjek_status`.
- 2026-12-30: Annoncer får egne landingssider under `/lp/` med ét spørgsmål
  pr. skærm. De er noindex og har deres egen kladde. `/tilbud` er uændret.
  Fødselsår og RKI spørges på egne skærme, fordi de er krævet i dag.
  Spørgsmålene, der er foldet sammen på `/tilbud`, er ikke med, og ved en
  ekstra forsikring spørges kun om det krævede. Kode: `src/config/lp-pages.ts`.
- 2026-12-18: UTM-parametre, landingsside og `fbclid` må ligge i
  sessionStorage, men kun efter ja til marketingcookies (ePrivacy). Uden
  det ja bliver de kun i hukommelsen for den sideindlæsning. Afvisning
  eller tilbagetrækning sletter dem. Et nyt link med UTM eller `fbclid`
  vinder over det gemte. Privatlivspolitikken og cookiepolitikken nævner
  det (18. december 2026).
- 2026-12-14: Bilforsikring til Meta-annoncer ligger på
  `https://blivgodtforsikret.dk/bilforsikring` (samme side som til Google;
  `/bil` sender videre dertil). Nummerplade-tjek øverst og nederst, derefter
  formularen med nummerpladen udfyldt (via sessionStorage, aldrig i URL'en,
  så Meta ikke ser den). Viser kun bilen, ingen priser eller vurderinger
  (regel 7). Brug UTM-parametre i annoncerne, fx
  `?utm_source=meta&utm_campaign=bil`, så Meta-trafikken kan skelnes fra
  Google.
- 2026-12-10: Ulykke og sundhed spørger nu "Hvad arbejder du som?" i et
  tekstfelt, når man arbejder (kontor, fysisk eller andet). Selskaberne
  sætter prisen efter deres egne erhvervsgrupper, så de skal have den
  rigtige stilling. Spørgsmålet om indboets værdi stilles også til lejere:
  forsikringssummen er det vigtigste tal i et indbotilbud.

- 2026-12-09: Ingen test-adresse. Ændringer vises kun på
  blivgodtforsikret.dk, når de er merget. Til gengæld tjekkes alt synligt
  lokalt før merge, og ting, der skal godkendes først (juridiske tekster,
  ny sporing), bygges slået fra.
- 2026-12-01: Fem grønne Trustpilot-stjerner på forsiden (dit valg), også
  før der er anmeldelser. Stjernerne er Trustpilots originale. Når I har en
  rigtig TrustScore i `src/config/reviews.ts`, viser stjernerne den i
  stedet. Risikoen står under "Juridisk".
- 2026-11-18: Gennemgang før lancering (modul 10): ingen fejl i en
  automatisk tilgængelighedstest (WCAG 2.1 AA) af forsiden, formularen,
  en forsikringsside, kontakt, privatlivspolitik, takkesiden og fejlsiden,
  på mobil og computer. Ingen af de 24 sider kan scrolles vandret på en
  375 px skærm. Kun Production kan findes i Google; test-adressen holdes
  ude.

- 2026-11-10: Vi forklarer ikke på forsiden og "Om os", hvordan vi tjener
  penge. I stedet står vores mission: kunden har ret til at kende sine
  muligheder og fortjener forsikringer, der passer. Vi skriver aldrig, at
  vi finder "den rette forsikring" til kunden (det er rådgivning, se
  Finanstilsynet); kunden vælger selv. Linjen om, at selskaberne betaler
  os, bliver stående i betingelserne (advokaten vurderer).

- 2026-11-10: Modul 9 bygges med GoHighLevel (ikke Brevo). GHL får hele
  leadet med et læsbart resumé af svarene til opkald (opdateret samme dag;
  først kun kontaktoplysninger); GHL sender et
  spørgeskema på e-mail/SMS efter 3 dage, beder tilfredse om en
  Trustpilot-anmeldelse og laver en opkaldsopgave, hvis ingen har
  kontaktet kunden. Svarene kommer tilbage og gemmes på leadet. Vi ringer
  ikke til alle leads.

- 2026-11-10: Vi bygger backend og hjemmeside færdig først. Det praktiske
  (firmaoplysninger, betalinger, advokat, nøgler, domæne, partnere) står
  her på listen og tages til sidst, før lancering.

- 2026-11-10: Formularen: kontaktoplysninger og samtykke er ét trin
  ("Dine oplysninger"), fornavn og efternavn samt postnummer og by står
  ved siden af hinanden, og telefonnummeret har teksten "Deles kun med de
  selskaber, der skal give dig tilbud. Ingen spam." I formularen og på
  takkesiden er footeren lille (firma, privatlivspolitik, betingelser,
  cookies, åbner i ny fane), og "Få tilbud" er skjult i toppen. Takkesiden
  forklarer de næste skridt, beder brugeren tage telefonen (også fra
  ukendte numre) og tilbyder flere forsikringer.

- 2026-11-10: Claude har fuld adgang til begge Supabase-projekter via
  connectoren, så arbejdet ikke bremses. Sikkerheden er faste regler (i
  produktion kun læsning uden personoplysninger; ændringer kun via
  migrationer testet på dev og efter godkendelse) og daglige backups med
  Supabase Pro før lancering.
- 2026-11-10: Kontakttrinnet spørger "Er du registreret i RKI?" (Nej, Ja,
  Ved ikke), fordi partnerne bruger det. Gemmes på leadet (`rki_status`)
  og sendes med til partnerne. Gemmes aldrig i kladden i browseren.
- 2026-11-10: Udgangspunkt for spørgsmålene er Findforsikring (de sender
  allerede leads til de samme selskaber): vi spørger om det samme eller
  mere. Tilføjet samme dag: adresse ved ejerskifte (med BBR), mærke og
  model på camping og båd, topfart på båd, antal børn ved ulykke og rejse
  for hele familien, bortkomst på dyreforsikring. Partnerne spørges kun om
  levering, resultater og prisgrupper.
- 2026-11-10: Spørgsmålene er sammenlignet med Findforsikring
  (`docs/research/findforsikring-forms.md`). Tilføjet: fri tekst på alle
  typer, hustype, fritidshustype, afbestilling (rejse), nummerplade og
  dækning (camping), motortype, byggeår, liggeplads, farvand og dækning
  (båd), branche (liv). Ikke kopieret: upload af tilstandsrapport, flere
  dyr eller personer i samme forespørgsel.

- 2026-12-31: **Logoet er dybblåt (#004A7C)** i stedet for mørkeblåt
  (#0F2233), så det passer til hjemmesiden (dit valg). Formen er den samme.
  Bannere, profilbillede og app-ikon følger med. Teksten på siden er stadig
  #0F2233.
- 2026-12-30: **Nyt logo: hvidt B i en mørkeblå cirkel** (dit valg, runde 14
  nr. 1, med tyndere streg). Navnet står ved siden af på to linjer: "Bliv
  Godt" i Inter Regular over "Forsikret" i Inter ExtraBold, alt i mørkeblå
  (#0F2233). Cirklen er ikke klar blå, fordi Codan og If bruger et hvidt
  bogstav i en blå cirkel. Fravalgt undervejs: dyr og ting uden forbindelse
  til navnet, skjold, hus og paraply, skrå B'er, B delt af streger og B uden
  cirkel. Afløser navnelogoet fra 2026-12-11. Koden ligger i
  `src/components/logo.tsx`, `src/app/icon.svg`, `src/app/apple-icon.tsx`,
  `public/images/logo.png`, `public/og/default.png` og logopakken i `brand/`.
- 2026-12-11: **Nyt logo: kun navnet** (dit valg, efter over 100
  skitser af symboler). "Bliv Godt" i blå (#005691) over "Forsikret" i
  mørkeblå (#0F2233), sat i Inter ExtraBold og tegnet ind som former, så
  siden ikke skal hente skriften. Hvidt på mørke flader. Til app-ikon,
  browserfanen bruges midlertidigt et hvidt B på blå (2026-12-12, afløser
  "bg"), indtil et rigtigt ikon er fundet; profilbilledet er logoet. Fravalgt
  undervejs: smil i o'et (Gavmild bruger det), nøglehul (Keyhole og
  Nøglehulsmærket), G med prik, figurer i læ, Figtree og Plus Jakarta.
  Afløser huset med flueben fra 2026-11-23. Filerne:
  `src/components/logo.tsx`, `src/app/icon.svg`, `src/app/apple-icon.tsx`,
  `public/og/default.png` og logopakken i `brand/`.
- 2026-11-23: **Logo: huset med udhæng og flueben** (dit valg, nr. 7 i
  finalerunden): et hus, hvor taget stikker ud over væggene, med en cirkel
  og et flueben i midten. Taget og cirklen i mørkeblå (#004A7C), væggene i
  lyseblå (#005691 med 40 %), så taget træder frem. Navnet står ved siden
  af i IBM Plex Sans SemiBold. Hvidt hus på mørkeblå i ikonet til
  browserfanen, telefonen og delingsbilledet. Valgt efter mange runder
  (skjolde, paraplyen, dækket ind, ringen, huse). Filerne:
  `src/components/logo-mark.tsx`, `src/app/icon.svg`,
  `src/app/apple-icon.tsx`.
- 2026-11-18: Nye farver (dit valg, endelig): #FAFAFA (side), #E8F1F5
  (flader i toppen og bunden), #005691 (blå: "Få tilbud", ikoner, links og
  valgte felter) og #004A7C (mørkeblå: overskrifter og knapper). Hvid
  tekst på begge blå er let at læse (WCAG AA), og den automatiske
  tilgængelighedstest er fejlfri. Afløser navy og rav fra 2026-11-10.
  Prøvet og fravalgt samme dag: Material-blå, navy/petrol/mint,
  rosa/lilla-blå/indigo og #F9F7F7/#DBE2EF/#3F72AF/#112D4E.
- 2026-11-10: Farver efter 60-30-10-reglen ("Modern & Human": tillidsblå
  med én varm accent), afløste colorhunt-paletten samme dag: hvid baggrund
  og lyseblå flader #EAF1FC (60%), navy #0B1F4F (tekst, struktur) og blå
  #1D5BD8 (ikoner, links, valgte felter) (30%), og rav #FFB020 med navy
  tekst kun til hovedknappen på hver side (10%). Creme #FBF7EE er varm
  flade.
- 2026-11-10: Fonte: IBM Plex Sans til alt (overskrifter, tekst og
  formularen), samme skrift som Det Fælles Designsystem (borger.dk),
  valgt for læsbarhed og tydelige æ, ø og å. Afløser Source Serif 4 og
  Geist. Bricolage Grotesque og Figtree blev prøvet og fravalgt (for
  svære at læse).
- 2026-11-18: Siden hedder **Bliv Godt Forsikret** på blivgodtforsikret.dk
  (afløser Nemforsikringstilbud), valgt af dig efter en lang navnesøgning.
  Fravalgt undervejs: Nemforsikringstilbud (for tæt på Gjensidiges
  nemforsikring.dk), Forsiro (for tæt på Forsia Forsikring), Klova og
  Bliv Godt Sikret. Samtykketeksten til partnerne bruger nu det nye navn
  (version 2026-11-18.2). Test-adressen er siden 2026-12-01
  test.blivgodtforsikret.dk.
- 2026-11-10: Siden hedder Nemforsikringstilbud (rettet fra
  Nemforsikringstjek, som stod her ved en fejl), på domænet
  nemforsikringstilbud.dk. "Hero Insurance" er kun det interne navn.
- 2026-11-02: Levering (modul 8): partnerne og deres forsikringstyper står
  i koden, og modtagerne af et lead lægges fast, når brugeren giver
  samtykke. Leads sendes kun, hvis samtykket til partnerne er givet. Ingen
  partnere er sat op endnu.

- 2026-11-02: Gode leads skal sendes tilbage til Meta, så annoncerne
  optimeres efter kvalitet (Pixel og Conversions API i modul 7, partnernes
  resultat pr. lead i modul 8).
- 2026-11-02: Venter med: intern oversigt over leads og e-mail til os ved
  nye leads. (Automatisk sletning blev bygget 2026-11-10, fordi
  privatlivspolitikken lover den.)
- 2026-11-02: Spam-beskyttelse med Vercel BotID (usynlig, ingen ny
  leverandør eller nøgler). Turnstile er alternativet, hvis vi forlader
  Vercel. Ingen rate limiting pr. IP-adresse (det kræver, at vi gemmer
  IP-adresser).

- 2026-11-01: 12 forsikringstyper. Pension, lønsikring og A-kasse er fravalgt
  (kun forsikringer).
- 2026-11-01: Ingen helbreds- eller rygespørgsmål (følsomme oplysninger,
  GDPR art. 9). Partneren spørger selv.
- 2026-11-01: Navn, kontaktoplysninger, adresse og forsikringstagerens
  fødselsår spørges én gang i kontakttrinnet, ikke pr. forsikringstype.
- 2026-11-01: "Nuværende selskab" er valgfrit på alle typer undtagen
  Ejerskifte.
- 2026-11-01: Separat Supabase-projekt til udvikling og Preview, så
  test-leads aldrig lander i produktionen.
- 2026-11-01: Fundamentet bygges færdigt først (modul 4 og frem); design og
  tekster tages bagefter.
