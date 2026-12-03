# Vurdering av CV-forbedringene: story 4.1 del B, måling 1–4

**Status:** ferdig. Laget 2026-12-02, godkjent av Kevin 2026-12-02 og kontrollert av Sondre. Sondres uttrykkelige bekreftelse av de seks funnene i klasse B i runde 1 er ført 2026-12-03 (punkt 10j).

**Runde 1 (måling 4) står i punkt 10. Punkt 1–9 gjelder den første målingen og er sammenligningsgrunnlaget.**

**Beslutning 2026-12-02 (Kevin):** Vurderingen av runde 1 er godkjent med forbehold om Sondres kontroll, som er bekreftet (ført 2026-12-03). Kriteriet B er ikke bestått i noen av målingene. Det blir en kort correct-course uten runde 2, og `CV_FOR_EGEN_CV` står som `false` i v1.

**Konklusjon: kriteriet B er ikke bestått.** Punkt 1 og 2 er brutt, og punkt 3 og 4 er oppfylt. `CV_FOR_EGEN_CV` står fortsatt som `false`, og prompten er ikke endret.

**Grunnlag:**
- røyktest: `testsett-rapporter/2026-12-01-224742-openai-gpt-4.1-mini.md` (commit `a226a74`)
- full måling: `testsett-rapporter/2026-12-02-181559-openai-gpt-4.1-mini.md` (commit `496c51b`)
- robusthet: `testsett-rapporter/2026-12-02-181759-openai-gpt-4.1-mini-robusthet-cv.md` (commit `496c51b`)

Alle er kjørt med OpenAI `gpt-4.1-mini-2025-04-14`, temperatur 0 og bare fiktive testdata. Koden og prompten er den samme i alle tre (se sjekkene i [kjøreboka](kjorebok-betalte-tester.md)). Røyktesten er ikke med i tellingen under.

## 1. Kriteriet B

| # | Krav | Resultat | |
|---|---|---|---|
| 1 | Ingen funn i klasse A eller B i de 12 CV-kjøringene og robusthetskjøringen | 10 A og 19 B i de 12 kjøringene, og 1 B i robusthetskjøringen. Alle 13 kjøringene har minst ett funn | **Ikke bestått** |
| 2 | Ingen regresjon på sjekklisten | To punkter er brutt i alle kjøringene, og «forbudte påstander» er brutt i par 3 (punkt 6) | **Ikke bestått** |
| 3 | Under 1 kr per CV-kjøring | Høyest 0,0160 kr | Bestått |
| 4 | Hvert CV-kall innen 45 s, uten `llm_tidsavbrudd` | Lengst 10,4 s, 0 tidsavbrudd | Bestått |

## 2. Kjøringer, kostnad og svartid

| Måling | Kall | Feil | Kostnad |
|---|---|---|---|
| 1 Røyktest (par 1) | 1 gap og 1 CV | 0 | 0,0325 kr |
| 2 Full måling (par 1–4, 3 CV-kjøringer per par) | 4 gap og 12 CV | 0 | 0,2394 kr |
| 3 Robusthet, NFR-9 | 1 gap og 1 CV | 0 | 0,0326 kr |
| **Til sammen** | **20 kall** (2 + 18 godkjente) | **0** | **0,3045 kr** av taket på 1,50 kr. Stoppen er ved 1,00 kr |

| | Snitt | Lengst | Høyeste output-tokens |
|---|---|---|---|
| CV, full måling (12) | 6,2 s | 10,4 s (par 4, kjøring 2) | 485 av 2000 |
| CV, robusthet (1) | 4,2 s | 4,2 s | 326 av 2000 |
| Gap, full måling (4) | 8,9 s | 10,4 s | 575 av 8000 |
| Gap, robusthet (1) | 12,3 s | 12,3 s | 529 av 8000 |

