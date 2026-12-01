---
title: 'Story 4.2 del A: ATS-forslag for demoeksempelet, med nøkkelordregelen i kode'
type: 'feature'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '0f0e1aa08e4b38a46121fe9e4b41179ee1753271'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-4-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-4-1-cv-forbedringer-demo.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The *ATS-forslag* tab (FR-17) does not exist, and nothing in code stops a suggestion from adding a keyword the CV does not support. Sondre split story 4.2 on 2026-12-01 like 4.1: part A (this spec) is the full tab for the demo example plus the keyword rule in code; part B (prompt, adapters, paid measurement) is in `deferred-work.md`.

**Approach:** Add `ats` as a third gap-dependent part on top of the shared machinery from 4.1 part A (`GAP_AVHENGIGE`, `GapAvhengigFane`, `Verktoylinje`, flag per tab), with its own contract, `ats.json`, `kjorAts` and an `AtsFane` that reuses the suggestion card. The pipeline enforces FR-17's keyword rule.

## Boundaries & Constraints

**Always:**
- Raw answer: `{ forslag: { type: "overskrift" | "linje" | "nokkelord", gjelder, nokkelord: string | null, forslag, hvorfor }[] }`. API result `{ forslag, fjernetForslag }`, limits like `CV_GRENSER`.
- Pipeline rules (after `kontrollertGrunnlag`), each failing suggestion removed and counted in `fjernetForslag`, never returned:
  1. `type` `overskrift` or `linje`: `gjelder` must pass `kontrollerBelegg` against the canonical CV text.
  2. Keyword rule (FR-17): the keyword a suggestion introduces is `nokkelord` (for `type: "nokkelord"` it must be non-null and is shown as «Gjelder»). If it is not found in the CV text (same matching as `finnNokkelord`), it is allowed only when it matches a grunnlag `nokkelord` (same normalisation) whose `kravIndeks` points to a krav that is `oppfylt` or `delvis` after `kontrollerKrav`. `kravIndeks: null`, a `mangler` krav, or a keyword not in the grunnlag → removed.
  2b. **Decision (Sondre, 2026-12-01, after review):** the keyword rule also covers the `forslag` text. Any grunnlag `nokkelord` that occurs in `forslag` (same word matching as `finnNokkelord`, applied to the `forslag` text) and is not allowed by rule 2 removes the suggestion, counted in `fjernetForslag`, whatever the model put in the `nokkelord` field.
  3. Exact duplicates are dropped (not counted), as in `kjorCv`.
- Non-demo requests rejected with `ugyldig_inndata` before `velgKlient`; real adapters' `foreslaAts` throws; the port method is optional like `foreslaCvForbedringer`.
- `ATS_FOR_EGEN_CV = false` in `brevFlagg.ts`, with a `GAP_FANER` entry. `forslagRedigert` gets a `resultatdel` (`cv` | `ats`).
- «Gjelder» on an ATS card is the locked heading, line or keyword in bold text (not a quote). «Forslag» and «Hvorfor» are labelled textareas with the 4.1 accessible-name pattern.
- Texts: tab «ATS-forslag»; «Lager ATS-forslag …»; «Ingen ATS-forslag for denne annonsen.»; dialog «Lage nye ATS-forslag?»; live «ATS-forslag er klare.» / «ATS-forslag er basert på forrige analyse.»; background «ATS-forslag kunne ikke lages. Åpne fanen for å prøve igjen.»; removed line «1 forslag ble fjernet fordi det ikke hadde dekning i CV-en.» / «N forslag ble fjernet fordi de ikke hadde dekning i CV-en.»; copy per suggestion «Gjelder: …», «Forslag: …», «Hvorfor: …».
- `ats.json` (par 1): 3–5 concrete suggestions naming a real heading, line or keyword (e.g. a heading from `cv.txt`), never generic advice like «Optimaliser for ATS», adding nothing new; all pass the rules above.
- Letter and CV tabs unchanged; tests named FR- or UX-DR.

**Never:** no prompt, real model call or testsett change (part B); no new dependencies; no per-part copies of the shared rules.

## I/O & Edge-Case Matrix

