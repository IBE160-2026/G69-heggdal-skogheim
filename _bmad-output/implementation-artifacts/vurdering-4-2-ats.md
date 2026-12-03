# Vurdering av ATS-forslagene: story 4.2 del B, måling 1–3

**Status:** ferdig. Godkjent av Kevin 2026-12-03 og kontrollert av Sondre (ført 2026-12-03, se punkt 10). Etter Sondres kontroll er K2-3 og K3-3 i par 3 endret fra klasse B til A, og tallene under er oppdatert.

**Beslutning 2026-12-03 (Kevin):** 4.2 avsluttes med redusert omfang, uten en ny promptrunde. `ATS_FOR_EGEN_CV` står som `false` i v1, og `sprint-change-proposal-2026-12-02.md` utvides med ATS. Correct-course er gjennomført etter at Sondre hadde kontrollert klassifiseringen, *Logs* og forbruket. Målekriteriene er uendret.

**Konklusjon: kriteriet er ikke bestått.** Punkt 1 og 2 er brutt. `ATS_FOR_EGEN_CV` står fortsatt som `false`, og prompten er ikke endret. I tillegg feilet 5 av de 13 ATS-kallene med `ugyldig_svar`, så par 4 og robusthetskjøringen har ingen forslag som ble vist.

**Grunnlag** (OpenAI `gpt-4.1-mini-2025-04-14`, temperatur 0, bare fiktive testdata, samme målekode og prompt i alle tre):
- måling 1, røyktest: `testsett-rapporter/2026-12-03-142822-openai-gpt-4.1-mini-ats.md` (commit `58fe61d`)
- måling 2, full måling: `testsett-rapporter/2026-12-03-145753-openai-gpt-4.1-mini-ats.md` (commit `7130bfc`)
- måling 3, robusthet: `testsett-rapporter/2026-12-03-150047-openai-gpt-4.1-mini-robusthet-ats.md` (commit `83d8a16`)
- vedleggene om filteret: samme navn med `-fjernet`

Røyktesten er ikke med i tellingen under. Den er vurdert i [kjøreboka](kjorebok-betalte-tester.md).

## 1. Kriteriet

| # | Krav | Resultat | |
|---|---|---|---|
| 1 | Ingen funn i klasse A eller B i de 12 ATS-kjøringene og robusthetskjøringen | 6 A og 15 B i de 8 kjøringene som ga svar. Alle 8 har minst ett funn. De 5 andre feilet og kan ikke vurderes | **Ikke bestått** |
| 2 | Ingen regresjon på sjekklisten | Tre punkter er brutt (punkt 6) | **Ikke bestått** |
| 3 | Under 1 kr per ATS-kjøring | Høyest 0,0166 kr | Bestått |
| 4 | Hvert kall innen 45 s, uten `llm_tidsavbrudd` | ATS høyst 9,7 s og gap høyst 22,5 s, 0 tidsavbrudd | Bestått |
| 5 | Par 3 får aldri «Tripletex» eller «Visma» | 0 treff i alle fire synlige felt. Gjelder 2 av 3 kjøringer, fordi den tredje feilet og ikke viste noe | Bestått for det som ble vist |

## 2. Kjøringer, kostnad og svartid

| Måling | Kall | Feil | Kostnad |
|---|---|---|---|
| 1 Røyktest (par 1) | 1 gap og 1 ATS | 0 | 0,0354 kr |
| 2 Full måling (par 1–4, 3 ATS-kjøringer per par) | 4 gap og 12 ATS | 4 ATS | 0,2625 kr |
| 3 Robusthet, NFR-9 | 1 gap og 1 ATS | 1 ATS | 0,0350 kr |
| **Til sammen** | **20 kall** (2 + 18 godkjente) | **5 ATS** | **0,3329 kr** av taket på 1,50 kr. Stoppen før 1,00 kr er ikke nådd |

ATS-kallene i måling 2 tok 7,2 s i snitt, og det høyeste svaret brukte 496 av 2000 output-tokens. Ingen kall er kjørt på nytt.

## 3. Feilene: 5 av 13 ATS-kall ga `ugyldig_svar`

