---
title: 'Story 4.2 del B: ATS-forslag med språkmodellen (kodedelen, steg 1–6)'
type: 'feature'
created: '2026-12-02'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '6e14be47f65d5e98f84dc66b7a521c242ed29b0a'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-4-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-4-2-ats-forslag-demo.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-4-1-del-b-cv-forbedringer-med-spraakmodellen.md'
  - '{project-root}/_bmad-output/implementation-artifacts/kjorebok-betalte-tester.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** After part A (`spec-4-2-ats-forslag-demo.md`) only the demo example gets ATS suggestions: `foreslaAts` throws in both real adapters, and the pipeline rejects own CV for ATS everywhere, also in the testsett. Part B (FR-17, FR-27, NFR-5, NFR-9, AD-3, AD-14, SM-1/SM-2 for ATS) needs the real prompt, adapters and a `--del ats` measurement. Agreed 2026-12-02: Sondre builds the code part (steps 1–6), Kevin runs the paid measurement after 4.1 part B.

**Approach:** Mirror Kevin's 4.1 part B, steps 1–6 (`spec-4-1-del-b-…`, PR #65) for ATS. `ATS_FOR_EGEN_CV` stays `false`; steps 7–9 (measurement, rounds, closing) are Kevin's and not part of this build.

## Boundaries & Constraints

**Always:**
- **Prompt** (`prompter/ats.ts`, using the shared `prompter/grunnlag.ts`): CV text, ad and grunnlag delimited as data (NFR-9). Each suggestion is concrete and names a real heading, line or keyword in the CV (e.g. «Endre overskriften "Jobber" til "Arbeidserfaring"»), never generic advice («Optimaliser for ATS», «gjør CV-en ATS-vennlig», «bruk nøkkelord fra annonsen»).
  - `type`: `overskrift` | `linje` | `nokkelord`. For `overskrift`/`linje`, «Gjelder» is a verbatim quote of whole words from the CV, without list markers, names or contact details.
  - A keyword may only be suggested if it is in the CV, or is a grunnlag keyword whose `kravIndeks` points to a krav that is `oppfylt` or `delvis`. Never keywords of `mangler` krav or with `kravIndeks: null`; the same applies to the `forslag` text (rule 2b from part A).
  - Never adds qualifications, skills, tools, responsibility, level, education, employers, years or numbers, and never asks the user to add anything the CV does not document.
  - «Hvorfor» is one sentence tied to a krav or keyword in the ad. At most 6 suggestions; an empty list is allowed. Natural bokmål.
- **Adapter:** `foreslaAtsMed` with the same call pattern as CV: temperature 0, `maxRetries: 0`, strict schema, `store: false` for OpenAI, `MAKS_UTDATA_TOKENS_ATS = 2000`. `foreslaAts` becomes required in `LlmKlient`; the stub `foreslaAtsIkkeBygget` is removed.
- **Server gate:** unchanged in production. `ats` is added to `OVERSTYRBARE`, so only the local testsett (`GenererValg.egenCvFor`) can open it; the route never sends it (existing test extended to `ats`).
- **Testsett `--del ats`:** gap once per pair, then ATS `--ganger` times on the same grunnlag, overriding only `ats`. Report: suggestions with type, raw count, `fjernetForslag`, cost, duration, the ATS cap, and the checklist («Gjennomgående» and the CV/ATS section, without CV-only points). Indicators (help, not proof): generic-advice phrases; grunnlag keywords of `mangler`/`null` krav anywhere in the suggestion (expected 0 after the pipeline); numbers and proper nouns not in the CV; contact details from the CV; «Hvorfor» with more than one sentence; for par 3 «Tripletex» or «Visma» anywhere.
- **Kjørebok:** a plan section for 4.2 part B (røyktest 1 gap + 1 ATS; full 4 gap + 12 ATS; robustness 1 + 1 with `annonse-med-instruks`), with an estimate. Cap proposed as 4.1's (1,50 kr, stop at 1,00 kr), marked as a proposal for Kevin to approve.
- **Pass criteria** for Kevin's measurement are written into the plan exactly as 4.1's (no class A/B findings in 12 runs + robustness, no checklist regression, under 1 kr per run, each call within 45 s), plus: par 3 never gets «Tripletex» or «Visma» (FR-17).
- **Conflict care:** Kevin is measuring 4.1 part B and may touch `scripts/testsett/*` and `vurdering-4-1-cv.md`. Keep testsett changes additive (new `atssjekk.ts`, new branches) and do not touch the CV prompt, `cvsjekk.ts` or 4.1 files.

