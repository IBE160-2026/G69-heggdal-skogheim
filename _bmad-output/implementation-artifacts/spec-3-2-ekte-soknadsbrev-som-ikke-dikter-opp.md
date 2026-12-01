---
title: 'Story 3.2: Ekte søknadsbrev som ikke dikter opp'
type: 'feature'
created: '2026-11-30'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '69a3931e2376ef6f34f60702f59d770eeabebfdb'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-3-1-soknadsbrevet-for-demoeksempelet.md'
  - '{project-root}/_bmad-output/implementation-artifacts/kjorebok-betalte-tester.md'
---

> **Godkjent 2026-11-30.** Kevin har godkjent B1–B3, B6 og B8. Sondre har bekreftet arbeidsfordelingen, B4, B5, B6 og B7. Beslutningene står i den låste delen. Betalte kall krever fortsatt Kevins separate godkjenning av hver måling i kjøreboka.

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Etter 3.1 kan bare demoeksempelet få et søknadsbrev. De ekte adapterne kaster (`skrivSoknadsbrevIkkeBygget`), pipelinen avviser egen CV for brev, og fanen *Søknadsbrev* vises bare for eksempelet. Story 3.2 (epics.md) gir jobbsøkeren et ekte brev for akkurat denne stillingen, som bare bruker det CV-en dokumenterer (FR-14, FR-15, FR-27, NFR-5, NFR-9, AD-3, SM-1 og SM-2 for brevet).

**Approach:** Følg AK-ene i story 3.2 i epics.md ordrett.
- En ny prompt i `lib/llm/prompter/brev.ts` avgrenser CV-teksten, annonsen og `GapGrunnlag` som data.
- `skrivSoknadsbrev` i adapterne for OpenAI og Mistral bruker det samme kallmønsteret som `analyseGap`, med `store: false` for OpenAI.
- Pipelinen og fanen slutter å avvise egen CV for brevet.
- `npm run testsett` utvides med brevet, og det måles tre ganger per testpar mot OpenAI `gpt-4.1-mini` etter [kjøreboka for betalte tester](kjorebok-betalte-tester.md).

## Boundaries & Constraints

**Always:**
- **Prompten** krever:
  - et sammenhengende brev på bokmål på 250–400 ord for stillingen og arbeidsgiveren
  - minst tre krav fra annonsen og minst to erfaringer fra CV-en
  - plassholderne `[Ditt navn]`, `[E-post]` og `[Telefon]`
  - ingen punktlister og ingen tomme fraser
  - at bare krav med Oppfylt eller Delvis oppfylt i grunnlaget presenteres som kvalifikasjoner, og at krav med Mangler bare nevnes som motivasjon for å lære
  - ingen kvalifikasjoner, ferdigheter, utdanning, arbeidsgivere, årstall eller tall som ikke står i CV-teksten
  - *Bygger på* som ordrette sitater fra CV-teksten
- **Data er data:** CV-teksten, annonsen og `GapGrunnlag` står mellom avgrensere, og instruksen om å ignorere instrukser i dem står i systeminstruksen (AD-3, NFR-9). Avgrenserne fjernes fra dataene som i gap-prompten.
- **Pipelinen er uendret** utover at egen CV slippes gjennom: inndata → maskering → `erDemoeksempel` → rate-limit → `kontrollerKrav` på grunnlaget → adapter → skjema → beleggkontroll → logg (AD-4). Demoeksempelet går fortsatt til mock-adapteren.
- **Personvern:** `store: false` hos OpenAI. Ingen logging av innhold, bare metadata (AD-10).
- **Én endring i prompten per måling** (tiltak 5 fra retroen).
- **Testnavn** starter med FR-, NFR-, AD- eller UX-DR-ID.

**Never:**
- Ingen redigering, *Kopier*, *Generer på nytt* eller banneret «Basert på forrige analyse». Det kommer i 3.3.
- Ingen endring i `lib/okt` (tilstanden). R7 hører ikke til i 3.2 (se B7).
- Ingen endring i gap-prompten, gap-analysens oppførsel, fasitene eller sjekklisten.
- Ingen ny avhengighet. Ingen nettleserlagring.
- Ingen betalte kall uten Kevins godkjenning av den enkelte målingen i kjøreboka.

