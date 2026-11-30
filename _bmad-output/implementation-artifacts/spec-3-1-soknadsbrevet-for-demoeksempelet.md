---
title: 'Story 3.1: Søknadsbrevet for demoeksempelet'
type: 'feature'
created: '2026-11-30'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '3bad012aa5743e60f6c6abaee3d0fe91f4bad68c'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Resultatet har bare gap-analysen. Story 3.1 (epics.md) legger til fanen *Søknadsbrev* for demoeksempelet: et lagret brev, med listen *Bygger på* kontrollert i kode, gjennom den samme API- og pipeline-flyten som gap. Det er grunnlaget for den ekte genereringen i 3.2 og for redigering i 3.3.

**Approach:** Følg AK-ene i story 3.1 i epics.md ordrett. `brev.json` er et rått modellsvar for par 1. `POST /api/generer/brev` krever `gap: GapGrunnlag`, kjører `kontrollerKrav` på grunnlaget og beleggkontrollen på *Bygger på*. Tilstanden får resultatdelen `brev`. Fanen starter genereringen første gang den åpnes, med grunnlaget bygd fra `generert` for gap, og viser brevfeltet med ordteller, linjen med plassholdere og *Bygger på*.

## Boundaries & Constraints

**Always:**
- **Regelen for synlig resultat:** `genererer`, `synligResultat` og `visesRedigert` fra `tilstand.ts` brukes for brev, aldri `redigert ?? generert` direkte.
- **Grunnlaget:** `GapGrunnlag` bygges fra `generert`, aldri fra `redigert`.
- **Rekkefølgen i pipelinen** som i AD-4: inndata → maskering → `erDemoeksempel` → rate-limit → `kontrollerKrav` på grunnlaget → adapter → skjema → beleggkontroll → logg.
- **Logging:** ingen logging av innhold.
- **Tilgjengelighet:**
  - Fanene følger `activationMode="manual"`.
  - Skjelettet har `aria-hidden`, og panelet har `aria-busy` under generering.
  - «Søknadsbrevet er klart.» går i live-regionen, også når en annen fane er åpen.
  - Feil vises i `Alert` med `role="alert"`, aldri som toast.
- **Testnavn** starter med FR-, NFR-, AD- eller UX-DR-ID.

**Never:**
- Ingen redigering, *Kopier*, *Generer på nytt* eller banneret «Basert på forrige analyse» for brevet. Det kommer i 3.3.
- Ingen ekte prompt eller adapter-metode for brevet. Det kommer i 3.2.
- Ingen ny avhengighet. Ingen nettleserlagring.
- Ingen endring i gap-analysens oppførsel.

**Beslutninger (Sondre, 2026-11-30):**
- **Egen CV før 3.2:** fanen *Søknadsbrev* vises bare når kjøringen er eksempelet (`kjoring.erEksempel`). Med egen CV ser brukeren bare gap-fanen, som i dag, til 3.2 legger til den ekte genereringen. Ruten gir `ugyldig_inndata` for `brev` når teksten ikke er demoeksempelet, i begge modusene.
- **Størrelse:** spec-en holdes samlet selv om den er over 1 600 tokens.

</frozen-after-approval>

## Code Map

- `src/lib/kontrakt/generer.ts:6-13` -- `resultatdel` har allerede `brev`, og `genererBody.gap` er `gapGrunnlag.optional()`.
- `src/lib/kontrakt/gap.ts:56-95` -- `GRUNNLAG_GRENSER`, `gapGrunnlag`, `Belegg`, `fjernetBelegg`. Nytt `kontrakt/brev.ts`: rått `brevSvar = { tekst, byggerPaa: Belegg[] }` og `soknadsbrev = { tekst, byggerPaa, fjernetBelegg }`, med grenser.
- `src/lib/pipeline/generer.ts:173-238` -- `kjor` har bare gap (`if (resultatdel !== "gap")`, l.180). `GenererSvar` er typet for gap. `GenereringsFeil` og `taPlass` gjenbrukes.
- `src/lib/kjerne/belegg.ts:58` -- `kontrollerKrav(krav, cvTekst)`. Kontrollen av ett belegg (`erGyldig`, `indekser`) er privat. Eksporter en funksjon for å kontrollere en liste belegg, så *Bygger på* bruker den samme regelen (FR-15).
- `src/lib/llm/klient.ts:26`, `mock.ts` -- `LlmKlient` får `skrivSoknadsbrev(inndata)`. Mock leser `demo-svar/brev.json`. De ekte adapterne kaster foreløpig (3.2).
- `src/lib/llm/llm.test.ts:32-45` -- mønsteret for å validere `gap.json` og at beleggene står i CV-en i par 1.
- `testdata/par-1-butikk-bank/` -- CV, annonse og fasit med sjekklisten og forbudte påstander.
- `src/lib/okt/tilstand.ts`:
  - `Resultatdeler` (l.70) og `FANENAVN` (l.74) får `brev`.
  - Reduceren (l.483-530), `gjelder` (l.311) og `medGap` (l.323) håndterer bare gap og må gjelde per resultatdel. `medKjoring` (l.253) nullstiller resultatdelene.
  - `kunngjor` (l.182) og `gapKlarTekst` (l.166).