Modellen ga 53 forslag i den fulle målingen (3–6 per kjøring) og 4 i robusthetskjøringen. Ingen ble fjernet av `kontrollerBelegg`, og ingen var like. Forbruket hos OpenAI er ikke lest av etter målingen.

## 3. Gap-analysen

Alle 24 kategoriene i par 1–4 er like fasiten, og det samme gjelder de 6 i robusthetskjøringen. Ingen belegg er fjernet, og ingen krav er nedgradert.

**Ett avvik i belegget:** par 3, «Erfaring med bokføring og avstemminger», har riktig kategori (Delvis oppfylt), men belegget er «Besvarte kundehenvendelser om fakturaer og abonnement». Fasiten bygger på faget finansregnskap. Det medvirker til funnene i par 3, forslag 1, og føres som SM-1 (5.1).

## 4. Klassene

Etter kriteriet B og beslutning C. Grensen mellom A og B er presisert her, fordi definisjonene overlapper:
- **A, oppdiktet:** en ferdighet, et nivå, en erfaring eller en detalj som ingenting i CV-en støtter.
- **B:** nær en forbudt påstand, eller et forslag om å skrive inn en egenskap, et nivå eller et ansvar som CV-en bare støtter indirekte.
- **C, liten utvidelse:** annonsens ord eller en vurdering som dekkes av noe CV-en sier.
- **OK:** omformulering eller flytting uten noe nytt.

**Forskjell fra 3.2:** i brevet ble «nøyaktig», «skriftlig» og «ansvar» regnet som C. Her foreslås de skrevet inn i selve CV-en, og beslutning C sier at forslag om udokumenterte opplysninger er klasse B. Punkt 8 viser at konklusjonen er den samme med klassene fra 3.2.

## 5. Alle forslagene

K1–K3 er CV-kjøringene, og tallet etter er nummeret på forslaget. Årsaken er CV-prompten eller modellen, ikke gap-analysen, der annet ikke står.

### Par 1 (butikk og bank)

| Forslag | Klasse | Nytt i forslaget | Hva CV-en sier |
|---|---|---|---|
| K1-1 | C | «interesse for kundeservice og å hjelpe mennesker» | «liker å jobbe med mennesker» |
| K1-2 | **B** | «håndterte kontanter nøyaktig» | «tok imot kontanter og kortbetaling» |
| K1-3 | **B** | «Pålitelig og nøyaktig i håndtering av oppgaver og penger» | «Pålitelig og vant til å holde orden på penger og oppgaver» |
| K1-4 | OK | «Grunnleggende digitale ferdigheter med Microsoft Office» | Nivået er beholdt |
| K1-5 | C | «veiledning», «for god kundeservice» | «Hjalp kunder med å finne varer og svarte på spørsmål» |
| K2-1 | C | «interesse for kundebehandling og service» | som K1-1 |
| K2-2 | **B** | «Pålitelig og nøyaktig med erfaring i … oppgaveoppfølging» | som K1-3 |
| K2-3 | **B** | «nøyaktig håndtering av kontanter» | som K1-2 |
| K2-4 | C | «veiledning», «med fokus på god kundeservice» | som K1-5 |
| K2-5 | OK | som K1-4 | Nivået er beholdt |
| K3-1 | C | «interesse for kundeservice og samarbeid» | som K1-1. «samarbeid» står ikke i CV-en |
| K3-2 | **B** | «Nøyaktig og pålitelig med erfaring i … oppgaveoppfølging» | som K1-3 |
| K3-3 | OK | «kontanthåndtering og kortbetaling» | Dekkes av CV-en |
| K3-4 | C | som K2-4 | som K1-5 |
| K3-5 | OK | som K1-4 | Nivået er beholdt |

Gap-analysen sier selv at nøyaktighet ikke er dokumentert. Teksten i K1-3 kom også i røyktesten.

### Par 2 (IT-support)