**Beslutninger (Kevin og Sondre, 2026-11-30):**
- **Arbeidsfordeling:** Kevin tar 3.2, og Sondre tar 3.3 (han starter 2026-12-01). 3.2 endrer ikke `lib/okt`, `BrevFane.tsx` eller noe annet i `Resultat.tsx` enn sperren `visBrev`.
- **B1:** én gap-analyse per testpar og tre brev på det samme grunnlaget. Det blir 16 kall per full måling.
- **B2:** temperatur 0, den samme `TEMPERATUR` som gap.
- **B3:** eget tak på utdata for brevet, 2000 tokens. Gap beholder 8000.
- **B4:** sperren `visBrev` i `Resultat.tsx` fjernes i 3.2 (godkjent av Sondre).
- **B5:**
  - Sondre har laget nøkkelen `kevin-maaling-3-2` for målingen. Den håndteres utenfor repoet og skal aldri inn i kode, dokumentasjon, logger eller på GitHub.
  - Sondre sletter den når målingene er ferdige.
- **B6:** taket er 3 kr. Målingen stoppes og avklares når kostnaden passerer 2 kr (godkjent av Kevin og Sondre). Kreditten var 4,81 USD 2026-11-30, oppgitt av Sondre.
- **B7:** R7 tas av Sondre i 3.3, fordi den gjelder tilstanden.
- **B8:** antall ord, punktlister, plassholdere, tomme fraser, stilling, arbeidsgiver og `fjernetBelegg` sjekkes automatisk i rapporten. Resten av sjekklisten vurderes manuelt.

</frozen-after-approval>

## Beslutningene B1–B8 (avgjort 2026-11-30, se den låste delen)

| # | Spørsmål | Anbefaling | Avgjøres av |
|---|---|---|---|
| B1 | **Oppsettet for målingen:** (A) gap og brev i hver kjøring, 24 kall, eller (B) én gap-analyse per par og tre brev på det samme grunnlaget, 16 kall | **B.** Avvik i brevet kan da knyttes til prompten for brevet og ikke til variasjon i gap. Grunnlaget står i rapporten. Med temperatur 0 var kategoriene like i alle gap-kjøringene i 2.4. Det oppfyller «tre ganger per testpar» i AK-en | Kevin |
| B2 | **Temperaturen** for brevet | **0**, den samme `TEMPERATUR` som gap. Det gir stabile svar og én verdi å låse. Vurderes bare på nytt hvis brevene blir stive | Kevin |
| B3 | **Taket på utdata** for brevet | **Eget tak, `MAKS_UTDATA_TOKENS_BREV = 2000`.** Et brev på 400 ord er ca. 600–900 tokens, og *Bygger på* kommer i tillegg. Det verste tilfellet blir 0,03 kr i stedet for 0,12 kr per kall. Gap beholder 8000 | Kevin |
| B4 | **Hvem fjerner sperren `visBrev`** i `Resultat.tsx` (l.80–81)? | **Kevin i 3.2**, siden det er 3.2 som gjør egen CV mulig. Det er én linje pluss tester. Sondre må vite om det, fordi 3.3 endrer den samme filen | Sondre bekrefter |
| B5 | **Nøkkelen for målingen.** `kevin-maaling-2-4` er slettet | **Sondre lager `kevin-maaling-3-2`** i *Default project* hos OpenAI. Den legges bare i `.env.local` og slettes etter signaturen. Alternativt kjører Sondre målingen | Sondre |
| B6 | **Budsjettet for 3.2** | **Tak på 3 kr** for testsettet, med en røyktest og opptil tre fulle målinger. I tillegg høyst 5 manuelle kall i produksjonen. Kreditten leses av før første kall (kjøreboka, steg 1) | Kevin, og Sondre informeres |
| B7 | **R7** (egen teller for brev-kjøringen, tiltak 6 i retroen) | **Ikke en del av 3.2.** I 3.1 har brevet sin egen forespørsel per resultatdel (`aktive.current[resultatdel]`), og `brev.gapVersjon` er versjonen av grunnlaget. `innhold.gapVersjon` øker ikke for brevet. Tilfellet som gjenstår, er to brev for samme kjøring og gap-versjon, og det oppstår først med *Generer på nytt* i 3.3. **Forslag:** Sondre lukker R7 med henvisning til 3.1, eller flytter den til 3.3 med en test | Sondre |
| B8 | **Hvordan brevet vurderes** | **Automatisk i rapporten:** antall ord uten plassholdere, punktlister, plassholdere, listen over tomme fraser, at stilling og arbeidsgiver nevnes, og `fjernetBelegg`. **Manuelt med sjekklisten:** minst tre krav, minst to erfaringer, at brevet ikke er generisk, Mangler bare som motivasjon, og forbudte påstander (SM-2) | Kevin |

