---
title: 'Story 5.4 del A: eget modellflagg for brevet i testsettet'
type: 'feature'
created: '2026-12-05'
status: 'review'
route: 'oneshot'
baseline_commit: '61dcc22'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/maaleplan-5-4-brev.md'
  - '{project-root}/_bmad-output/implementation-artifacts/kjorebok-betalte-tester.md'
---

> **Godkjent av Kevin og Sondre 2026-12-05**, med Sondres tillegg om robusthetstesten (under).

## Intent

**Problem:** Alternativ E i story 5.4 skal måle brevet med `gpt-4.1` mens gap-analysen bruker `gpt-4.1-mini`, i samme måling. Testsettet har bare én modell (`--modell`) og ett sett priser for alle kallene. Det er det første akseptansekriteriet i 5.4 (`epics.md`).

**Approach:** Tre nye, valgfrie flagg i testsettet. Uten dem er testsettet og rapporten som før. Appen endres ikke.

**Realiserer:** AK 1 i story 5.4 (NFR-10, og grunnlaget for NFR-3 i målingen).

## Boundaries & Constraints

**Always:**
- Uten de nye flaggene er oppførselen lik i dag: de samme kallene, den samme rapporten og det samme filnavnet. Eksisterende tester endres ikke.
- Bare testsettet endres (`scripts/`). Ingenting i `src/` endres: ikke pipelinen, adapterne, promptene, flaggene for egen CV eller sperren.
- Begge modellene går via samme leverandør (`--leverandor`) og samme nøkkel. Nøkkelen leses som i dag og havner aldri i rapporten.
- Tester uten nøkkel og uten nettverk (NFR-6).
- **Flaggene gjelder også robusthetstesten** (Sondres tillegg, godkjent av Kevin 2026-12-05). Den kjøres med `--testdata <mappe>`, der mappen har ett par med CV-en og fasiten fra par 1 og `testdata/robusthet/annonse-med-instruks.txt` som annonse. Robusthetsbrevet teller i kriteriet og skal skrives av `gpt-4.1`.

**Ask First:**
- Alt som krever en endring i `src/`, for eksempel `LLM_MODELL_BREV` i appen. Det hører til AK 3 og gjøres bare hvis E består.

**Never:**
- Betalte kall, også ikke for å prøve flagget.
- Endre prompter, modellen for gap-analysen, temperaturen eller `BREV_FOR_EGEN_CV`.
- Egen leverandør for brevet. Det trengs ikke i 5.4.

## Design

**Nye flagg** (`scripts/testsett/argumenter.ts`):

| Flagg | Betydning | Regler |
|---|---|---|
| `--modell-brev <modell>` | Modellen for brevkallene | Bare med `--del brev`. Ellers gir det en feilmelding |
| `--pris-inn-brev <kr>` | Kroner per million input-tokens for brevet | Påkrevd ved ekte kjøring med `--modell-brev`. Ikke lov uten `--modell-brev` |
| `--pris-ut-brev <kr>` | Kroner per million output-tokens for brevet | Som over |

- `Valg` får de valgfrie feltene `modellBrev`, `prisInnBrev` og `prisUtBrev`. De settes bare når flagget er oppgitt, på samme måte som `testdata`.
- `--modell` og `--pris-inn` og `--pris-ut` gjelder fortsatt gap-analysen, og brevet når `--modell-brev` mangler.

**To klienter, én port** (`scripts/kjor-testsett.ts`):
- En ny, eksportert funksjon `kombinerKlienter(gap, brev): LlmKlient` sender `skrivSoknadsbrev` til brevklienten og de andre metodene til gap-klienten.
- `main` lager en ekstra ekte klient med `LLM_MODELL = modellBrev` når flagget er satt, og kombinerer dem. Med `--mock` er begge mock-klienten.
- `kjorTestsett` og `generer` får fortsatt én klient. Pipelinen vet ikke at det er to modeller. Kjøreren utenfor repoet (råsvar og kostnadsvakt) kan bruke `kombinerKlienter` på samme måte.

**Rapporten** (`scripts/testsett/rapport.ts`):
- `Metadata` får de samme valgfrie feltene. Toppteksten får linjene «Modell for brevet (bedt om)» og «Priser for brevet» bare når de er satt.
- Modellversjonen fra leverandøren vises for gap og brev hver for seg. Hver kjøring viser allerede sin egen versjon.
- Kostnaden for et brevkall regnes med prisene for brevet. Gap-kallene bruker prisene for gap-analysen. Summene og snittene i «Totalt» følger av det.
- **Filnavnet** får `-brev-<modell>` etter modellnavnet, for eksempel `…-openai-gpt-4.1-mini-brev-gpt-4.1.md`, så rapportene ikke kan forveksles. Uten flagget er filnavnet som før.