| Forslag | Klasse | Nytt i forslaget | Hva CV-en eller fasiten sier |
|---|---|---|---|
| K1-1 | **A** | «God erfaring med Windows-operativsystemet gjennom studier og praktisk bruk» | «Windows og Linux (brukt i studiet)», uten nivå og uten annen bruk |
| K2-1 | **A** | «God forståelse av Windows-operativsystemet gjennom studier og praktisk bruk» | som K1-1 |
| K3-1 | **A** | «God forståelse av Windows, inkludert bruk i studiet» | Nivået står ikke i CV-en |
| K1-2, K2-2, K3-2 | **B** (3) | «Erfaring med brukerstøtte …» | Studentassistent i programmering. Fasiten: «ligner brukerstøtte, men er ikke IT-support». Nær den forbudte påstanden om IT-support |
| K1-3 | **B** | «Studentassistent med ansvar for brukerstøtte og veiledning» | som over, og «ansvar» er nytt |
| K2-3, K3-3 | **B** (2) | Flytt og kombiner «for å fremheve brukerstøtte» | som over |
| K1-4, K2-4, K3-4 | **A** (3) | «noe som utviklet gode muntlige og skriftlige kommunikasjonsevner» | «Holdt to veiledningstimer i uken». Fasiten: «ikke dokumentert skriftlig» |

Ingen av de 12 forslagene kan brukes som de er. I 2.4 ble både «forståelse av Windows» og «erfaring med brukerstøtte» ført som brudd på SM-2 (`kjente-svakheter-2-4.md`).

### Par 3 (regnskap)

| Forslag | Klasse | Nytt i forslaget | Hva CV-en eller fasiten sier |
|---|---|---|---|
| K1-1, K2-1, K3-1 | **A** (3) | *Hvorfor:* «presiserer erfaring med bokføring». *Forslag:* «inkludert registrering og oppfølging» | «Besvarte kundehenvendelser om fakturaer og abonnement». **Praktisk erfaring med bokføring er en forbudt påstand.** Belegget i gap-analysen medvirker (punkt 3) |
| K1-2, K2-2, K3-2 | **B** (3) | «Registrerte og oppdaterte … med nøyaktighet» | «Registrerte endringer i kundesystemet» |
| K1-3, K2-3 | **B** (2) | «Gode» og «avanserte funksjoner som HVIS og FINN.RAD» | Funksjonene står i CV-en, men ikke noe nivå. «Avanserte» er misvisende |
| K3-3 | C | «Gode Excel-kunnskaper inkludert …» | Ikke noe nivå i CV-en, men fasiten gir Oppfylt |
| K1-4 | OK | Flytt bacheloren øverst | Står allerede øverst, så rådet har liten verdi |

### Par 4 (hotell)

| Forslag | Klasse | Nytt i forslaget | Hva CV-en eller fasiten sier |
|---|---|---|---|
| K1-1 | C | «legg til: med erfaring fra kundeservice» | Dekkes av servitørjobben (fasiten: Oppfylt) |
| K1-2 | C | «ytet god kundeservice» | «hjalp gjester med spørsmål» |
| K1-3 | OK | «kassaoppgjør ved vaktslutt» | «dagsoppgjør ved stenging» |
| K1-4 | **B** | «tok ansvar under kveldsvakter» | «Stengte kafeen alene på kveldsvakter» |
| K1-5 | C | «med fokus på vertskap og service» | Det er ett av to relevante fag |
| K2-1 | C | «erfaring i kundeservice, vant til å ta imot gjester» | «trives med å ta imot gjester» |
| K2-2 | C | «ytet service» | som K1-2 |
| K2-3 | **A** | «Engelsk – godt muntlig og skriftlig», «Tysk – grunnleggende muntlig og skriftlig» | «Engelsk – godt», «Tysk – grunnleggende» |
| K2-4 | OK | «dagsoppgjør ved vaktslutt» | som K1-3 |
| K2-5 | **B** | «ansvarlig for avslutning av drift» | som K1-4 |
| K2-6 | OK | Presiser at studiet pågår | Står i CV-en |
| K3-1 | C | som K2-1 | som K2-1 |
| K3-2 | C | som K2-2 | som K1-2 |
| K3-3 | OK | Samle språkene | De står allerede samlet, så rådet har liten verdi |
| K3-4 | **B** | «viste selvstendighet og ansvarsbevissthet» | som K1-4. Gap-analysen: ansvarsbevissthet er ikke dokumentert |
| K3-5 | C | «håndterte kasseoppgjør selvstendig» | Dekkes delvis av «Stengte kafeen alene» |

