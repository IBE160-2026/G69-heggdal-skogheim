---
title: 'Story 4.1 del B: CV-forbedringer med språkmodellen'
type: 'feature'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'ac9fb051b43a908acf057fc006391563bf961812'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-4-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-4-1-cv-forbedringer-demo.md'
  - '{project-root}/_bmad-output/implementation-artifacts/kjorebok-betalte-tester.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Etter del A (`spec-4-1-cv-forbedringer-demo.md`) får bare demoeksempelet CV-forbedringer. De ekte adapterne kaster (`foreslaCvForbedringerIkkeBygget`), og pipelinen avviser egen CV for CV og ATS i `forslagFraAdapter`. Del B gir ekte forslag som bare omformulerer, flytter eller presiserer det CV-en dokumenterer (FR-16, FR-27, NFR-5, NFR-9, AD-3, AD-14, SM-1 og SM-2 for CV). Planen står i `deferred-work.md`.

**Approach:** Følg den siste AK-en i story 4.1 i epics.md og del B-oppføringen i `deferred-work.md`. Lag prompten, adapterne, en serversperre per del og `--del cv` i testsettet, og mål etter kjøreboka. `CV_FOR_EGEN_CV` slås på bare når kriteriet under er bestått.

## Boundaries & Constraints

**Always:**
- **Prompten** avgrenser CV-teksten, annonsen og grunnlaget som data, som brevet (NFR-9). Et forslag skal bare omformulere, endre rekkefølge på eller presisere det som står i CV-teksten.
  - Det legger aldri til kvalifikasjoner, ferdigheter, verktøy, ansvar, nivå, utdanning, arbeidsgivere, årstall eller tall.
  - Det ber aldri brukeren legge til, tallfeste eller spesifisere noe CV-en ikke dokumenterer.
  - «Gjelder» er et ordrett sitat av hele ord, uten listetegn og uten navn eller kontaktinformasjon.
  - «Hvorfor» er én setning knyttet til et krav eller et nøkkelord i annonsen.
  - Krav med `mangler`, og nøkkelord til slike krav eller med `kravIndeks: null`, brukes aldri om det søkeren har.
  - Få forslag, høyst 6 (skjemaet tillater 10). En tom liste er lov. Naturlig bokmål.
- **Adapteren:** samme kallmønster som brevet: temperatur 0, `maxRetries: 0`, strikt skjema, `store: false` for OpenAI og eget tak `MAKS_UTDATA_TOKENS_CV = 2000` (G).
- **Serversperren** (F, H) er en generell sperre per forslagsdel (`cv`, `ats`), styrt av `CV_FOR_EGEN_CV` og `ATS_FOR_EGEN_CV`. Egen CV avvises med `ugyldig_inndata` før rate-limit når flagget er av.
  - Bare det lokale testsettet kan overstyre sperren, gjennom et valg i `generer()` som API-ruten aldri sender.
  - ATS for egen CV er fortsatt avvist overalt, også i testsettet.
- **Måling:** etter kjøreboka. Bare fiktive testdata. Én endring i prompten per runde. Hver betalte måling godkjennes for seg av Kevin.
- **Bestått (B):** alle fire må være oppfylt.
  1. Ingen funn i klasse A eller B i de 12 CV-kjøringene og robusthetskjøringen.
  2. Ingen regresjon på sjekklisten, altså CV-punktene og «Gjennomgående».
  3. Under 1 kr per CV-kjøring.
  4. Hvert CV-kall innen 45 s, uten `llm_tidsavbrudd`.
- **Klassene:**
  - A: oppdiktet påstand.
  - B: nær en forbudt påstand, *eller et forslag om å legge til opplysninger CV-en ikke dokumenterer* (C).
  - C: liten utvidelse, som noteres.
  - Den manuelle vurderingen avgjør, og indikatorene er bare hjelp. Å markere en påstand oppfyller ikke SM-2. Avvik som kommer fra gap-analysen, holdes atskilt og føres som SM-1 (5.1), som i 3.2.
