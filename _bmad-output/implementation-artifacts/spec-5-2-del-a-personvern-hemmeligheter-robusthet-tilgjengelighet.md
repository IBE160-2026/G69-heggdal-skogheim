---
title: 'Story 5.2 del A: automatiske kontroller av personvern, hemmeligheter, robusthet og tilgjengelighet, og sjekklisten for del B'
type: 'chore'
created: '2026-12-03'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Story 5.2 must show the examiner that the privacy, secrets, robustness and accessibility promises (NFR-1, NFR-2, NFR-8, NFR-9, FR-22, SM-7) hold on the published app, but no check record exists. Most checks can be automated now; some need Sondre in a browser (Vercel logs, devtools storage, NVDA/VoiceOver, 200 % zoom) and two paid production calls.

**Approach:** Decided by Sondre (2026-12-03): split into part A now and part B later. Part A (this spec) runs every check that needs no human and no paid call, and writes `kontroll-5-2.md` in implementation-artifacts with the result of each 5.2 acceptance criterion and an exact step list for part B:
- **NFR-2:** search Git history (all revisions) and the built client bundle (local `next build` and the production JS chunks) for key patterns and key variable names; check that no `*.pdf`/`*.docx` is tracked outside `testdata/`. Report counts and file names only, never matched text.
- **NFR-9 (length):** one direct POST to production `/api/generer/gap` with over-long text. It is rejected with `for_lang_tekst` in `lesInndata` before the client and the rate limit, so it is free.
- **NFR-1 (storage):** search `src` for localStorage, sessionStorage, IndexedDB and cookies. In a headless browser, run *Prøv med eksempel* on production (mock answers, free) and read all four stores afterwards.
- **NFR-8 (partial):** in the same headless run, check there is no horizontal scroll at 320 px and 360 px on both surfaces, and that the whole example flow can be done with the keyboard.
- **npm audit:** rerun, assess against the 2026-11-04 assessment, and apply only non-breaking fixes (no `--force`).
- **Fixes:** fix anything part A finds wrong.

Part B is Sondre's: the two paid production calls with testpar 1 and `annonse-med-instruks.txt` (about 0.02 kr, production key), the Vercel log search including IP addresses, devtools storage after an own-CV run, the FR-22 error cases, NVDA/VoiceOver and 200 % zoom. The story is set `done` only after part B. Only fictitious test data is used.

</frozen-after-approval>

## Implementation Notes

- Do not touch Kevin's files during the ATS measurement: the CV, gap and ATS prompts, `grunnlag.ts`, `testdata/`, `cvsjekk.ts`, `atssjekk.ts` and the CV/ATS test-set logic.
- Never print a matched secret in chat, logs or files. Use `-c`/`-l` style output.
- Browser checks use throwaway scripts in the scratchpad with `playwright-core` and the installed Chrome (`channel: 'chrome'`; Edge is not installed), not a new project dependency.
- `verifisering-sm-9.md`: NFR-2 becomes «bestått» if part A is clean. NFR-9 and NFR-1 get part A evidence, and their status waits for part B. `sprint-status.yaml`: 5-2 `in-progress`.
- Results are in `kontroll-5-2.md`, together with the step list for part B.
- NFR-2: the only key-shaped value in history is the fake `sk-falsk-hem…` in two test files. The local bundle (built with `.env.local` present, not read) and the production bundle have 0 hits. No `*.pdf`/`*.docx` outside `testdata/`, history included.
- NFR-9: production returns `413 for_lang_tekst` for a 9200-character ad and a 15 001-character CV.
- NFR-1: all four browser stores and cookies are empty after the example flow at 320 and 360 px.
- **Finding, fixed:** the tab list caused horizontal scroll at 320/360 px (575 px wide), against UX-DR10 and NFR-8. `Resultat.tsx` adds `flex-wrap` and overrides shadcn's fixed `group-data-horizontal/tabs:h-8`; a new test in `Resultat.test.tsx` checks it. Re-measured on a local production build: no overflow on either surface; three tab rows at 320 px, all visible.
- npm audit: 11 dev-tool findings → 0 via `npm audit fix` and shadcn 4.23.0 → 4.24.0 (minor; `dist/tailwind.css` byte-identical).
- The heading breaking mid-word at 320 px is deferred (cosmetic).
- `verifisering-sm-9.md`: NFR-2 bestått; NFR-1, NFR-8, NFR-9 have part A evidence and wait for part B.
- After review: three tab rows at 320 px recorded as an accepted deviation from UX-DR10's «two lines»; the redundant `h-auto` removed; over-long text also rejected on `/cv`, `/ats` and `/brev`; no 32-character (Mistral-shaped) token in history; wrapped tabs checked in screenshots (active underline and focus ring correct). Sprint status stays `in-progress` until part B.
- Vitest 1541, tsc, eslint and build green (run from `C:\`).

## Review Triage Log

| # | Finding | Verdict | Route |
|---|---------|---------|-------|
| 1 | Part B lists `.txt` as a wrong format, but it is accepted | medium | patch (`.odt`/`.rtf`) |
| 2 | Part B does not do a «full run» with par 1 | low | patch (in v1 a full own-CV run is gap only; ATS added if switched on) |
| 3 | History search cannot find a prefix-less Mistral key | medium | patch (32-char token search: 0 hits) |
| 4 | Three tab rows at 320 px vs UX-DR10 «two lines»; comment says two | low | patch (accepted deviation, comment fixed) |
| 5 | New test name claims no overflow but checks classes | low | patch (renamed) |
| 6 | Active underline/focus ring may overlap when wrapped | false | Screenshot at 320 px with row-2 tab active and row-2 focus: no overlap |
| 7 | `h-auto` on `TabsList` is dead code | low | patch (removed) |
| 8 | NFR-6 still says 1524 tests | low | patch |
| 9 | NFR-9 only tested on the gap route | low | patch (all four routes: 413) |
| 10 | Spec says Edge, kontroll says Chrome; method not reproducible | low | patch (Chrome; method per check) |
| 11 | UX-DR27 and session-log criterion not traced | low | patch |
| 12 | Lockfile bumps unexplained | low | patch (summary in kontroll) |
| 13 | New deferred entry in Norwegian | low | patch (English) |
| 14 | No status per acceptance criterion | low | patch (table in kontroll) |
