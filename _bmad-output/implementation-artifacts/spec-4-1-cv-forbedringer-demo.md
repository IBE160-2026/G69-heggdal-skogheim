---
title: 'Story 4.1 del A: CV-forbedringer for demoeksempelet'
type: 'feature'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '297206fe12a5cad8d19366bc3e4fbb7cabe27ae2'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-4-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The *CV-forbedringer* tab (FR-16) does not exist. Story 4.1 was split by Sondre on 2026-12-01: part A (this spec) delivers the full tab for the demo example with a stored answer; part B (real prompt, adapters, paid measurement) is in `deferred-work.md`.

**Approach:** Follow the letter: contract, `cv.json` demo answer, `POST /api/generer/cv` through the pipeline with the mock, and a third tab that behaves like *Søknadsbrev* after story 3.3 (waits for gap, edit, *Kopier*, *Generer på nytt* with dialog, outdated banner, live and background messages). Generalise the letter-specific state and UI to «parts that build on gap» (`brev`, `cv`) instead of copying them. For own CV the tab is hidden behind a flag, like the letter.

## Boundaries & Constraints

**Always:**
- Shapes: raw answer `{ forslag: { gjelder, forslag, hvorfor }[] }`; API result `{ forslag, fjernetForslag }`. `gjelder` is a `Belegg` quoted verbatim from the CV text; a suggestion whose `gjelder` fails `kontrollerBelegg` is removed and counted in `fjernetForslag` (never returned). Limits like `BREV_GRENSER`; over the limits → `ugyldig_svar`.
- Grunnlag from gap `generert` only, re-checked with `kontrollertGrunnlag` in the pipeline. `gap` missing → `ugyldig_inndata`.
- The real adapters' `foreslaCvForbedringer` throws (part B). The pipeline rejects a non-demo CV request with `ugyldig_inndata` before `velgKlient`, so nothing is counted against the rate limit.
- New flag `CV_FOR_EGEN_CV = false` next to `BREV_FOR_EGEN_CV` in `src/lib/okt/brevFlagg.ts`; the tab shows for *Prøv med eksempel*, and for own CV only when the flag is on.
- Texts (EXPERIENCE.md, epic-4-context.md): tab «CV-forbedringer»; «Lager CV-forbedringer …»; «Ingen forslag til CV-forbedringer for denne annonsen.»; dialog title «Lage nye CV-forbedringer?»; copy per suggestion «Gjelder: …», «Forslag: …», «Hvorfor: …» separated by a blank line; live «CV-forbedringer er klare.» and «CV-forbedringer er basert på forrige analyse.»; background alert «CV-forbedringer kunne ikke lages. Åpne fanen for å prøve igjen.»; removed line «1 forslag ble fjernet fordi belegget ikke fantes i CV-en.» / «N forslag ble fjernet fordi beleggene ikke fantes i CV-en.»
- Suggestion card (`suggestion-card`): «Gjelder» as the locked `Belegg` quote, then «Forslag» and «Hvorfor» as labelled textareas; primary-blue card edge. Editing never touches other tabs.
- All behaviour of the letter tab from story 3.3 is unchanged; existing tests stay green. Test names start with FR- or UX-DR.

**Never:**
- No prompt file, no real model call, no testsett change (part B). No changes to `lib/llm/prompter/` or Kevin's measurement files.
- No ATS (story 4.2). No new dependencies, no browser storage.
- No hand-written copies of `genererer`/`synligResultat`/`visesRedigert`/outdated rules per part.

## I/O & Edge-Case Matrix

| Scenario | State | Expected |
|----------|-------|----------|
| Open tab, demo | gap `ferdig` | «Lager CV-forbedringer …», then cards from `cv.json`; «CV-forbedringer er klare.» |
| Open while gap generates / gap failed | gap `genererer` / `feil` without analysis | «Venter på gap-analysen …» and auto-start / «Prøv gap-analysen på nytt først.» with button |
| Zero suggestions | all removed | «Ingen forslag til CV-forbedringer for denne annonsen.» plus the removed line |
| Edit | card `Forslag` or `Hvorfor` changed | tab «CV-forbedringer · redigert»; *Kopier* uses edited text; gap and letter unchanged |
| Regenerate edited | | dialog «Lage nye CV-forbedringer?»; demo shows stored answer again |
| Gap regenerated | cv shown, newer gap `ferdig` | banner «Basert på forrige analyse.» + live message |
| Own CV | ekte mode, flag off | no CV tab; API with own CV → 400 `ugyldig_inndata`, rate limit untouched |
| Bad belegg | `gjelder` not in CV | suggestion removed, `fjernetForslag` counted |