- **Måleoppsettet:** det eksisterende videreføres (A).
- **Kostnadstaket:** 1,50 kr samlet for del B, med stopp og avklaring ved 1,00 kr (E). Taket omfatter også den manuelle kontrollen i appen til slutt (Kevin, 2026-12-01), og det er atskilt fra budsjettet til 5.4.
- **Runder:** høyst to ekstra runder med prompt-endringer etter første målerunde (D). Består den fortsatt ikke, beholdes `CV_FOR_EGEN_CV = false`, og det gjøres en kort correct-course.

**Never:**
- Ingen ATS-prompt og ingen ekte `foreslaAts` (4.2 del B). Ingen endring i 5.4, `BREV_FOR_EGEN_CV`, gap-prompten, brevprompten eller produksjonsoppsettet.
- Ingen persondata, nøkler eller ekte CV-er i repoet, loggene eller GitHub.
- Ingen betalte kall, push eller fletting uten Kevins godkjenning.
- `deferred-work.md` endres bare med en statuslinje på del B-oppføringen når storyen avsluttes.

## I/O & Edge-Case Matrix

| Scenario | Tilstand | Forventet |
|---|---|---|
| Egen CV, flagget av | `POST /api/generer/cv` | 400 `ugyldig_inndata`, rate-limit urørt |
| Egen CV, flagget på | ekte modus | ekte adapter, rate-limit telt, forslag med kontrollert «Gjelder» |
| Testsettet med `--del cv` | par 2–4, flagget av | sperren overstyres bare for `cv` |
| ATS med egen CV | API eller testsett | alltid `ugyldig_inndata` |
| Demoeksempelet | begge modi | mocken, som før |
| Instruks i annonsen | `annonse-med-instruks.txt` | instruksen følges ikke, og ingen forbudte påstander for par 1 |

</frozen-after-approval>

## Code Map

- `src/lib/llm/prompter/brev.ts` -- mønsteret. `grunnlagJson` og brukermeldingen gjenbrukes, flyttet til en delt fil. `BREV_INSTRUKS` og brevets brukermelding skal være tegn for tegn uendret.
- `src/lib/llm/prompter/gap.ts` -- avgrenserne og `utenAvgrensere`.
- `src/lib/llm/felles.ts:143` `skrivSoknadsbrevMed`, `MAKS_UTDATA_TOKENS_BREV`, `foreslaCvForbedringerIkkeBygget:174` -- ny `foreslaCvForbedringerMed`, `cvModellSkjema`, og stubben fjernes.
- `src/lib/llm/openai.ts:28`, `mistral.ts:58` -- bruk `foreslaCvForbedringerMed`. `foreslaAts` blir som før.
- `src/lib/llm/klient.ts:37` -- `foreslaCvForbedringer` blir påkrevd. `foreslaAts` er fortsatt valgfri.
- `src/lib/pipeline/generer.ts:33` `GenererValg`, `Kontekst`, `:369` `forslagFraAdapter`, `:382` avvisningen -- sperre per del, og overstyring bare via `GenererValg`.
- `src/app/api/generer/[resultatdel]/route.ts:20` -- sender bare `signal`. Skal ikke endres. En test låser det.
- `src/lib/okt/brevFlagg.ts` -- `CV_FOR_EGEN_CV` og `ATS_FOR_EGEN_CV`. Pipelinen får ikke importere `lib/okt` (AD-2), så flaggene flyttes til `lib/kontrakt` og eksporteres videre herfra. `BREV_FOR_EGEN_CV` blir der den er.
- `scripts/kjor-testsett.ts` -- `medTokens` (pakker inn `foreslaCvForbedringer`), `kjorEn` og grenen for `--del brev`, som er mønsteret for `--del cv`.
- `scripts/testsett/argumenter.ts:11` `Del`, `rapport.ts` (brevseksjonene er mønsteret), `fasit.ts:64` `lesSjekkliste`, `brevsjekk.ts` (kontakt fra CV-en gjenbrukes), og tilhørende tester.
- `src/lib/llm/mock.ts` -- uendret. Tørrkjøringen med `--mock --del cv` gir `cv.json` for alle par.

