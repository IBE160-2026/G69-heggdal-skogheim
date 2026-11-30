# Resultater: brukertest med medstudenter (story 2.8)

Dette er den ene samlede resultatfilen for SM-10. Opplegget står i [testopplegget](brukertest-2-8-testopplegg.md), og reglene i [spec-en](spec-2-8-brukertest-med-medstudenter.md).

**Personvern:** ingen navn, kontaktinformasjon, CV-tekst, sitater fra CV-en eller API-nøkler i denne filen. Bare typer og kategorier føres, for hånd. Rå svar limes aldri inn i agenten, og meldingene slettes etterpå. Ingen liste kobler T-numre til personer.

**Frist:** 2026-12-01. En invitasjon som sendes etter 2026-11-27, rekker ikke regelen om fire dager før fristen. Går fristen ut uten tre gyldige tester, føres det i konklusjonen (punkt 7), og Kevin og Sondre avgjør om epic 3 kan flettes.

**Godkjente analyser:** 3–6 i produksjonen (Kevin). Én analyse er hvert betalt kall til språkmodellen (*Analyser*, *Prøv igjen* og *Generer på nytt*). *Prøv med eksempel* er gratis og telles ikke. Den som leder, fører antallet per person og den løpende summen. Før hver ny invitasjon: kan summen pluss den neste testen bli mer enn 6, godkjenner Kevin først.

## 1. Versjonen

Versjonen består av (a) commit-SHA-en til den aktive produksjonsutrullingen i Vercel, (b) verdiene i `LLM_*` i Vercel (bare verdiene, aldri nøkler) og (c) den siste commiten på `main` som endret `src`, `package.json`, `package-lock.json`, `next.config.ts`, `vercel.json` eller `tsconfig.json`. Kevin eller Sondre fører den før den første gyldige testen, etter den siste, og etter hver retting av en kritisk feil.