## Code Map

- `src/lib/llm/prompter/gap.ts:7-13` -- avgrenserne og `AVGRENSER`-regexen dekker bare `CV` og `ANNONSE`. Brevet trenger `GRUNNLAG_START`/`GRUNNLAG_SLUTT`. Regexen deles eller utvides, så alle avgrenserne fjernes fra alle dataene.
- **Ny `src/lib/llm/prompter/brev.ts`** -- `BREV_INSTRUKS` og `brevBrukermelding({ cvTekst, annonse, gap })`. Grunnlaget skrives som kompakt JSON mellom avgrenserne.
- `src/lib/llm/felles.ts` -- `skrivSoknadsbrevIkkeBygget` erstattes av `skrivSoknadsbrevMed(model, providerOptions, inndata)` med `brevModellSkjema` (`{ tekst, byggerPaa }`), det samme mønsteret for feil og tokens som `analyseGapMed`, og taket fra B3.
- `src/lib/llm/openai.ts`, `mistral.ts` -- `skrivSoknadsbrev` kaller `skrivSoknadsbrevMed` med `OPENAI_VALG` (`store: false`) og Mistral-valgene.
- `src/lib/kontrakt/brev.ts` -- `brevSvar` og `BREV_GRENSER` brukes uendret.
- `src/lib/pipeline/generer.ts:331-332` -- avvisningen av egen CV i `kjorBrev` fjernes. `velgKlient` gir allerede `demo_krever_nokkel` og `ugyldig_inndata` etter AD-5.
- `src/components/Resultat.tsx:80-81` -- `visBrev` gjelder alle kjøringer (B4).
- `scripts/kjor-testsett.ts`, `scripts/testsett/rapport.ts` og `argumenter.ts` med tester:
  - `medTokens` måler også `skrivSoknadsbrev`.
  - Et nytt flagg `--del gap|brev` (standard `gap`, så gap-målingen er uendret).
  - For brevet bygges grunnlaget med `lagGapGrunnlag` fra gap-svaret (B1).
  - Rapporten får en del for brevet med de automatiske sjekkene (B8), sjekklisten for søknadsbrevet og forbudte påstander.
