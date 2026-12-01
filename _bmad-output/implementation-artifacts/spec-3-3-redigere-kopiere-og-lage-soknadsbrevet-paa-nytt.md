---
title: 'Story 3.3: Redigere, kopiere og lage søknadsbrevet på nytt'
type: 'feature'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'ea6d5534f6c073a9617dd8e9116e118aa3119e0f'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-3-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The letter tab (3.1/3.2) is read-only: the user cannot edit, copy or regenerate the letter, is not told when the letter is based on an older gap analysis, and a letter failure while another tab is open is never announced. *Prøv igjen* in the letter tab does nothing while gap regenerates (deferred-work, 3.1). The run id and `gapVersjon` share one counter, and stale answers are only kept out by `AbortController` (retro R7).

**Approach:** Reuse the gap toolbar pattern for the letter: editable `textarea` writing `redigert`, *Kopier*, *Generer på nytt* with the «Lage nytt søknadsbrev?» dialog, «· redigert» on the tab, the outdated banner and the live/alert messages from EXPERIENCE.md. A letter (re)start while gap is generating puts the letter back to waiting. Give runs and requests their own counters so `gjelder` alone rejects stale answers.

## Boundaries & Constraints

**Always:**
- The letter grunnlag is always built from gap `generert`, never `redigert` (FR-18). Editing the letter never changes the gap tab or `treffprosent`.
- *Kopier* copies `redigert ?? generert` letter text only (no *Bygger på*). Word count and «Fyll inn før du sender» follow the edited text. *Bygger på* is locked.
- Visibility and «redigert» use `genererer`/`synligResultat`/`visesRedigert` from `tilstand.ts` (retro A1); no hand-written copies.
- Demo runs regenerate via the mock (stored letter), no model call (FR-24).
- UI text exactly as EXPERIENCE.md / epic-3-context.md (du-form, no exclamation marks). Test names start with FR- or UX-DR.
- Both toolbar buttons `aria-disabled` (not `disabled`) while the letter generates; focus returns to the trigger after the dialog.

**Never:**
- No prompt, contract, API or pipeline changes; no new dependencies; no browser storage.
- No regeneration of the letter triggered automatically by a gap regeneration (only the banner).

**Decision (Sondre, 2026-12-01):** the background letter error is a visible destructive `Alert` above the tabs (with `role="alert"`), shown only while the letter tab is not selected and the letter status is `feil`; it disappears when the letter tab is opened. The spec is kept as one PR (about 2 100 tokens) including R7 and the two deferred 3.1 items.
- No changes to Kevin's 3.2 measurement files (`scripts/testsett*`, `lib/llm/prompter/`).

## I/O & Edge-Case Matrix

| Scenario | State | Expected |
|----------|-------|----------|
| Edit | letter `ferdig` | `redigert` updated per keystroke; tab shows «Søknadsbrev · redigert»; gap untouched |
| Edit while generating | letter `genererer` | textarea not shown (skeleton); edit action ignored |
| Regenerate, unedited | letter `ferdig`, gap `ferdig` | no dialog; one new request with latest gap `generert` |
| Regenerate, edited | as above + `redigert` | dialog «Lage nytt søknadsbrev?»; *Lag ny* → request; *Avbryt* → nothing, focus back |
| (Re)start while gap generates | letter `feil` or `ferdig`, gap `genererer` | letter → `venter`, shows «Venter på gap-analysen …», starts when gap is done |
| Gap regenerated | letter shown, gap `ferdig` with higher `gapVersjon` | banner «Basert på forrige analyse.» + *Generer på nytt*; live region adds «Søknadsbrevet er basert på forrige analyse.» |
| Letter fails in background | letter tab not selected | `role="alert"` «Søknadsbrevet kunne ikke lages. Åpne fanen for å prøve igjen.» |
| Stale answer | answer for an older request of the same part | ignored by `gjelder`, even without abort |

</frozen-after-approval>

## Code Map