- `src/lib/okt/OktProvider.tsx:69-120` -- `startGenerering` sender aldri `gap`. Den bruker én felles `gapVersjon` og starter gap av seg selv.
- `src/lib/okt/generer.ts:11` -- `SKJEMA` får `brev`.
- `src/components/Resultat.tsx:203-233` -- ukontrollerte `Tabs` med én fane. Knappen «til gap-fanen» krever kontrollerte `Tabs`.
- `src/components/GapAnalyseFane.tsx` -- `Laster`, `Feil` og `Belegg` er private. `Feil` har `startGenerering("gap")` hardkodet.
- `src/app/globals.css:57-67` -- `--text-letter` og `--container-letter-max`.
- **Tester som må oppdateres:**
  - `route.test.ts:87` og `pipeline/generer.test.ts:235` forventer at `brev` gir 400.
  - `Resultat.test.tsx` og `AnalyserKnapp.test.tsx` bruker `getByRole("tab")` med én fane.
  - `tilstand.test.ts:28` forventer `{ gap: null }`.
  - `pipeline/generer.test.ts:42` lager klienter med bare `analyseGap`.
  - `testhjelp/gap.ts` `apiMock` kaster for andre URL-er enn gap.

## Tasks & Acceptance

**Execution:**
- [x] `src/lib/llm/demo-svar/brev.json` + `llm.test.ts` -- rått brevsvar for par 1 (250–400 ord, plassholdere, *Bygger på* ordrett fra `cv.txt`, ingen forbudte påstander i fasiten). Testen validerer skjemaet og at beleggene står i CV-en -- FR-14, FR-15, FR-24
- [x] `src/lib/kontrakt/brev.ts`, `kjerne/belegg.ts` -- skjemaene og den eksporterte kontrollen av belegglister -- AD-5, AD-14
- [x] `src/lib/llm/klient.ts`, `mock.ts`, `mistral.ts`, `openai.ts` -- `skrivSoknadsbrev`. Mock gir `brev.json`, og de ekte kaster -- AD-3
- [x] `src/lib/pipeline/generer.ts` + tester -- grenen for brev: `gap` påkrevd og innenfor grensene, `kontrollerKrav` på grunnlaget før adapteren, beleggkontroll av *Bygger på* og `fjernetBelegg`. Tester for NFR-9 (`mangler` endret til `oppfylt` uten belegg blir `mangler`) og for 400 når `gap` mangler -- FR-15, FR-18, NFR-9, AD-4
- [x] `src/lib/okt/tilstand.ts`, `generer.ts`, `OktProvider.tsx` + tester -- resultatdelen `brev`, reduceren per resultatdel, `startGenerering("brev")` med `GapGrunnlag` fra `generert`, venting på gap og kunngjøringen «Søknadsbrevet er klart.» -- AD-6, FR-18, UX-DR23
- [x] `src/components/Resultat.tsx`, ny `BrevFane.tsx` + tester -- kontrollerte faner, fanen *Søknadsbrev* med spinner, venting, feil med knapp til gap-fanen, brevfelt (`text-letter`, `max-w-letter-max`), ordteller uten plassholdere, «Fyll inn før du sender: …» og *Bygger på* med linjen om fjernede belegg -- UX-DR10, UX-DR16, UX-DR19
- [x] Eksisterende tester og `testhjelp/gap.ts` -- oppdatert for flere faner og ruten for brev

**Acceptance Criteria:**
- AK-ene i story 3.1 i `epics.md` (l.254 og videre) er oppfylt og testet.
- Given *Prøv med eksempel* i demomodus, when brukeren åpner *Søknadsbrev*, then vises brevet med *Bygger på* uten kall til språkmodellen.
- Given `npm run lint`, `npm run typecheck`, `npm test` og `npm run build`, when de kjøres, then er alle grønne.

## Implementation Notes

- **Kontrakt:** `kontrakt/brev.ts` (`brevSvar`, `soknadsbrev`, `BREV_GRENSER`). `kontrollerBelegg` i `kjerne/belegg.ts` er eksportert, så *Bygger på* bruker den samme regelen som gap.
- **`brev.json`:** 309 ord, plassholderne `[Ditt navn]`, `[E-post]` og `[Telefon]`, og sju belegg ordrett fra `cv.txt`. AFR nevnes bare som noe brukeren vil lære.
- **Pipelinen:** felles steg pluss egne grener for gap og brev. Brevgrenen avviser egen CV før `velgKlient`, så rate-limit telles ikke.
- **Tilstanden:**
  - Handlingen `brevBestilt` sendes når fanen åpnes første gang.
  - Brevet venter på gap og starter av seg selv.
  - `lagGapGrunnlag` i `okt/brev.ts` bygger grunnlaget fra `generert`.
  - Bare svaret på den siste brevforespørselen teller.