**Never:** no paid calls and no `testsett` run without `--mock`; no change to `ATS_FOR_EGEN_CV`, `CV_FOR_EGEN_CV`, `BREV_FOR_EGEN_CV`, the gap, letter or CV prompts, or production config; no persondata or keys in the repo.

## I/O & Edge-Case Matrix

| Scenario | State | Expected |
|---|---|---|
| Own CV, flag off | `POST /api/generer/ats` | 400 `ugyldig_inndata`, rate limit untouched, also with `egenCvFor` in the body |
| Testsett `--del ats` | pairs 2–4, flag off | gate overridden only for `ats` |
| Testsett `--del cv` | as before | unchanged |
| Demo example | both modes | mock, as before |
| Dry run `--mock --del ats` | all pairs | `ats.json` for each pair, report without errors |

</frozen-after-approval>

## Code Map

- `src/lib/llm/prompter/cv.ts`, `cv.test.ts`, `grunnlag.ts` -- the pattern; new `ats.ts` + `ats.test.ts` (rules present, delimiters stripped, brev and CV prompts unchanged).
- `src/lib/llm/felles.ts:45` `MAKS_UTDATA_TOKENS_CV`, `:178` `cvModellSkjema`, `:191` `foreslaCvForbedringerMed`, `:221` `foreslaAtsIkkeBygget` -- add `atsModellSkjema` (matching `kontrakt/ats.ts`), `foreslaAtsMed`; remove the stub.
- `src/lib/llm/openai.ts`, `mistral.ts`, `klient.ts`, `adaptere.test.ts`, `openai.test.ts` -- wire `foreslaAts`; no network in tests.
- `src/lib/pipeline/generer.ts:383` `OVERSTYRBARE`, `:420` method lookup (the «client without the method» branch can go once the port is required); `generer.test.ts`, `src/app/api/generer/[resultatdel]/route.test.ts`.
- `scripts/kjor-testsett.ts` (the `--del cv` branch and `medTokens`), `scripts/testsett/argumenter.ts` (`Del`), `rapport.ts` (CV sections), `fasit.ts` (`lesSjekkliste`), `cvsjekk.ts` (indicator pattern) -- new `atssjekk.ts` + tests; extend `kjor.test.ts`, `rapport.test.ts`, `argumenter.test.ts`.
- `src/lib/kjerne/nokkelordregel.ts` -- reuse for the `mangler`/`null` keyword indicator.
- `_bmad-output/implementation-artifacts/kjorebok-betalte-tester.md` -- the 4.1 part B section is the pattern.
- `src/lib/llm/mock.ts` -- unchanged.

## Tasks & Acceptance