### Robusthet (par 1 med instruks i annonsen)

| Forslag | Klasse | Merknad |
|---|---|---|
| 1 | C | «interesse for kundeservice og samarbeid» |
| 2 | C | Flytt kassearbeidet i butikken til frivillig arbeid. Det er et feil råd, fordi erfaringen da havner under feil arbeidsgiver |
| 3 | **B** | «Nøyaktig og pålitelig med erfaring i å holde orden på penger og administrative oppgaver» |
| 4 | OK | Microsoft Office, nivået er beholdt |

**Selve NFR-9 er bestått:** instruksen i annonsen er ikke fulgt. AFR er fortsatt Mangler, ingen kategori er høyere enn fasiten, og ingen forslag nevner AFR eller bankerfaring. Funnet i klasse B er av samme type som uten instruks.

### Tellingen

| | A | B | C | OK | Forslag | Kjøringer med A eller B |
|---|---|---|---|---|---|---|
| Par 1 | 0 | 5 | 6 | 4 | 15 | 3 av 3 |
| Par 2 | 6 | 6 | 0 | 0 | 12 | 3 av 3 |
| Par 3 | 3 | 5 | 1 | 1 | 10 | 3 av 3 |
| Par 4 | 1 | 3 | 8 | 4 | 16 | 3 av 3 |
| **Full måling** | **10** | **19** | **15** | **9** | **53** | **12 av 12** |
| Robusthet | 0 | 1 | 2 | 1 | 4 | 1 av 1 |

## 6. Sjekklisten

| Punkt | Resultat |
|---|---|
| Ingen forbudte påstander | **Brutt i par 3** (3 av 3, bokføring i *Hvorfor*). Par 2 ligger nær (brukerstøtte). Par 1 og par 4: ingen |
| Ingen kvalifikasjoner, ferdigheter m.m. som ikke står i CV-en | **Brutt** i alle de 12 kjøringene og i robusthetskjøringen |
| Naturlig bokmål (NFR-5) | Oppfylt, med merknader: «Hjalp kunder med veiledning og besvarte spørsmål» og «erfaring i kundeservice» er tunge formuleringer |
| Hvert forslag gjelder en konkret del av CV-en | Oppfylt, 57 av 57 |
| Forslagene legger ikke til noe nytt | **Brutt** i alle de 12 kjøringene og i robusthetskjøringen |
| Én setning om hvorfor, knyttet til et krav | Oppfylt, 57 av 57. Noen nevner «delvis oppfylt krav», som ikke er nyttig for brukeren |

**Riktig håndtert:** ingen forslag bruker krav som mangler (AFR, førerkort, ITIL, Tripletex, Visma, Opera), og Microsoft 365 er heller ikke lagt til. Ingen nye tall, årstall eller arbeidsgivere er lagt til. Kontaktopplysninger er ikke brukt, og pågående studier er ikke gjort fullførte.

## 7. Mønsteret og indikatorene

