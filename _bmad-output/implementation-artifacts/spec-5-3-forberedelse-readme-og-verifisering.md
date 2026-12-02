---
title: 'Forberedelse til story 5.3: README og verifiseringstabellen (SM-9)'
type: 'chore'
created: '2026-12-02'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
baseline_commit: 'd1c675c644d45570c2b7e79d892203c65f98ad4f'
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Story 5.3 needs a README a fellow student can follow without help (SM-6) and a per-requirement verification record (SM-9), but the README still describes the app as of epic 2 (letter and CV improvements «come in epic 3 and 4», «ca. 900» tests, testsett for gap only) and no verification table exists. Both can be prepared now; the final checks run on the final version.

**Approach:** Update the README to what exists on main: all four tabs for *Prøv med eksempel*; for own CV in v1 only the gap analysis is shown while the letter (SM-2 not met, story 5.4) and CV/ATS suggestions (measurement in progress) are off behind flags; current test count; testsett `--del gap|brev|cv|ats`. Keep the start to three commands after `cd` (`git clone`, `npm ci`, `npm run dev`). Add `verifisering-sm-9.md` in implementation-artifacts: one row per FR-1–FR-27 and NFR-1–NFR-10 with the method from PRD §8, current evidence (tests whose names carry the ID, stories, measurements), and a status of «bestått», «ikke bestått», «kuttet» or «venter (5.3)» where only the final-version check can decide. No code changes.

</frozen-after-approval>

## Implementation Notes

- README: alle fire fanene for eksempelet, «Hva egen CV får i v1», ca. 1500 tester, `--del gap|brev|cv|ats`, lenke til `verifisering-sm-9.md` og endringsforslaget 2026-12-01. Startkommandoene er `git clone`, `npm ci` og `npm run dev`, med `cd` inn i mappen (tolkningen av «høyst tre kommandoer» i SM-6; prøves i medstudenttesten).
- `verifisering-sm-9.md`: én rad per FR og NFR, med telle-kommandoen dokumentert. «venter» er bare en arbeidsstatus før den endelige kontrollen i 5.3.
- Skjermbildene i README-en viser fortsatt bare gap-analysen. Nye tas på den endelige versjonen i 5.3 (åpent punkt i sesjonsloggen).

## Review Triage Log

| # | Finding | Verdict | Route |
|---|---------|---------|-------|
| 1 | Command count worded inconsistently | low | patch |
| 2 | Intro claims the app never invents | medium | patch (softened, link to known weaknesses) |
| 3 | FR-16 «venter» although round 1 failed | medium | patch |
| 4 | CV figures without a source | low | patch (session log 960, coming `vurdering-4-1-cv.md`) |
| 5 | Status values wider than the 5.3 AC | low | patch («venter» marked as working status; «kuttet» definition) |
| 6 | FR-14/15 only partly cut | low | patch |
| 7 | FR-27 mixed status, no test count | low | patch |
| 8 | No link to the table or the 2026-12-01 proposal | low | patch |
| 9 | Screenshots show only gap | low | defer to 5.3 (final version) |
| 10 | Spec incomplete; counting method undocumented | low | patch |
| 11 | Cost units mixed in NFR-3 | low | patch |