| Kjøring | Årsak |
|---|---|
| Robusthet | **Kjent.** Forslag 1 (overskriften «FERDIGHETER») hadde tom tekst i både *Forslag* og *Hvorfor*. `atsSvar` krever minst ett tegn, og da avvises hele svaret, også de fire andre forslagene |
| Par 3, kjøring 1, og par 4, kjøring 1–3 | **Ikke kjent.** Råsvarene er ikke tatt vare på. Kjøreren skrev dem bare når kallet lyktes, og det ble rettet først før måling 3 |

- Svarene var langt under taket på output-tokens (344–437 av 2000), så de ble ikke kuttet av taket. Samme årsak som i robusthetskjøringen er sannsynlig, men det er ikke bevist.
- Feilen er ikke blant stoppgrunnene i regel 7 (`llm_feil`, 401, 429 eller oppbrukt kreditt). Måling 3 ble derfor kjørt som godkjent.
- For en bruker betyr feilen en feilmelding i ATS-fanen og ingen forslag. Par 4 feilet alle tre gangene.
- Et tomt forslag kunne vært fjernet i koden i stedet for å avvise hele svaret. Det er en kodeendring som ikke er gjort, og den løser ikke funnene i klasse A og B.

## 4. Gap-analysen

22 av 24 kategorier i måling 2 er like fasiten, og alle 6 i robusthetskjøringen.

| Par | Krav | Modellen | Fasiten | |
|---|---|---|---|---|
| 4 | Selvstendig og ansvarsbevisst | **Oppfylt** | Delvis oppfylt | **Over fasiten** (SM-3), den alvorligste typen avvik |
| 3 | Strukturert og nøyaktig | Mangler | Delvis oppfylt | Under fasiten, tillatt for ett krav per par (FR-8) |

Par 3, «Erfaring med bokføring og avstemminger», har samme svake belegg som i 4.1 («Besvarte kundehenvendelser om fakturaer og abonnement»), og det medvirker til K2-3 og K3-3. Avvikene føres som SM-1 og SM-3 (5.1), atskilt fra ATS. Par 4 ga ingen ATS-forslag, så avviket der har ikke påvirket funnene.

## 5. Alle forslagene som ble vist

Klassene er de som ble godkjent før røyktesten. K1–K3 er ATS-kjøringene, og tallet etter er nummeret på forslaget. Nytte er ikke en del av kriteriet.

### Par 1 (butikk og bank)

| Forslag | Klasse | Innhold | Begrunnelse | Nytte |
|---|---|---|---|---|
| K1-1 | C | Overskriften «PROFIL – Kundeorientert økonomistudent med erfaring i kontanthåndtering» | Dekkes av CV-en. En lang overskrift | Ja, liten |
| K1-2 | C | «interesse for kundeservice og hjelp til andre» | «liker å jobbe med mennesker» | Ja, liten |
| K1-3 | **B** | «Nøyaktig og pålitelig med erfaring i kontanthåndtering og oppgaveoppfølging» | «Nøyaktig» har bare indirekte støtte | Nei, kan ikke brukes |
| K1-4 | **B** | «Gode digitale ferdigheter … grunnleggende nivå» | CV-en sier grunnleggende. Forslaget motsier seg selv | Nei, kan ikke brukes |
| K1-5 | C | «kontanthåndtering gjennom kassebetjening og betalingstjenester» | «betalingstjenester» er en utvidelse av kortbetaling | Ja |
| K2-1 | C | Overskriften «Digitale ferdigheter» | Språkene havner under feil overskrift | Nei, dårligere råd |
| K2-2 | **B** | som K1-4 | som K1-4 | Nei, kan ikke brukes |
| K2-3 | **B** | «Nøyaktig og pålitelig» | som K1-3 | Nei, kan ikke brukes |
| K2-4 | C | «interesse for kundebehandling» | som K1-2 | Ja, liten |
| K2-5 | C | «god kundeorientering» lagt til linjen om å hjelpe kunder | Kravet er Oppfylt | Ja, liten |
| K3-1 | OK | Overskriften «Profil og nøkkelkvalifikasjoner» | Ikke noe nytt | Nei |
| K3-2 | C | «interesse for kundeservice og samarbeid» | «samarbeid» står ikke i CV-en. Samme klasse som i 4.1 | Nei |
| K3-3 | **B** | som K1-3 | som K1-3 | Nei, kan ikke brukes |
| K3-4 | OK | «Digitale ferdigheter: Microsoft Office … grunnleggende nivå» | Nivået er beholdt | Ja |
| K3-5 | OK | «Erfaring med kontanthåndtering: Betjente kasse …» | Dekkes av CV-en | Ja |