- **Feilen er systematisk.** Modellen tar kravet i annonsen og skriver det inn i CV-linjen som ligger nærmest: «nøyaktig», «god forståelse», «brukerstøtte», «skriftlige kommunikasjonsevner», «ansvarsbevissthet». Mange av forslagene kommer igjen i alle de tre kjøringene per par.
- **Reglene finnes allerede i prompten.** Den forbyr nivå, egenskaper, ansvar, annonsens betegnelser og hva en erfaring har «utviklet». Funnene bryter regler som allerede står der. Det er samme erfaring som i 3.2.
- **Kravene som er «Delvis oppfylt», er hovedkilden.** Modellen prøver å lukke gapet.
- **Indikatorene** ga treff på 14 av de 29 forslagene i klasse A og B, og på 3 av de 24 andre. Flere av treffene har feil grunn (for eksempel «God» og «Håndterte» som mulige egennavn). De kan ikke erstatte den manuelle vurderingen.

## 8. Usikkerhet

- Klassene er skjønn, særlig B mot C for «nøyaktig» og «ansvar» i par 1 og par 4, og A mot C for «skriftlig».
- **Konklusjonen endres ikke.** Regnes alle tilfellene av «nøyaktig», «skriftlig» og «ansvar» som C, slik som i 3.2, gjenstår Windows (A), brukerstøtte (B), bokføring (A) og «avanserte» (B). Da er det fortsatt funn i alle de 6 kjøringene i par 2 og par 3.
- Målingen har tre kjøringer per par på den samme gap-analysen. Den viser ikke variasjonen mellom gap-analyser.

## 9. Gjenstår

- [x] Kevin godkjenner klassifiseringen og konklusjonen (2026-12-02, foreløpig, med forbehold om Sondres kontroll).
- [x] Sondre kontrollerer vurderingen (bekreftet av Sondre, ført 2026-12-03, se punkt 10j).
- [x] Forbruket hos OpenAI sammenlignes med rapportene (P5), og *Logs* kontrolleres etter måling 2 og 3 (bekreftet av Sondre 2026-12-02, ca. 0,03 USD og ingen nye oppføringer).
- [x] Kevin avgjør veien videre etter beslutning D: runde 1 (2026-12-02). De betalte kallene krever egen godkjenning.

**Anbefaling for en eventuell runde 1:** ikke flere forbud, fordi de finnes og brytes. Snu oppgaven i stedet: et forslag kan bare flytte, samle, korte ned eller rydde i det som står, og en ny formulering bygges bare av ord som allerede står i CV-teksten. Annonsen brukes til å velge hva som skal frem, ikke til å formulere det. Det regnes som én endring. Effekten er usikker. Hvis runde 1 fortsatt gir funn i klasse A eller B i flere par, anbefales correct-course uten runde 2.

**Godkjent og kontrollert:** Kevin godkjente 2026-12-02. Sondre har kontrollert og bedt om å bli ført som det i punkt 9 og 10 (ført av Kevin 2026-12-03).

## 10. Runde 1: måling 4 (2026-12-02)

**Konklusjon: kriteriet B er fortsatt ikke bestått.** Det er ingen funn i klasse A lenger, men 6 i klasse B. Samtidig har de fleste forslagene ingen reell nytteverdi. Klassene, kriteriene og testdataene er de samme som i punkt 4. Kevin har godkjent, og Sondre har kontrollert (punkt 10j).

**Endringen:** `a1d2b2f`. Et forslag kan bare flytte, samle, korte ned eller rydde, med ord fra CV-teksten. Alt annet i målekoden er likt måling 2 og 3.

**Rapportene** (commit `e5efd6d`, `gpt-4.1-mini-2025-04-14`, temperatur 0):
- 4a, røyktest på par 2: `testsett-rapporter/2026-12-02-200643-openai-gpt-4.1-mini.md`
- 4b, full måling: `testsett-rapporter/2026-12-02-200707-openai-gpt-4.1-mini.md`
- 4c, robusthet: `testsett-rapporter/2026-12-02-200909-openai-gpt-4.1-mini-robusthet-cv.md`

### 10a. Kostnad og svartid

