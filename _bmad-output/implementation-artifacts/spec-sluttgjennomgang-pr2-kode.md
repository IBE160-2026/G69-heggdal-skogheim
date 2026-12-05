---
title: 'Final review PR 2: honest intro and own-CV notice, Node 24.15, Norwegian error pages, demo privacy box'
type: 'bugfix'
created: '2026-12-05'
status: 'done'
route: 'dispatch'
baseline_commit: 'bd8401100982a2d939fec63c64affae996a7e8ec'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/sluttgjennomgang-2026-12-05.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The final review (A4, A12, B1, B5, B10) found small things a user or examiner sees: the intro promises a cover letter that own CVs never get, and the extra tabs vanish silently. In demo mode the privacy box says the CV is sent to a provider, but nothing is sent. `npm ci` warns on Node 24.14, because jsdom needs 24.15 or newer. Next.js shows its English 404 and error pages. A `--mock` dry run logs `"modus":"ekte"`.

**Approach:** Only small text and UI changes, two new route files and one config line. No change to the pipeline, prompts, flags or API. No paid calls.

## Boundaries & Constraints

**Always:** Bokmål in du-form, matching existing copy. The flags in `lib/kontrakt/egenCvFlagg.ts` stay `false` and unread except through existing imports. The demo example keeps all four tabs and gets no new notice. Every new test name starts with its requirement ID (`FR-5:`, `UX-DR10:`, `NFR-6:` …).

