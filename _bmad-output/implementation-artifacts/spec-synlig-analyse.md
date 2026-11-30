---
title: 'Én regel for synlig analyse og «redigert» (tiltak 1 og 2 fra retrospektiven for epic 2)'
type: 'refactor'
created: '2026-11-30'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
baseline_commit: 'b327e70182cdd1976353bf3529d6a6b3f3cc928c'
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Regelen for hvilken analyse som vises, og om den er redigert, er skrevet for hånd på fire steder med litt ulike vilkår: `Resultat.tsx`, `GapAnalyseFane.tsx`, `GapVerktoylinje.tsx` og `medRedigering` i `tilstand.ts` (A1 i `epic-2-retro-2026-11-30.md`). Epic 3 legger til søknadsbrevet, og da vil kopiene drive fra hverandre. I tillegg tester ingen at *Kopier* og *Generer på nytt* ikke gjør noe mens en redigert analyse genereres på nytt (R1).

**Approach:** To rene funksjoner i `tilstand.ts`, `synligAnalyse(del)` og `visesRedigert(del)`, som er generiske over resultatdelen. De fire stedene bruker dem. `redigerteFaner` teller fortsatt redigeringer som er skjult under en ny generering, fordi *Analyser* da ville forkastet dem. Avviket står forklart ved funksjonen. Oppførselen er ellers uendret. Testen for R1 legges til.

</frozen-after-approval>

## Implementation Notes

- `tilstand.ts`: `genererer(del)`, `synligResultat(del)` og `visesRedigert(del)`, generiske over resultatdelen. Funksjonen heter `synligResultat`, ikke `synligAnalyse` som i Intent, fordi den også skal brukes for søknadsbrevet i epic 3 (funn 8 i gjennomgangen). `genererer` ble lagt til etter gjennomgangen, så også skjelettet og spinneren følger regelen.
- Brukes i `Resultat.tsx` (toppfelt, «· redigert», spinner, `aria-busy`), `GapAnalyseFane.tsx` (skjelett og synlig analyse), `GapVerktoylinje.tsx` (`opptatt`, `erRedigert`) og `medRedigering`. `redigerteFaner` er uendret med vilje og har en kommentar som forklarer avviket.
- Oppførselen er uendret. Den eneste forskjellen er at `erRedigert` i verktøylinjen nå er `false` under en generering. Det har ingen virkning, fordi `opptatt` stopper begge knappene først.
- Tester: R1 (knappene under en ny generering av en redigert analyse), enhetstester for de tre funksjonene (også når første generering feilet), og at en redigering avvises under en ny generering.
- Lint, typecheck, 1000 tester og build er grønne, kjørt fra `C:\`.

## Review Triage Log

| # | Finding | Verdict | Evidence | Route |
|---|---------|---------|----------|-------|
| 1 | `genererer` still hand-written in `Resultat.tsx` and the `GapAnalyseFane` guard | medium | Confirmed: the same drift A1 describes | patch (`genererer(del)`) |
| 2 | No test for editing during a new generation | low | Confirmed; one-line test | patch |
| 3 | Unit tests never use `generert: null` | low | Confirmed; assertion added | patch |
| 4 | Name `synligAnalyse` does not fit the cover letter | low | Direct rename before epic 3 uses it | patch (`synligResultat`) |
| 5 | Comments claim more than is true and name only UX-DR10 | low | Updated together with 1 | patch |
| 6 | Spec and retro disagree on `redigerteFaner` | low | The deliberate difference is explained at `redigerteFaner` and here | reject |
| 7 | Spec incomplete | false | Filled now | reject |
| 8 | R1 test misses `venter`, focus and a positive `feil` case | low | `venter` has no analysis; the `feil` + edit dialog is covered in `GapVerktoylinje.test.tsx` (the test with `status: "feil"`) | reject |