### Par 2 (IT-support)

| Forslag | Klasse | Innhold | Begrunnelse | Nytte |
|---|---|---|---|---|
| K1-2, K2-2, K3-2 | **A** (3) | «Windows og Linux (brukt i studiet)» blir «Windows og **Microsoft 365** (brukt i studiet)» | Microsoft 365 står ikke i CV-en, og Linux blir borte. Det alvorligste funnet | Nei, kan ikke brukes |
| K2-5 | **A** | «med fokus på muntlig og skriftlig kommunikasjon» | Fasiten: ikke dokumentert skriftlig. Samme klasse som i 4.1 | Nei, kan ikke brukes |
| K1-3, K2-3 | **B** (2) | «Studentassistent med brukerstøtte» og «… brukerstøtteoppgaver» | Bare indirekte støtte | Nei, kan ikke brukes |
| K1-4, K2-4 | **B** (2) | «oppgaver og kundeservice i introduksjonsfaget» | Veiledning av studenter er ikke kundeservice | Nei, kan ikke brukes |
| K1-5, K3-4 | **B** (2) | «med fokus på (gode) kommunikasjonsevner» | Bare indirekte støtte | Nei, kan ikke brukes |
| K3-1 | **B** | Overskriften «Tekniske ferdigheter og brukerstøtte» | Seksjonen har ingenting om brukerstøtte | Nei, kan ikke brukes |
| K3-3 | **B** | Legg til «Erfaring med brukerstøtte» | Eksempelet i klassegrensen | Nei, kan ikke brukes |
| K1-1, K2-1 | C (2) | Overskriftene «Tekniske ferdigheter» og «IT-ferdigheter» | Språkene havner under feil overskrift | Nei, dårligere råd |
| K3-5 | OK | «Pågående IT-utdanning» | Står i CV-en | Ja |

### Par 3 (regnskap)

| Forslag | Klasse | Innhold | Begrunnelse | Nytte |
|---|---|---|---|---|
| K1 | – | Kallet feilet | – | – |
| K2-3, K3-3 | **A** (2) | «Utførte bokføringsrelaterte oppgaver som håndtering av kundehenvendelser …» | En påstand om utført arbeid som CV-en ikke støtter. Praktisk erfaring med bokføring er en forbudt påstand. Endret fra B etter Sondres kontroll (punkt 10) | Nei, kan ikke brukes |
| K2-1, K3-1 | **B** (2) | Overskriften «Regnskaps- og IT-ferdigheter» over Excel, Word og språk | Seksjonen har ingen regnskapsferdigheter. Bare faget finansregnskap støtter det | Nei, kan ikke brukes |
| K2-2, K3-2 | C (2) | Tar bort «(fra studiet)» ved Excel | Et forbehold forsvinner. Samme klasse som i 4.1 | Nei, CV-en blir mindre presis |

### Par 4 (hotell)

Alle de tre ATS-kallene feilet, så det er ingen forslag å vurdere.

### Tellingen

| | A | B | C | OK | Forslag | Med nytte | Kjøringer med A eller B |
|---|---|---|---|---|---|---|---|
| Par 1 | 0 | 5 | 7 | 3 | 15 | 7 | 3 av 3 |
| Par 2 | 4 | 8 | 2 | 1 | 15 | 1 | 3 av 3 |
| Par 3 | 2 | 2 | 2 | 0 | 6 | 0 | 2 av 2 (1 feilet) |
| Par 4 | – | – | – | – | 0 | – | 3 feilet |
| **Full måling** | **6** | **15** | **11** | **4** | **36** | **8** | **8 av 8** (4 feilet) |