**Never:** Touch `deferred-work.md` (Kevin's file). Change `generer.ts`, the logging format (AD-10) or the `LlmKlient` port. Add `global-error.tsx`. Use paid API calls.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Own CV result | `kjoring.erEksempel` false, all three flags false | Gap tab only, plus one notice line above the tabs | N/A |
| Example result | `erEksempel` true | Four tabs, no notice | N/A |
| Own CV, one flag on (future) | e.g. `BREV_FOR_EGEN_CV` true | Notice names only the hidden parts, or is absent when none are hidden | N/A |
| Privacy box, demo | `okt.modus === "demo"` | Bullet 1 says nothing is sent in demo mode; bullet 2 has no provider or retention period | N/A |
| Privacy box, real or unknown | `modus` `"ekte"` or `null` | Unchanged from today | N/A |
| Unknown URL | `/finnes-ikke` | Norwegian 404 page with a link to the front page | N/A |
| Render error | A component throws | Norwegian error page with *Prøv igjen* (`reset`) and a link to the front page; no error details shown | N/A |

## Decisions (Sondre, 2026-12-05)

- **A4 intro:** «Last opp CV-en og lim inn annonsen. Appen går gjennom kravene i annonsen og viser hva CV-en din dekker, med sitater fra CV-en som belegg.»
- **A4 notice (own CV, above the tabs):** «For din egen CV viser appen gap-analysen. Søknadsbrevet, CV-forbedringene og ATS-forslagene vises bare i eksempelet, fordi målingene viste at de kan dikte opp ting som ikke står i CV-en.» (Changed by Sondre 2026-12-05 after implementation: the first wording said «vi», which breaks the Voice and Tone rule and UX-DR26.) If a flag is turned on later, the notice names only the parts that are still hidden, and disappears when none are.
- **A12, demo mode:** bullet 1 «I demomodus sendes ingenting til en språkmodell. Eksempelet bruker lagrede svar.», bullet 2 «Appen lagrer ingenting, og alt er borte når du lukker fanen.» No hard-coded production provider.
- **B10:** no code change. The testsett section of the README explains that a `--mock` dry run logs `"modus":"ekte"`, because the script fakes a key so pairs 2–4 reach the mock client, and that the report is marked as a dry run.

</frozen-after-approval>

## Code Map

- `src/components/Forberedelse.tsx:23-24` -- intro `<p>`; `Forberedelse.test.tsx:33` asserts the exact text (NFR-8 DOM order).
- `src/components/Resultat.tsx` -- `GAP_FANER`, `erEksempel`, `synlige` (~line 109). Add the notice inside `<main>` before `<Tabs>`, derived from `GAP_FANER` filtered on `!erEksempel && !forEgenCv()`. Reuse `FANENAVN` from `lib/okt/tilstand` only if wording allows; otherwise fixed text.
- `src/components/Resultat.test.tsx:114` -- example has four tabs; add an own-CV test (gap only plus notice) and assert no notice for the example.
- `src/lib/okt/personvern.ts` -- `overforingstekst`, `lagringstekst` take `LeverandorInfo | null`; add a `modus` parameter or a demo branch. `personvern.test.ts` and `Personvernboks.test.tsx` cover today's texts.
- `src/components/Personvernboks.tsx` -- reads `tilstand.okt.leverandor`; also pass `tilstand.okt.modus` (`Modus | null`, `lib/okt/tilstand.ts:112`).
- `src/app/layout.tsx` -- root layout with `OktProvider`, `Demomodus`, `TemaRad`; new route files render inside it. Reuse `INNHOLD` from `Forberedelse.tsx` and `Button`/`Link` patterns.
- `src/app/not-found.tsx`, `src/app/error.tsx` -- new. `error.tsx` must be `"use client"` with `{ error, reset }`.
- `package.json:5-7` -- `engines.node` `"24.x"` → `">=24.15 <25"` (jsdom 30.1.3 needs `^24.15.0`). CI uses `node-version: 24` (latest 24, fine).
- `README.md:27` -- «Node.js 24» → «Node.js 24.15 eller nyere (24.x)». Testsett section: B10 note if option (a).
- `_bmad-output/planning-artifacts/ux-designs/.../EXPERIENCE.md` -- the row «Resultat med egen CV i v1» (State Patterns) and the intro sentence (IA, Forberedelse item 2).

## Tasks & Acceptance

**Execution:**
- [x] `src/components/Forberedelse.tsx` + test -- new intro text -- A4.
- [x] `src/components/Resultat.tsx` + test -- notice for hidden parts with own CV -- A4.
- [x] `src/lib/okt/personvern.ts`, `Personvernboks.tsx` + tests -- demo branch -- A12.
- [x] `src/app/not-found.tsx`, `src/app/error.tsx` + tests -- Norwegian pages -- B5.
- [x] `package.json`, `README.md` -- Node 24.15 -- B1; B10 note per Open Question 3.
- [x] `EXPERIENCE.md` -- update the own-CV row, the intro and the error pages -- A4, B5.

**Acceptance Criteria:**
- Given a fresh `npm ci` on Node 24.15+, then no EBADENGINE warning.
- Given the full suite, then lint, typecheck, `npm test` and `npm run build` are green.

## Implementation Notes

- **Result:** intro text and the own-CV notice above the tabs (A4), demo text in the privacy box (A12), Norwegian `not-found.tsx` and `error.tsx` (B5), `engines` `>=24.15 <25` in `package.json` and `package-lock.json` with the README line (B1), and the README note on `--mock` (B10). `EXPERIENCE.md` is updated.
- After implementation Sondre changed the notice to «… fordi målingene viste at de kan dikte opp ting som ikke står i CV-en.», because the first wording said «vi» (UX-DR26).
- Review: `not-found.tsx` rendered a broken class in `next start`, because `INNHOLD` came from a `"use client"` module. It moved to `src/components/innhold.ts`, and the 404 page was checked again in the production build. The notice is now tested with flags on (`CvFane.test.tsx`).
- Verification: lint, typecheck, 1588 tests and build are green. `/finnes-ikke` gives 404 with the Norwegian page in `next start`. Not checked in a browser: the demo privacy box and the error page with a real thrown error (covered by tests). The local machine runs Node 24.14.1, so a fresh `npm ci` on 24.15 has not been tried here.

## Spec Change Log

## Review Triage Log

| # | Layer | Finding | Verdict | Route |
|---|-------|---------|---------|-------|
| 1 | blind | `not-found.tsx` (server component) imports `INNHOLD` from the client module `Forberedelse.tsx` | high (confirmed: `next start` renders `<main class="function(){throw Error(…INNHOLD is on the client…)}…">`) | patch: move `INNHOLD` to a module without `"use client"` |
| 2 | blind, edge | No `global-error.tsx`, so a crash in the root layout shows the English Next.js page | low (real, rare) | reject: the frozen intent says Never add `global-error.tsx` |
| 3 | edge | *Prøv igjen* can loop when the error comes from session state | low (real) | reject: the page text and the front-page link already give the way out |
| 4 | blind | The error page does not move focus or announce itself | low (real, rare page) | reject: rare and needs new focus logic |
| 5 | blind | The comment in `Personvernbekreftelse.tsx` says consent applies to the text with provider and country, which is no longer true in demo mode | low (the condition is still correct: `/api/status` always returns a provider, `statusSvar` requires it) | patch: update the comment only |
| 6 | blind | The third bullet («fjerne fødselsnummer … før du analyserer») stays in demo mode | false (it is still advice for analysing with a key, and the decided demo text covers only bullets 1 and 2) | reject |
| 7 | blind | `merknadForEgenCv` depends on input order and a fixed pronoun rule | false (the only caller passes `GAP_FANER` order; `cv` and `ats` alone are plural, so «de» is right) | reject |
| 8 | blind | `--mock` should log a mock field instead of a README note | low | reject: Sondre decided option (a) |
| 9 | blind | CI does not check the lower Node bound | low (CI uses the latest 24.x) | reject |
| 10 | verification-gap | The notice is never tested with a flag on through `Resultat` | medium (real: a broken call site would pass every test) | patch: assert the partial notice in the CvFane flag-on test and its absence with all flags on |

## Verification

**Commands:**
- `npm run lint && npm run typecheck && npm test && npm run build` -- expected: all green, test count above 1573.

**Manual checks (if no CLI):**
- `npm run dev` without a key: the privacy box shows the demo text; `/finnes-ikke` shows the Norwegian 404; *Prøv med eksempel* shows four tabs and no notice.