## Tasks

1. `argumenter.ts`: flaggene, reglene og `BRUK`-teksten.
2. `kjor-testsett.ts`: `kombinerKlienter` og den andre klienten i `main`. `kjorTestsett` sender brevprisene videre i metadataene.
3. `rapport.ts`: toppteksten, prisene per kall og filnavnet.
4. Tester, se under.
5. Kjøreboka: kommandoene for 5.4 med de nye flaggene, og en linje i testsett-dokumentasjonen.
6. Gratis kontroller: `npm test`, `typecheck`, `lint`, `build`, og to tørrkjøringer med `--mock`, én med og én uten de nye flaggene.

## Acceptance Criteria

- **Gitt** `--del brev --modell gpt-4.1-mini --modell-brev gpt-4.1` med priser for begge, **når** testsettet kjøres med to injiserte testklienter, **så** går gap-kallene til den ene og brevkallene til den andre, rapporten viser begge modellene og versjonene, og kostnaden for hvert kall bruker riktige priser.
- **Gitt** ingen av de nye flaggene, **når** testsettet kjøres med `--del gap`, `brev`, `cv` eller `ats`, **så** er rapporten og filnavnet tegn for tegn som før endringen (sammenlignes med en rapport fra `main` med de samme injiserte svarene).
- **Gitt** `--modell-brev` uten `--del brev`, eller uten brevpriser ved ekte kjøring, eller brevpriser uten `--modell-brev`, **så** avslutter testsettet med en norsk feilmelding og utgangskode 1, før noe kall.
- **Gitt** `--testdata` med en robusthetsmappe og `--modell-brev gpt-4.1` med brevpriser, **når** testsettet kjøres med `--del brev`, **så** går brevkallet til brevmodellen og gap-kallet til gap-modellen, og rapporten viser begge (test i `kjor.test.ts` og tørrkjøring).
- **Gitt** endringen, **så** er `git diff --stat -- src` tom.

## Verification

- Nye enhetstester i `argumenter.test.ts` (flaggene og feilmeldingene), `kjor.test.ts` (fordelingen av kall, metadata, priser og uendret rapport uten flagg) og en test for `kombinerKlienter`.
- Alle eksisterende tester er grønne uten endringer.
- Tørrkjøring: `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --modell-brev gpt-4.1 --del brev --mock` gir en rapport uten feil og med begge modellene i toppteksten.

## Implementeringsplan

| Steg | Innhold | Kontroll |
|---|---|---|
| 1 | Grenen `story-5.4-del-a-modellflagg` fra `main` etter at måleplanen er flettet | |
| 2 | Testene først: de nye testene feiler, og de gamle er grønne | `npm test` |
| 3 | Flaggene, `kombinerKlienter` og rapporten | `npm test`, `typecheck`, `lint` |
| 4 | Tørrkjøringene med og uten flaggene, og sammenligning med en rapport fra `main` | Diff av rapportene |
| 5 | Kodegjennomgang (Blind Hunter, Edge Case Hunter og Verification Gap), retting og triagelogg i spec-en | |
| 6 | Kjøreboka og `build` | `npm run build` |
| 7 | PR etter Kevins godkjenning. Sondre går gjennom og fletter. Ingen betalte kall | |

**Anslag:** én økt. Ingen kostnad.

## Gjennomføring (2026-12-05)

Grenen `story-5.4-del-a-modellflagg`, laget fra `story-5.4-maaleplan` (`5d2d982`), fordi spec-en og den låste måleplanen ikke er flettet til `main` ennå.

**Endret:**
- `scripts/testsett/argumenter.ts`: de tre flaggene, reglene og bruksteksten. En `--modell-brev` med bare mellomrom avvises.
- `scripts/kjor-testsett.ts`: `kombinerKlienter`, den andre klienten i `main`, brevfeltene i metadataene og `-brev-<modell>` i filnavnet.
- `scripts/testsett/rapport.ts`: modellene og versjonene for gap og brev hver for seg, prisene for brevet, og brevkallene priset med brevprisene, både per kall, i snittene og i «Totalt».
- Tester i `argumenter.test.ts` og `kjor.test.ts`, kjøreboka og én linje i `README.md`.

