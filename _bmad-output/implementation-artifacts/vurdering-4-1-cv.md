# Vurdering av CV-forbedringene: story 4.1 del B, måling 1–3

**Status:** laget 2026-12-02. Klassifiseringen er et forslag fra den manuelle gjennomgangen. Kevin godkjenner den, og Sondre kontrollerer (punkt 9).

**Forslag til konklusjon: kriteriet B er ikke bestått.** Punkt 1 og 2 er brutt, og punkt 3 og 4 er oppfylt. `CV_FOR_EGEN_CV` står fortsatt som `false`, og prompten er ikke endret.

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
- [ ] Sondre kontrollerer vurderingen.
- [ ] Forbruket hos OpenAI sammenlignes med 0,3045 kr (P5), og *Logs* kontrolleres etter måling 2 og 3 (Sondre).
- [x] Kevin avgjør veien videre etter beslutning D: runde 1 (2026-12-02). De betalte kallene krever egen godkjenning.

**Anbefaling for en eventuell runde 1:** ikke flere forbud, fordi de finnes og brytes. Snu oppgaven i stedet: et forslag kan bare flytte, samle, korte ned eller rydde i det som står, og en ny formulering bygges bare av ord som allerede står i CV-teksten. Annonsen brukes til å velge hva som skal frem, ikke til å formulere det. Det regnes som én endring. Effekten er usikker. Hvis runde 1 fortsatt gir funn i klasse A eller B i flere par, anbefales correct-course uten runde 2.

**Signaturer:** Kevin: ______ Sondre: ______
