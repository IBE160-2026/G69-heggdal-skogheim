---
title: 'Gruppen Mangler forklarer at CV-en ikke nevner kravet, ikke at brukeren mangler erfaringen'
type: 'feature'
created: '2026-11-30'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '2e99388f67e9ee2c0c4e853fcf6d2adb884c2e87'
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** I brukertesten (T1, 2026-11-20) ble «Mangler» lest som «du mangler erfaringen». Det betyr at CV-teksten ikke dokumenterer kravet (FR-8). Misforståelsen går imot poenget med appen: brukeren skal oppdage erfaring hen har og legge den inn. T2–T4 verken bekrefter eller avkrefter funnet. Sondre bestemte 2026-11-30 (S4 i `beslutningsgrunnlag-2-8-sm-10.md`) å rette det før epic 3 flettes.

**Approach:** En kort, fast forklaring under overskriften til gruppen Mangler i gap-analysen. Kategorinavnet beholdes (EXPERIENCE.md l.56: kategoriene heter alltid Oppfylt, Delvis oppfylt og Mangler).

## Boundaries & Constraints

**Always:**
- Teksten er fast tekst i koden, ikke fra språkmodellen, og står i `gapTekst.ts` sammen med `KATEGORINAVN`.
- Overskriften (`h3` med `id` og `tabIndex={-1}`) er uendret, så lenkene fra oppsummeringen fortsatt gir fokus til den.
- Teksten følger fargene i lys og mørk modus (`text-muted-foreground` eller tilsvarende token, ingen nye farger).
- Kopiert tekst (*Kopier*) er uendret.
- Testnavn starter med FR-8 eller UX-DR.

**Never:**
- Ingen endring i prompten, kategoriene eller kontrakten.
- Ingen tooltip eller ny interaktiv komponent.
- Ingen endring i `tilstand.ts` eller `Resultat.tsx`.

**Beslutning (Sondre, 2026-11-30):** bare under Mangler, med teksten «Står ikke i CV-en. Har du erfaringen, trykk *Endre CV-tekst* og legg den inn.» (*Endre CV-tekst* i kursiv, som i det faste rådet). Oppfylt og Delvis oppfylt får ingen forklaring.

</frozen-after-approval>

## Code Map

- `src/components/GapAnalyseFane.tsx:351-380` -- `Kravgrupper`: `section` med `h3` (`Kategorimerke`) og `ul` med kravkortene. Forklaringen kommer mellom `h3` og `ul`.
- `src/components/gapTekst.ts:3-7` -- `KATEGORINAVN`. Ny konstant for forklaringen her. Fila er `.ts` uten JSX, så kursiven på *Endre CV-tekst* settes i komponenten, slik `FastRaad` i `GapAnalyseFane.tsx` (l.69) gjør.
- `src/components/GapAnalyseFane.test.tsx` -- testene for gruppene.
- `_bmad-output/planning-artifacts/ux-designs/ux-G69-heggdal-skogheim-2026-10-30/EXPERIENCE.md:89` -- raden for kravkort.

## Tasks & Acceptance

**Execution:**
- [x] `src/components/gapTekst.ts` -- konstanten for forklaringen -- FR-8
- [x] `src/components/GapAnalyseFane.tsx` + `GapAnalyseFane.test.tsx` -- forklaringen mellom `h3` og `ul` bare for Mangler, testet med og uten krav i Mangler -- FR-8, UX-DR
- [x] `EXPERIENCE.md` l.89 -- forklaringen nevnes i raden for kravkort, med dato og henvisning til denne spec-en -- sporbarhet

**Acceptance Criteria:**
- Given en gap-analyse med minst ett krav i Mangler, when resultatet vises, then står forklaringen rett under overskriften Mangler.
- Given en gap-analyse uten krav i Mangler, when resultatet vises, then vises ingen forklaring (gruppen vises ikke).
- Given `npm run lint`, `npm run typecheck`, `npm test` og `npm run build`, when de kjøres, then er alle grønne.

## Implementation Notes

- `MANGLER_FORKLARING` i `gapTekst.ts`. `ManglerForklaring` i `GapAnalyseFane.tsx` deler teksten rundt «Endre CV-tekst» og setter den delen i `<em>`, så skjermen og konstanten er like.
- Etter gjennomgangen: forklaringen har `id="mangler-forklaring"`, og Mangler-seksjonen har `aria-describedby`. En test sjekker at kopien ikke tar med forklaringen.
- Lint, typecheck, 995 tester og build er grønne, kjørt fra `C:\`.
- Den manuelle sjekken (lys og mørk modus, mobilbredde) gjøres av Sondre i forhåndsvisningen før fletting.

## Spec Change Log

## Review Triage Log

| # | Source | Location | Finding | Verdict | Evidence | Route |
|---|--------|----------|---------|---------|----------|-------|
| 1 | blind | GapAnalyseFane.test.tsx | Copy without the explanation untested | low | Confirmed; test added | patch |
| 2 | blind | GapAnalyseFane.tsx | Focus on the Mangler `h3` announces only «Mangler» | low | Confirmed; `aria-describedby` on the section | patch |
| 3 | blind + edge | GapAnalyseFane.tsx | `split` breaks if the constant changes | low | The exact-text test fails if it does | reject |
| 4 | blind | wording | Repeats `FAST_RAAD` on downgraded cards; «CV-en» vs «CV-teksten»; no hint to re-analyse | low | Wording is a frozen decision by Sondre | reject |
| 5 | blind | gapTekst.ts | «Endre CV-tekst» hardcoded in three places | low | Adds shared plumbing for a fixed label; unlikely to drift | reject |
| 6 | blind | layout | Button may be out of view; spacing equal above and below | low | Cosmetic; checked manually in the preview | reject |
| 7 | blind | spec | Bookkeeping empty | false | Filled at step 5 | reject |
| 8 | blind | test | «Only under Mangler» test counts body text | low | Passes for the right reason; demo answer has all three groups | reject |
| 9 | verification-gap | — | No gaps | — | — | — |

## Verification

**Commands:**
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` -- expected: alle grønne

**Manual checks:**
- *Prøv med eksempel* i forhåndsvisningen: forklaringen står under Mangler i lys og mørk modus og på mobilbredde.