| Versjon | Når | Dato | Ført av | (a) Utrulling i Vercel | (b) `LLM_*` (bare verdier) | (c) Siste commit på `main` for stiene | `GET /api/status` |
|---|---|---|---|---|---|---|---|
| V1 (før T2) | Før den første gyldige testen | 2026-11-26 | Kevin, med verdiene fra Sondres kontroll i Vercel samme dag | `2a375ab` (PR #46), *Ready* og *Current* da Sondre kontrollerte. Koden er lik `31e207b` (PR #45, story 2.7). Sondres logg ble flettet etterpå som `fc51cd1` (kl. 12:09), og Vercel rullet ut på nytt med status vellykket. `2a375ab..fc51cd1` endrer bare loggen hans, så appen er den samme | `LLM_LEVERANDOR` = `openai`, `LLM_MODELL` = `gpt-4.1-mini`. Begge gjelder bare Production, ble lagt til 2026-11-20 og er ikke endret siden. `GRENSE_PER_MINUTT` og `GRENSE_PER_DOGN` er ikke satt, så standardverdiene 10 per minutt og 200 per døgn gjelder | `8685c52` (2026-11-24, 2.7). `git log 8685c52..origin/main` for stiene er tom (`origin/main` = `fc51cd1`) | 2026-11-26: HTTP 200, `ekte`, OpenAI, USA, tredjeland |
| Slutt (etter siste gyldige test) | Etter den siste gyldige testen (T4, 2026-11-29) | 2026-11-30 kl. 14:31 CET | Sondre i Vercel-dashbordet, med skjermbilder og GitHub (Sondres logg 972, 2026-11-30). Ført av Kevin, sammen med agentens gratis kontroller | `d92f496` (PR #47), *Ready*, fra `main`, rullet ut 2026-11-26. Vercel-status og CI-jobben `kontroll` er *success* (Sondre). `2a375ab..d92f496` endrer bare dokumenter og logger, så appen er den samme som i V1 | `LLM_LEVERANDOR` = `openai`, `LLM_MODELL` = `gpt-4.1-mini`, bare i Production, lagt til 2026-11-20 og ikke endret siden (Sondre). Ingen innstillinger er endret | `8685c52` (uendret). `git log 8685c52..origin/main` for stiene er tom (agenten, 2026-11-30 kl. 14:39, `origin/main` = `4116935`) | 2026-11-30 kl. 14:39: HTTP 200, `ekte`, OpenAI, USA, tredjeland (likt V1) |

Legg til en rad (V2, V3 …) mellom V1 og Slutt etter hver retting av en kritisk feil. Det har ikke vært noen kritiske feil (punkt 3), så det finnes ingen V2.

**Etter Sondres kontroll:** Sondre pushet loggen fra kontrollen til `main` som `4116935` kl. 14:32 CET, og Vercel rullet den ut kl. 14:37 CET (status *success* i GitHub). `d92f496..4116935` endrer bare `.logs/sondre-skogheim/`. Etter frysen er det tillatt å flette logger, og appen er den samme.

**Versjonssjekken:** ☑ bestått / ☐ ikke bestått. **Bestått 2026-11-30 kl. 14:31 CET (Sondre).**
- (b) og (c) er like før og etter. `/api/status` svarer det samme.
- (a) har endret seg fra `2a375ab` (V1) til `d92f496`, og senere til `4116935`. Begge endringene er nye utrullinger av commits som bare endrer dokumenter og logger, og stiene i (c) er uendret.
- Spec-en sier at en PR med bare dokumentasjon ruller ut produksjonen på nytt, men gir samme app (Design Notes). Den samme vurderingen ble brukt for `fc51cd1` i V1. Sjekken er bestått når alt er likt før og etter, eller når hver endring er en dokumentert retting av en kritisk feil med en ført vurdering (se punkt 3).

Kontroll:
- `git fetch origin`, deretter `git log <c fra siste førte Vn>..origin/main -- src package.json package-lock.json next.config.ts vercel.json tsconfig.json`. Sammenlign med (c) i den siste førte Vn-raden før Slutt. Commits fra kritiske rettinger som er ført i punkt 3, er tillatt. Alt annet skal mangle, og listen skal være tom etter den siste gyldige testen.
- Den som fører Slutt-raden, sammenligner (a) og (b) rad for rad med radene over. En forskjell som ikke er ført i punkt 3, betyr at sjekken ikke er bestått.

## 2. Før testperioden

**Sondres test med *Prøv med eksempel*** (gratis, uten kall til språkmodellen), for å bekrefte at story 2.7 virker i produksjonen:

| Dato | Resultat | Merknad |
|---|---|---|
| 2026-11-24 kl. 18:20 (Sondre) | Alt virker: *Endre CV-tekst* og ny analyse, *Tilbake til resultatet*, *Ny analyse* med bekreftelse, mørk modus, og personvernboksen med teksten om 30 dager | Gjort på `https://g69-cv-assistent.vercel.app` uten kall til OpenAI. Produksjonen kjørte koden fra 2.7 (PR #45, `31e207b`). Testen ble gjort før PR #46 ble flettet, men den siste commiten som endret stiene i (c), er fortsatt `8685c52`, så appen er den samme. `GET /api/status` 2026-11-24: `ekte`, OpenAI, USA. Logg: [972-2026-11-20-20-38-53-brukertest-2-8.md](../../.logs/sondre-skogheim/972-2026-11-20-20-38-53-brukertest-2-8.md) (Sondre, 2026-11-24 kl. 18:20) |

**Beskjed om frysen** (Kevin til Sondre):

| Beskjed | Dato | Kanal | Merknad |
|---|---|---|---|
| Testperioden starter | 2026-11-26 | Discord | Sondre har gitt klarsignal. Ingen innstillinger i Vercel eller OpenAI er endret (Sondre, 2026-11-26). V1 er ført i punkt 1 |
| Testperioden slutter | 2026-11-30 | Ikke oppgitt | Alle brukertestene er avsluttet (Kevin). Sondre bekreftet kl. 14:31 CET at versjonssjekken er bestått, at ingen innstillinger er endret, og at frysen kan oppheves. Etter spec-en gjelder frysen fram til versjonssjekken er bestått, så den er opphevet 2026-11-30 |

Frysen gjelder koden og innstillingene i Vercel og OpenAI til versjonssjekken etter den siste testen er bestått. Ingen PR som endrer stiene i (c), flettes til `main`. Ingen tilbakerulling eller *Promote* i Vercel. Miljøvariablene i Vercel og innstillingene i OpenAI-prosjektet endres ikke. Logger og dokumentasjon kan flettes så lenge de ikke påvirker hvordan appen virker.

**Grensene for analyser** (vurdert av Kevin 2026-11-25): dagens grenser beholdes under testen, altså 10 per minutt og 200 per UTC-døgn. Det er standardverdiene i `src/lib/pipeline/grense.ts` (AD-9), og `GRENSE_PER_MINUTT` og `GRENSE_PER_DOGN` settes ikke i Vercel (avgjort 2026-11-20, C3 i `kjorebok-2-4-del-c.md`). Begrunnelsen er at det bare ventes 3–6 analyser, langt under begge grensene. Ingenting endres i koden eller i Vercel. Grensene og `MAKS_UTDATA_TOKENS` vurderes på nytt i epic 3.

## 3. Logg over kritiske feil

En kritisk feil er en feil som hindrer en testperson i å bruke appen. Den kan rettes, og rettingen gir en ny versjon.

| Dato | Feil (uten personopplysninger) | Retting (PR/commit) | Ny versjon | Må tidligere tester tas på nytt? Vurdering (Kevin og Sondre) |
|---|---|---|---|---|
| — | Ingen kritiske feil er rapportert i T2–T4 (ført 2026-11-30) | — | — | — |

## 4. Testene

T2, T3 og T4 er de gyldige testene. Erstatninger får T5 og videre. Den som leder en test, fører raden her og skriver i sin egen sesjonslogg med en lenke hit.

| | T2 | T3 | T4 |
|---|---|---|---|
| Dato | 2026-11-28 | 2026-11-28 | 2026-11-29 |
| Leder | Kevin | Kevin | Kevin |
| Invitasjon sendt (dato) | 2026-11-26 | 2026-11-26 | 2026-11-26 |
| Form (hjemmefra/Teams/fysisk) | hjemmefra | hjemmefra | hjemmefra |
| Versjon (V1, V2 …) | V1 | V1 | V1 |
| Medstudent utenfor gruppen bekreftet før testen | ja (Kevin) | ja (Kevin) | ja (Kevin) |
| Egen CV (ikke *Prøv med eksempel*) | ja | ja | ja |
| Ekte resultat | ja (bekreftet av Kevin) | ja (bekreftet av Kevin) | ja (bekreftet av Kevin) |
| Gyldig test | ja | ja | ja |
| Hovedspørsmål (ja/nei/uklart) | ja | nei | ja (selvrapportert) |
| Type erfaring (hvis ja) | kassebetjening | — | frivillig verv |
| Kategori i appen (hvis ja: Oppfylt, Delvis oppfylt, Mangler) | Delvis oppfylt | — | Oppfylt, med forbehold. Personen oppga at kravet om gode digitale ferdigheter ble vurdert som Oppfylt, og at appen trakk fram kompetanse fra erfaringen. At ja-svaret gjelder akkurat dette kravet, er ikke entydig bekreftet |
| Står i CV-en (hvis ja: ja/nei) | ja | — | ja. Erfaringen er beskrevet, men ikke kalt frivillig verv i CV-en |
| Uenig i | Ingen konkrete feil. Forbedringspunkter: hvordan relevante studiefag vurderes, og et tydeligere skille mellom krav og fordeler | nei | At appen ikke kalte erfaringen et frivillig verv |
| Forsto ikke | nei (ingen problemer med brukervennligheten) | nei (ingen problemer med brukervennligheten) | nei (ingen problemer med brukervennligheten) |
| Står fast / nøler | nei | nei | nei |
| Feil eller oppdiktet i resultatet | ingen påpekt | ingen påpekt | ingen oppdiktet belegg eller feil kategori påpekt (se punkt 6) |
| Tid for analysen | ca. 15 s (selvrapportert) | ca. 5 s (selvrapportert) | ca. 5 s (selvrapportert) |
| Antall analyser (betalte kall: *Analyser*, *Prøv igjen*, *Generer på nytt*) | 3 | 1 | 3 |
| Løpende sum av analyser | 3 | 4 | 7 (over 6, se avvik A1 under) |
| Har sett appen før | ukjent | ukjent | ukjent |
| Enhet | ukjent | ukjent | ukjent |
| Annet | Hjemmefra. Brukte den utsendte annonsen uendret. Analyse 1 med CV på engelsk (funn for FR-4, se under), analyse 2 med en oppdatert norsk CV, analyse 3 med den samme norske CV-en for å se om resultatet ble likt. Personen har ikke rapportert hva sammenligningen viste. Tilbakemeldingen bygger hovedsakelig på den siste analysen. Ville brukt appen: ja, fordi den er nyttig for å forbedre CV-en og begrunne at kravene er oppfylt. Annet: ryddig design og god brukervennlighet, men ønsker oppfølgingsspørsmål og mer konkrete forslag til forbedring | Hjemmefra. Brukte den utsendte annonsen. Ville brukt appen: nei, fordi vanlig ChatGPT oppleves å dekke det samme behovet | Hjemmefra. Brukte den utsendte annonsen. Ville brukt appen: ja, fordi den gir bedre oversikt over egen CV. Hvilken av de tre analysene svarene bygger på, er ikke oppgitt |

**Versjonen per test:** alle tre testene er gjort på V1 (fra 2026-11-26). Ingen commit har endret stiene i (c), det har ikke vært noen kritiske feil, og versjonssjekken er bestått (punkt 1).

**Funn for FR-4 (CV på engelsk):** T2 brukte en CV på engelsk i den første analysen. Testen teller etter matrisen. Personen har ikke rapportert noe eget om den engelske analysen.

### Avvik

| # | Avvik | Vurdering |
|---|---|---|
| A1 | **Budsjettet for analyser:** 7 analyser (3 + 1 + 3) mot de godkjente 3–6, altså én for mye. Årsaken er at T2 og T4 analyserte tre ganger hver, selv om meldingen sa «Det holder å analysere én gang». Alle tre invitasjonene ble sendt samtidig 2026-11-26, så regelen om at Kevin godkjenner før hver ny invitasjon, kunne ikke fange det opp | **Godkjent i ettertid av Kevin (2026-11-30).** Alle sju ble brukt i de faktiske testene. Budsjettet er ikke et kriterium for om en test er gyldig, så avviket påvirker ikke gyldigheten |
| A2 | **Gjentatte analyser (T2 og T4):** spec-en tillater flere analyser, men opplegget ba om én | Ikke et kriterium for gyldighet. For T2 er grunnlaget for svaret kjent (hovedsakelig den siste analysen, med norsk CV). For T4 er grunnlaget ikke oppgitt. Alle analysene er gjort på V1 |
| A3 | **T4, kobling mellom ja-svaret og kravet:** hovedsvaret er et tydelig ja, men oppfølgingen («Hva sa appen om den?») kobler ikke erfaringen entydig til ett krav | Svaret er et tydelig ja etter hovedspørsmålet og er ikke «uklart» etter definisjonen i spec-en. Det føres derfor som ja, med forbeholdet i kategoriraden. Se punkt 7 for hva det betyr for SM-10 |

**Erstatninger:** legg til kolonner T5, T6 … med de samme radene. En test som ikke teller (ikke medstudent, *Prøv med eksempel*, ikke noe ekte resultat, «Ikke fullført», «Ikke svart»), står med årsaken i «Annet».

## 5. Opptelling

| | Antall |
|---|---|
| Gyldige tester | 3 (T2, T3, T4) |
| Ja | 2 (T2, T4) |
| – av dem ja fra «Mangler» (telles for seg) | 0. T2 gjaldt Delvis oppfylt, T4 Oppfylt (med forbehold, A3) |
| Nei | 1 (T3) |
| Uklart (teller ikke som ja) | 0 |
| Analyser i produksjonen til sammen (betalte kall, godkjent 3–6, *Prøv med eksempel* telles ikke) | 7 (avvik A1, godkjent i ettertid av Kevin 2026-11-30) |
| Ville brukt appen ved jobbsøking (oppfølging, ikke en del av SM-10) | 2 av 3 (T2, T4) |
| Problemer med brukervennligheten (oppfølging, ikke en del av SM-10) | 0 av 3 |

## 6. Funn for SM-1

Oppdiktet belegg eller feil kategori. Svaret føres som gitt, feilen her, og et åpent punkt i `issues.md`.

| Test | Funn (bare typen, ingen sitater) | Åpent punkt |
|---|---|---|
| T2–T4 | Ingen funn. Ingen av testpersonene påpekte oppdiktet belegg eller en feil kategori | — |

**T4s merknad** («appen kalte ikke erfaringen et frivillig verv») er ikke ført som et funn for SM-1. Personen er ikke uenig i kategorien Oppfylt og påpeker ikke et oppdiktet belegg. Merknaden gjelder at appen ikke navngir typen erfaring, og den står under tilbakemeldingene under.

**Tolkningen av «Mangler»** (funnet fra T1: «Mangler» ble lest som «du mangler erfaringen», ikke som «CV-en nevner det ikke»):
- Ingen av T2–T4 rapporterte uttrykkelig at de forsto «Mangler» slik.
- Ingen av ja-svarene kom fra «Mangler» (T2: Delvis oppfylt, T4: Oppfylt).
- Det betyr **ikke** at det er bekreftet at T2–T4 forsto kategorien riktig. Ingen ble spurt direkte om hvordan de forsto «Mangler», og testene ble gjort hjemmefra uten observasjon. Funnet fra T1 er derfor verken bekreftet eller avkreftet av T2–T4.

**Tilbakemeldinger som vurderes etter testene** (ingen endring under frysen). Hva som er avgjort for hver av dem, står i S4 i punkt 7:
- T2: hvordan relevante studiefag vurderes.
- T2: et tydeligere skille mellom krav og fordeler. Henger sammen med kravtekstene med «(en fordel)» i `kjente-svakheter-2-4.md`.
- T2: ønsker oppfølgingsspørsmål og mer konkrete forslag til forbedring.
- T3: opplever at vanlig ChatGPT dekker det samme behovet.
- T4: forventet at appen skulle kalle erfaringen et frivillig verv.

## 7. Konklusjon

- **SM-10:** ☑ oppfylt (minst to ja) / ☐ ikke oppfylt (færre enn to ja).
  - Resultatet er 2 av 3 ja (T2 og T4), ingen fra «Mangler» og ingen uklare. Versjonssjekken er bestått 2026-11-30.
  - Avgjort av Kevin og Sondre i gjennomgangen 2026-11-30 (S1). T4 teller som ja, med forbeholdet A3. Forbeholdene og begrensningene under gjelder fortsatt.
- **Beslutninger fra gjennomgangen** (Kevin og Sondre, 2026-11-30, se [beslutningsgrunnlaget](beslutningsgrunnlag-2-8-sm-10.md)):
  - **S1, T4:** alternativ A. T4 føres som ja, med forbeholdet A3 dokumentert. Regelen i den låste delen av spec-en er ikke endret. SM-10 er oppfylt med 2 av 3 ja.
  - **S2, 7 analyser (A1):**
    - Avviket er godkjent av begge og påvirker ikke om testene er gyldige.
    - Sondre anslår ekstrakostnaden til rundt 1 øre.
    - Lærdom: ved senere tester sendes invitasjonene én om gangen.
  - **S3, hvor sikker konklusjonen er:** begge er enige i vurderingen under. Resultatet ligger akkurat på grensen, utvalget er tre personer, og svarene er selvrapporterte. Dette tas med i refleksjonsrapporten.
  - **S4, tilbakemeldingene:**
    - **«Mangler» (T1):** Sondre gjør en liten endring på en egen gren før epic 3 flettes. Teksten skal gjøre det tydelig at «Mangler» betyr at CV-en ikke nevner kravet, ikke at personen mangler erfaringen. T2–T4 verken bekrefter eller avkrefter funnet fra T1. Endringen er ikke en del av story 2.8.
      - **Løst 2026-11-30:** Sondre har rettet det i PR #49, som er flettet som `dc9298a`. Under overskriften Mangler står nå «Står ikke i CV-en. Har du erfaringen, trykk Endre CV-tekst og legg den inn.» (`MANGLER_FORKLARING` i `src/components/gapTekst.ts`).
      - Rettingen ble gjort etter testperioden. T2–T4 og versjonene i punkt 1 gjelder derfor appen uten denne teksten.
    - **Skillet mellom krav og fordeler (T2):** ført i `deferred-work.md` og håndteres i epic 5. Det er den kjente svakheten fra story 2.4 (kravtekster med «(en fordel)», `kjente-svakheter-2-4.md`).
    - **Mer konkrete forslag til forbedring (T2):** dekkes av epic 4 (CV-forbedringer). Det gjøres ingen egen endring.
    - **At appen ikke navngir typen erfaring (T4):** ført i `deferred-work.md` med lav prioritet.
    - **At vanlig ChatGPT dekker det samme behovet (T3):** tas med i refleksjonsrapporten.
      - I gjennomgangen ble det vist til README-en, avsnittet «Hvorfor ikke bare bruke en generell chatbot?».
      - Avsnittet står i § 1 i PRD-en (`prds/prd-G69-heggdal-skogheim-2026-10-29/prd.md`, linje 34). README-en på `main` har ikke noe slikt avsnitt (kontrollert 2026-11-30).
    - **Ikke avgjort i S4:** hvordan relevante studiefag vurderes (T2), og ønsket om oppfølgingsspørsmål (T2). De står bare som tilbakemeldinger i punkt 6.
  - Kevin har godkjent beslutningene 2026-11-30. Sondre signerer selv i beslutningsgrunnlaget i forbindelse med PR-en for avslutningen.
- **Hvor sikkert resultatet er:**
  - Resultatet ligger akkurat på grensen. Med ett ja færre er SM-10 ikke oppfylt.
  - T2 er det sterkeste ja-svaret. Kategorien (Delvis oppfylt) og at erfaringen står i CV-en, er begge oppgitt.
  - T4 er et tydelig ja etter hovedspørsmålet, men koblingen til et bestemt krav er ikke entydig (A3). Etter definisjonen i spec-en teller det som ja. Regelen er ikke endret i ettertid for å nå målet.
  - Alle svarene er selvrapporterte, og testene er gjort hjemmefra uten observasjon. T2 og T4 analyserte tre ganger hver (A2).
  - Tre personer er et lite utvalg. Resultatet viser at høydepunktet i UJ-1 kan oppstå, men ikke hvor ofte.
- **Vurdering ved færre enn to ja** (Kevin og Sondre, skal også føres i begge sesjonsloggene før epic 3 flettes): skal prompten eller visningen endres?

  _Ikke aktuelt: det kom 2 ja. Endringen av «Mangler» er likevel avtalt, se S4._

- **Fristen:** ☑ holdt. De tre testene er gjort 2026-11-28 og 2026-11-29, før 2026-12-01. ☐ gått ut uten tre gyldige tester. Gikk den ut: Kevins og Sondres avgjørelse om epic 3 kan flettes:

  _Ikke aktuelt: fristen er holdt._

- **Personvernsjekken** (Kevin, 2026-11-30, punkt 6 i testopplegget). Kevin kjørte den selv lokalt med `git grep` over repoet. Søkeordene er ikke delt med agenten.
  - Resultat: ingen personopplysninger fra testpersonene ble funnet for de søkeordene som ble kontrollert.
  - Eneste treff: `.claude/skills/bmad-forge-idea/scripts/tests/test_resolve_personas.py`, linje 81, 88 og 101. Kevin har sett på treffene og bekreftet at det er et tilfeldig sammenfall med et fornavn i testkoden til BMAD, ikke en opplysning fra brukertestene. Filen er ikke endret.
  - **Git-historikken** (Kevin, lokalt i Git Bash, 2026-11-30):
    - Kevin kjørte `git fetch --all --prune` først, og `git rev-list --all --count` viste 334. Alle 334 commits ble kontrollert med `git rev-list --all`, altså alle som kan nås fra de lokale og eksterne grenene. Søket brukte 16 søkeord og 32 søkeargumenter.
    - Søkevariablene er fjernet, og Git Bash er lukket.
    - Filinnholdet: eneste treff var den samme BMAD-testfilen. Kevin har kontrollert innholdet i treffene i historikken: alle tre unike trefflinjene gjelder den fiktive BMAD-agenten.
    - Commit-meldinger, forfatter og committer, med navn og e-post: ingen treff.
    - Ingen personopplysninger fra testpersonene ble funnet for de søkeordene som ble kontrollert.
  - **GitHub** (Kevin, manuelt, 2026-11-30): PR #46 og #47 er kontrollert med de samme 16 søkeordene. Ingen personopplysninger fra testpersonene ble funnet.
  - **Begrensninger:**
    - E-postadressen til to av testpersonene er ukjent for Kevin og er ikke søkt etter, verken i filene, i historikken eller på GitHub.
    - På GitHub er bare PR #46 og #47 kontrollert. De andre PR-ene og sakene er ikke kontrollert.
    - Kontrollen gjelder bare de 16 søkeordene og fanger ikke andre måter å skrive opplysningene på.
- **2-8 settes til `done`** i PR-en for avslutningen (`story-2.8-avslutning-done`, 2026-11-30). Kriteriene er oppfylt: tre gyldige tester er ført, versjonssjekken er bestått, og SM-10 er avgjort.
- Regelen fra spec-en: etterpå settes 2-8 til `done` i en egen PR for avslutningen. Ved færre enn to ja settes 2-8 til `done` først når vurderingen til Kevin og Sondre er ført her og i begge sesjonsloggene.

## 8. Tilleggsobservasjon: T1

T1 (2026-11-20) var med en kjenning og ikke en medstudent, og ble kjørt på en eldre prompt. T1 teller ikke i SM-10. Svarene beholdes som en tilleggsobservasjon. **Opptellingen i T1-loggen («1 av 3») gjelder ikke lenger.**

- Logg: [972-2026-11-20-20-38-53-brukertest-2-8.md](../../.logs/sondre-skogheim/972-2026-11-20-20-38-53-brukertest-2-8.md) (Sondre)
- Hovedspørsmål: ja. Type erfaring: kontanthåndtering.
- Appen sa «Mangler». Personen bekreftet at det ikke står i CV-en, så kategorien var riktig.
- Funn: «Mangler» ble lest som «du mangler erfaringen», ikke som «CV-en nevner det ikke». Visningen vurderes etter testene, ikke under.