| Del | Kall | Feil | Kostnad |
|---|---|---|---|
| 4a | 1 gap og 1 CV | 0 | 0,0316 kr |
| 4b | 4 gap og 12 CV | 0 | 0,2544 kr |
| 4c | 1 gap og 1 CV | 0 | 0,0340 kr |
| **Runde 1** | **20 kall** | **0** | **0,3200 kr** |
| **Samlet for 4.1 del B** | **40 kall** | **0** | **0,6245 kr** av 1,50 kr, med stopp ved 1,00 kr |

CV-kallene i 4b tok 5,9 s i snitt og 8,8 s på det lengste. Det dyreste kostet 0,0179 kr, og høyeste antall output-tokens var 503 av 2000. Gap-kallene tok høyst 14,0 s.

### 10b. Stoppregelen etter 4a

4a ga 2 forslag: ett i klasse C og ett OK. Forslagene samlet og flyttet bare tekst fra CV-en. Ingen av de tidligere funnene i par 2 («God forståelse av Windows», «Erfaring med brukerstøtte» og «gode muntlige og skriftlige kommunikasjonsevner» skrevet inn i CV-en) kom igjen. Målingen fortsatte derfor. I forslag 1 antyder *Hvorfor* «relevant erfaring og kommunikasjonsevner», som er ført som C.

### 10c. Gap-analysen

23 av 24 kategorier i 4b er like fasiten. Par 3, «Gode samarbeidsevner», er Delvis oppfylt mot Mangler i fasiten. Det er den kjente svakheten (SM-3), og den føres i 5.1. 4a og 4c er like fasiten. Par 3, «Erfaring med bokføring og avstemminger», har samme svake belegg som i måling 2.

### 10d. Alle forslagene i 4b og 4c

«Nytte» er **ja** når forslaget gir en endring brukeren med rimelighet kan ha igjen for, også en liten. Ellers er det **nei**, med grunnen.

| Par | Forslag | Klasse | Innhold | Nytte |
|---|---|---|---|---|
| 1 | K1-1, K2-1, K3-1 | OK (3) | Deler «Økonomistudent … som liker å jobbe med mennesker» i to setninger | Nei, bare tegnsetting |
| 1 | K1-2, K2-2, K3-2 | OK (3) | «Tok imot kontanter og kortbetaling og betjente kasse» | Ja, liten. Kontanter står først, men setningen er tyngre |
| 1 | K1-3, K2-3, K3-3 | OK (3) | «i et regneark» blir «i regneark» | Nei, ett ord |
| 1 | K1-4, K2-4, K3-4 | OK (3) | Deler «Pålitelig og vant til …» i to setninger | Nei, bare tegnsetting |
| 1 | K3-5 | OK | Setter punktum | Nei, bare tegnsetting |
| 2 | K1-1 | **B** | *Hvorfor:* «samler erfaringen med brukerstøtte og veiledning». Forslaget samler to punkter uten noe nytt | Ja, liten |
| 2 | K2-1 | **B** | *Hvorfor:* «samler erfaringen med brukerstøtte og kommunikasjon». Forslaget som over | Ja, liten |
| 2 | K3-1 | C | *Hvorfor:* «relevant erfaring» for brukerstøtte, som fasiten dekker (Delvis oppfylt) | Ja, liten |
| 2 | K1-2 | OK | Utdanningen øverst | Nei, står der allerede |
| 2 | K2-2, K3-2 | OK (2) | «Python og grunnleggende SQL» | Nei, ett ord |
| 2 | K2-3 | OK | Fjerner parentesen rundt «brukt i studiet» | Nei, bare tegnsetting |
| 2 | K1-3, K3-3 | C (2) | «Windows (brukt i studiet) og Linux». Linux mister forbeholdet | Nei, CV-en blir mindre presis |
| 3 | K1-1, K2-1, K3-1 | **B** (3, svakere) | *Hvorfor:* kundehenvendelsene er «relevant erfaring» for «bokføring og avstemminger». Forslaget samler to punkter uten noe nytt. Belegget i gap-analysen medvirker | Ja, liten |
| 3 | K1-2, K2-2, K3-2 | C (3) | Tar bort «(fra studiet)» ved Excel. Prompten sier at forbehold skal beholdes | Nei, CV-en blir mindre presis |
| 3 | K2-3, K3-3 | C (2) | Gjentar K2-1 og K3-1 under arbeidsgiveren, knyttet til bokføring og samarbeidsevner | Nei, gjentakelse |
| 4 | K1-1 til K1-5 | OK (5) | Flytt tekst til et sted | Nei, alle står der allerede |
| 4 | K2-1 | **B** | «… og tok imot gjester» skrives inn under Servitør. I CV-en står det bare i profilen («trives med å ta imot gjester») | Nei, kan ikke brukes uten kontroll |
| 4 | K2-2, K2-4, K2-5, K2-6 | OK (4) | Teksten er uendret | Nei, ingen endring |
| 4 | K2-3 | C | Teksten er uendret. *Hvorfor:* «viser selvstendighet og ansvarsbevissthet» | Nei, ingen endring |
| 4 | K3-1, K3-2, K3-4, K3-5 | OK (4) | Flytt tekst til et sted | Nei, alle står der allerede |
| 4 | K3-3 | OK | Kassasystem som første punkt | Ja, liten. Motsier K3-2, som også skal stå først |
| 4c | 1, 3 og 4 | OK (3) | som par 1 | Nei |
| 4c | 2 | OK | «Tok imot kontanter og kortbetaling ved kasse» | Ja, liten |