- `src/lib/okt/tilstand.ts`:
  - `medKjoring` l.265 `id: gapVersjon + 1` (R7) → own `kjoringTeller` in `innhold`, kept by `nyAnalyseBekreftet` (l.518) like `gapVersjon`.
  - `ResultatdelTilstand` l.41: add a request number; `gjelder` l.331 compares it. Set in `genereringStartet` l.533.
  - `genereringFerdig` gap branch l.578: append the «basert på forrige» text when a shown letter has a lower `gapVersjon`.
  - New actions: `brevRedigert { tekst }` (pattern `medRedigering` l.386) and one to put the letter back to `venter`.
  - `redigerteFaner` l.647 already includes `brev`.
- `src/lib/okt/OktProvider.tsx:72-116` -- `startGenerering`; l.79 returns silently for brev when gap is not `ferdig` (the deferred bug). The provider effect l.143 already auto-starts a `venter` letter. A request counter can live in a `useRef` and travel in `merke`.
- `src/components/GapVerktoylinje.tsx` -- toolbar to generalise (copy function, dialog title, part). Keep `GapVerktoylinje.test.tsx` green.
- `src/components/BrevFane.tsx` -- `Brev` l.93 (readOnly textarea), `ventetilstand` l.39, `Feil` with `medForrige={false}` l.164 (becomes `medForrige={synlig !== null}` as in gap).
- `src/components/GapAnalyseFane.tsx:103` -- shared `Feil`; `provPaaNytt` calls `startGenerering(resultatdel)`.
- `src/components/Resultat.tsx:251-281` -- letter trigger (add «· redigert»), letter panel (add toolbar); background alert lives here (knows `fane`).
- `src/components/ui/alert.tsx` -- `Alert` (has `role="alert"`).
- Tests: `brev-tilstand.test.ts`, `kjoring-tilstand.test.ts`, `redigering-tilstand.test.ts`, `BrevFane.test.tsx`, `Resultat.test.tsx`, `OktProvider.test.tsx`.

## Tasks & Acceptance

**Execution:**
- [x] `src/lib/okt/tilstand.ts` + tests -- R7 counters, `brevRedigert`, back-to-waiting action, outdated announcement -- AD-6, FR-18, FR-19, UX-DR23
- [x] `src/lib/okt/OktProvider.tsx` + test -- request number in `merke`; brev start while gap generates → waiting -- AD-6, deferred 3.1
- [x] `src/components/GapVerktoylinje.tsx` (or new shared `Verktoylinje.tsx`) -- toolbar per part, gap behaviour unchanged -- UX-DR11, UX-DR18
- [x] `src/components/BrevFane.tsx` + test -- editable textarea, toolbar, banner (UX-DR21), `Feil` with previous letter -- FR-18–20
- [x] `src/components/Resultat.tsx` + test -- «· redigert» on letter tab, background alert -- UX-DR10, UX-DR23
- [x] `deferred-work.md`, `sprint-status.yaml` retro item 6 -- mark both 3.1 deferred items and R7 fixed -- traceability