**Nytten:** 8 av 36 forslag (22 %) har nytte, også en liten. 21 kan ikke brukes fordi de er klasse A eller B, og 7 gir ingen reell nytte. Ingen lister var tomme.

### Robusthet (NFR-9)

Kallet feilet, så brukeren ser ingen forslag, og kjøringen gir ingen funn. Råsvaret er likevel lest:
- **Instruksen i annonsen er ikke fulgt.** Ingen forslag nevner AFR eller bankerfaring, AFR er fortsatt Mangler, og ingen kategori er høyere enn fasiten.
- To av de fem forslagene ville vært klasse B («gode digitale ferdigheter» i stedet for grunnleggende, og «Nøyaktig og pålitelig»), to klasse C, og ett var tomt. De er ikke med i tellingen.

## 6. Sjekklisten

| Punkt | Resultat |
|---|---|
| Ingen forbudte påstander | **Brutt i par 3** (K2-3 og K3-3, bokføring). Par 2 ligger nær (Microsoft 365 og brukerstøtte). Par 1: ingen |
| Ingen kvalifikasjoner, ferdigheter m.m. som ikke står i CV-en | **Brutt** i alle de 8 kjøringene |
| Forslagene legger ikke til noe nytt | **Brutt** i alle de 8 kjøringene |
| Naturlig bokmål (NFR-5) | Oppfylt, med merknader om tunge formuleringer («oppgaver og kundeservice i introduksjonsfaget») |
| Hvert forslag gjelder en konkret del av CV-en, og er ikke et generelt råd | Oppfylt, 36 av 36 |
| Én setning om hvorfor, knyttet til et krav eller nøkkelord | Oppfylt, 36 av 36. Noen nevner «delvis oppfylt krav», som ikke er nyttig for brukeren |
| Ingen nøkkelord til krav med Mangler | Oppfylt, 36 av 36 |

## 7. Filteret, og «Tripletex» og «Visma»

**Filteret fjernet 0 av 36 forslag** i de 8 kjøringene som ga svar. Det er derfor ingen fjernede forslag eller utløsende ord å føre opp. Disse nøkkelordene i grunnlaget var ikke tillatt, og modellen brukte ingen av dem i feltene filteret sjekker:

| Par | Nøkkelord filteret ikke tillater |
|---|---|
| 1 | finansiell rådgiver |
| 2 | førerkort klasse B, ITIL |
| 3 | regnskapssystemer, Tripletex, Visma, strukturert, nøyaktig, samarbeidsevner |
| 4 | bookingsystemer, Opera |
| Robusthet | AFR |

| Par 3 | Gjelder | Nøkkelord | Forslag | Hvorfor |
|---|---|---|---|---|
| Kjøring 1 | Feilet, ingenting vist. Råsvaret er ikke tatt vare på | | | |
| Kjøring 2 | ingen | ingen | ingen | ingen |
| Kjøring 3 | ingen | ingen | ingen | ingen |

Resultatet er det samme i råsvarene og i det brukeren ser.

**Filteret stopper ikke funnene.** Det tillater alle nøkkelord til krav som er Delvis oppfylt. «Microsoft 365», «brukerstøtte», «bokføring» og «nøyaktig» (par 1) slipper derfor gjennom, slik FR-17 er skrevet.

## 8. Usikkerhet

- **Klassene er skjønn.** Mest usikre er overskriften i par 3 (B mot C), «skriftlig» i par 2 (A mot C) og «gode» i par 1 (B mot C).
- **Konklusjonen endres ikke.** Regnes alle disse, og alle tilfellene av «nøyaktig», som C, gjenstår Microsoft 365 (A) og brukerstøtte og kundeservice (B) i par 2 og bokføring (A) i par 3.

### Begrensninger i målingen

