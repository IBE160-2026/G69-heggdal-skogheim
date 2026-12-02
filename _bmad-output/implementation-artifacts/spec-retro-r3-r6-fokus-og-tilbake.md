---
title: 'Retro R3 og R6: fokus etter Prøv med eksempel på resultatsiden, og Tilbake til resultatet med tomt CV-felt'
type: 'bugfix'
created: '2026-12-02'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
baseline_commit: 'ac5e38a2c295a9e4ff075b5d95b36aaf6f2850d2'
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Two items from `epic-2-retro-2026-11-30.md` (action 4, part of story 5.2). R3: *Prøv med eksempel* in an error alert on the result page closes its dialog with `preventDefault` because «the result takes focus», but `Resultat` is already mounted and does not move focus, so focus falls to `body` (UX-DR24). R6: after *Endre CV-tekst*, *Bytt fil* or a failed file read empties the CV field; *Tilbake til resultatet* disappears and *Analyser* is disabled, so the user cannot get back to the result.

**Approach:** R3: after *Bruk eksempelet*, focus goes to the «Resultat» heading (`RESULTAT_ID`) when it exists; on the preparation page the existing mount effect still does it. R6 (Sondre, 2026-12-02): when a run exists, the CV field is empty (after trim) and no file is being read, *Tilbake til resultatet* is shown; pressing it restores `utkast` (CV text and ad) from the run, clears `cvFil`, and shows the result with focus on «Resultat». Any other text change keeps the 2.7 rule (button hidden, «Du har endret teksten …»).

</frozen-after-approval>

## Implementation Notes

- R3: `ProvEksempelKnapp` focuses `RESULTAT_ID` in `onCloseAutoFocus` after *Bruk eksempelet*. The id moved to `src/components/resultatId.ts` to avoid an import cycle (`Resultat` → fanene → `ProvEksempelKnapp`). The extended test in `Resultat.test.tsx` fails without the fix.
- R6: `kanGaaTilbake(tilstand)` in `tilstand.ts` (uendret, or empty CV field with an unchanged ad and no file being read). `tilbakeTilResultatet` restores the CV text from the run and clears `cvFil` and `demoVarsel`. After review the ad must be unchanged, so an edited ad is never discarded; restoring «CV text and ad» from the frozen Approach is then the same as restoring the CV text.
- Retro action 4 is set to `done` in `sprint-status.yaml`.
- Vitest 1423, tsc, eslint and build are green (run from `C:\`).

## Review Triage Log

| # | Finding | Verdict | Evidence | Route |
|---|---------|---------|----------|-------|
| 1 | Empty CV field discards an edited ad | low | Confirmed; the 2.7 rule covers ad edits | patch (ad must be unchanged) |
| 2 | Comments say only *Bytt fil* / failed read | low | Any empty field counts | patch (reworded) |
| 3 | `demoVarsel: null` untested | low | Confirmed | patch (assertion) |
| 4 | Unused re-export of `RESULTAT_ID`; confusing import alias | low | Confirmed | patch |
| 5 | Retro action 4 not marked done | low | Confirmed | patch |
| 6 | No component test through *Bytt fil* / failed read | low | Reducer tests cover both; the UI path is the same button | reject |
| 7 | No announcement when the text is restored | low | The field is visible when the user returns to it | reject |
| 8 | R3 path from the preparation page untested | low | `Resultat`'s mount effect already focuses there; existing tests cover it | reject |
| 9 | Focus by DOM id instead of a callback | low | Same pattern as `CV_FELT_ID` and `VELG_CV_ID` | reject |
| 10 | Spec incomplete | false | Filled at finalize | reject |