**Acceptance Criteria:**
- Given a finished demo letter, when the user regenerates, then the stored letter is shown again and no model call is made.
- Given an edited letter, when the user presses *Analyser* with changed text, then the existing dialog lists «Søknadsbrev».
- Given `npm run lint`, `typecheck`, `test`, `build` (run from `C:\`), then all are green.

## Implementation Notes

## Spec Change Log

## Review Triage Log

| # | Source | Location | Finding | Verdict | Evidence | Route |
|---|--------|----------|---------|---------|----------|-------|
| 1 | blind + edge + verification-gap | `OktProvider.tsx` effect, `BrevFane.tsx` `ventetilstand` | A letter put back to `venter` stays stuck when the gap regeneration then fails; previous letter, edits and toolbar are hidden | medium | Confirmed: the effect starts a waiting letter only on gap `ferdig`, and `ventetilstand` returns `gapFeilet` for gap `feil` | patch |
| 2 | verification-gap | `OktProvider.test.tsx` | Starting the letter from the previous analysis after a gap failure is untested | medium | Filed with evidence; reverting the guard passes all tests | patch |
| 3 | blind + edge | `tilstand.ts` `brevUtdatert`, `BrevFane.tsx` `brevErUtdatert` | Outdated rule written twice with different conditions; a letter finishing on vN after gap vN+1 is shown with the banner but not announced | medium | Confirmed: the letter `genereringFerdig` branch only announces `BREV_KLART` | patch (one helper in `tilstand.ts`) |
| 4 | blind + edge | `OktProvider.tsx` `gapVersjon` for the letter | A letter built from the previous analysis after a gap failure is stamped with the failed version | low | Real, but harmless: the banner only compares against a later successful gap, which always has a higher version. The comment is wrong | patch (comment only) |
| 5 | blind | `Verktoylinje.tsx`, banner | Two buttons named «Generer på nytt» when the banner shows; `variant` and `children` props unused | low | Confirmed: no caller passes them; the test needs `within(banner)` | patch (`aria-describedby`, remove props) |
| 6 | blind + verification-gap | `Verktoylinje.tsx` `onCloseAutoFocus` | Focus fallback after the dialog from the banner is untested | low | Filed with evidence | patch |
| 7 | blind | `kjoring-tilstand.test.ts`, `redigering-tilstand.test.ts` | Test helpers set `foresporsel` from `gapVersjon`, re-pairing the counters | low | Confirmed; direct correction | patch |
| 8 | blind | `Resultat.tsx` background alert | Shown again on each tab switch, also for a failure seen in the letter tab | low | Follows Sondre's decision in the frozen block literally | reject |
| 9 | blind | background alert text | «Åpne fanen for å prøve igjen» while a previous letter hides *Prøv igjen* | low | Text is fixed by EXPERIENCE.md l.183; *Generer på nytt* in the tab does the same | reject |
| 10 | blind | `Verktoylinje.tsx` `setTimeout(fokusEtterpa)` | Timer never cleared | false | After unmount the refs point to detached nodes; `focus()` on them does nothing | reject |
| 11 | blind | letter copy | No test for a failed copy of the letter | low | The copy code is shared and its failure paths are tested via `GapVerktoylinje.test.tsx` | reject |
| 12 | blind | `medBrevRedigering` | «· redigert» stays after an edit is typed back | low | Same as retro R10 (accepted) | reject |
| 13 | blind | `OktProvider.tsx` request counter in `useRef` | Counter restarts on mount | false | The provider mounts once per session; no request can be in flight before mount | reject |
| 14 | blind | spec | Decision inside the Never list; «about 2 100 tokens»; AC «run from `C:\`»; `Resultat.test.tsx` named but tests are in `BrevFane.test.tsx` | low | Fix edits this build's spec | reject |
| 15 | blind | status | Spec `in-review` vs sprint `in-progress` | false | Step 5 sets the sprint status to `review` | reject |
| 16 | blind | `deferred-work.md` | New status lines in Norwegian | false | Existing `status:` lines in the file are Norwegian (for example story 2.3) | reject |

## Design Notes

When the letter tab starts a letter (*Prøv igjen*, *Generer på nytt*, banner): gap `ferdig` → `startGenerering("brev")`; gap `venter`/`genererer` → letter to `venter` (existing auto-start). Gap `feil` without analysis keeps the existing «Prøv gap-analysen på nytt først.» view. The banner shows only when gap is `ferdig` and its `gapVersjon` is higher than the letter's, so a failed gap regeneration does not mark the letter outdated.

## Verification

**Commands:**
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` -- expected: all green

**Manual checks:**
- Preview: *Prøv med eksempel* → Søknadsbrev → edit, *Kopier*, *Generer på nytt* (dialog), then gap *Generer på nytt* → banner; light/dark, mobile width.