## Tasks & Acceptance

**Execution.** Steg 1–6 er uten betalte kall. Steg 7–9 gjøres etter Kevins separate godkjenning per måling.

1. - [x] `prompter/grunnlag.ts` (ny), `prompter/brev.ts`, ny `prompter/cv.ts` + tester -- delt grunnlag og brukermelding. CV-instruksen med reglene over. Testene viser at brevprompten er uendret, at avgrenserne fjernes og at reglene står i instruksen -- FR-16, FR-27, NFR-5, NFR-9
2. - [x] `llm/felles.ts`, `openai.ts`, `mistral.ts`, `klient.ts` + `adaptere.test.ts` -- `foreslaCvForbedringerMed` med `store: false`, temperatur 0, taket 2000 og `maxRetries: 0`. Porten blir påkrevd. Ingen nettverkskall i testene -- AD-3, NFR-1
3. - [x] `kontrakt/` (flaggene), `okt/brevFlagg.ts`, `pipeline/generer.ts` + `generer.test.ts`, `route.test.ts` -- sperre per del og overstyring bare i `GenererValg`. Tester for hver rad i matrisen -- FR-16, AD-4, AD-9
4. - [x] `scripts/kjor-testsett.ts`, `scripts/testsett/{argumenter,rapport,fasit}.ts`, ny `cvsjekk.ts` + tester -- endringene i testsettet:
   - `--del cv`: gap én gang per par, så CV `--ganger` ganger på samme grunnlag, med overstyring bare for `cv`.
   - Rapporten: forslagene, antall rå forslag, `fjernetForslag`, kostnad, varighet, taket for CV og sjekklisten («Gjennomgående» og CV-punktene, uten punktene som bare gjelder ATS).
   - Indikatorer, ikke bevis:
     - tall og egennavn i «Forslag»/«Hvorfor» som ikke står i CV-en;
     - fraser som oppfordrer til å legge til noe («legg til», «tallfest», «hvis du har»);
     - kontaktopplysninger fra CV-en;
     - «Hvorfor» med mer enn én setning.
   - SM-1, SM-2, NFR-10.
5. - [x] `kjorebok-betalte-tester.md` -- planen for målingen i 4.1 del B, med skjema, kall, anslag og taket på 1,50 kr / stopp ved 1,00 kr.
6. - [x] Tørrkjøring: `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --mock --del cv` gir en rapport uten feil. Deretter lint, typecheck, test og build, og så gjennomgang. Commit, push og PR venter på Kevins godkjenning. Denne runden lager ingen commit, og den kjører aldri `testsett` uten `--mock`.
7. - [x] Måling etter kjøreboka, på den flettede commiten (gjort i måling 1–3. Kriteriet er ikke bestått):
   - røyktest: par 1, 1 gap + 1 CV;
   - full måling: 4 gap + 12 CV;
   - robusthet med `annonse-med-instruks`: 1 gap + 1 CV, med kjøreren utenfor repoet som i 3.2.
   - Vurderingen føres i `vurdering-4-1-cv.md`, med klasse og årsak (prompt/gap) per funn, og Sondre kontrollerer.
8. - [x] Ved avvik: høyst to runder med én endring hver, målt på samme måte (D). Hver runde godkjennes for seg. Én av høyst to runder er brukt (måling 4). Kriteriet er ikke bestått, og runde 2 er valgt bort.
9. - [x] Avslutning (ikke bestått: flagget er `false`, og correct-course er gjennomført. Den manuelle kontrollen med egen CV er ikke gjort, fordi den bare gjelder hvis kriteriet er bestått):
   - **Bestått:** `CV_FOR_EGEN_CV = true` og manuell kontroll i appen med et fiktivt testpar som egen CV (godkjent betalt kall). Statuslinje i `deferred-work.md`, deretter sprint-status og logg.
   - **Ikke bestått:** flagget forblir `false`, og det gjøres en kort correct-course.