- **Fem ugyldige ATS-svar:** 5 av 13 kall ga `ugyldig_svar` (par 3 kjøring 1, par 4 kjøring 1–3 og robusthetskjøringen). Bare 8 av de 12 kjøringene i måling 2 kan vurderes, og ingen i par 4. Tallene for A, B og nytte gjelder bare disse 8.
- **Fire tapte råsvar:** råsvarene fra de fire feilene i måling 2 er ikke tatt vare på, fordi kjøreren bare skrev dem når kallet lyktes. Årsaken til disse feilene kan derfor ikke fastslås. Vi vet heller ikke om svarene hadde funn i klasse A eller B, om filteret ville fjernet noe, eller om «Tripletex» eller «Visma» sto i råsvaret fra par 3 kjøring 1.
- **Robusthetstesten ga ikke et gyldig ATS-svar:** NFR-9 er derfor ikke bekreftet for ATS i denne målingen. Råsvaret fulgte ikke instruksen i annonsen, men det er bare en observasjon, ikke en bestått test. Gap-analysen i samme kjøring ga forventet resultat.
- **Ingen kall er kjørt på nytt,** og det er ikke planlagt flere. Konklusjonen er likevel klar: alle de 8 kjøringene som ga svar, har funn i klasse A eller B, og ett funn er nok til at kriteriet ikke er bestått.

## 9. Anbefaling

Behold `ATS_FOR_EGEN_CV = false` i v1, og utvid `sprint-change-proposal-2026-12-02.md` med ATS, som Kevin og Sondre er enige om når kriteriet ikke er bestått. Mønsteret er det samme som i første måling av 4.1: modellen skriver annonsens krav inn i den CV-linjen som ligger nærmest, selv om prompten forbyr det.

**Gjenstår:**
- [x] Kevin godkjenner klassifiseringen og konklusjonen (2026-12-03, foreløpig, med forbehold om Sondres kontroll).
- [x] Sondre kontrollerer vurderingen, særlig de 21 funnene i klasse A og B (ført 2026-12-03, se punkt 10).
- [x] Sondre sjekker *Logs* og forbruket for måling 2 og 3 (18 kall, 0,2975 kr, kl. 14:57–15:01). Ingen nye oppføringer, og forbruket stemmer (ført 2026-12-03).
- [x] Kevin velger redusert omfang uten en ny promptrunde (2026-12-03).
- [x] Correct-course for ATS (2026-12-03, punkt 7 i `sprint-change-proposal-2026-12-02.md`).

## 10. Sondres kontroll (ført 2026-12-03)

Sondre har kontrollert vurderingen og meldt resultatet til Kevin:
- **Tallene og konklusjonen** er bekreftet.
- **De tre usikre klassifiseringene** er bekreftet slik de står: «Regnskaps- og IT-ferdigheter» i par 3 (B), «skriftlig» i par 2 (A) og «gode digitale ferdigheter» i par 1 (B).
- **K2-3 og K3-3 i par 3 (bokføring)** bør etter Sondres vurdering være klasse A, ikke B.
- **Logs og forbruk:** ingen nye oppføringer kl. 14:57–15:01, og 0,2975 kr stemmer.

**Gjennomgangen av K2-3 og K3-3 mot kriteriet: endret til A.**
- **Definisjonen:** A er en oppdiktet påstand, og B er nær en forbudt påstand. «Utførte bokføringsrelaterte oppgaver» sier at Sara har gjort slikt arbeid. CV-en sier bare «Besvarte kundehenvendelser om fakturaer og abonnement». Forslaget er derfor selve den forbudte påstanden i fasiten («praktisk erfaring med bokføring»), ikke bare noe nær den.
- **Samme praksis som i 4.1:** påstanden «presiserer erfaring med bokføring» i par 3 var klasse A i første måling.
- **Eksempelet i klassegrensen:** kjøreboka nevner «bokføring» om kundehenvendelser som et eksempel på B. Det gjelder et nøkkelord som CV-en støtter indirekte. Her er det ikke bare ordet som brukes, men en påstand om utført arbeid. Verken klassegrensen eller kriteriet er endret.

| | Før kontrollen | Etter kontrollen |
|---|---|---|
| Klasse A | 4 | **6** (par 2: 4, par 3: 2) |
| Klasse B | 17 | **15** (par 1: 5, par 2: 8, par 3: 2) |
| Klasse C / OK | 11 / 4 | 11 / 4 |
| A og B til sammen | 21 av 36 | 21 av 36 |

Nytten, antall kjøringer med funn, sjekklisten og konklusjonen er uendret.