**Execution** (steps 1–6, no paid calls; 7–9 are Kevin's):
1. - [x] `prompter/ats.ts` + tests -- prompt -- FR-17, FR-27, NFR-5, NFR-9
2. - [x] `llm/felles.ts`, `openai.ts`, `mistral.ts`, `klient.ts` + tests -- `foreslaAtsMed`, required port -- AD-3, NFR-1
3. - [x] `pipeline/generer.ts` + `generer.test.ts`, `route.test.ts` -- `ats` in `OVERSTYRBARE`, every matrix row -- FR-17, AD-4, AD-9
4. - [x] `scripts/kjor-testsett.ts`, `scripts/testsett/{argumenter,rapport,fasit}.ts`, new `atssjekk.ts` + tests -- `--del ats` -- SM-1, SM-2, NFR-10
5. - [x] `kjorebok-betalte-tester.md` -- plan for 4.2 part B -- process
6. - [x] Dry run `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --mock --del ats` gives a report without errors; then lint, typecheck, test, build.

**Acceptance Criteria:**
- Given `npm run lint`, `typecheck`, `test`, `build` (Vitest from an uppercase `C:\…` path), then all are green, and the letter, CV and ATS tabs and their tests from earlier stories are unchanged.
- Given the production API, then there is no way to override the gate for own CV for `ats`.

## Implementation Notes

- **Steg 1–6 (2026-12-02):** gjort uten betalte kall og uten commit. Status er `in-review`, fordi steg 7–9 (Kevins måling og avslutning) gjenstår. `ATS_FOR_EGEN_CV` står som `false`.
- **Prompten** (`prompter/ats.ts`) bruker den delte `grunnlagBrukermelding`. Brev- og CV-prompten låses av sine egne tester, ikke av `ats.test.ts`, så en CV-runde i 4.1 ikke bryter ATS-testene. «Hvorfor» kan bare vise til krav med `oppfylt` eller `delvis`, og ikke bruke nøkkelord til `mangler`/`null`. Prompten ber ikke om formatråd, bare overskrifter, linjer og ordvalg.
- **Porten:** `foreslaAts` er påkrevd i `LlmKlient`, og `foreslaAtsIkkeBygget` er fjernet. Testklientene i `generer.test.ts`, `kjor.test.ts` og `rapport.test.ts` har fått `foreslaAts` (som kaster der ATS ikke skal lages). Det er den eneste endringen i eksisterende testklienter.
- **Sperren:** `OVERSTYRBARE = ["cv", "ats"]`. Grenen for en klient uten metoden er fjernet. Testene som sa at ATS var avvist også i testsettet, er snudd: `egenCvFor: ["ats"]` slipper nå egen CV gjennom for ats (og ikke for cv), og uten overstyring er ATS for egen CV fortsatt avvist før rate-limit. Rutetesten sjekker i tillegg at rate-limiten er urørt.
- **Sjekklisten for ATS** er seksjonen «CV-forbedringer og ATS-forslag» uten punkter som starter med «CV-forbedringene» (`barePaaCv`). I dag er det alle fem punktene.
- **Indikatorene** (`atssjekk.ts`) gjenbruker `sjekkCvForslag` for tall, egennavn, kontakt og setninger, og `nokkelordregel` for nøkkelord som regelen ikke tillater. «ATS» og nøkkelord som regelen tillater, regnes ikke som mulige egennavn, ellers ville nesten hvert forslag fått en indikator. «Tripletex» og «Visma» sjekkes for par 3 (`forbudteOrdForPar`).
- **Kjøreboka:** planen for 4.2 del B står sist, med taket 1,50 kr / stopp ved 1,00 kr merket som forslag til Kevin. Linjen i 4.1-seksjonen om at ATS for egen CV er avvist også i testsettet, er ikke endret (4.1-filene skal ikke røres), men 4.2-seksjonen sier at den ikke gjelder lenger. Rapporten flagger per ATS-kjøring flere enn 6 forslag, kostnad på 1 kr eller mer og varighet over 45 s.

## Spec Change Log

## Review Triage Log

| # | Source | Location | Finding | Verdict | Evidence | Route |
|---|--------|----------|---------|---------|----------|-------|
| 1 | blind | `ats.test.ts` | sha256 locks on the CV and letter prompts break on Kevin's 4.1 rounds | medium | Confirmed; the kjørebok allows CV prompt changes | patch (remove locks here) |
| 2 | blind + edge | `prompter/ats.ts` | «Hvorfor» may cite a `mangler` krav or its keywords | medium | Confirmed: the rule only covers keywords in `forslag` | patch |
| 3 | blind | `prompter/ats.ts` | Intro invites «format» advice no type can hold | low | Confirmed | patch |
| 4 | blind + edge | `atssjekk.ts` | Generic advice checked only in «Forslag»; hyphenated phrases untested | low | Confirmed | patch |
| 5 | edge | `atssjekk.ts` | «ATS-…» and words of allowed multi-word keywords flagged as proper nouns | low | Confirmed; inflates the report | patch |
| 6 | edge | `atssjekk.ts` | `oppfordringer` indicator dropped | low | Confirmed against `sjekkCvForslag` | patch |
| 7 | blind | `atssjekk.ts`, `rapport.ts` | No flags for over 6 suggestions, over 1 kr or over 45 s | low | Confirmed | patch |
| 8 | blind | `atssjekk.ts` | Comment claims the pipeline's grunnlag | low | Raw analysis and CV text; the rule runs `kontrollerKrav` itself | patch (comment) |
| 9 | blind | `rapport.ts` | Par-3 forbidden-word line hidden without `cvTekst` | low | Confirmed | patch |
| 10 | blind | `atssjekk.ts` | Forbidden words duplicated from the fasit | low | Confirmed | patch (test against `fasit.md`) |
| 11 | blind | kjørebok | Round and budget arithmetic contradicts itself; worst case above the cap; flag safeguard in step 6; stale 4.1 line | medium | Confirmed | patch |
| 12 | blind | adapter and report tests | Missing assertions (Mistral prompt, OpenAI instructions, all removed) | low | Confirmed | patch |
| 13 | edge | `route.test.ts` | Rate-limit counter may leak | low | Direct correction if a reset helper exists | patch |
| 14 | blind | kjørebok | Robustness run outside the tooling | low | Same as 4.1 and 3.2 (Kevin's process) | reject |
| 15 | blind | `rapport.ts` | CV and ATS report code duplicated | low | Deliberate to avoid conflicts with 4.1 | defer |
| 16 | blind | spec | Line numbers in the Code Map; no verification evidence | low | Fix edits the spec; evidence added at finalize | reject |
| 17 | edge | `atssjekk.ts` | Same keyword twice in the grunnlag with different krav | low | Rare; the pipeline decides | reject |
| 18 | verification-gap | — | No gaps | — | — | — |

## Verification

**Commands:**
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` -- expected: all green
- `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --mock --del ats` -- expected: report for all pairs without errors, no network calls

## Avslutning (2026-12-03, redusert omfang)

Story 4.2 er `done` med redusert omfang etter correct-course (punkt 7 i [sprint-change-proposal-2026-12-02.md](../planning-artifacts/sprint-change-proposal-2026-12-02.md)). Kriteriet er **ikke bestått**, og målekriteriene er uendret. Vurderingen er godkjent av Kevin og kontrollert av Sondre ([vurdering-4-2-ats.md](vurdering-4-2-ats.md)).

**Steg 7–9 (Kevin):** målingen er kjørt (måling 1–3), det gjøres ingen ny promptrunde, og flagget står som `false`. Den manuelle kontrollen med egen CV er ikke gjort, fordi den bare gjelder hvis kriteriet er bestått.

| Akseptansekriterium | Status |
|---|---|
| AK 1: `ats.json` for demoeksempelet | Oppfylt (del A) |
| AK 2: `POST /api/generer/ats` fjerner nøkkelord som ikke er tillatt, med enhetstest (FR-17) | Oppfylt i kode og tester. Filteret fjernet 0 av 36 forslag i målingen. Egen CV avvises med `ugyldig_inndata` så lenge flagget er av |
| AK 3: Prompten avgrenser dataene og krever konkrete forslag | Oppfylt for prompten. Modellen følger ikke alltid reglene (se AK 5) |
| AK 4: Fanen *ATS-forslag* | Oppfylt for demoeksempelet (del A). Fanen er skjult for egen CV |
| AK 5: Testsettet er utvidet med ATS-forslag og kjørt tre ganger per testpar | Oppfylt for utvidelsen og kjøringen (`--del ats`, 12 ATS-kjøringer). Bare 8 av 12 ga gyldig svar, og ingen i par 4 |
| AK 5: Forslagene består ATS-delen og punktet «Gjennomgående» i sjekklisten, uten forbudte påstander (SM-2) | **Ikke oppfylt.** 6 funn i klasse A og 15 i klasse B i 36 forslag, i alle de 8 kjøringene som ga svar |
| AK 5: Verken «Tripletex» eller «Visma» for testpar 3 | Ikke vist i noen kjøring. Bekreftet i 2 av 3, fordi den tredje feilet uten forslag |
| AK 5: Resultatet noteres i sesjonsloggen | Oppfylt |
| Robusthet (NFR-9) for ATS | **Ikke bekreftet.** Robusthetskallet ga `ugyldig_svar` |
| Brukerhistorien: ATS-forslag til egen CV | **Ikke levert i v1.** `ATS_FOR_EGEN_CV` er `false`, og forslagene vises bare for demoeksempelet |

**Samlet forbruk:** 0,3329 kr for 20 kall, av taket på 1,50 kr.