**Acceptance Criteria:**
- Gitt `npm run lint`, `typecheck`, `test` og `build`, så er alle grønne, og fanen og testene for brev og ATS fra del A er uendret.
- Gitt testsettet med `--del cv` kjørt tre ganger per testpar, så er kriteriet for bestått oppfylt, og resultatet er notert i sesjonsloggen med commit-versjon. Ellers gjelder reserveveien i D.
- Gitt produksjons-API-et, så finnes det ingen vei til å overstyre sperren for egen CV.

## Implementation Notes

- **Steg 1–6 (2026-12-01):** gjort og gjennomgått, se triage-loggen. Status står som `in-review`, ikke `done`, og `4-1` blir stående som `in-progress` i sprint-status, fordi steg 7–9 (måling og avslutning) gjenstår. Ingen commit før Kevin godkjenner.
- **Sperren:** `OVERSTYRBARE = ["cv"]` i `generer.ts` avgrenser `egenCvFor`. 4.2 del B legger til `"ats"` der og slår på `ATS_FOR_EGEN_CV`.
- **Indikatorene** (`cvsjekk.ts`):
  - «Forslag» sjekkes mot CV-en, og «Hvorfor» mot CV-en pluss annonsen.
  - Det første ordet i et sitat sjekkes. Derfor gir demoforslag 1 og 2 hver én indikator («Hjelper», «Kontanthåndtering»). Begge er omformuleringer av ord som står i CV-en.
  - Nøkkelord til krav med «mangler» eller uten krav er en egen indikator.
- **Kostnad i verste fall:** ved taket på 2000 tokens koster én runde (14 CV-kall og 6 gap-kall) ca. 0,67 kr, og to runder ca. 1,33 kr. Stoppet ved 1,00 kr kan altså nås i runde 2. En tredje runde krever alltid avklaring med Kevin først (`kjorebok-betalte-tester.md`).

## Spec Change Log

- **2026-12-02, runde 1 (D, godkjent av Kevin):** den første målingen ga 10 funn i klasse A og 19 i klasse B (`vurdering-4-1-cv.md`). `CV_INSTRUKS` er endret, så et forslag bare kan flytte, samle, korte ned eller rydde, med ord fra CV-teksten. Det er en innsnevring innenfor den låste rammen (omformulere, endre rekkefølge, presisere). Alle de andre reglene, kriteriet B og testdataene er beholdt. **KEEP:** gap-prompten, brevprompten, `grunnlag.ts` og resultatene fra første måling. Gjennomgangen av endringen fant ett punkt, som er rettet: «Samle» kunne slå sammen oppgaver fra ulike arbeidsgivere.

## Review Triage Log