| Scenario | Input | Expected |
|----------|-------|----------|
| Demo | gap `ferdig`, open tab | «Lager ATS-forslag …», cards from `ats.json`, «ATS-forslag er klare.» |
| Keyword to a `mangler` krav | `nokkelord` not in CV, krav `mangler` | removed, counted |
| Keyword with `kravIndeks: null` | not in CV | removed, counted |
| Keyword to an `oppfylt`/`delvis` krav | not in CV | kept |
| Keyword already in CV | any `kravIndeks` | kept |
| Krav downgraded by `kontrollerKrav` | grunnlag says `oppfylt`, belegg not in CV | keyword removed |
| Heading not in CV | `type: "overskrift"`, `gjelder` missing | removed, counted |
| Zero suggestions | all removed | «Ingen ATS-forslag …» plus the removed line |
| Own CV | ekte mode | no tab; API 400 `ugyldig_inndata`, rate limit untouched |
| Edit / regenerate / outdated | as CV-forbedringer in 4.1 | same behaviour, ATS texts |

</frozen-after-approval>

## Code Map

- `src/lib/kontrakt/cv.ts` -- pattern for new `kontrakt/ats.ts`; `gap.ts` `GapGrunnlag`, `fjernetForslag`.
- `src/lib/kjerne/treffprosent.ts:14` `finnNokkelord`, `ord` -- keyword matching to reuse; put the FR-17 rule as a pure function in `lib/kjerne` with unit tests for every keyword row of the matrix.
- `src/lib/pipeline/generer.ts:242` (`kjor`), `:366` (`kjorCv`), `kontrollertGrunnlag` -- new `kjorAts`.
- `src/lib/llm/klient.ts`, `mock.ts`, `felles.ts`, `openai.ts`, `mistral.ts`; `llm.test.ts`, `adaptere.test.ts` -- `foreslaAts`, `demo-svar/ats.json` and its tests.
- `src/lib/okt/tilstand.ts:84` `GAP_AVHENGIGE`, `:172` `forslagRedigert`, `:214-219` texts; `generer.ts` `SKJEMA`; `OktProvider.tsx`.
- `src/components/CvFane.tsx`, `cvTekst.ts`, `GapAvhengigFane.tsx:31,37` (`LAGER`, `FEILET_I_BAKGRUNNEN`), `Verktoylinje.tsx` `DELER`, `Resultat.tsx:76` `GAP_FANER` -- reuse the card; share it with `AtsFane` instead of copying.
- `src/app/api/generer/[resultatdel]/route.test.ts`, `testhjelp/gap.ts` -- route cases and API mocks.

## Tasks & Acceptance

**Execution:**
- [x] `src/lib/kontrakt/ats.ts`, `src/lib/kjerne/` (keyword rule) + tests -- shapes and FR-17 rule -- FR-17, AD-14
- [x] `src/lib/llm/*`, `demo-svar/ats.json` + tests -- port, mock, throwing adapters -- AD-3
- [x] `src/lib/pipeline/generer.ts`, route test + tests -- `kjorAts` -- FR-17
- [x] `src/lib/okt/*` + tests -- `ats` part, `forslagRedigert` with `resultatdel` -- AD-6, FR-18–20
- [x] `src/components/AtsFane.tsx` (new), shared card, `Verktoylinje.tsx`, `Resultat.tsx`, `brevFlagg.ts` + tests -- FR-17, UX-DR11, UX-DR17, UX-DR21

**Acceptance Criteria:**
- Given `npm run lint`, `typecheck`, `test`, `build` (Vitest from an uppercase `C:\…` path), then all are green.

## Implementation Notes

