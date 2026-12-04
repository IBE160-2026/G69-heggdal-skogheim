---
title: 'Retro epic 3–4, action 1: server-side block for the cover letter with own CV'
type: 'bugfix'
created: '2026-12-04'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The cover letter for own CV is off in v1 (`BREV_FOR_EGEN_CV = false`, correct-course 2026-12-01), but only the UI respects the flag. `kjorBrev` in `src/lib/pipeline/generer.ts` has no block, so a direct `POST /api/generer/brev` with own CV in production still calls the model and returns a letter that failed SM-2. The CV and ATS routes already reject own CV on the server (retro epic 3–4, finding F1).

**Approach:** Decided by Sondre 2026-12-04 (retro action 1, a separate fix after the retro):
- Give the letter the same server-side block as `cv` and `ats`. With the flag off, own CV is rejected with `ugyldig_inndata` before the rate limit, in both modes. The demo example always passes.
- Only the local test set can override the block (`egenCvFor`, `--del brev`), so Kevin can still measure the letter in story 5.4. The API route never sends it.
- Move `BREV_FOR_EGEN_CV` to `src/lib/kontrakt/egenCvFlagg.ts` next to the other two flags (the pipeline may not import `lib/okt`, AD-2). `lib/okt/brevFlagg.ts` re-exports it for the tabs.
- Do not touch prompts, test data, or Kevin's 5.1 files.

</frozen-after-approval>

## Implementation Notes

- **Flag:**
  - `BREV_FOR_EGEN_CV` moves to `src/lib/kontrakt/egenCvFlagg.ts`, with the same comment as now.
  - `src/lib/okt/brevFlagg.ts` keeps only the re-export of all three flags. The UI tests mock `@/lib/okt/brevFlagg` and keep working.
- **Pipeline (`src/lib/pipeline/generer.ts`):**
  - A new type `EgenCvDel = "brev" | "cv" | "ats"` is used for the block and for `GenererValg.egenCvFor`. `ForslagDel` stays for `forslagFraAdapter`.
  - `kjorBrev` checks the block after `lesInndata` and the `gap` check, before `velgKlient`. Rejection therefore happens before the rate limit and before `demo_krever_nokkel`, as for `cv`.
  - The demo example always passes.
  - `OVERSTYRBARE` is removed (it would have listed all three parts). A shared helper `slippesForbiSperren` checks the demo example, the flag, and `kontekst.egenCvFor.includes(del)`. `egenCvFor` is typed `EgenCvDel[]`, and the route never sends it (locked in `route.test.ts`).
- **Test set (`scripts/kjor-testsett.ts`):** `--del brev` sends `egenCvFor: ["brev"]` for the letter calls only, not for gap. This is one added line next to the existing `cv` and `ats` lines, and the comment above `kjorTestsett` is updated. Kevin's 5.1 branch changes other hunks of this file (`testdata` and the checklist), about 10 lines away, so a 3-way merge is expected to be clean.
- **Tests:**
  - `generer.test.ts`: the hoisted flag mock gets `BREV_FOR_EGEN_CV`. Existing own-CV letter tests turn the flag on. New tests cover:
    - flag off: own CV gives 400 `ugyldig_inndata` in both modes, with no adapter call and the rate limit untouched
    - flag off: the demo example still works
    - `egenCvFor: ["brev"]` lets own CV through
    - `egenCvFor: ["cv"]` does not let a letter through
  - `route.test.ts`: the existing `it.each(["cv", "ats"])` rejection test also covers `brev`.
  - `kjor.test.ts`: with `--del brev`, the letter calls carry `egenCvFor: ["brev"]` and gap carries none.
- **No change in what users see:** the tab is already hidden for own CV, and the demo is unchanged. Production behaviour changes only for direct API calls with own CV.
- After merge, set the retro action `epic-4-retro-item-8-sperre-på-serveren-for-søknadsbrevet-med` to `done` with `sprint_status.py --set-action-status` (Sondre confirms).
- **Result:** Vitest 1548, tsc and eslint are green (run from `C:`). A test merge with `origin/story-5.1-testsett-endelig-versjon` (`git merge-tree`) is clean.
- **After review:**
  - `kjorBrev` step 3 comment and the `kjorTestsett` comment are reworded.
  - The route test body sends `egenCvFor: ["brev", "cv", "ats"]`.
  - `kjor.test.ts` mocks the flags to `false`.
  - The rate-limit loop is commented.
  - The UI test comments point to `egenCvFlagg.ts` and story 5.4.
  - The kjørebok update for `--del brev` is deferred (Kevin's file, which is open on his 5.1 branch).

## Review Triage Log

| # | Finding | Verdict | Route |
|---|---------|---------|-------|
| 1 | Spec names the wrong retro action id (`item-1`, real id is `item-8`) | low (real, sprint-status.yaml:129) | patch |
| 2 | Spec says `OVERSTYRBARE` gets brev, but the code removed it | low (real) | patch (note updated). The dropped allowlist is not a gap: `egenCvFor` is typed and only the test set sends it |
| 3 | Spec lacks AC, verification and change log | false | Oneshot specs keep only Intent and Implementation Notes (step-02) |
| 4 | Route test for brev never sends `egenCvFor: ["brev"]` in the body | low (real) | patch |
| 5 | `kjorBrev` step 3 comment implies own CV reaches `demo_krever_nokkel` | low (real) | patch |
| 6 | `kjor.test.ts` relies on the real flag being false | low (real, silent once 5.4 flips it) | patch (flags mocked) |
| 7 | Kjørebok still says only cv and ats override the block | low (real) | defer (Kevin's file, changed on his open 5.1 branch). Not written to `deferred-work.md`, because his branch also appends there and the merge would conflict; it is raised with Kevin in the PR instead |
| 8 | `kjorTestsett` comment reads as contradictory | low (real) | patch |
| 9 | Older letter tests run with the flag on; no flag-off order tests | false | They test the flow behind the flag (5.4). With the flag off, a missing `gap` and `demo: true` both give `ugyldig_inndata` from checks earlier than or equal to the block; the flag-off tests cover both modes |
| 10 | Rate-limit loop intent not explained | low (real) | patch (comment) |
| 11 | UI test comments point to `brevFlagg.ts` and story 3.2 | low (real) | patch |