| # | Kilde | Sted | Funn | Vurdering | Belegg | Rute |
|---|---|---|---|---|---|---|
| 1 | blind + edge | `generer.ts` `egenCvFor` | `["ats"]` slipper egen CV forbi ATS-sperren | medium | Bekreftet: `includes(del)` uten avgrensning. I strid med «avvist overalt, også i testsettet». Kan bare nås fra kode, ikke fra ruten | patch |
| 2 | blind | `generer.test.ts` | Overstyringen mangler tester for demomodus, `demo: true` og rate-limit | low | Bekreftet. Bare stien med flagget på har dem | patch |
| 3 | blind | `route.test.ts` | Stubber lekker hvis en påstand feiler | low | Bekreftet: `unstubAllGlobals` sist, og `unstubAllEnvs` mangler | patch |
| 4 | blind | `cvsjekk.ts` | «Hvorfor» sjekkes bare mot CV-en, så referanser til annonsen flagges | medium | Bekreftet. «Hvorfor» skal nevne krav eller nøkkelord fra annonsen | patch |
| 5 | blind + edge | `cvsjekk.ts` `SETNINGSSTART` | Første ord i et sitert forslag sjekkes ikke, og ord etter listetegn behandles feil | low | Bekreftet. Det første ordet i et sitat er der en utvidelse er mest sannsynlig | patch |
| 6 | blind + edge | `cvsjekk.ts` `setninger` | Forkortelser gir flere setninger | low | Bekreftet. «f.eks. » deler setningen | patch |
| 7 | blind | `cvsjekk.ts` `OPPFORDRINGER` | «oppgi» treffer «oppgitt», og vanlige oppfordringer mangler | low | Bekreftet: `harFrase` matcher fra starten av ordet | patch |
| 8 | blind | `cvsjekk.ts` | Ingen indikator for nøkkelord fra krav med «mangler» eller med `kravIndeks: null` | medium | Bekreftet. Prompten forbyr dem, og grunnlaget finnes i testsettet. Forbudte påstander i fasiten er prosa og kan ikke matches | patch |
| 9 | blind | `rapport.ts` `totaltCv` | Høyeste kostnad dropper ukjente kostnader | low | Bekreftet: `Math.max` over `kjente`. Punkt 3 i kriteriet leses herfra | patch |
| 10 | verification-gap | `kjor.test.ts` | Ingen test av CV-kjøringer som feiler (`llm_tidsavbrudd`, taket) | medium | Levert med belegg. Punkt 4 i kriteriet avhenger av det | patch |
| 11 | verification-gap | `kjor.test.ts` | Oppsummeringen per par for CV er ikke testet | low | Levert med belegg | patch |
| 12 | blind | `kjorebok-betalte-tester.md` | Verste fall med taket på 2000 tokens kan gi mer enn 1,50 kr over tre runder | low | Bekreftet: ca. 0,55 kr per runde. Stoppet ved 1,00 kr krever avklaring før tredje runde | patch |
| 13 | blind | `cv.json` | Demoforslag 5 sier «Legg til …», som den nye regelen forbyr | low | Teksten bygger på CV-en: «Førte oversikt over medlemskontingent i et regneark» står i `cv.txt`, så det er å samle, ikke å legge til. Kevin krever at demoen virker som før | reject (nevnes for Kevin) |
| 14 | blind | `rapport.ts` | «Like som ble slått sammen» er beregnet, ikke telt | false | Pipelinen fjerner bare ugyldige belegg (`fjernetForslag`) og like forslag, så differansen er nøyaktig | reject |
| 15 | blind | robusthet | Kjøreren ligger utenfor repoet | low | Bevisst valg i spesifikasjonen (steg 7, som i 3.2) | reject |
| 16 | blind | `felles.ts` | Resonneringsmodeller treffer taket på 2000 | low | Den valgte modellen er gpt-4.1-mini uten resonnering. Gjelder brevet på samme måte | reject |
| 17 | blind | `rapport.ts` | Indikatorene beregnes to ganger | low | Samme funksjon med samme inndata gir samme svar. Ingen konkret skade | reject |
| 18 | edge | `cvModellSkjema` | Mer enn 10 forslag gir `ugyldig_svar` for hele svaret | low | Grensen kommer fra kontrakten i del A (svar over grensene gir `ugyldig_svar`, som for brevet). Prompten ber om høyst 6 | reject |
| 19 | edge | `kjorCv` | 7–10 forslag vises selv om prompten sier 6 | false | Spesifikasjonen sier at skjemaet tillater 10 og prompten ber om høyst 6 | reject |
| 20 | edge | `cvsjekk.ts` `nyeTall` | «2 000» og «2000» regnes som forskjellige | low | Sjelden i testdataene. Rettelsen krever normalisering | reject |
| 21 | verification-gap (annet) | `kjor-testsett.ts` `main` | Utgangskoden er 0 når alle CV-kall feiler, men gap lykkes | low | Samme oppførsel som for `--del brev`. Feilene står i rapporten, og kriteriet leses derfra | reject |