</frozen-after-approval>

## Code Map

- `src/lib/kontrakt/brev.ts`, `gap.ts:27` (`fjernetForslag`, `belegg`) -- pattern for new `kontrakt/cv.ts` (`cvSvar`, `cvForbedringer`, `CV_GRENSER`).
- `src/lib/llm/klient.ts:33`, `mock.ts`, `felles.ts`, `openai.ts:22`, `mistral.ts:52` -- add `foreslaCvForbedringer(BrevInndata)`; mock reads new `demo-svar/cv.json`; real adapters throw like 3.1's `skrivSoknadsbrevIkkeBygget`.
- `src/lib/llm/llm.test.ts:32-45` -- pattern: validate the demo answer and that every `gjelder` is in `testdata/par-1-butikk-bank/cv.txt`.
- `src/lib/pipeline/generer.ts:233-243` (`kjor`), `:320` (`kjorBrev`), `kontrollertGrunnlag`, `kontrollerBelegg`, `LISTETEGN_FORST` -- new `kjorCv`; `GenererSvar` json union.
- `src/lib/okt/generer.ts:11` `SKJEMA` -- add `cv`.
- `src/lib/okt/tilstand.ts` -- `ResultatdelData`, `FANENAVN`, `startTilstand.resultatdeler`, `medKjoring` (sets `brev: null` → also `cv: null`), letter actions `brevBestilt`/`brevVenterPaaGap`/`brevRedigert`, `medBrev`, `brevErUtdatert`, `medFerdigMelding`, `BREV_KLART`/`BREV_UTDATERT`. Generalise to a part parameter; add a suggestion edit action `{ indeks, felt: "forslag" | "hvorfor", verdi }`.
- `src/lib/okt/OktProvider.tsx` -- `startGenerering` letter branch (grunnlag, `brevVenterPaaGap`) and the auto-start effect: make them apply to every gap-dependent part.
- `src/components/BrevFane.tsx` -- `ventetilstand`, `Laster`, `GapFeilet`, `brevLages`, `UtdatertBrev`: move the shared parts to a reusable module or parametrise; letter-specific `Brev`/`ByggerPaa` stay.
- `src/components/GapAnalyseFane.tsx` -- `Belegg`, `Feil` (shared).
- `src/components/Verktoylinje.tsx:36` `DELER` -- add `cv` (title, copy text).
- `src/components/Resultat.tsx` -- third tab and panel, background alert per part, «· redigert», spinner.
- `src/lib/okt/brevFlagg.ts` -- add `CV_FOR_EGEN_CV`.
- Tests that list tabs (`getAllByRole("tab")`) and `startTilstand.resultatdeler` need updating.

## Tasks & Acceptance

**Execution:**
- [x] `src/lib/kontrakt/cv.ts`, `src/lib/llm/demo-svar/cv.json` + test -- shapes, limits, 3–5 concrete demo suggestions quoting `cv.txt` verbatim, none adding anything new -- FR-16, AD-14
- [x] `src/lib/llm/*` -- port method, mock, throwing real adapters -- AD-3
- [x] `src/lib/pipeline/generer.ts` + test -- `kjorCv` with belegg control and own-CV rejection -- FR-16, AD-14
- [x] `src/lib/okt/*` + tests -- generalised gap-dependent parts, `cv` state, edit action, messages -- AD-6, FR-18–20, UX-DR23
- [x] `src/components/CvFane.tsx` (new), `BrevFane.tsx`, `Verktoylinje.tsx`, `Resultat.tsx`, `brevFlagg.ts` + tests -- tab, cards, toolbar, banner, background alert, flag -- FR-16, UX-DR11, UX-DR17, UX-DR21

**Acceptance Criteria:**
- Given `npm run lint`, `typecheck`, `test`, `build` (Vitest from an uppercase `C:\…` path), then all are green.
- Given the letter tab, when the I/O scenarios of story 3.3 are repeated, then they behave as before.