- **Visningen:**
  - Fanene i `Resultat.tsx` er kontrollerte.
  - *Søknadsbrev* vises bare for eksempelet.
  - `BrevFane.tsx` gjenbruker `Feil` og `Belegg`, som nå eksporteres fra `GapAnalyseFane.tsx`, og bruker `medForrige={false}` fordi brevet ikke har verktøylinje før 3.3.
  - Brevfeltet er skrivebeskyttet til 3.3.
- **Utenfor Code Map:** `scripts/kjor-testsett.ts` og testene for testsettet har fått stubber for `skrivSoknadsbrev`, fordi `LlmKlient` er endret.
- **Etter gjennomgangen:**
  - tom tekst avvises
  - plassholdere krever en bokstav
  - *Prøv igjen* vises alltid
  - tall-testen sammenligner med hele tall
- **Sjekker:** lint, typecheck, 1067 tester og build er grønne, kjørt fra `C:\`.

## Spec Change Log

## Review Triage Log

| # | Source | Location | Finding | Verdict | Evidence | Route |
|---|--------|----------|---------|---------|----------|-------|
| 1 | blind + edge | kontrakt/brev.ts | Whitespace-only letter accepted; client schema without limits | medium | Confirmed | patch |
| 2 | blind + edge | okt/brev.ts | Placeholder regex matches `[2023]` | low | Confirmed; direct regex change | patch |
| 3 | blind | BrevFane.tsx | `medForrige` hides *Prøv igjen* without a toolbar | low | Confirmed; `medForrige={false}` | patch |
| 4 | blind | llm.test.ts | FR-27 number test uses substring match | low | Confirmed | patch |
| 5 | blind | tilstand.ts | Comment wrapping | low | Confirmed | patch |
| 6 | blind | BrevFane / tilstand | No `role="alert"` when the letter fails in the background | medium | Real, but not in the 3.1 ACs; belongs with 3.3 (EXPERIENCE l.183) | defer |
| 7 | edge | BrevFane / OktProvider | *Prøv igjen* in the letter does nothing while gap regenerates | low | Real but needs gap regeneration after a letter error; 3.3 adds regeneration and «Basert på forrige analyse» | defer |
| 8 | verification-gap | pipeline/generer.ts:332 | No test that rejected own-CV letters do not use the rate limit | low | Guard is before `velgKlient` today; 3.2 removes the rejection | defer |
| 9 | verification-gap | pipeline/generer.ts:304 | `kontrollertGrunnlag` list markers/duplicates untested | low | Only visible when the real prompt arrives | defer (3.2) |
| 10 | blind | BrevFane | Heading jumps h1 → h3 | false | The header's h2 (position title) is outside the tabs and shows above the letter tab | reject |
| 11 | blind | okt/generer.ts, OktProvider | Casts bypass type safety | low | Works and is tested; narrowing adds plumbing | reject |
| 12 | blind | llm.test.ts | Forbidden-claims list hardcoded; ≥3 requirements / ≥2 experiences untested | low | Letter checked manually against the fasit; test set covers it in 3.2 | reject |
| 13 | blind | tests | Duplicated `grunnlag()` and `ikkeBrev` helpers | low | Test-only duplication | reject |
| 14 | blind | pipeline | Duplicate *Bygger på* removed silently by exact match | low | Mock data has no duplicates; revisit with real output in 3.2 | reject |
| 15 | blind | BrevFane | First render before `brevBestilt` lacks `aria-busy` | low | One effect tick | reject |
| 16 | blind | spec/sprint | Status mismatch | false | Set to `done`/`review` at step 5 | reject |

## Design Notes

- **Versjoner:** `brev.gapVersjon` er versjonen av gap-analysen grunnlaget ble bygd fra. Et svar for brevet gjelder bare hvis `kjoring.id` og forespørselen fortsatt er den siste for brev. Svar for gamle forespørsler forkastes, som for gap (AD-6). Et «utdatert» brev (lavere `gapVersjon` enn gap) vises først i 3.3.
- **Plassholdere:** `/\[[^\]\n]{1,40}\]/g`. Ordtelleren teller ord utenom plassholderne. Linjen «Fyll inn før du sender: …» lister plassholderne uten duplikater, i den rekkefølgen de står. Uten plassholdere vises ikke linjen.

## Verification

**Commands:**
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` -- expected: alle grønne

**Manual checks:**
- *Prøv med eksempel* i forhåndsvisningen: åpne *Søknadsbrev*, se skjelettet, deretter brevet, ordtelleren, plassholderne og *Bygger på*, i lys og mørk modus og på mobilbredde.