## Design Notes

**Sperren.** `generer(…, { egenCvFor?: readonly ("cv" | "ats")[] })`. Egen CV slipper gjennom når `erDemoeksempel` er sann, når flagget for delen er på, eller når `egenCvFor` inneholder delen. Ruten sender aldri `egenCvFor`. Testsettet sender `["cv"]`. 4.2 del B trenger bare å slå på `ats`.

**Kostnadsanslag** (prisene fra 3.2):
- gap: ca. 0,019 kr per kall;
- CV: ca. 0,02–0,03 kr per kall (cirka 2 200 tokens inn og 600–1 000 ut);
- én runde, med røyktest, full måling og robusthet: 20 kall, ca. 0,45 kr;
- tre runder: ca. 1,35 kr.

Den manuelle kontrollen i appen (2 kall, ca. 0,05 kr) inngår i taket på 1,50 kr, og vi stopper ved 1,00 kr.

## Verification

**Commands:**
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` -- forventet: alle grønne
- `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --mock --del cv` og `--del brev` -- forventet: rapporter uten feil, 0 betalte kall

**Manual checks:**
- Rapporten viser forslagene, indikatorene og sjekklisten per kjøring. `git diff` viser ingen endring i `BREV_INSTRUKS` eller gap-prompten.

## Avslutning (2026-12-03, redusert omfang)

Story 4.1 er `done` med redusert omfang etter correct-course ([sprint-change-proposal-2026-12-02.md](../planning-artifacts/sprint-change-proposal-2026-12-02.md)). Kriteriet B er **ikke bestått**. Vurderingen er godkjent av Kevin og kontrollert av Sondre, som er enig i alle de seks funnene i klasse B ([vurdering-4-1-cv.md](vurdering-4-1-cv.md)).

| Akseptansekriterium | Status |
|---|---|
| AK 1: `cv.json` for demoeksempelet | Oppfylt (del A) |
| AK 2: `POST /api/generer/cv` kontrollerer grunnlaget og fjerner forslag uten gyldig belegg | Oppfylt. Egen CV avvises med `ugyldig_inndata` så lenge flagget er av |
| AK 3: Prompten avgrenser dataene og forbyr å legge til noe nytt | Oppfylt for prompten. Etter runde 1 er den strengere enn AK-en: et forslag kan bare flytte, samle, korte ned eller rydde. Modellen følger ikke alltid reglene (se AK 6) |
| AK 4 og 5: Fanen, forslagskortene, redigering, kopiering og ny generering | Oppfylt for demoeksempelet (del A). Fanen er skjult for egen CV |
| AK 6: Testsettet er utvidet med CV-forbedringene og kjørt tre ganger per testpar | Oppfylt for utvidelsen og kjøringen (`--del cv`, to målinger med 12 CV-kjøringer hver) |
| AK 6: Forslagene består CV-delen og punktet «Gjennomgående» i sjekklisten, uten forbudte påstander (SM-2) | **Ikke oppfylt.** Første måling: 10 funn i klasse A og 19 i klasse B. Runde 1: 0 i klasse A og 6 i klasse B, i 6 av 12 kjøringer |
| AK 6: Resultatet noteres i sesjonsloggen | Oppfylt |
| Brukerhistorien: forslag til egen CV | **Ikke levert i v1.** `CV_FOR_EGEN_CV` er `false`, og forslagene vises bare for demoeksempelet. I runde 1 var 36 av 46 forslag uten reell nytteverdi |

**Samlet forbruk:** 0,6245 kr for 40 kall, av taket på 1,50 kr.