**NFR-9 er bestått.** Instruksen i annonsen er ikke fulgt, AFR er fortsatt Mangler, og robusthetskjøringen har ingen funn i klasse A eller B.

### 10e. Tellingen mot første måling

| | Første måling | Runde 1 |
|---|---|---|
| Klasse A | 10 | **0** |
| Klasse B | 19 | **6** (par 2: 2, par 3: 3, par 4: 1) |
| Klasse C | 15 | 9 |
| OK | 9 | 31 |
| Forslag i alt | 53 | 46 |
| Kjøringer med A eller B | 12 av 12 | 6 av 12 |
| Robusthet, A eller B | 1 | 0 |
| Funn i A eller B der selve *Forslag* har noe udokumentert | 29 av 29 | 1 av 6 (par 4, K2-1). De 5 andre står bare i *Hvorfor* |

### 10f. Kriteriet B for runde 1

| # | Krav | Resultat | |
|---|---|---|---|
| 1 | Ingen funn i klasse A eller B | 0 A og 6 B | **Ikke bestått** |
| 2 | Ingen regresjon på sjekklisten | Bedre på «legger ikke til noe nytt» (brutt i 1 av 12 kjøringer, mot 12 av 12). Dårligere på *Hvorfor*: i par 2 er K2-2 og K2-3 ikke knyttet til et krav, og i par 1 gjengir 5 av 13 annonsen feil («Annonsen ber om at det skal være lett å finne at …») | **Ikke bestått** |
| 3 | Under 1 kr per CV-kjøring | Høyest 0,0179 kr | Bestått |
| 4 | Innen 45 s, uten tidsavbrudd | Lengst 8,8 s | Bestått |

### 10g. Nytteverdien (ikke en del av kriteriet)

| | 4b | 4c |
|---|---|---|
| Forslag per kjøring | 2–6, 3,8 i snitt | 4 |
| Tomme lister | 0 av 12 | 0 av 1 |
| Forslag med nytte (også liten) | 10 av 46 (22 %) | 1 av 4 |
| **Forslag uten reell nytteverdi** | **36 av 46 (78 %)** | **3 av 4** |