- `src/lib/okt/brev.ts` -- `lagGapGrunnlag` gjenbrukes av testsettet, uendret.
- **Utsatt fra 3.1 til 3.2** (`deferred-work.md`, triage #8, #9 og #14):
  - en test for at brev som avvises før adapteren, ikke bruker rate-limit
  - en test av `kontrollertGrunnlag` med listetegn og like belegg
  - en vurdering av like belegg i *Bygger på* med ekte svar

## Tasks & Acceptance

**Execution.** Denne runden gjelder bare de fem første oppgavene, steg 1–5 i planen. Målingen og den manuelle kontrollen gjøres senere, etter Kevins separate godkjenning.

**Ingen kommandoer som kan kalle en leverandør:**
- `.env.local` kan ha en ekte nøkkel. Kjør derfor aldri `npm run testsett` uten `--mock`.
- Ingen kall går til OpenAI eller Mistral.
- Ingen commit og ingen push.

Oppgavene:
- [x] `prompter/gap.ts`, ny `prompter/brev.ts` + tester -- instruksen og brukermeldingen. Testene sjekker at avgrenserne fjernes fra alle dataene, og at reglene i AK 1 står i instruksen -- FR-14, FR-15, FR-27, NFR-5, NFR-9, AD-3
- [x] `llm/felles.ts`, `openai.ts`, `mistral.ts` + `adaptere.test.ts` -- `skrivSoknadsbrevMed`, `store: false`, temperatur og tak. Ingen nettverkskall i testene -- AD-3, NFR-1
- [x] `pipeline/generer.ts` + tester -- egen CV slippes gjennom i ekte modus, `demo_krever_nokkel` i demomodus og `ugyldig_inndata` ved `demo: true`. I tillegg testene som er utsatt fra 3.1 -- AD-4, AD-5, NFR-9
- [x] `components/Resultat.tsx` + tester -- *Søknadsbrev* vises for alle kjøringer (B4) -- FR-14
- [x] `scripts/kjor-testsett.ts`, `scripts/testsett/*` + tester -- `--del brev`, tokens og kostnad for brevet, og rapportdelen for brevet. Tørrkjøring med `--mock` -- SM-1, SM-2, SM-8, NFR-10
- [x] Måling etter kjøreboka: røyktest, full måling, vurdering og eventuelle runder. Resultatet føres i `vurdering-3-2-brev.md` og i sesjonsloggen med commit-versjon -- SM-1, SM-2. *Gjort i måling 1–5. SM-2 er ikke oppfylt, se `vurdering-3-2-brev.md`.*
- [ ] Manuell kontroll i forhåndsvisningen eller i produksjonen med egen CV: fanen, ordtelleren, plassholderne og *Bygger på*. *Flyttet til story 5.4. Brevet er av for egen CV i v1.*

**Acceptance Criteria:**
- AK-ene i story 3.2 i `epics.md` er oppfylt.
- Given egen CV i ekte modus, when brukeren åpner *Søknadsbrev* etter en ferdig gap-analyse, then genereres et ekte brev med *Bygger på* kontrollert i kode.
- Given demoeksempelet, when brevet genereres, then brukes fortsatt `brev.json` uten kall til språkmodellen.
- Given `npm run testsett -- --del brev` tre ganger per testpar, then består hvert brev brevdelen og «Gjennomgående» i sjekklisten, uten forbudte påstander (SM-2), og resultatet står i sesjonsloggen med commit-versjon.
- Given `npm run lint`, `npm run typecheck`, `npm test` og `npm run build`, then er alle grønne.

## Teststrategi

| Lag | Hva | Kostnad |
|---|---|---|
| Enhet: prompt | Instruksen har reglene fra AK 1. Brukermeldingen avgrenser tre datablokker. Avgrensere i dataene fjernes, også med andre bokstaver eller mellomrom. Grunnlaget skrives uten fritekst | Gratis |
| Enhet: adapter | `generateText` mockes. Testene sjekker skjemaet, `store: false`, `strictJsonSchema`, temperaturen, taket, `maxRetries: 0`, at svar utenfor skjemaet gir `svar: undefined`, og at tokens og `modellversjon` sendes videre | Gratis |
| Enhet: pipeline | Med falsk klient: egen CV i ekte modus gir 200. I demomodus gir den `demo_krever_nokkel`. `demo: true` gir `ugyldig_inndata`. Rate-limit telles bare når adapteren kalles. `kontrollertGrunnlag` håndterer listetegn og like belegg. NFR-9-testen fra 3.1 består fortsatt | Gratis |
| Komponent | `Resultat` viser *Søknadsbrev* for egen CV. Testene for brevfanen fra 3.1 består | Gratis |
| Testsett-skript | `--del brev` med `--mock` (par 1 gir `brev.json`). Rapporten har brevdelen og kostnaden. Flaggene valideres før noe kall | Gratis |
| Måling | `npm run testsett -- --del brev` mot OpenAI etter kjøreboka. Røyktest først | Betalt, se kostnadsanslaget |
| Manuelt | Egen CV i forhåndsvisningen med nøkkel, eller i produksjonen etter fletting: fanen, venting, brevet, plassholderne og *Bygger på* | 1–5 kall |

## Kostnadsanslag

Prisene for `gpt-4.1-mini` er 3,87 kr inn og 15,50 kr ut per million tokens (2026-11-19). De må kontrolleres på nytt før målingen. Gap kostet 0,0185 kr per kjøring i 2.4.

| Post | Anslag |
|---|---|
| Ett brev: ca. 3 000–3 500 tokens inn (instruks, CV, annonse og grunnlag) og 800–1 100 ut | ca. 0,03 kr |
| Ett brev i verste fall (taket på 2 000 tokens ut, B3) | ca. 0,045 kr |
| Røyktest: par 1, 1 gap og 1 brev | ca. 0,05 kr |
| Full måling, B1 = B: 4 gap og 12 brev | ca. 0,45 kr (verste fall ca. 0,6 kr) |
| Full måling, B1 = A: 12 gap og 12 brev | ca. 0,6 kr |
| Tre fulle målinger (to rettinger av prompten) og røyktesten | ca. 1,4 kr (B) |
| Robusthet, NFR-9: `annonse-med-instruks.txt` med CV-en i par 1, 1 gap og 1 brev | ca. 0,05 kr |
| Manuell kontroll, høyst 5 kall | ca. 0,25 kr |
| **Sum, forventet** | **ca. 1,7 kr. Taket er 3 kr (B6)** |

Anslaget er en øvre grense i praksis, men ikke målt. Det faktiske forbruket føres etter hver måling. Alle kronebeløp her bruker den samme kursen som prisene over, ca. 9,7 kr per USD (0,40 og 1,60 USD per million tokens).
- Den gjenstående kreditten var 4,81 USD 2026-11-30, oppgitt av Sondre. Det er ca. 47 kr.
- Taket på 3 kr (B6) er altså ca. 6 % av kreditten.
- Saldoen leses av på nytt hos OpenAI før første kall.
- (Tallet «5 USD, ca. 60 kr» i 2.4 var kjøpesummen inkludert mva. og en annen kurs. Det brukes ikke her.)

## Spec Change Log

## Review Triage Log

| # | Source | Location | Finding | Verdict | Evidence | Route |
|---|--------|----------|---------|---------|----------|-------|
| 1 | verification-gap | rapport.ts `versjonerTekst` | Model-version tally now counts letters; no brev-mode test | low | Confirmed; only gap-mode assertions exist | patch |
| 2 | verification-gap | rapport.ts `brevOppsummering`, `totaltBrev` | Letter summary values not asserted | low | Confirmed by grep of brev tests | patch |
| 3 | verification-gap | kjor-testsett.ts `main` | Console count mixes gap and letters | low | Console only; report splits them | reject |
| 4 | blind | Resultat.tsx:81 | `visBrev = true` leaves dead conditionals | low | Real, but removing them re-indents two blocks Sondre edits in 3.3 (B4 asked only for the gate); harmless at runtime | reject |
| 5 | blind | generer.test.ts:965 | Comment says "uten nettverkskall" but stubbed fetch is called | low | Confirmed; copied from l.139 | patch |
| 6 | blind | brevsjekk.ts | No checks for headings, tables, `!`, closing | low | B8 (frozen) lists the automatic checks; rest is manual | reject |
| 7 | blind + edge | brevsjekk.ts `PUNKTLINJE` | Date lines like "30. november 2026" flagged as lists | medium | Confirmed by regex; letters often carry a date | patch |
| 8 | blind | brevsjekk.ts `nevnt` | Genitive "Testviks" reported as not named | low | Confirmed; common in Norwegian letters | patch |
| 9 | blind | rapport.ts duplicate count | Subtraction mislabels duplicates | false | `kontrollerBelegg` counts every invalid item in `fjernetBelegg`; the `Set` only merges valid ones, so the difference is valid duplicates | reject |
| 10 | blind + edge | prompter/gap.ts `AVGRENSER` | Gap input now also loses GRUNNLAG markers, untested | low | Intended by Code Map ("alle avgrenserne fjernes fra alle dataene"); missing gap-side test | patch |
| 11 | blind | prompter/ | Shared delimiters live in gap.ts | low | Design preference, no named harm | reject |
| 12 | blind | kjorebok rule 4 | `store: false` not visible in the report | low | Confirmed; runbook rewritten to verify via the adapter test and the OpenAI dashboard | patch (runbook) |
| 13 | blind | spec cost section | Two NOK/USD rates (60 kr for 5 USD incl. VAT vs. price rate) | low | Real; reported to Kevin, who asked for the fix 2026-11-30. Cost section now uses one rate (ca. 9,7 kr per USD); cap 3 kr and stop at 2 kr unchanged | fixed after approval |
| 14 | blind | spec/log/sprint status | Status differs between documents | false | Spec is `in-review` by workflow; sprint status is synced in step 5 | reject |
| 15 | blind | session log | No entry for the implementation | false | Written at the end of the round, before the summary | reject |
| 16 | blind + edge | kontrakt/brev.ts `BREV_GRENSER.byggerPaa` | More than 15 quotes gives `ugyldig_svar` for a paid letter | low | Real, but the 3.1 contract rejects over-limit answers like gap; prompt says at most 15; truncating would change that contract | reject |
| 17 | edge | felles.ts `MAKS_UTDATA_TOKENS_BREV` | A reasoning model would spend the 2000 cap on reasoning | low | Only if `LLM_MODELL` changes from gpt-4.1-mini (B2/AD-11); needs a guard | reject |
| 18 | edge | brevsjekk.ts `tommeFraser` | Substring match ("aerodynamisk") | low | Confirmed; direct fix to word-start match | patch |
| 19 | edge | brevsjekk.ts `PUNKTLINJE` | Dialogue dash or year at paragraph start | low | Unlikely in a letter; needs extra rules | reject |
| 20 | edge | argumenter.ts | `--del " "` gives "Ukjent del: ." | low | Cosmetic | reject |
| 21 | edge | kjor-testsett.ts | No code stop at 2 kr / 3 kr | low | Each run is approved with its call count in the runbook; a guard adds surface | reject |
| 22 | edge | new test names | Six new tests lack a requirement ID prefix | low | Confirmed against the frozen "Testnavn" rule (SM- is existing convention) | patch |

## Design Notes

- **Plassholdere:** de samme tre som i `brev.json`. Regexen i `okt/brev.ts` (`/\[[^\]\n]{1,40}\]/g`) finner alle plassholdere med bokstaver, så prompten bør ikke bruke hakeparenteser til noe annet.
- **Formen på brevet:** som i `brev.json`. Plassholdere for navn og kontaktinformasjon, arbeidsgiver og sted, en tittel, brødtekst og «Med vennlig hilsen [Ditt navn]». Hvor mange ord brevet har, regnes uten plassholderne, som i ordtelleren.
- **Grunnlaget i prompten:** krav med kategori og belegg, og nøkkelord med `kravIndeks`. Det er etter `kontrollerKrav` i pipelinen, så et krav uten gyldig belegg er Mangler.

## Verification

**Commands:**
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` -- expected: alle grønne
- `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --mock --del brev` -- expected: rapport uten kall til leverandøren
- `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --del brev --ganger 3 --pris-inn <kr> --pris-ut <kr>` -- bare etter godkjenning i kjøreboka

**Manual checks:**
- Egen CV med nøkkel: *Søknadsbrev* i lys og mørk modus og i mobilbredde. Ordtelleren, «Fyll inn før du sender: …» og *Bygger på*.

## Avslutning (2026-12-01, redusert omfang)

Story 3.2 er `done` med redusert omfang etter correct-course ([sprint-change-proposal-2026-12-01.md](../planning-artifacts/sprint-change-proposal-2026-12-01.md)) og det signerte [beslutningsgrunnlaget](beslutningsgrunnlag-3-2-sm-2.md).

**Levert:**
- prompten, adapterne og pipelinen for egen CV
- `--del brev` i testsettet med de automatiske sjekkene (B8)
- indikatorene, kontaktsjekken og etterkontrollen (`dabfaa8`)
- målingene 1–5 med vurdering (`vurdering-3-2-brev.md`)

**Ikke levert i v1:**
- brevet for egen CV. `BREV_FOR_EGEN_CV = false` i `src/lib/okt/brevFlagg.ts`, fra Sondres hotfiks #56, og dette erstatter B4. Fanen vises bare for demoeksempelet.
- **Prompten** er lik den i måling 2. Runde 1 og 2 er tilbakeført (`d2fc0c0` og `0b86cc6`).

| Akseptansekriterium (`epics.md`) | Status |
|---|---|
| AK 1: Prompten avgrenser dataene og har kravene til brevet, og Oppfylt, Delvis oppfylt og Mangler brukes riktig | Oppfylt (oppgave 1–5) |
| AK 2: `npm run testsett` er utvidet med brevet og kjørt tre ganger per testpar | Oppfylt (måling 2, 4 og 5) |
| AK 2: Hvert brev består brevdelen og punktet «Gjennomgående» i sjekklisten | **Ikke oppfylt.** 11–12 av 12 brev er under 250 ord. Kontaktopplysninger fra CV-en står i 1–3 av 12 brev |
| AK 2: Ingen forbudte påstander (SM-2) | **Ikke oppfylt.** Det er funn i klasse A og B i alle tre versjonene av prompten |
| AK 2: Resultatet noteres i sesjonsloggen med commit-versjon | Oppfylt |
| Brukerhistorien: et ekte brev for egen CV | **Ikke levert i v1.** Videre arbeid skjer i story 5.4 |

**Samlet forbruk:** 1,02 kr for 60 kall. Det teller med i taket på 4 kr samlet for alle målingene av brevet (story 5.4).