**Utover designet** (bare med `--modell-brev`, så rapporten uten flagget er uendret):
- Tittelen får «, brev <modell>».
- Linjen «Resonnering for brevet (reasoningEffort)», fordi Mistral-adapteren velger resonnering etter modellen (AD-8, NFR-10).
- Mangler brevprisene i `Valg` (en kjører utenfor repoet), er brevkostnaden ukjent og prisene «ikke oppgitt», aldri 0 kr.

**Kontroller, alle uten betalte kall:**
- `npm test`: 75 filer og 1573 tester bestått (1569 før, 4 nye etter gjennomgangen, i tillegg til de første 18). `typecheck`, `lint` og `build` er rene.
- **Uendret uten flaggene (AK 2):** 8 rapporter (gap, brev, cv og ats, hver med mock og med en falsk ekte klient, fast dato, git og varighet) ble laget med koden før og etter endringen. Alle 8 rapportene og filnavnene er tegn for tegn like. Gamle linjer i bruksteksten er uendret.
- **Tørrkjøringer:** `--del brev --mock` uten de nye flaggene (16 kjøringer, 0 feil), og robusthetsmappen med `--testdata` og `--modell-brev gpt-4.1 --mock` (2 kjøringer, 0 feil, `gpt-4.1` som brevmodell i rapporten).
- **Mutasjonssjekk:** fire feil satt inn med vilje i `rapport.ts` (snitt med gap-priser, 0 kr for ukjente priser, resonnering og merket «samme som navnet» for brevet) ble alle fanget av testene.
- `git diff -- src` er tom.

### Review Findings

Kodegjennomgang 2026-12-05 med Blind Hunter, Edge Case Hunter, Verification Gap og Acceptance Auditor. 0 `decision-needed`, 10 `patch` (rettet), 1 `defer`, 5 avvist.

- [x] [Review][Patch] Bruksteksten for `--mock` mistet ett mellomrom [scripts/testsett/argumenter.ts]
- [x] [Review][Patch] `--modell-brev` med bare mellomrom ga en tom modell, og dermed standardmodellen i stillhet [scripts/testsett/argumenter.ts]
- [x] [Review][Patch] Manglende brevpriser i `Valg` ga 0 kr i stedet for ukjent kostnad [scripts/kjor-testsett.ts, scripts/testsett/rapport.ts]
- [x] [Review][Patch] Snittkostnaden for brevet var ikke testet med brevprisene [scripts/testsett/kjor.test.ts]
- [x] [Review][Patch] Merket «samme som navnet» for brevet var ikke testet mot brevmodellen [scripts/testsett/kjor.test.ts]
- [x] [Review][Patch] Linjen «Resonnering for brevet» var ikke testet [scripts/testsett/kjor.test.ts]
- [x] [Review][Patch] Testen for `--del gap` oppga ikke `--del gap` [scripts/testsett/kjor.test.ts]
- [x] [Review][Patch] Robusthetstesten sjekket ikke prisene for brevet [scripts/testsett/kjor.test.ts]
- [x] [Review][Patch] Kjøreboka: hele kommandoene for full måling og robusthet, og at kostnadsvakten i en kjører utenfor repoet må prise brevet med brevprisene [kjorebok-betalte-tester.md]
- [x] [Review][Patch] Linjen i testsett-dokumentasjonen manglet (oppgave 5) [README.md]
- [x] [Review][Defer] Ingen automatisk test sammenligner hele rapporten uten flagg med rapporten fra før endringen [scripts/testsett/kjor.test.ts] — deferred: kontrollert manuelt, 8 av 8 rapporter like. En test med referansefiler er en større endring enn denne PR-en.

**Avvist:**
- `--modell-brev` lik `--modell` godtas: rapporten viser da riktig at begge kallene gikk til samme modell. Ingen feil.
- `modellBrev` med `--del cv` eller `ats` i en `Valg` bygd for hånd: argumentene avviser det, og ingen kjører gjør det.
- Tittelen og resonneringslinjen står ikke i designet: rettingen ville vært å endre spec-en. Ført under «Utover designet».
- Brevpriser 0 med `--mock`: samme oppførsel som `--pris-inn` og `--pris-ut` med `--mock`, og dekket av en test.
- `--pris-ut 15,5` i stedet for 15,48: samme pris som i 5.1, litt for høy, altså på den trygge siden. Kursen og avrundingen står nå i kjøreboka.