- The FR-17 rule is `nokkelordregel(grunnlag, cvTekst)` in `src/lib/kjerne/nokkelordregel.ts`. It runs `kontrollerKrav` itself, so it holds for an unchecked grunnlag too; on the pipeline's `kontrollertGrunnlag` it changes nothing. Found-in-CV uses `finnNokkelord`; grunnlag matching uses `ord(...).join(" ")` (the FR-12 duplicate key). A keyword with no words is never allowed. It returns `{ nokkelord, tekst }`: `tekst` is rule 2b, which rejects a `forslag` text containing any grunnlag keyword that `nokkelord` would not allow.
- For `type: "nokkelord"` the pipeline sets `gjelder` to the keyword, so the API result, the card and the copy all use `gjelder`. A `nokkelord` suggestion with `nokkelord: null` is removed and counted.
- Steps 1–4 of `kjorCv` and `kjorAts` (input, own-CV rejection, client, `kontrollertGrunnlag`, adapter) are shared in `forslagFraAdapter`; belegg check and exact-duplicate removal are shared helpers. Part B of 4.1 and 4.2 must make the own-CV rejection per part there (noted in `deferred-work.md` and `brevFlagg.ts`).
- The card is shared in `components/Forslagskort.tsx` (`Forslagsliste`, `FORSLAG_SKJELETT`); each tab passes its own «Gjelder» rendering, texts and list name. Copy format is `forslagSomTekst` in `cvTekst.ts`; ATS texts are in `atsTekst.ts`.
- `ats.json` has five suggestions: heading «VERV OG FRIVILLIG ARBEID», two lines, the keyword «kundeorientert» (krav 0, `oppfylt`) and «kontanthåndtering» on a line (krav 2, `oppfylt`). With an empty grunnlag the two keyword suggestions are removed (route test).

## Spec Change Log

## Review Triage Log

| # | Source | Location | Finding | Verdict | Evidence | Route |
|---|--------|----------|---------|---------|----------|-------|
| 1 | blind + edge | `kjorAts`, `nokkelordregel` | Keyword rule only checks the declared `nokkelord`; `forslag` text can add «Tripletex» | high | Confirmed: `nokkelord: null` skips the rule | intent_gap → Sondre decided rule 2b; patch |
| 2 | blind + edge | `kjor` | Unknown parts fall through to `kjorAts` | low | Confirmed; upstream enum guards it today | patch |
| 3 | blind | `llm.test.ts` | Test name claims more than it checks for `linje` items | low | Confirmed | patch |
| 4 | blind | `generer.test.ts` | Hardcoded `kravIndeks: 5` | low | Confirmed | patch |
| 5 | blind | `nokkelordregel.test.ts` | Path relative to the working directory | low | Confirmed | patch |
| 6 | blind | `nokkelordregel` | `kravIndeks` out of range untested | low | Confirmed | patch |
| 7 | blind | `route.test.ts` | Empty-grunnlag case misses the status assert | low | Confirmed | patch |
| 8 | blind | `tilstand.ts` | Stale comment about ATS in 4.2 | low | Confirmed | patch |
| 9 | blind | `Resultat.tsx`, `GapAvhengigFane.tsx` | Comments past the line width | low | Confirmed | patch |
| 10 | blind + edge | `nokkelordregel` | Prefix matching treats «Java» as found via «JavaScript»; short keywords and scattered multi-word keywords | low | Follows the frozen rule «same matching as `finnNokkelord`»; consistent with treffprosent, and Norwegian inflection needs prefixes | reject |
| 11 | edge | `kjorAts` | Short headings (< 4 characters) and mid-line fragments as «overskrift» | low | Follows the frozen rule «must pass `kontrollerBelegg`»; rare in CVs | reject |
| 12 | blind | `kontrakt/ats.ts` | Output schema does not encode the pipeline rules | low | The client reads only `gjelder`, `forslag`, `hvorfor` | reject |
| 13 | blind | card and copy | Type and introduced keyword not shown | low | The `forslag` text names the word to use | reject |
| 14 | blind | shared helpers | `JSON.stringify(Object.values(f))` key, cast in `medForslagRedigering`, generic adapter error | false/low | Zod output has fixed key order and strips extra keys; the cast is internal; the error is only logged as a code | reject |
| 15 | edge | `kontrakt/ats.ts` | `gjelder` limit applies to keyword items whose `gjelder` is replaced | low | A 500-character keyword is not a realistic answer | reject |
| 16 | verification-gap | — | No gaps | — | — | — |

## Verification

**Commands:**
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` -- expected: all green

**Manual checks:**
- Preview: *Prøv med eksempel* → ATS-forslag → edit, *Kopier*, *Generer på nytt*; gap regenerated → banner; light/dark, mobile width. Own CV shows no ATS tab.