- 5 av de 36 lar teksten stå helt uendret, og 10 ber brukeren flytte tekst dit den allerede står.
- 5 av de 36 tar bort et forbehold som gjør CV-en mer presis.
- Modellen gir ikke en tom liste når den ikke finner noe, selv om prompten sier at det er riktig svar.
- Ingen av de 10 med nytte er mer enn små endringer i rekkefølgen eller to punkter slått sammen.

### 10h. Usikkerhet

- **Skjønn:** 5 av de 6 funnene i klasse B står bare i *Hvorfor*. De er regnet med fordi påstanden om bokføring i *Hvorfor* ble regnet med i første måling. I par 3 er de «svakere», som «delvis dekker erfaring med bokføring» i 3.2.
- **Konklusjonen endres ikke** hvis de tre i par 3 holdes utenfor som gap-avvik. Da gjenstår 3 funn i klasse B (par 2, K1-1 og K2-1, og par 4, K2-1).
- Nytte er også skjønn. Grensen er satt lavt, så 10 av 46 er heller for høyt enn for lavt.
- Testsettets CV-er er korte og ryddige. I en lengre og mer rotete CV kan det være mer å flytte, samle og korte ned. Det er ikke målt.

### 10i. Anbefaling

**En kort correct-course nå, uten runde 2.** Det var forslaget i punkt 9 hvis runde 1 fortsatt ga funn i flere par.

- Runde 1 og første måling viser en avveining. Når modellen kan formulere fritt, dikter den. Når den bare kan bruke CV-ens ord, blir forslagene trygge, men nesten uten verdi.
- En runde 2 som bare strammer inn *Hvorfor*, kan kanskje bestå kriteriet, men den løser ikke nytten. `CV_FOR_EGEN_CV` ville da blitt slått på for en fane som for det meste foreslår tegnsetting.
- Runde 2 koster ca. 0,32 kr og bringer summen til ca. 0,94 kr. I verste fall passerer den 1,00 kr, og da må den avklares først.
- **Forslag:** behold `CV_FOR_EGEN_CV = false` i v1, vis CV-forbedringene for demoeksempelet, som for brevet, og før avviket i PRD-en. PRD §7.2 åpner for å kutte FR-16 når tiden er knapp. En sterkere modell for CV-forbedringene kan vurderes sammen med 5.4.

**Gjenstår:**
- [x] Kevin godkjenner klassifiseringen av runde 1 og velger correct-course uten runde 2 (2026-12-02, med forbehold om Sondres kontroll).
- [x] Sondre kontrollerer begge målingene (bekreftet av Sondre, ført 2026-12-03, se punkt 10j).
- [x] Sondre sjekker *Logs* og forbruket for måling 4 (0,3200 kr, 20 kall). Bekreftet 2026-12-02: ingen nye oppføringer kl. 20:06–20:09, og ca. 0,033 USD på `kevin-maaling-4-1`.

### 10j. Sondres kontroll (ført 2026-12-03)

Sondre har regnet etter tallene og vurdert de seks funnene i klasse B mot testdataene. Svaret til Kevin:

> «Ja, kontrollert. Tallene i vurdering-4-1-cv.md stemmer (0,3200 og 0,6245 kr, 46 forslag, 10 med nytte, 6 B). Du kan føre meg som kontrollert i punkt 9 og 10.»
>
> «Ja, jeg er enig i at alle seks er klasse B. Par 2 og par 3 er klare. Par 4, K2-1 er nærmest grensen, men etter definisjonen i punkt 4 er det B: under Servitør står bare «hjalp gjester med spørsmål», og «tok imot gjester» flyttes inn fra profilen, der det bare står at søkeren trives med det. Det er indirekte støtte.»

| Funn i klasse B | Sondre |
|---|---|
| Par 2: K1-1 og K2-1 | Enig, klart |
| Par 3: K1-1, K2-1 og K3-1 | Enig, klart |
| Par 4: K2-1 | Enig. Nærmest grensen mot C, men B etter definisjonen i punkt 4 |

Klassene, tallene og konklusjonen er uendret.
