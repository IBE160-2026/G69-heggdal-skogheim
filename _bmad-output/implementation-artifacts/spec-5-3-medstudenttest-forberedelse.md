---
title: 'Story 5.3, part A: README update and materials for the fellow-student test (SM-6) and the manual checks'
type: 'chore'
created: '2026-12-05'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Story 5.3 needs a fellow student outside the group to clone the repo and start the app in demo mode from the README alone (SM-6, NFR-7, FR-23 to FR-26). It also needs final manual browser checks for the rows still marked «venter» in `verifisering-sm-9.md` (FR-1, FR-3 to FR-5, FR-13, FR-18 to FR-21). There is no test plan or result form for this yet. The README also lacks two things: the note that `gpt-4.1-mini` shuts down 2027-01-14, and the 2026-12-05 correct-course in the list of change proposals.

**Approach:** Documentation only, with no code changes and no paid calls.
- **README:**
  - Add a short note that own-CV analysis works until 2027-01-14, and that *Prøv med eksempel* always works because it uses stored answers. Link to `kjente-svakheter-2-4.md` §10.
  - Add the 2026-12-05 proposal to the table.
- **New `medstudenttest-5-3-testopplegg.md`:** the plan for the SM-6 test, modelled on `brukertest-2-8-testopplegg.md` but for the clone-and-run test without an API key. It covers:
  - who counts as a fellow student
  - an invitation message
  - steps that follow the README literally on the student's own machine
  - what to observe
  - privacy rules: nothing personal in the repo, and the student's CV stays in their own browser because demo mode sends nothing
- **New `medstudenttest-5-3-resultater.md`:** the result form.
  - SM-6 part: version or commit, each step passed or failed, where the student got stuck, and README fixes.
  - Manual browser checklist for the remaining «venter» rows. Sondre or Kevin runs it on the production app, using only the demo example and fictive test data.
  - An optional observation question on whether «Mangler» is understood (retro epic 2, P6). It does not decide SM-6.

Filling in the results and setting the final status in `verifisering-sm-9.md` is part B, after the test.

</frozen-after-approval>

## Implementation Notes

- Language in all new files and the README is Norwegian bokmål, like the existing project documents.
- SM-10 is not repeated (story 2.8). The test does not need the production model or any analyses.
- Demo mode without a key: *Analyser* with own CV gives `demo_krever_nokkel`, while the control step works (README «Kjøre appen lokalt»). The plan must say this, so the student does not read it as a bug.
- The manual checklist uses `https://g69-cv-assistent.vercel.app`, *Prøv med eksempel* and `testdata/`. It needs no real CV and no paid calls, except FR-1 file upload, which only reads the file in the browser.
- One note above the table in `verifisering-sm-9.md` points the 5.3 rows to the plan and the form (after review: not a link per cell). Statuses stay «venter» until part B.
- **Result:** README note on the model shutdown (gap analysis only, error after the date) and the 2026-12-05 proposal row; `medstudenttest-5-3-testopplegg.md` and `medstudenttest-5-3-resultater.md` are new; one note above the table in `verifisering-sm-9.md` points to them. The NFR-4 row is set to bestått from the 5.1 verification (2 s and 4.5 MB were measured there but not carried over). `epic-5-context.md` was recompiled because the planning artifacts were newer. 5.3 stays `in-progress` in sprint-status, not `review`, because part B (the test itself and the final table) is still to come.
- No code changed, so tests, lint and build were not rerun.

## Review Triage Log

| # | Finding | Verdict | Route |
|---|---------|---------|-------|
| 1 | Browser checklist on production can trigger paid calls (FR-1, FR-3, FR-5 after upload or edit) | medium (real: only the unchanged demo example is mocked, `generer.ts` `erDemoeksempel`) | patch: explicit stop rule, never *Analyser* or *Generer på nytt* after upload or edit |
| 2 | SM-6 pass rule unclear when help was given | medium (real) | patch: rule locked before the test; help on README content needs a retest with M2 |
| 3 | Screenshot retake dropped | low (real) | patch: line in the result form |
| 4 | NFR-4 2 s and 4.5 MB not verified | low (real gap in the table; both are in the 5.1 verification) | patch: NFR-4 row bestått with source. NFR-5 «med forbehold» noted as open for part B |
| 5 | Published address not checked | low (real) | patch: row in Del 1 |
| 6 | Test could run on an older main | low (real) | patch: part A must be merged first |
| 7 | `git grep` check narrower than the rules | low (real) | patch: `-F --untracked`, commit messages, PR text |
| 8 | No deadline or fallback | medium (real, 10 days left) | patch: test by 2026-12-12, else ikke bestått with reason |
| 9 | FR-19 and FR-21 dialogs unchecked | low (real, AlertDialog in `Verktoylinje.tsx`, UX-DR24 in `CvPanel.tsx`) | patch |
| 10 | FR-18 pass condition vague | low (real) | patch: no edit fields for the locked parts |
| 11 | Same link pasted into 14 cells | low (real) | patch: one note above the table |
| 12 | Epic context dropped older constraints | low | reject: generated file, regenerable; the dropped items are settled in 5.2 (`kontroll-5-2.md`) |
| 13 | README note implies full analysis until the date | low (real) | patch: gap analysis only, error afterwards |
