# Epic 5 Context: Sensor kan verifisere at løsningen holder det den lover

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Epic 5 is the final consolidated check before submission. It proves to the examiner (sensor) that the app keeps its promises. The test set is run three times per test pair against the chosen provider on the final version. Privacy, secrets, robustness and accessibility are checked on the published app. Every testable requirement is verified and recorded (SM-9), and a fellow student starts the app from the README without help. It also contains one delivery story (5.4), which tries to re-enable the cover letter for the user's own CV without fabricated claims. The epic must work even if epic 4 is cut wholly or partly. In v1, own-CV letter (`BREV_FOR_EGEN_CV`) and CV improvements (`CV_FOR_EGEN_CV`) are off. ATS suggestions (`ATS_FOR_EGEN_CV`) depend on the outcome of story 4.2.

## Stories

- Story 5.1: Testsettet på den endelige versjonen
- Story 5.2: Personvern, hemmeligheter, robusthet og tilgjengelighet er kontrollert
- Story 5.3: Medstudenttest og verifiseringstabellen
- Story 5.4: Søknadsbrev for egen CV med sterkere modell eller kontrollkall

## Requirements & Constraints

- **Success criteria to verify:**
  - SM-1: the checklist passes for all four test pairs.
  - SM-2: no forbidden claims in any result part, over 3 runs per pair. If one run fails, fix the prompt, rerun all three for that pair, then rerun the rest of the test set.
  - SM-3: no requirement is placed above the answer key (fasit), and Mangler stays Mangler.
  - SM-4: at least 80 % of the expected keywords, and the hit-rate unit tests are green.
  - SM-6: a fellow student starts the app from the README.
  - SM-7: every error case gives a Norwegian message, no crash and no data loss.
  - SM-8: average cost is 1 kr or less per full run, and the total stays within 200 kr.
  - SM-9: every FR and NFR is verified.
- **Only measure what is on.** 5.1 measures only the result parts that are enabled for own CV. The letter is measured in 5.4, and CV improvements are cut (FR-16 is recorded as "kuttet").
- **Performance:** the gap analysis finishes within 30 s for each test pair. The user sees activity within 2 s. No request is larger than 4.5 MB.
- **Language:** all output is natural Bokmål, with no Swedish or Danish words and no calqued English (the checklist item «Gjennomgående»).
- **Privacy:** no CV text, job ad, prompt or result appears in logs, which hold metadata only. Record whether Vercel logs show IP addresses; if they do, the privacy text must say so. Nothing is stored in localStorage, sessionStorage, IndexedDB or cookies.
- **Secrets:** the key and its prefix appear neither in the client bundle nor in Git history. No `*.pdf` or `*.docx` files exist outside `testdata/`.
- **Untrusted input:** `testdata/robusthet/annonse-med-instruks.txt` gives a normal result, and the embedded instruction is ignored. A direct route call with over-long text is rejected with `for_lang_tekst`.
- **Accessibility:** test with keyboard only, NVDA with Firefox or Chrome, and VoiceOver with Safari, at 320 px and 360 px and at 200 % text zoom. Everything works without a mouse, labels are visible, tabs and messages are announced, and there is no horizontal scroll.
- **Run within three commands:** from a fresh clone with no API key, the app starts in demo mode with at most three commands. The interpretation is `git clone`, `npm ci` and `npm run dev`, with `cd` not counted. The README contains the Vercel URL. *Prøv med eksempel* shows every result part that has been built.
- **Traceability:** every test-set run is logged in the session log (`.logs/`) with the commit, provider, model and per-pair result. A failing pair gets its own entry describing what was done. Spot-check three stories, tracing each to its FR IDs, to tests with the FR ID in their name, and to commits that reference the story.
- **Verification statuses:** bestått, ikke bestått or kuttet (cut under the MVP cut rule). «venter» is only a working status before the final check.
- **Paid runs:** each paid measurement is approved separately under `kjorebok-betalte-tester.md`. Check the inputs before the call, and make only one prompt change per measurement.

## Technical Decisions

- **Test runner:** `npm run testsett` (`scripts/kjor-testsett.ts`, needs a key, supports `--del gap|brev|cv|ats`). The selected setup is OpenAI `gpt-4.1-mini` for gap analysis. The gap prompt and model are not changed in 5.4.
- **Feature flags:** `BREV_FOR_EGEN_CV`, `CV_FOR_EGEN_CV` and `ATS_FOR_EGEN_CV` control own-CV result parts. Own-CV rejection is per result part.
- **Logging:** each generation writes one JSON line: `{ resultdel, modus, status, varighetMs, inputTokens, outputTokens, feilkode }`. Token counts from these lines are the basis for the cost calculation.
- **Environment:** only Production on Vercel holds the key, and Preview runs in demo mode. `vercel.json` pins one EU region. CI runs lint, `tsc --noEmit` and `vitest run` without a key.
- **5.4 options:**
  - **E (try first):** a separate model flag for the letter in the test set, so gap runs on `gpt-4.1-mini` and the letter on another model, for example `gpt-4.1`. The report shows both model versions, and tests cover the flag. If E passes, add a variable such as `LLM_MODELL_BREV` and update AD-3 and AD-11.
  - **C-fjerne (only if E fails):** add a control method to the `LlmKlient` port that finds unsupported sentences about the applicant. A pipeline step removes them before the letter is shown, and AD-3, AD-4 and AD-14 are updated. Design the control prompt on 3.2 measurements 2 and 4b, against a locked, co-approved file of the sentences flagged in 3.2. Test it unchanged on held-out data.
  - **Limits:** at most one round each. Marking unsupported claims never counts for SM-2.
  - **Budget:** the cap is 4 kr in total for all letter measurements, including the 1.02 kr already spent. Stop and clarify with Kevin at 3.50 kr.
- **5.4 pass criteria (all required):**
  1. No class A (fabricated) or B (near a forbidden claim) findings in the 12 letters of the full measurement or in the robustness letter. The manual review decides.
  2. No regression on the letter checklist compared with measurement 2 of 3.2.
  3. Under 1 kr per run.
  4. Response time within 45 s.

  If a variant passes, check the app manually with an own CV (tab, word counter, placeholders, *Bygger på*), then set `BREV_FOR_EGEN_CV = true`. If neither passes, the flag stays `false`, and the deviation is documented in the assessment and the reflection report.

## UX & Interaction Patterns

- The accessibility check covers the whole flow on both surfaces (Forberedelse and Resultat), including the live region, `role="alert"` errors in tabs, focus after actions, and dialog focus returning to the trigger.
- Every FR-22 error case must be reproducible and must keep CV text, the job ad and edits.

## Cross-Story Dependencies

- Builds on epics 1 to 4. Story 4.2 part B (ATS measurement) should finish first, because it decides whether ATS is on for own CV and so what 5.1 measures.
- The order is 5.1, 5.2 and 5.3 before 5.4. Submission does not wait for 5.4. 5.4 touches only the letter, not the CV or ATS tabs.
- 5.1 carries forward the epic 2 retro action: measure SM-1 to SM-3 over several runs, and assess SM-4 with prefix matching. Known SM-1 weaknesses in the gap analysis are reported separately, but they still count in 5.4's pass criteria.
- 5.3 builds on `verifisering-sm-9.md` and the updated README, both already prepared. README screenshots still show gap only and must be retaken on the final version. Final statuses depend on the results of 5.1, 5.2 and 5.4.