## Implementation Notes

- `LlmKlient.foreslaCvForbedringer` is optional (`?`) until part B: Kevin's testsett files (`scripts/kjor-testsett.ts`, `scripts/testsett/*.test.ts`) build `LlmKlient` objects directly and may not be changed here. Mock, Mistral and OpenAI all implement it; the pipeline treats a missing method like a throwing adapter (`llm_feil`). Part B should make it required and update those files.
- Gap-dependent parts are generalised as `GAP_AVHENGIGE = ["brev", "cv"]` in `lib/okt/tilstand.ts`. Actions `brevBestilt`/`brevVenterPaaGap` became `delBestilt`/`venterPaaGap` with `resultatdel`, `brevErUtdatert` became `erUtdatert(tilstand, del)`; existing tests were updated mechanically. Shared tab UI lives in `components/GapAvhengigFane.tsx`.
- Copy format: per suggestion three lines «Gjelder: …», «Forslag: …», «Hvorfor: …», suggestions separated by a blank line. Zero suggestions copies the empty-state text.

## Spec Change Log

## Review Triage Log

| # | Source | Location | Finding | Verdict | Evidence | Route |
|---|--------|----------|---------|---------|----------|-------|
| 1 | blind | `tilstand.ts`, `OktProvider.tsx` | «Depends on gap» decided four ways | medium | Confirmed: `GAP_AVHENGIGE`, `del !== "gap"` twice and `erGapAvhengig`; ATS (4.2) would drift | patch |
| 2 | blind | `Resultat.tsx` | Tab flag chosen by a brev/else ternary | medium | Confirmed: ATS would get the CV flag silently | patch (flag per tab entry) |
| 3 | blind | `brevFlagg.ts`, `kjorCv` | `CV_FOR_EGEN_CV` alone does not enable own CV | low | Confirmed: the pipeline rejects non-demo requests | patch (comment) |
| 4 | blind | `deferred-work.md` | Part B entry omits the pipeline rejection, the required port method and the testsett files | low | Confirmed; this run's own entry | patch |
| 5 | blind | `CvFane.test.tsx` | Two tests named `SM-2:` | low | Confirmed against the spec's naming rule | patch |
| 6 | blind + edge | `kjorCv` | Duplicate suggestions returned twice | low | Exact duplicates are a defect; two different suggestions on one line are allowed | patch (exact duplicates) |
| 7 | blind | `CvFane.tsx` | Three accessible-name patterns on one card | low | Confirmed | patch |
| 8 | blind | `kontrakt/cv.ts` | Result shape `cvForslag` without limits | low | Confirmed; `soknadsbrev` reuses its limits | patch |
| 9 | blind | `cv.json` | Suggestion 2's «hvorfor» promises the ad's word first, but the rewrite does not lead with it | low | Confirmed against `annonse.txt` | patch |
| 10 | verification-gap | `CvFane.test.tsx` | Removed line never tested alongside cards | medium | Filed with evidence | patch |
| 11 | blind | `route.test.ts` | No `cv` case through the route | low | Confirmed; direct mirror of the brev cases | patch |
| 12 | blind | spec vs sprint status | `in-review` vs `in-progress` | false | Step 5 sets the sprint status to `review` | reject |
| 13 | blind | pipeline | Client without `foreslaCvForbedringer` → `llm_feil` untested | low | Unreachable from the app: only the demo passes, and the mock has the method | reject |
| 14 | blind | `llm.test.ts` | «Adds nothing new» test checks a fixed phrase list | low | The demo file is static and was checked by hand against `cv.txt`; part B measures with the fasit | reject |
| 15 | blind | `Resultat.tsx` | Two simultaneous background alerts untested | low | Rare; each alert is tested alone and they render in a plain list | reject |
| 16 | edge | `cvTekst.ts` | Copy keeps empty fields and inner newlines from edits | low | The copy reflects what the user typed; adding normalisation adds branches for a rare case | reject |

## Verification

**Commands:**
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` -- expected: all green

**Manual checks:**
- Preview: *Prøv med eksempel* → CV-forbedringer → edit a card, *Kopier*, *Generer på nytt* (dialog); gap *Generer på nytt* → banner; light/dark, mobile width. Own CV shows no CV tab.
