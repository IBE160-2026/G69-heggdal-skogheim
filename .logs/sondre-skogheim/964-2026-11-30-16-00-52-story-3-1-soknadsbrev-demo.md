# Story 3.1: Søknadsbrevet for demoeksempelet

## 2026-11-30 kl. 16:00 — Sondre Skogheim

### Oppgave
Story 3.1: fanen *Søknadsbrev* for demoeksempelet, med lagret brev, API-rute og *Bygger på* kontrollert i kode.

### Plan
- bmad-build med [spec-3-1-soknadsbrevet-for-demoeksempelet.md](../../_bmad-output/implementation-artifacts/spec-3-1-soknadsbrevet-for-demoeksempelet.md) og [epic-3-context.md](../../_bmad-output/implementation-artifacts/epic-3-context.md).
- Sondres valg:
  - Fanen vises bare for eksempelet til 3.2 er ferdig.
  - Spec-en holdes samlet.

### Resultat
- **Brevet:** `brev.json` (309 ord, sju belegg fra CV-en i par 1).
- **Rute og pipeline:** `POST /api/generer/brev`, med `kontrollerKrav` på grunnlaget og beleggkontroll av *Bygger på*.
- **Tilstand:**
  - resultatdelen `brev`
  - kontrollerte faner
  - `BrevFane` med venting, feil, ordteller og plassholdere
- **Sjekker:** lint, typecheck, 1067 tester og build er grønne.
- **Gjennomgang i tre lag:**
  - 5 rettinger
  - 3 utsatt til 3.2 og 3.3 (`deferred-work.md`)
  - 8 avvist
- **Status:** story 3.1 står som `review`. Commit `c7b0fb2` på grenen `story-3.1-soknadsbrevet-for-demoeksempelet`.

### Åpne punkter
- Manuell sjekk i forhåndsvisningen: *Prøv med eksempel*, deretter *Søknadsbrev* (lys og mørk modus, mobilbredde) før PR-en flettes.
- Sett 3-1 til `done` etter flettingen.
