# Epic 4 del A og beslutningen om SM-2 for brevet

## 2026-12-01 kl. 16:08 — Sondre Skogheim

### Oppgave
Bygge 4.1 og 4.2 med bmad-build. Begge ble delt i del A (demoeksempelet og hele fanen, uten betalte kall) og del B (ekte prompt, adaptere og betalt måling). Underveis gikk Sondre gjennom Kevins beslutningsgrunnlag for SM-2 for søknadsbrevet og svarte på spørsmålene.

### Plan
- Kontekst for epic 4: [epic-4-context.md](../../_bmad-output/implementation-artifacts/epic-4-context.md).
- Spesifikasjoner: [spec-4-1-cv-forbedringer-demo.md](../../_bmad-output/implementation-artifacts/spec-4-1-cv-forbedringer-demo.md) og [spec-4-2-ats-forslag-demo.md](../../_bmad-output/implementation-artifacts/spec-4-2-ats-forslag-demo.md).
- En implementasjonsagent per spesifikasjon, deretter gjennomgang i tre lag og rettinger.
- Beslutning: [beslutningsgrunnlag-3-2-sm-2.md](../../_bmad-output/implementation-artifacts/beslutningsgrunnlag-3-2-sm-2.md), seksjonen «Sondres svar».

### Resultat
- **PR #60 (4.1 del A, flettet):**
  - fanen CV-forbedringer med forslagskort, `cv.json`, `POST /api/generer/cv` og `fjernetForslag`
  - felles logikk for faner som bygger på gap (`GAP_AVHENGIGE`, `GapAvhengigFane.tsx`)
  - `CV_FOR_EGEN_CV = false`
  - 1236 tester, elleve rettinger fra gjennomgangen
- **PR #61 og #62 (flettet):** Sondres og Kevins svar og signaturer.
  - F for v1: brevet for egen CV står av, og SM-2 for brevet føres som ikke oppfylt.
  - 3.2 settes til done med redusert omfang.
  - E (gpt-4.1) og eventuelt C-fjerne flyttes til en egen story i epic 5. Taket er 4 kr, med stopp ved 3,50 kr, og det tas maks én runde hver.
- **PR #63 (4.2 del A, flettet):**
  - fanen ATS-forslag med `ats.json` og et felles `Forslagskort.tsx`
  - nøkkelordregelen (FR-17) i `lib/kjerne/nokkelordregel.ts`, også for selve forslagsteksten (regel 2b, Sondres beslutning)
  - par 3 får aldri «Tripletex» eller «Visma»
  - `ATS_FOR_EGEN_CV = false`
  - 1315 tester
- **Sprintstatus:** epic 4 og 4.1/4.2 står som `in-progress` til del B er gjort. Del B for begge står i `deferred-work.md`.

### Åpne punkter
- Kjøre `bmad-correct-course` for SM-2 for brevet: ny story i epic 5 for brevet for egen CV (E og eventuelt C-fjerne), endring i PRD-en og `epics.md`, og 3.2 settes til `done`.
- Del B for 4.1 og 4.2 (Kevin): ekte prompt, adaptere og betalt måling. Avvisningen av egen CV i `forslagFraAdapter` må gjøres per fane.
